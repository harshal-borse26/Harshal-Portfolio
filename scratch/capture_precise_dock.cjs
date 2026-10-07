const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

async function capture() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const proc = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9470',
    '--remote-allow-origins=*',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1440,900'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const res = await fetch('http://127.0.0.1:9470/json/list');
    const tabs = await res.json();
    const pageTab = tabs.find(t => t.type === 'page');
    const ws = new WebSocket(pageTab.webSocketDebuggerUrl);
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

    const outDir = 'C:\\Users\\harsh\\.gemini\\antigravity-ide\\brain\\9c51bf30-be44-401e-892c-e994242a7632';

    // Capture at scroll 3500 (Card 3 approaching)
    await send('Runtime.evaluate', { expression: `window.scrollTo({ top: 3500, behavior: 'instant' });` });
    await new Promise(r => setTimeout(r, 600));
    const s1 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'deck_dock_scroll_3500.png'), Buffer.from(s1.data, 'base64'));

    // Capture at scroll 3620 (Card 3 docked)
    await send('Runtime.evaluate', { expression: `window.scrollTo({ top: 3620, behavior: 'instant' });` });
    await new Promise(r => setTimeout(r, 600));
    const s2 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'deck_dock_scroll_3620.png'), Buffer.from(s2.data, 'base64'));

    console.log('Saved 3500 and 3620 screenshots');
    ws.close();
  } catch(e) {
    console.error(e);
  } finally {
    proc.kill();
  }
}

capture();
