const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

async function testStack() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const proc = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9410',
    '--remote-allow-origins=*',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1440,900'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const res = await fetch('http://127.0.0.1:9410/json/list');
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

    // Get positions
    const pos = await send('Runtime.evaluate', {
      expression: `(() => {
        const proj = document.getElementById('projects');
        const cards = Array.from(proj.querySelectorAll('article'));
        return {
          projTop: proj.getBoundingClientRect().top + window.scrollY,
          projHeight: proj.offsetHeight,
          cardTops: cards.map(c => c.getBoundingClientRect().top + window.scrollY),
          cardHeights: cards.map(c => c.offsetHeight)
        };
      })()`,
      returnByValue: true
    });
    console.log('Position Data:', JSON.stringify(pos.result.value, null, 2));

    ws.close();
  } catch (err) {
    console.error('Test error:', err);
  } finally {
    proc.kill();
  }
}

testStack();
