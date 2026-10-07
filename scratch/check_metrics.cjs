const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

async function check() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const proc = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9380',
    '--remote-allow-origins=*',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1440,900'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const res = await fetch('http://127.0.0.1:9380/json/list');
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

    const outDir = 'C:\\Users\\harsh\\.gemini\\antigravity-ide\\brain\\9c51bf30-be44-401e-892c-e994242a7632';

    const info = await send('Runtime.evaluate', {
      expression: `(() => {
        const proj = document.getElementById('projects');
        const cards = Array.from(proj.querySelectorAll('article'));
        const lastCard = cards[cards.length - 1];
        const nextSec = proj.nextElementSibling;
        const lastCardRect = lastCard.getBoundingClientRect();
        const projRect = proj.getBoundingClientRect();
        const nextRect = nextSec ? nextSec.getBoundingClientRect() : null;

        return {
          projOffsetHeight: proj.offsetHeight,
          lastCardBottomRelative: lastCardRect.bottom - projRect.top,
          gapBetweenLastCardAndNextSection: nextRect ? (nextRect.top - lastCardRect.bottom) : null,
          scrollPositionForCard4Bottom: lastCardRect.top + window.scrollY - 200
        };
      })()`,
      returnByValue: true
    });

    console.log('Boundary Info:', JSON.stringify(info.result.value, null, 2));

    // Scroll so card 4 and next section are both in viewport
    const scrollY = info.result.value.scrollPositionForCard4Bottom;
    await send('Runtime.evaluate', {
      expression: `window.scrollTo({ top: ${scrollY}, behavior: 'instant' });`
    });
    await new Promise(r => setTimeout(r, 800));

    const snapEnd = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'audit_card4_and_skills_transition.png'), Buffer.from(snapEnd.data, 'base64'));
    console.log('Saved audit_card4_and_skills_transition.png');

    ws.close();
  } catch (err) {
    console.error('Error:', err);
  } finally {
    proc.kill();
  }
}

check();
