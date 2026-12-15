const { app, BrowserWindow, shell, ipcMain, dialog, Tray, Menu, nativeImage } = require('electron');
const path = require('path');
const fs = require('fs');
const { execFile } = require('child_process');
const os = require('os');
const crypto = require('crypto');
let QRCode=null; try{ QRCode=require('qrcode'); }catch(e){}
const { startServer } = require('./server');
const DEFAULT_PORT = 8080;
let win, server, tray, ACTUAL_PORT = DEFAULT_PORT, quitting = false;

const alive = w => { try { return w && !w.isDestroyed(); } catch (e) { return false; } };

if (!app.requestSingleInstanceLock()) { app.quit(); }
else {
  function cfgFile() { return path.join(app.getPath('userData'), 'sultana-port.cfg'); }
  function wantedPort() {
    try { const v = parseInt(fs.readFileSync(cfgFile(), 'utf8').trim(), 10); if (v >= 1024 && v <= 65535) return v; } catch (e) {}
    return DEFAULT_PORT;
  }
  function tokenFile() { return path.join(app.getPath('userData'), 'sultana-token.cfg'); }
  function accessToken() {
    try { const t = fs.readFileSync(tokenFile(), 'utf8').trim(); if (/^[a-f0-9]{32}$/.test(t)) return t; } catch (e) {}
    const t = crypto.randomBytes(16).toString('hex');
    try { fs.writeFileSync(tokenFile(), t); } catch (e) {}
    return t;
  }
  let TOKEN = '';
  function url() { return `http://127.0.0.1:${ACTUAL_PORT}/`; }

  function openBrowser() {
    const C = [
      process.env['ProgramFiles'] && process.env['ProgramFiles'] + '\\Google\\Chrome\\Application\\chrome.exe',
      process.env['ProgramFiles(x86)'] && process.env['ProgramFiles(x86)'] + '\\Google\\Chrome\\Application\\chrome.exe',
      process.env['LOCALAPPDATA'] && process.env['LOCALAPPDATA'] + '\\Google\\Chrome\\Application\\chrome.exe'
    ].filter(Boolean);
    const chrome = C.find(p => { try { return fs.existsSync(p); } catch (e) { return false; } });
    if (chrome) { try { execFile(chrome, [url()]); return; } catch (e) {} }
    try { shell.openExternal(url()); } catch (e) {}
  }

  function showWindow() {
    if (alive(win)) { win.show(); win.focus(); return; }
    createWindow();
  }

  function createWindow() {
    win = new BrowserWindow({
      width: 560, height: 520, resizable: false, title: 'خادم السلطنة',
      icon: path.join(__dirname, 'icon.png'), autoHideMenuBar: true, show: false,
      webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
    });
    win.loadFile('host.html');
    win.once('ready-to-show', () => { if (alive(win)) win.show(); });
    win.on('close', (e) => { if (!quitting) { e.preventDefault(); if (alive(win)) win.hide(); } });
    win.on('closed', () => { win = null; });
  }

  async function listenWithFallback(opts, port) {
    for (let p = port; p <= port + 15; p++) {
      try { const s = await startServer(Object.assign({}, opts, { port: p })); ACTUAL_PORT = p; return s; }
      catch (e) { if (!(e && e.code === 'EADDRINUSE')) throw e; }
    }
    throw new Error('لا يوجد منفذ متاح قرب ' + port);
  }

  async function boot() {
    const dataFile = path.join(app.getPath('userData'), 'sultana-data.json');
    try {
      TOKEN = accessToken();
      server = await listenWithFallback({ appDir: __dirname, dataFile, host: '0.0.0.0', token: TOKEN }, wantedPort());
    } catch (e) {
      try { dialog.showErrorBox('السلطنة', 'تعذّر تشغيل الخادم: ' + (e && e.message || e)); } catch (_) {}
      app.quit(); return;
    }
    createWindow();
    try {
      tray = new Tray(nativeImage.createFromPath(path.join(__dirname, 'icon.png')));
      tray.setToolTip('السلطنة — الخادم يعمل');
      tray.setContextMenu(Menu.buildFromTemplate([
        { label: 'فتح في المتصفح', click: openBrowser },
        { label: 'إظهار لوحة الخادم', click: showWindow },
        { type: 'separator' },
        { label: 'إيقاف وإغلاق', click: () => { quitting = true; app.quit(); } }
      ]));
      tray.on('click', showWindow);
    } catch (e) {}
    openBrowser();
  }

  ipcMain.handle('open-browser', openBrowser);
  ipcMain.handle('get-info', () => ({ url: url(), port: ACTUAL_PORT, wanted: wantedPort() }));
  function lanIPs() {
    const out = [];
    try {
      const ifs = os.networkInterfaces();
      for (const name in ifs) for (const ni of ifs[name]) {
        if (ni.family === 'IPv4' && !ni.internal) out.push(ni.address);
      }
    } catch (e) {}
    return out;
  }
  ipcMain.handle('get-lan', async () => {
    const ips = lanIPs();
    const urls = ips.map(ip => `http://${ip}:${ACTUAL_PORT}/?t=${TOKEN}`);
    let qr = '';
    if (QRCode && urls[0]) { try { qr = await QRCode.toDataURL(urls[0], { margin: 1, width: 240 }); } catch (e) {} }
    return { urls, qr, port: ACTUAL_PORT };
  });
  ipcMain.handle('reset-token', () => {
    try { fs.unlinkSync(tokenFile()); } catch (e) {}
    quitting = true; app.relaunch(); app.exit(0); return { ok: true };
  });
  ipcMain.handle('hide', () => { if (alive(win)) win.hide(); });
  ipcMain.handle('quit', () => { quitting = true; app.quit(); });
  ipcMain.handle('set-port', (_e, p) => {
    p = parseInt(p, 10);
    if (!(p >= 1024 && p <= 65535)) return { ok: false, msg: 'الرقم يجب أن يكون بين 1024 و65535' };
    try { fs.writeFileSync(cfgFile(), String(p)); } catch (e) { return { ok: false, msg: 'تعذّر الحفظ' }; }
    quitting = true; app.relaunch(); app.exit(0); return { ok: true };
  });

  app.on('second-instance', () => { showWindow(); openBrowser(); });
  app.whenReady().then(boot);
  app.on('window-all-closed', () => {});
  app.on('before-quit', () => { quitting = true; try { server && server.close(); } catch (e) {} });
  process.on('uncaughtException', (e) => { try { console.error(e); } catch (_) {} });
}
