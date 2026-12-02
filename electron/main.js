// docker-panel — app desktop: sobe o servidor do painel em uma porta livre e abre numa janela.
const path = require('path');
const fs = require('fs');
const os = require('os');
const { app, BrowserWindow, Menu, shell, dialog } = require('electron');

const isMac = process.platform === 'darwin';

// Dados fora da pasta do app (no Flatpak /app é somente leitura).
process.env.PANEL_DATA_DIR ||= isMac
  ? app.getPath('userData')
  : path.join(process.env.XDG_DATA_HOME || path.join(os.homedir(), '.local', 'share'), 'docker-panel');

// No macOS, apps abertos pelo Finder recebem um PATH mínimo; o `docker` (usado pelo compose) fica fora dele.
if (isMac) {
  const extra = ['/usr/local/bin', '/opt/homebrew/bin', '/Applications/Docker.app/Contents/Resources/bin'];
  process.env.PATH = [...new Set([...(process.env.PATH || '').split(':').filter(Boolean), ...extra])].join(':');
}

// Socket do Docker: se o padrão do sistema não existir, tenta rootless, Docker Desktop, Colima e OrbStack.
function resolveDockerSocket() {
  if (process.env.DOCKER_HOST) return;
  if (fs.existsSync('/run/docker.sock') || fs.existsSync('/var/run/docker.sock')) return;
  const home = os.homedir();
  const candidates = [
    process.env.XDG_RUNTIME_DIR && path.join(process.env.XDG_RUNTIME_DIR, 'docker.sock'),
    path.join(home, '.docker', 'run', 'docker.sock'),
    path.join(home, '.colima', 'default', 'docker.sock'),
    path.join(home, '.orbstack', 'run', 'docker.sock'),
  ].filter(Boolean);
  const found = candidates.find((p) => fs.existsSync(p));
  if (found) process.env.DOCKER_HOST = `unix://${found}`;
}
resolveDockerSocket();

const { start } = require('../server');

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) app.quit();

let win = null;
let server = null;

function isLocal(url) {
  try { return ['127.0.0.1', 'localhost'].includes(new URL(url).hostname) && new URL(url).port === String(server.address().port); }
  catch { return false; }
}

async function createWindow() {
  let url;
  try {
    ({ url, server } = await start({ port: 0 }));
  } catch (e) {
    dialog.showErrorBox('Container Panel', `Não foi possível iniciar o painel:\n${e.message}`);
    return app.quit();
  }

  win = new BrowserWindow({
    width: 1280,
    height: 860,
    title: 'Container Panel',
    backgroundColor: '#0d1117',
    autoHideMenuBar: true,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });

  // Links para portas dos containers e projetos abrem no navegador do sistema.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  // Só http(s) vai para fora; outros esquemas (file:, smb:, ...) são ignorados.
  win.webContents.on('will-navigate', (e, target) => {
    if (isLocal(target)) return;
    e.preventDefault();
    if (/^https?:\/\//.test(target)) shell.openExternal(target);
  });

  win.loadURL(url);
}

app.on('second-instance', () => {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.focus();
});

app.whenReady().then(() => {
  if (!gotLock) return;
  // No macOS sem menu somem Cmd+C/V/Q; nos demais o painel não usa menu.
  Menu.setApplicationMenu(isMac
    ? Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'editMenu' }, { role: 'windowMenu' }])
    : null);
  return createWindow();
});

app.on('window-all-closed', () => app.quit());
app.on('will-quit', () => server?.close());
