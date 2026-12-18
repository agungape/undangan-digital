import { spawn } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

function findPhpExecutable() {
  const laragonPhpRoot = 'C:\\laragon\\bin\\php';
  if (existsSync(laragonPhpRoot)) {
    const dirs = readdirSync(laragonPhpRoot, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort()
      .reverse();
    for (const dir of dirs) {
      const candidate = resolve(laragonPhpRoot, dir, 'php.exe');
      if (existsSync(candidate)) {
        return candidate;
      }
    }
  }
  return 'php';
}

const phpBin = findPhpExecutable();
const viteBin = resolve(process.cwd(), 'node_modules/vite/bin/vite.js');

console.log('[dev:local] Menyalakan PHP API server di http://127.0.0.1:8088 ...');
const phpProc = spawn(
  phpBin,
  [
    '-d',
    'upload_max_filesize=20M',
    '-d',
    'post_max_size=24M',
    '-S',
    '127.0.0.1:8088',
    '-t',
    'public',
  ],
  {
    stdio: 'inherit',
  }
);

console.log('[dev:local] Menyalakan Vite dev server di http://localhost:5173 ...');
const viteProc = spawn(process.execPath, [viteBin], {
  stdio: 'inherit',
});

let exiting = false;
function shutdown(code = 0) {
  if (exiting) return;
  exiting = true;
  if (!phpProc.killed) phpProc.kill();
  if (!viteProc.killed) viteProc.kill();
  process.exit(code);
}

phpProc.on('error', (err) => {
  console.error('[dev:local] Gagal menjalankan PHP:', err.message);
  shutdown(1);
});

viteProc.on('error', (err) => {
  console.error('[dev:local] Gagal menjalankan Vite:', err.message);
  shutdown(1);
});

phpProc.on('exit', (code) => {
  if (!exiting) {
    console.error(`[dev:local] Server PHP berhenti (kode ${code ?? 0}).`);
    shutdown(code ?? 1);
  }
});

viteProc.on('exit', (code) => {
  if (!exiting) {
    shutdown(code ?? 0);
  }
});

process.on('SIGINT', () => shutdown(0));
process.on('SIGTERM', () => shutdown(0));
