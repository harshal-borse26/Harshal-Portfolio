const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

async function audit() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const tmpDir = path.join(os.tmpdir(), 'chrome-audit-' + Date.now());
  const proc = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9277',
    `--user-data-dir=${tmpDir}`,
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1440,900'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const res = await fetch('http://127.0.0.1:9277/json/list');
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
    await new Promise(r => setTimeout(r, 3000));

    const outDir = 'C:\\Users\\harsh\\.gemini\\antigravity-ide\\brain\\9c51bf30-be44-401e-892c-e994242a7632';

    // 1. Scroll directly to projects header
    await send('Runtime.evaluate', {
      expression: `document.getElementById('projects')?.scrollIntoView({ behavior: 'instant' });`
    });
    await new Promise(r => setTimeout(r, 600));

    const snapHeader = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'audit_desktop_header_and_card1.png'), Buffer.from(snapHeader.data, 'base64'));
    console.log('Saved audit_desktop_header_and_card1.png');

    // 2. Scroll to Project 2 (ApplyTogether)
    await send('Runtime.evaluate', {
      expression: `window.scrollBy({ top: 700, behavior: 'instant' });`
    });
    await new Promise(r => setTimeout(r, 600));

    const snapCard2 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'audit_desktop_card2.png'), Buffer.from(snapCard2.data, 'base64'));
    console.log('Saved audit_desktop_card2.png');

    // 3. Scroll to Project 4 & end
    await send('Runtime.evaluate', {
      expression: `window.scrollBy({ top: 1400, behavior: 'instant' });`
    });
    await new Promise(r => setTimeout(r, 600));

    const snapEnd = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'audit_desktop_card4_skills.png'), Buffer.from(snapEnd.data, 'base64'));
    console.log('Saved audit_desktop_card4_skills.png');

    // 4. Mobile Viewport 390x844
    await send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true
    });
    await send('Runtime.evaluate', {
      expression: `document.getElementById('projects')?.scrollIntoView({ behavior: 'instant' });`
    });
    await new Promise(r => setTimeout(r, 600));

    const snapMob1 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'audit_mobile_header_card1.png'), Buffer.from(snapMob1.data, 'base64'));
    console.log('Saved audit_mobile_header_card1.png');

    // Mobile scroll to ApplyTogether
    await send('Runtime.evaluate', {
      expression: `window.scrollBy({ top: 800, behavior: 'instant' });`
    });
    await new Promise(r => setTimeout(r, 600));
    const snapMob2 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'audit_mobile_card2.png'), Buffer.from(snapMob2.data, 'base64'));
    console.log('Saved audit_mobile_card2.png');

    console.log('SUCCESS: All screenshots captured');
    ws.close();
  } catch (err) {
    console.error('Audit error:', err);
  } finally {
    proc.kill();
  }
}

audit();
