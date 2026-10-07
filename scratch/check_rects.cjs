const { spawn } = require('child_process');

async function run() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const proc = spawn(chromePath, ['--headless=new', '--remote-debugging-port=9246', '--disable-gpu', '--no-sandbox', '--window-size=1440,1000']);
  await new Promise(r => setTimeout(r, 2000));
  const res = await fetch('http://127.0.0.1:9246/json/list');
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

  await send('Runtime.evaluate', { expression: 'document.getElementById("projects")?.scrollIntoView({ behavior: "instant", block: "start" });' });
  await new Promise(r => setTimeout(r, 500));

  const projTop = await send('Runtime.evaluate', {
    expression: 'document.getElementById("projects")?.getBoundingClientRect().top + window.scrollY',
    returnByValue: true
  });
  const base = projTop.result.value || 0;
  console.log('Projects base scrollY:', base);

  for (const delta of [0, 600, 1200, 1800, 2400]) {
    await send('Runtime.evaluate', { expression: `window.scrollTo({ top: ${base + delta}, behavior: "instant" });` });
    await new Promise(r => setTimeout(r, 400));
    const evaluated = await send('Runtime.evaluate', {
      expression: 'Array.from(document.querySelectorAll("article")).map((a, i) => { const r = a.getBoundingClientRect(); return { i, top: Math.round(r.top), bottom: Math.round(r.bottom), height: Math.round(r.height) }; })',
      returnByValue: true
    });
    console.log(`Scroll delta: ${delta}`, evaluated.result?.value);
  }


  ws.close();
  proc.kill();
}
run();
