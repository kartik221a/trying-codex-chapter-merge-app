import { app, BrowserWindow, ipcMain, shell } from 'electron';
import path from 'node:path';
import { spawn } from 'node:child_process';
import Store from 'electron-store';

const store = new Store({ name: 'kdp-formatter' });
const isDev = !app.isPackaged;

function resolvePythonCommand(): { command: string; args: string[] } {
  if (!isDev) {
    const exePath = path.join(process.resourcesPath, 'python', 'kdp-processor.exe');
    return { command: exePath, args: [] };
  }

  const scriptPath = path.join(app.getAppPath(), 'python', 'processor.py');
  return { command: process.env.PYTHON_BIN || 'python', args: [scriptPath] };
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1400,
    height: 920,
    minWidth: 1100,
    minHeight: 720,
    titleBarStyle: 'hiddenInset',
    backgroundColor: '#090b10',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      sandbox: false,
    },
  });

  if (isDev) {
    void win.loadURL('http://localhost:3000');
  } else {
    void win.loadFile(path.join(app.getAppPath(), '.next', 'standalone', 'index.html'));
  }
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

ipcMain.handle('prefs:get', () => store.store);
ipcMain.handle('prefs:set', (_evt, patch: Record<string, unknown>) => {
  Object.entries(patch).forEach(([key, value]) => store.set(key, value));
  return store.store;
});
ipcMain.handle('output:open', (_evt, targetPath: string) => shell.openPath(targetPath));

ipcMain.handle('process:book', async (event, payload) => {
  const runtime = resolvePythonCommand();

  return await new Promise<{ outputPath: string }>((resolve, reject) => {
    const child = spawn(runtime.command, runtime.args, {
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    let resolved = false;

    child.stdout.on('data', (chunk: Buffer) => {
      const text = chunk.toString();
      text
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .forEach((line) => {
          if (line.startsWith('PROGRESS:')) {
            event.sender.send('progress', line.replace('PROGRESS:', '').trim());
          }
          if (line.startsWith('RESULT:')) {
            resolved = true;
            resolve({ outputPath: line.replace('RESULT:', '').trim() });
          }
        });
    });

    child.stderr.on('data', (chunk: Buffer) => {
      const text = chunk.toString();
      event.sender.send('progress', `Engine: ${text.trim()}`);
    });

    child.on('error', (err) => reject(err));
    child.on('close', (code) => {
      if (!resolved && code !== 0) {
        reject(new Error(`Processor exited with code ${code}`));
      }
    });

    child.stdin.write(JSON.stringify(payload));
    child.stdin.end();
  });
});
