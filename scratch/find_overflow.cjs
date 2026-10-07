const { spawn } = require('child_process');

async function findOverflow() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const proc = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9495',
    '--remote-allow-origins=*',
    '--disable-gpu',
    '--no-sandbox'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const res = await fetch('http://127.0.0.1:9495/json/list');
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
    await send('Emulation.setDeviceMetricsOverride', {
      width: 768,
      height: 1024,
      deviceScaleFactor: 2,
      mobile: false
    });
    await send('Page.navigate', { url: 'http://localhost:5173/' });
    await new Promise(r => setTimeout(r, 2000));

    const badElements = await send('Runtime.evaluate', {
      expression: `(() => {
        const docW = window.innerWidth;
        const all = document.querySelectorAll('*');
        const overflowing = [];
        all.forEach(el => {
          const rect = el.getBoundingClientRect();
          if (rect.right > docW + 2) {
            overflowing.push({
              tag: el.tagName,
              id: el.id,
              className: el.className ? String(el.className).slice(0, 80) : '',
              right: rect.right,
              diff: rect.right - docW
            });
          }
        });
        return overflowing.slice(0, 10);
      })()`,
      returnByValue: true
    });

    console.log('Overflowing elements at 768px:', JSON.stringify(badElements.result.value, null, 2));
    ws.close();
  } catch (e) {
    console.error(e);
  } finally {
    proc.kill();
  }
}

findOverflow();
