const { spawn } = require('child_process');
const fs = require('fs');

async function testCalc() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const proc = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9455',
    '--remote-allow-origins=*',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1440,900'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const res = await fetch('http://127.0.0.1:9455/json/list');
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

    // Scroll through various positions and check wrapper tops
    const results = [];
    for (let scroll = 1800; scroll <= 3600; scroll += 300) {
      await send('Runtime.evaluate', {
        expression: `window.scrollTo({ top: ${scroll}, behavior: 'instant' });`
      });
      await new Promise(r => setTimeout(r, 100));

      const r = await send('Runtime.evaluate', {
        expression: `(() => {
          const cards = Array.from(document.querySelectorAll('#projects article'));
          return {
            scroll: window.scrollY,
            tops: cards.map(c => Math.round(c.getBoundingClientRect().top))
          };
        })()`,
        returnByValue: true
      });
      results.push(r.result.value);
    }

    console.log('Scroll progression:', JSON.stringify(results, null, 2));
    ws.close();
  } catch (e) {
    console.error('Error:', e);
  } finally {
    proc.kill();
  }
}

testCalc();
