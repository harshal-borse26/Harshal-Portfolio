const { spawn } = require('child_process');

async function testSticky() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const proc = spawn(chromePath, ['--headless=new', '--remote-debugging-port=9230', '--disable-gpu', '--no-sandbox']);
  await new Promise(r => setTimeout(r, 2000));
  const res = await fetch('http://127.0.0.1:9230/json/list');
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

  for (const sec of ['about', 'projects', 'skills', 'journey', 'contact']) {
    await send('Runtime.evaluate', {
      expression: `document.getElementById("${sec}").scrollIntoView();`
    });
    await new Promise(r => setTimeout(r, 500));
    const result = await send('Runtime.evaluate', {
      expression: '(() => { const c = document.querySelector("#constellation-canvas"); const r = c?.getBoundingClientRect(); const s = window.getComputedStyle(c?.parentElement); return { sec: "' + sec + '", top: r?.top, bottom: r?.bottom, height: r?.height, opacity: s?.opacity, windowH: window.innerHeight }; })()',
      returnByValue: true
    });
    console.log('Canvas rect at', sec, ':', result.result.value);
  }

  ws.close();
  proc.kill();
  process.exit(0);
}

testSticky();
