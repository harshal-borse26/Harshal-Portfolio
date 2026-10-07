const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

async function verify() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const tmpDir = path.join(os.tmpdir(), 'chrome-test-' + Date.now());
  const proc = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9260',
    `--user-data-dir=${tmpDir}`,
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1440,950'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const res = await fetch('http://127.0.0.1:9260/json/list');
    const tabs = await res.json();
    const ws = new WebSocket(tabs[0].webSocketDebuggerUrl);
    let id = 1;
    const callbacks = new Map();
    ws.onmessage = e => {
      const m = JSON.parse(e.data);
      if (callbacks.has(m.id)) {
        callbacks.get(m.id)(m.result || m.error);
        callbacks.delete(m.id);
      }
    };
    const send = (m, p = {}) => new Promise(r => {
      const i = id++;
      callbacks.set(i, r);
      ws.send(JSON.stringify({ id: i, method: m, params: p }));
    });
    await new Promise(r => ws.onopen = r);
    await send('Page.enable');
    await send('Page.navigate', { url: 'http://localhost:5173/' });
    await new Promise(r => setTimeout(r, 2500));

    const projTopRes = await send('Runtime.evaluate', {
      expression: 'document.getElementById("projects")?.getBoundingClientRect().top + window.scrollY',
      returnByValue: true
    });
    const base = projTopRes.result.value || 0;

    // 1. Desktop: Scroll so Card 4 is fully in view
    await send('Runtime.evaluate', {
      expression: `window.scrollTo({ top: ${base + 1700}, behavior: "instant" });`
    });
    await new Promise(r => setTimeout(r, 800));

    const snapD = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:\\Users\\harsh\\.gemini\\antigravity-ide\\brain\\9c51bf30-be44-401e-892c-e994242a7632\\fixed_desktop_card4.png', Buffer.from(snapD.data, 'base64'));
    console.log('Saved fixed_desktop_card4.png');

    // 2. Mobile Viewport Resize
    await send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true
    });
    await new Promise(r => setTimeout(r, 600));

    // Scroll to Card 4 on mobile
    await send('Runtime.evaluate', {
      expression: `window.scrollTo({ top: ${base + 1100}, behavior: "instant" });`
    });
    await new Promise(r => setTimeout(r, 800));

    const snapM = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:\\Users\\harsh\\.gemini\\antigravity-ide\\brain\\9c51bf30-be44-401e-892c-e994242a7632\\fixed_mobile_card4.png', Buffer.from(snapM.data, 'base64'));
    console.log('Saved fixed_mobile_card4.png');

    ws.close();
  } catch (e) {
    console.error('Error:', e);
  } finally {
    proc.kill();
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
  }
}

verify();
