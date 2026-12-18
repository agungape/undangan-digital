import { spawn } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import net from 'node:net';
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

function isPortListening(port, host = '127.0.0.1') {
  return new Promise((resolvePromise) => {
    const socket = net.createConnection({ port, host });
    socket.setTimeout(350);
    socket.on('connect', () => {
      socket.destroy();
      resolvePromise(true);
    });
    socket.on('timeout', () => {
      socket.destroy();
      resolvePromise(false);
    });
    socket.on('error', () => {
      resolvePromise(false);
    });
  });
}

async function main() {
  const phpBin = findPhpExecutable();
  const viteBin = resolve(process.cwd(), 'node_modules/vite/bin/vite.js');
  const alreadyListening = await isPortListening(8088);

  let phpProc = null;
  if (alreadyListening) {
    console.log('[dev] Server PHP backend sudah aktif di http://127.0.0.1:8088 (menggunakan sesi aktif).');
  } else {
    console.log('[dev] Menyalakan PHP API server (terhubung MySQL lokal) di http://127.0.0.1:8088 ...');
    phpProc = spawn(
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
  }

  console.log('[dev] Menyalakan Vite dev server di http://localhost:5173 ...');
  const viteProc = spawn(process.execPath, [viteBin], {
    stdio: 'inherit',
  });

  let exiting = false;
  function shutdown(code = 0) {
    if (exiting) return;
    exiting = true;
    if (phpProc && !phpProc.killed) phpProc.kill();
    if (!viteProc.killed) viteProc.kill();
    process.exit(code);
  }

  if (phpProc) {
    phpProc.on('error', (err) => {
      console.warn('[dev] PHP gagal dijalankan (mode lokal browser aktif):', err.message);
    });
    phpProc.on('exit', (code) => {
      if (!exiting && code && code !== 0) {
        console.warn(`[dev] Server PHP berhenti dengan kode ${code}.`);
      }
    });
  }

  viteProc.on('error', (err) => {
    console.error('[dev] Gagal menjalankan Vite:', err.message);
    shutdown(1);
  });

  viteProc.on('exit', (code) => {
    if (!exiting) {
      shutdown(code ?? 0);
    }
  });

  process.on('SIGINT', () => shutdown(0));
  process.on('SIGTERM', () => shutdown(0));
}

void main();
