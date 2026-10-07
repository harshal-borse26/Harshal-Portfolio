const { spawn } = require('child_process');
const fs = require('fs');

async function testIncrementalScroll() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const proc = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9248',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1440,1000'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const res = await fetch('http://127.0.0.1:9248/json/list');
    const tabs = await res.json();
    const pageTab = tabs.find(t => t.type === 'page') || tabs[0];
    const ws = new WebSocket(pageTab.webSocketDebuggerUrl);
    let id = 1;
    const callbacks = new Map();
    ws.onmessage = (e) => {
      const msg = JSON.parse(e.data);
      if (callbacks.has(msg.id)) {
        callbacks.get(msg.id)(msg.result || msg.error);
        callbacks.delete(msg.id);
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

    // Scroll to projects
    await send('Runtime.evaluate', {
      expression: 'document.getElementById("projects")?.scrollIntoView({ behavior: "instant", block: "start" });'
    });
    await new Promise(r => setTimeout(r, 800));

    // Incremental scroll positions
    // 0: bookstore in view
    // 600: applytogether sticks over bookstore
    // 1200: ecoaudit sticks over applytogether
    // 1800: facial emotion sticks over ecoaudit (all 4 stacked!)
    const projTopRes = await send('Runtime.evaluate', {
      expression: 'document.getElementById("projects")?.getBoundingClientRect().top + window.scrollY',
      returnByValue: true
    });
    const base = projTopRes.result.value || 0;

    const offsets = [
      { name: 'desktop_card4_final', scroll: 2400 },
    ];

    for (const step of offsets) {
      await send('Runtime.evaluate', {
        expression: `window.scrollTo({ top: ${base + step.scroll}, behavior: "instant" });`
      });
      await new Promise(r => setTimeout(r, 700));
      const snap = await send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(`C:\\Users\\harsh\\.gemini\\antigravity-ide\\brain\\9c51bf30-be44-401e-892c-e994242a7632\\${step.name}.png`, Buffer.from(snap.data, 'base64'));
      console.log(`Saved ${step.name}.png at scroll ${base + step.scroll}`);
    }

    // Now test mobile emulation
    await send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true
    });
    await new Promise(r => setTimeout(r, 500));

    await send('Runtime.evaluate', {
      expression: `window.scrollTo({ top: ${base + 2100}, behavior: "instant" });`
    });
    await new Promise(r => setTimeout(r, 800));

    const snapMobile = await send('Page.captureScreenshot', { format: 'png' });

    fs.writeFileSync('C:\\Users\\harsh\\.gemini\\antigravity-ide\\brain\\9c51bf30-be44-401e-892c-e994242a7632\\mobile_card4_final.png', Buffer.from(snapMobile.data, 'base64'));
    console.log('Saved mobile_card4_final.png');



    ws.close();
  } catch (err) {
    console.error('Test error:', err);
  } finally {
    proc.kill();
  }
}

testIncrementalScroll();
