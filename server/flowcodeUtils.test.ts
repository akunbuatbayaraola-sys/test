import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import fs from 'node:fs';
import {
  collectFiles,
  isPrivateSegment,
  parseBenchNamesFromCargoToml,
  parseBenchmarkOutput,
  safeResolveFlowPath,
} from './flowcodeUtils';

test('isPrivateSegment blocks secrets and certificates', () => {
  assert.equal(isPrivateSegment('.env'), true);
  assert.equal(isPrivateSegment('.env.local'), true);
  assert.equal(isPrivateSegment('credentials.json'), true);
  assert.equal(isPrivateSegment('server.pem'), true);
  assert.equal(isPrivateSegment('id_rsa'), true);
  assert.equal(isPrivateSegment('README.md'), false);
  assert.equal(isPrivateSegment('lexer.rs'), false);
});

test('safeResolveFlowPath rejects traversal and private paths and accepts valid FLOW-CODE files', () => {
  const flowDir = fs.realpathSync(path.resolve('FLOW-CODE'));
  assert.equal(safeResolveFlowPath(flowDir, '../package.json'), null);
  assert.equal(safeResolveFlowPath(flowDir, 'src/../../etc/passwd'), null);
  assert.equal(safeResolveFlowPath(flowDir, '.env'), null);
  assert.equal(safeResolveFlowPath(flowDir, 'src/lexer.rs\0.txt'), null);
  const resolved = safeResolveFlowPath(flowDir, 'Cargo.toml');
  assert.ok(resolved);
  assert.equal(resolved, path.join(flowDir, 'Cargo.toml'));
});

test('parseBenchNamesFromCargoToml extracts benchmark names', () => {
  const toml = fs.readFileSync(path.resolve('FLOW-CODE/Cargo.toml'), 'utf8');
  const benches = parseBenchNamesFromCargoToml(toml);
  assert.ok(benches.length >= 30);
  assert.ok(benches.includes('baseline'));
  assert.ok(benches.includes('vm_vs_interp'));
  assert.ok(benches.includes('native_x64'));
});

test('parseBenchmarkOutput parses vm_vs_interp and native_x64 output', () => {
  const vmSample = [
    'rows=128 | iterations=50 | artifact_bytes=1024 | compile=12.5 us | decode=4.2 us',
    'FlowCode VM: median 45.2 us/run | mean 46.8 us/run',
    'Rust baseline: median 3.1 us/run | mean 3.3 us/run',
  ].join('\n');
  const vmParsed = parseBenchmarkOutput('vm_vs_interp', vmSample);
  assert.equal(vmParsed.meta['rows=128 artifact'], '1024 bytes');
  assert.equal(vmParsed.metrics.length, 2);
  assert.equal(vmParsed.metrics[0].medianUs, 45.2);

  const nativeSample = [
    'FlowCode native compile: 120.5 us | ELF size: 4096 bytes',
    'Native process median/mean: 850.0/860.5 us/run',
    'Rust process median/mean: 900.2/910.1 us/run',
  ].join('\n');
  const nativeParsed = parseBenchmarkOutput('native_x64', nativeSample);
  assert.equal(nativeParsed.meta['ELF size'], '4096 bytes');
  assert.equal(nativeParsed.metrics.length, 2);
  assert.equal(nativeParsed.metrics[1].label, 'Rust process');
});

test('collectFiles indexes imported FLOW-CODE repository', () => {
  const files = collectFiles(path.resolve('FLOW-CODE'));
  assert.ok(files.some((f) => f.path === 'Cargo.toml' && f.category === 'root'));
  assert.ok(files.some((f) => f.path === 'src/lexer.rs' && f.category === 'src'));
  assert.ok(files.some((f) => f.category === 'examples' && f.ext === '.flow'));
  assert.ok(files.some((f) => f.path === 'doc/SURAT_WASIAT_PENERUS.md' && f.category === 'doc'));
});
