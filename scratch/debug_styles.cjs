const { spawn } = require('child_process');
const fs = require('fs');

async function debugStyles() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const proc = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9445',
    '--remote-allow-origins=*',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1440,900'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const res = await fetch('http://127.0.0.1:9445/json/list');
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

    // Scroll to 3630
    await send('Runtime.evaluate', {
      expression: `window.scrollTo({ top: 3630, behavior: 'instant' });`
    });
    await new Promise(r => setTimeout(r, 500));

    const debugInfo = await send('Runtime.evaluate', {
      expression: `(() => {
        const wrappers = Array.from(document.querySelectorAll('#projects > div > div:nth-child(2) > div'));
        return wrappers.map((w, idx) => {
          const style = window.getComputedStyle(w);
          const rect = w.getBoundingClientRect();
          return {
            idx,
            position: style.position,
            top: style.top,
            zIndex: style.zIndex,
            rectTop: rect.top,
            rectHeight: rect.height,
            parentRectTop: w.parentElement.getBoundingClientRect().top,
            parentRectBottom: w.parentElement.getBoundingClientRect().bottom
          };
        });
      })()`,
      returnByValue: true
    });

    console.log('Debug info:', JSON.stringify(debugInfo.result.value, null, 2));
    ws.close();
  } catch (e) {
    console.error('Error:', e);
  } finally {
    proc.kill();
  }
}

debugStyles();
