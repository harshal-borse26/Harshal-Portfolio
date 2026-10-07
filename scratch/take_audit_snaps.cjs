const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

async function audit() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const proc = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9370',
    '--remote-allow-origins=*',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1440,900'
  ]);

  console.log('Chrome spawned, waiting 2s...');
  await new Promise(r => setTimeout(r, 2000));

  try {
    const res = await fetch('http://127.0.0.1:9370/json/list');
    const tabs = await res.json();
    const pageTab = tabs.find(t => t.type === 'page');
    if (!pageTab) throw new Error('No page tab found!');
    console.log('Connecting to page tab:', pageTab.title, pageTab.url);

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
    console.log('Navigated, waiting 2.5s for fonts & assets...');
    await new Promise(r => setTimeout(r, 2500));

    const outDir = 'C:\\Users\\harsh\\.gemini\\antigravity-ide\\brain\\9c51bf30-be44-401e-892c-e994242a7632';

    // 1. Desktop: Scroll to projects header
    await send('Runtime.evaluate', {
      expression: `document.getElementById('projects')?.scrollIntoView({ behavior: 'instant' });`
    });
    await new Promise(r => setTimeout(r, 800));
    const snap1 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'audit_desktop_header_card1.png'), Buffer.from(snap1.data, 'base64'));
    console.log('Saved audit_desktop_header_card1.png');

    // 2. Desktop: Scroll to ApplyTogether
    await send('Runtime.evaluate', {
      expression: `window.scrollBy({ top: 600, behavior: 'instant' });`
    });
    await new Promise(r => setTimeout(r, 800));
    const snap2 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'audit_desktop_applytogether.png'), Buffer.from(snap2.data, 'base64'));
    console.log('Saved audit_desktop_applytogether.png');

    // 3. Desktop: Scroll to Card 4 & transition
    await send('Runtime.evaluate', {
      expression: `window.scrollBy({ top: 1300, behavior: 'instant' });`
    });
    await new Promise(r => setTimeout(r, 800));
    const snap3 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'audit_desktop_card4_skills.png'), Buffer.from(snap3.data, 'base64'));
    console.log('Saved audit_desktop_card4_skills.png');

    // 4. Mobile 390x844
    await send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true
    });
    await send('Runtime.evaluate', {
      expression: `document.getElementById('projects')?.scrollIntoView({ behavior: 'instant' });`
    });
    await new Promise(r => setTimeout(r, 800));
    const snap4 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'audit_mobile_header_card1.png'), Buffer.from(snap4.data, 'base64'));
    console.log('Saved audit_mobile_header_card1.png');

    // Mobile scroll to ApplyTogether
    await send('Runtime.evaluate', {
      expression: `window.scrollBy({ top: 720, behavior: 'instant' });`
    });
    await new Promise(r => setTimeout(r, 800));
    const snap5 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'audit_mobile_card2_applytogether.png'), Buffer.from(snap5.data, 'base64'));
    console.log('Saved audit_mobile_card2_applytogether.png');

    console.log('AUDIT COMPLETED SUCCESSFULLY!');
    ws.close();
  } catch (err) {
    console.error('Audit failed:', err);
  } finally {
    proc.kill();
  }
}

audit();
