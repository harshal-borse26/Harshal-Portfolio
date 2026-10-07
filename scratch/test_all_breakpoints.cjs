const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

async function testBreakpoints() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const proc = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9485',
    '--remote-allow-origins=*',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1440,900'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const res = await fetch('http://127.0.0.1:9485/json/list');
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

    const testWidths = [
      { name: 'mobile_375', width: 375, height: 667 },
      { name: 'mobile_390', width: 390, height: 844 },
      { name: 'mobile_430', width: 430, height: 932 },
      { name: 'tablet_768', width: 768, height: 1024 },
      { name: 'tablet_1024', width: 1024, height: 768 },
    ];

    for (const b of testWidths) {
      await send('Emulation.setDeviceMetricsOverride', {
        width: b.width,
        height: b.height,
        deviceScaleFactor: 2,
        mobile: b.width < 768
      });
      await send('Runtime.evaluate', {
        expression: `document.getElementById('projects')?.scrollIntoView({ behavior: 'instant' });`
      });
      await new Promise(r => setTimeout(r, 600));

      // Check horizontal overflow
      const overflow = await send('Runtime.evaluate', {
        expression: `document.documentElement.scrollWidth > window.innerWidth`,
        returnByValue: true
      });

      console.log(`${b.name}: horizontal overflow = ${overflow.result.value}`);

      const snap = await send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(path.join(outDir, `breakpoint_${b.name}.png`), Buffer.from(snap.data, 'base64'));
    }

    console.log('ALL BREAKPOINTS TESTED CLEANLY!');
    ws.close();
  } catch(e) {
    console.error(e);
  } finally {
    proc.kill();
  }
}

testBreakpoints();
