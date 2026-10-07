const { spawn } = require('child_process');

async function testModal() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const proc = spawn(chromePath, ['--headless=new', '--remote-debugging-port=9233', '--disable-gpu', '--no-sandbox']);
  await new Promise(r => setTimeout(r, 2000));
  const res = await fetch('http://127.0.0.1:9233/json/list');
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
  await new Promise(r => setTimeout(r, 3000));

  await send('Runtime.evaluate', {
    expression: 'document.getElementById("projects")?.scrollIntoView();'
  });
  await new Promise(r => setTimeout(r, 1000));

  // Click Details button on first card
  const clickRes = await send('Runtime.evaluate', {
    expression: '(() => { const btn = document.querySelector("#projects button"); if (btn) { btn.click(); return "clicked"; } return "not found"; })()',
    returnByValue: true
  });
  console.log('Button click result:', clickRes.result.value);

  await new Promise(r => setTimeout(r, 1200));

  // Check if modal opened
  const modalCheck = await send('Runtime.evaluate', {
    expression: '(() => { const modal = document.querySelector("[role=\'dialog\']") || document.querySelector(".fixed.inset-0.z-50"); return !!modal; })()',
    returnByValue: true
  });
  console.log('Modal visible:', modalCheck.result.value);

  ws.close();
  proc.kill();
  process.exit(0);
}

testModal();
