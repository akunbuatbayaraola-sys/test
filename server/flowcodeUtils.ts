import fs from 'node:fs';
import path from 'node:path';

export const IGNORED_DIRS = new Set(['.git', 'dist', 'target', 'node_modules']);
export const PRIVATE_EXTENSIONS = new Set(['.der', '.key', '.p12', '.pfx', '.pem']);
export const ALLOWED_RUN_MODES = new Set(['run', 'check', 'lex', 'parse']);
export const MAX_FILE_BYTES = 300 * 1024;

export interface ParsedMetric {
  group: string;
  label: string;
  medianUs: number;
  meanUs?: number;
  note?: string;
}

export interface RepoFileEntry {
  path: string;
  size: number;
  category: string;
  ext: string;
}

export function isPrivateSegment(segment: string): boolean {
  const name = segment.toLowerCase();
  return (
    name.startsWith('.env') ||
    name === 'uploader.env' ||
    name === '.ssh' ||
    name === '.aws' ||
    name === 'id_rsa' ||
    name === 'id_ed25519' ||
    name === 'credentials.json' ||
    PRIVATE_EXTENSIONS.has(path.extname(name))
  );
}

export function safeResolveFlowPath(flowDir: string, relativePath: string): string | null {
  if (!relativePath || typeof relativePath !== 'string') return null;
  const cleaned = relativePath.replace(/^\/+/, '');
  if (!cleaned || cleaned.includes('\0')) return null;
  const segments = cleaned.split(/[\\/]+/);
  if (
    segments.some(
      (segment) =>
        !segment ||
        segment === '..' ||
        IGNORED_DIRS.has(segment) ||
        isPrivateSegment(segment),
    )
  ) {
    return null;
  }
  const resolved = path.resolve(flowDir, cleaned);
  if (!resolved.startsWith(flowDir + path.sep)) {
    return null;
  }
  if (!fs.existsSync(resolved)) return null;
  try {
    const canonical = fs.realpathSync(resolved);
    return canonical.startsWith(flowDir + path.sep) ? canonical : null;
  } catch {
    return null;
  }
}

export function parseBenchNamesFromCargoToml(raw: string): string[] {
  const names: string[] = [];
  const benchRegex = /\[\[bench\]\][\s\S]*?name\s*=\s*"([a-z0-9_]+)"/g;
  let match: RegExpExecArray | null;
  while ((match = benchRegex.exec(raw)) !== null) {
    names.push(match[1]);
  }
  return names;
}

export function parseBenchmarkOutput(
  name: string,
  stdout: string,
): { metrics: ParsedMetric[]; meta: Record<string, string> } {
  const metrics: ParsedMetric[] = [];
  const meta: Record<string, string> = {};
  const lines = stdout.split(/\r?\n/);

  if (name === 'vm_vs_interp') {
    let currentGroup = 'default';
    for (const line of lines) {
      const rowMatch = line.match(
        /^rows=(\d+)\s*\|\s*iterations=(\d+)\s*\|\s*artifact_bytes=(\d+)\s*\|\s*compile=([\d.]+)\s*us\s*\|\s*decode=([\d.]+)\s*us/,
      );
      if (rowMatch) {
        currentGroup = `rows=${rowMatch[1]}`;
        meta[`${currentGroup} artifact`] = `${rowMatch[3]} bytes`;
        meta[`${currentGroup} compile`] = `${rowMatch[4]} us`;
        meta[`${currentGroup} decode`] = `${rowMatch[5]} us`;
        meta[`${currentGroup} iterations`] = rowMatch[2];
        continue;
      }
      const m = line.match(/^([^:]+):\s*median\s+([\d.]+)\s*us\/run\s*\|\s*mean\s+([\d.]+)\s*us\/run/);
      if (m) {
        metrics.push({
          group: currentGroup,
          label: m[1].trim(),
          medianUs: Number(m[2]),
          meanUs: Number(m[3]),
        });
      }
    }
  } else if (name === 'native_x64') {
    for (const line of lines) {
      const compileMatch = line.match(
        /^FlowCode native compile:\s*([\d.]+)\s*us\s*\|\s*ELF size:\s*(\d+)\s*bytes/,
      );
      if (compileMatch) {
        meta['ELF compile'] = `${compileMatch[1]} us`;
        meta['ELF size'] = `${compileMatch[2]} bytes`;
      }
      const procMatch = line.match(
        /^(Native process|Rust process)\s+median\/mean:\s*([\d.]+)\/([\d.]+)\s*us\/run/,
      );
      if (procMatch) {
        metrics.push({
          group: 'sum(1..=50000) process',
          label: procMatch[1],
          medianUs: Number(procMatch[2]),
          meanUs: Number(procMatch[3]),
          note: 'Includes process startup',
        });
      }
    }
  } else if (name === 'baseline') {
    let group = 'pipeline';
    for (const line of lines) {
      if (line.startsWith('interpreter layout experiment')) {
        group = 'layout (rows=128)';
        continue;
      }
      const m = line.match(/^([^:]+):\s*median\s+([\d.]+)\s*us\/op\s*\|\s*mean\s+([\d.]+)\s*us\/op/);
      if (m) {
        metrics.push({
          group,
          label: m[1].trim(),
          medianUs: Number(m[2]),
          meanUs: Number(m[3]),
        });
      }
    }
  } else {
    for (const line of lines) {
      const m = line.match(
        /^([^:]+):\s*median\s+([\d.]+)\s*us(?:\/(?:run|op))?(?:\s*\|\s*mean\s+([\d.]+)\s*us(?:\/(?:run|op))?)?/,
      );
      if (m) {
        metrics.push({
          group: name,
          label: m[1].trim(),
          medianUs: Number(m[2]),
          meanUs: m[3] ? Number(m[3]) : undefined,
        });
      }
    }
  }

  return { metrics, meta };
}

export function collectFiles(baseDir: string, dir: string = baseDir): RepoFileEntry[] {
  if (!fs.existsSync(dir)) return [];
  const entries: RepoFileEntry[] = [];
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(item.name) || isPrivateSegment(item.name)) continue;
    const full = path.join(dir, item.name);
    if (item.isDirectory()) {
      entries.push(...collectFiles(baseDir, full));
    } else if (item.isFile()) {
      const rel = path.relative(baseDir, full).replace(/\\/g, '/');
      const top = rel.includes('/') ? rel.split('/')[0] : 'root';
      const stat = fs.statSync(full);
      entries.push({
        path: rel,
        size: stat.size,
        category: top,
        ext: path.extname(item.name).toLowerCase(),
      });
    }
  }
  return entries.sort((a, b) => a.path.localeCompare(b.path));
}
