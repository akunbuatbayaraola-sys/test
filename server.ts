import express from 'express';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import {
  ALLOWED_RUN_MODES,
  MAX_FILE_BYTES,
  collectFiles,
  parseBenchNamesFromCargoToml,
  parseBenchmarkOutput,
  safeResolveFlowPath,
  type ParsedMetric,
} from './server/flowcodeUtils.ts';

const execFileAsync = promisify(execFile);

const PORT = Number.parseInt(process.env.PORT || '3000', 10);
if (!Number.isInteger(PORT) || PORT < 1024 || PORT > 65535) {
  throw new Error('PORT must be an integer between 1024 and 65535');
}

const ROOT_DIR = fs.realpathSync(path.dirname(fileURLToPath(import.meta.url)));
const FLOW_DIR = path.join(ROOT_DIR, 'FLOW-CODE');
const FLOW_BIN = path.join(FLOW_DIR, 'target', 'release', 'flowcode');

function getWritableToolHome(configured: string | undefined, fallback: string): string {
  const candidate = configured || fallback;
  try {
    fs.accessSync(candidate, fs.constants.R_OK | fs.constants.W_OK);
    return candidate;
  } catch {
    return fallback;
  }
}

const CARGO_HOME = getWritableToolHome(process.env.CARGO_HOME, path.join(os.homedir(), '.cargo'));
const RUSTUP_HOME = getWritableToolHome(process.env.RUSTUP_HOME, path.join(os.homedir(), '.rustup'));
const CARGO_BIN_DIR = path.join(CARGO_HOME, 'bin');
const CARGO_BIN = fs.existsSync(path.join(CARGO_BIN_DIR, 'cargo'))
  ? path.join(CARGO_BIN_DIR, 'cargo')
  : 'cargo';
const RUSTC_BIN = fs.existsSync(path.join(CARGO_BIN_DIR, 'rustc'))
  ? path.join(CARGO_BIN_DIR, 'rustc')
  : 'rustc';

const TOOL_ENV: NodeJS.ProcessEnv = {
  ...process.env,
  CARGO_HOME,
  RUSTUP_HOME,
  PATH: `${CARGO_BIN_DIR}:${process.env.PATH || ''}`,
};

let commandRunning = false;

interface BenchmarkResult {
  name: string;
  stdout: string;
  stderr: string;
  exitCode: number;
  durationMs: number;
  ranAt: string;
  metrics: ParsedMetric[];
  meta: Record<string, string>;
}

const benchmarkCache = new Map<string, BenchmarkResult>();

function getAllowlistedBenches(): string[] {
  const cargoTomlPath = path.join(FLOW_DIR, 'Cargo.toml');
  if (!fs.existsSync(cargoTomlPath)) return [];
  return parseBenchNamesFromCargoToml(fs.readFileSync(cargoTomlPath, 'utf8'));
}

async function execSafe(cmd: string, args: string[], cwd: string, timeoutMs = 15000) {
  const started = Date.now();
  try {
    const { stdout, stderr } = await execFileAsync(cmd, args, {
      cwd,
      env: TOOL_ENV,
      timeout: timeoutMs,
      maxBuffer: 2 * 1024 * 1024,
    });
    return {
      stdout: stdout || '',
      stderr: stderr || '',
      exitCode: 0,
      durationMs: Date.now() - started,
    };
  } catch (err: unknown) {
    const e = err as {
      stdout?: string;
      stderr?: string;
      code?: number | string;
      killed?: boolean;
      message?: string;
    };
    return {
      stdout: e.stdout || '',
      stderr: e.stderr || (e.killed ? `Timed out after ${timeoutMs}ms` : e.message || 'Command failed'),
      exitCode: typeof e.code === 'number' ? e.code : 1,
      durationMs: Date.now() - started,
    };
  }
}

