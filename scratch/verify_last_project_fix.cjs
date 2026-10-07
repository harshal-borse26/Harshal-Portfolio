const { spawn } = require('child_process');
const fs = require('fs');

async function verifyFix() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

  // 1. TEST DESKTOP (1440x950)
  const procDesktop = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9253',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1440,950'
  ]);
  await new Promise(r => setTimeout(r, 2000));

  try {
    const res = await fetch('http://127.0.0.1:9253/json/list');
    const tabs = await res.json();
    const ws = new WebSocket(tabs[0].webSocketDebuggerUrl);
    let id = 1;
    const callbacks = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (callbacks.has(m.id)) { callbacks.get(m.id)(m.result || m.error); callbacks.delete(m.id); } };
    const send = (m, p = {}) => new Promise(r => { const i = id++; callbacks.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
    await new Promise(r => ws.onopen = r);
    await send('Page.enable');
    await send('Page.navigate', { url: 'http://localhost:5173/' });
    await new Promise(r => setTimeout(r, 2500));

    const projTopRes = await send('Runtime.evaluate', {
      expression: 'document.getElementById("projects")?.getBoundingClientRect().top + window.scrollY',
      returnByValue: true
    });
    const base = projTopRes.result.value || 0;

    // Scroll directly to Card 4 fully settled
    await send('Runtime.evaluate', {
      expression: `window.scrollTo({ top: ${base + 1750}, behavior: "instant" });`
    });
    await new Promise(r => setTimeout(r, 800));

    const snapDesktop = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:\\Users\\harsh\\.gemini\\antigravity-ide\\brain\\9c51bf30-be44-401e-892c-e994242a7632\\fixed_desktop_card4.png', Buffer.from(snapDesktop.data, 'base64'));
    console.log('Saved fixed_desktop_card4.png');
    ws.close();
  } catch (err) {
    console.error('Desktop test error:', err);
  } finally {
    procDesktop.kill();
  }

  await new Promise(r => setTimeout(r, 1000));

  // 2. TEST MOBILE (390x844)
  const procMobile = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9254',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=390,844'
  ]);
  await new Promise(r => setTimeout(r, 2000));

  try {
    const res = await fetch('http://127.0.0.1:9254/json/list');
    const tabs = await res.json();
    const ws = new WebSocket(tabs[0].webSocketDebuggerUrl);
    let id = 1;
    const callbacks = new Map();
    ws.onmessage = e => { const m = JSON.parse(e.data); if (callbacks.has(m.id)) { callbacks.get(m.id)(m.result || m.error); callbacks.delete(m.id); } };
    const send = (m, p = {}) => new Promise(r => { const i = id++; callbacks.set(i, r); ws.send(JSON.stringify({ id: i, method: m, params: p })); });
    await new Promise(r => ws.onopen = r);
    await send('Page.enable');
    await send('Page.navigate', { url: 'http://localhost:5173/' });
    await new Promise(r => setTimeout(r, 2500));

    const projTopRes = await send('Runtime.evaluate', {
      expression: 'document.getElementById("projects")?.getBoundingClientRect().top + window.scrollY',
      returnByValue: true
    });
    const base = projTopRes.result.value || 0;

    // Scroll to Card 4 on mobile
    await send('Runtime.evaluate', {
      expression: `window.scrollTo({ top: ${base + 1200}, behavior: "instant" });`
    });
    await new Promise(r => setTimeout(r, 800));

    const snapMobile = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:\\Users\\harsh\\.gemini\\antigravity-ide\\brain\\9c51bf30-be44-401e-892c-e994242a7632\\fixed_mobile_card4.png', Buffer.from(snapMobile.data, 'base64'));
    console.log('Saved fixed_mobile_card4.png');
    ws.close();
  } catch (err) {
    console.error('Mobile test error:', err);
  } finally {
    procMobile.kill();
  }
}

verifyFix();
