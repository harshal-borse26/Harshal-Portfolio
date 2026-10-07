const { spawn } = require('child_process');
const fs = require('fs');

async function testDocked() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  console.log('Spawning Chrome on port 9288...');
  const proc = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9288',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1440,950'
  ]);

  await new Promise(r => setTimeout(r, 2000));
  console.log('Connecting to Chrome...');

  try {
    const res = await fetch('http://127.0.0.1:9288/json/list');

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

    // 1. Desktop: Scroll until Card 4 is fully docked at its sticky top
    // Let's test scroll offsets 1800, 2100, 2400 to see where Card 4 docks
    for (const delta of [2000, 2400]) {
      await send('Runtime.evaluate', {
        expression: `window.scrollTo({ top: ${base + delta}, behavior: "instant" });`
      });
      await new Promise(r => setTimeout(r, 700));
      const snap = await send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(`C:\\Users\\harsh\\.gemini\\antigravity-ide\\brain\\9c51bf30-be44-401e-892c-e994242a7632\\card4_docked_desktop_${delta}.png`, Buffer.from(snap.data, 'base64'));
      console.log(`Saved card4_docked_desktop_${delta}.png`);
    }

    // 2. Mobile Viewport Resize
    await send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true
    });
    await new Promise(r => setTimeout(r, 500));

    // Mobile scroll to Card 4
    for (const delta of [1500, 1800]) {
      await send('Runtime.evaluate', {
        expression: `window.scrollTo({ top: ${base + delta}, behavior: "instant" });`
      });
      await new Promise(r => setTimeout(r, 700));
      const snap = await send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(`C:\\Users\\harsh\\.gemini\\antigravity-ide\\brain\\9c51bf30-be44-401e-892c-e994242a7632\\card4_docked_mobile_${delta}.png`, Buffer.from(snap.data, 'base64'));
      console.log(`Saved card4_docked_mobile_${delta}.png`);
    }

    ws.close();
  } catch (err) {
    console.error('Test error:', err);
  } finally {
    proc.kill();
  }
}

testDocked();