async function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Guard API routes against cross-origin browser requests while supporting proxied AI Studio previews.
  app.use('/api', (req, res, next) => {
    const origin = req.get('origin');
    if (origin) {
      try {
        const originUrl = new URL(origin);
        const expectedHost = (req.get('x-forwarded-host') || req.get('host') || '').split(',')[0].trim();
        if (expectedHost && originUrl.host !== expectedHost) {
          res.status(403).json({ error: 'Cross-origin requests are not allowed' });
          return;
        }
      } catch {
        res.status(403).json({ error: 'Invalid request origin' });
        return;
      }
    }
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  app.use(express.json({ limit: '64kb' }));

  app.get('/api/info', async (_req, res) => {
    try {
      const [rustcRes, cargoRes, gitRes] = await Promise.all([
        execSafe(RUSTC_BIN, ['-vV'], ROOT_DIR, 5000),
        execSafe(CARGO_BIN, ['--version'], ROOT_DIR, 5000),
        execSafe('git', ['log', '-1', '--format=%h|%s|%ci'], FLOW_DIR, 5000),
      ]);
      const rustOk = rustcRes.exitCode === 0 && rustcRes.stdout.trim().length > 0;
      const rustLines = rustOk ? rustcRes.stdout.split(/\r?\n/) : [];
      const rustVersion = rustOk ? rustLines[0]?.trim() || 'Unavailable' : 'Unavailable';
      const llvmLine =
        rustLines
          .find((l) => l.startsWith('LLVM version:'))
          ?.replace('LLVM version:', '')
          .trim() || (rustOk ? 'Unknown' : 'Not installed');
      const hostLine =
        rustLines
          .find((l) => l.startsWith('host:'))
          ?.replace('host:', '')
          .trim() || `${os.arch()}-${os.platform()}`;

      const gitOk = gitRes.exitCode === 0 && gitRes.stdout.includes('|');
      const [commitHash = 'handoff', commitSubject = 'Imported from GitHub handoff', commitDate = ''] = gitOk
        ? gitRes.stdout.trim().split('|')
        : [];

      const files = collectFiles(FLOW_DIR);
      const counts = {
        total: files.length,
        src: files.filter((f) => f.category === 'src').length,
        tests: files.filter((f) => f.category === 'tests').length,
        examples: files.filter((f) => f.category === 'examples' && f.ext === '.flow').length,
        benches: getAllowlistedBenches().length,
      };
      const binExists = fs.existsSync(FLOW_BIN);
      const binSizeBytes = binExists ? fs.statSync(FLOW_BIN).size : 0;

      res.json({
        repo: {
          url: 'https://github.com/alfoalfaro135/flowcode-ai-studio-handoff.git',
          localPath: './FLOW-CODE',
          commitHash,
          commitSubject,
          commitDate,
          edition: '2024',
          externalDependencies: 0,
        },
        toolchain: {
          rustc: rustVersion,
          cargo: cargoRes.exitCode === 0 && cargoRes.stdout.trim() ? cargoRes.stdout.trim() : 'Unavailable',
          llvm: llvmLine,
          host: hostLine,
          flowcodeBinaryReady: binExists,
          flowcodeBinaryBytes: binSizeBytes,
        },
        counts,
      });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to inspect environment' });
    }
  });

  app.get('/api/files', (_req, res) => {
    try {
      const files = collectFiles(FLOW_DIR);
      res.json({ files });
    } catch (error) {
      res.status(500).json({ error: error instanceof Error ? error.message : 'Failed to list files' });
    }
  });

  app.get('/api/file', (req, res) => {
    try {
      const relPath = typeof req.query.path === 'string' ? req.query.path : '';
      const resolved = safeResolveFlowPath(FLOW_DIR, relPath);
      if (!resolved || !fs.existsSync(resolved)) {
        res.status(404).json({ error: 'File not found or path not allowed' });
        return;
      }
      const stat = fs.statSync(resolved);
      if (!stat.isFile()) {
        res.status(400).json({ error: 'Path is not a file' });
        return;
      }
      if (stat.size > MAX_FILE_BYTES) {
        res.status(413).json({ error: `File exceeds ${MAX_FILE_BYTES} bytes preview limit` });
        return;
      }
      const content = fs.readFileSync(resolved, 'utf8');
      res.json({ path: relPath, size: stat.size, content });
    } catch (error) {
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Failed to read file',
      });
    }
  });

  app.get('/api/benchmarks', (_req, res) => {
    const benches = getAllowlistedBenches();
    const results: Record<string, BenchmarkResult> = {};
    for (const [k, v] of benchmarkCache.entries()) {
      results[k] = v;
    }
    res.json({ benches, results });
  });

  app.post('/api/run-benchmark', async (req, res) => {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const allowlist = getAllowlistedBenches();
    if (!allowlist.includes(name)) {
      res.status(400).json({ error: `Invalid benchmark name: ${name}` });
      return;
    }
    const cargoCheck = await execSafe(CARGO_BIN, ['--version'], ROOT_DIR, 5000);
    if (cargoCheck.exitCode !== 0) {
      res.status(503).json({
        error: 'Rust/Cargo toolchain is not installed in this runtime environment.',
      });
      return;
    }
    if (commandRunning) {
      res.status(409).json({ error: 'Another benchmark or example is already running' });
      return;
    }
    commandRunning = true;
    try {
      const result = await execSafe(CARGO_BIN, ['bench', '--bench', name], FLOW_DIR, 60000);
      const parsed = parseBenchmarkOutput(name, result.stdout);
      const record: BenchmarkResult = {
        name,
        stdout: result.stdout,
        stderr: result.stderr,
        exitCode: result.exitCode,
        durationMs: result.durationMs,
        ranAt: new Date().toISOString(),
        metrics: parsed.metrics,
        meta: parsed.meta,
      };
      if (result.exitCode === 0) {
        benchmarkCache.set(name, record);
      }
      res.json(record);
    } finally {
      commandRunning = false;
    }
  });

  app.post('/api/run-example', async (req, res) => {
    const relPath = typeof req.body?.path === 'string' ? req.body.path.trim() : '';
    const mode = typeof req.body?.mode === 'string' ? req.body.mode.trim() : 'run';
    if (!ALLOWED_RUN_MODES.has(mode)) {
      res.status(400).json({ error: 'Unsupported command mode' });
      return;
    }
    if (!relPath.startsWith('examples/') || !relPath.endsWith('.flow')) {
      res.status(400).json({ error: 'Only .flow files inside examples/ can be executed' });
      return;
    }
    const resolved = safeResolveFlowPath(FLOW_DIR, relPath);
    if (!resolved || !fs.existsSync(resolved)) {
      res.status(404).json({ error: 'Example file not found' });
      return;
    }
    if (!fs.existsSync(FLOW_BIN)) {
      res.status(503).json({
        error: 'Release flowcode binary is not built yet (Rust/Cargo is required to build FLOW-CODE/target/release/flowcode).',
      });
      return;
    }
    if (commandRunning) {
      res.status(409).json({ error: 'Another benchmark or example is already running' });
      return;
    }
    commandRunning = true;
    try {
      const result = await execSafe(FLOW_BIN, [mode, resolved], FLOW_DIR, 8000);
      res.json({
        command: `flowcode ${mode} ${relPath}`,
        ...result,
      });
    } finally {
      commandRunning = false;
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FlowCode vs Rust Lab listening on http://0.0.0.0:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
