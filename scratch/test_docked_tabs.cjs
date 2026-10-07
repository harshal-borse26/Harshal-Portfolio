const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

async function testDocked() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const proc = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9435',
    '--remote-allow-origins=*',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1440,900'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const res = await fetch('http://127.0.0.1:9435/json/list');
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

    // Get the exact scroll position where Card 4 reaches its sticky top
    const card4StickyScroll = await send('Runtime.evaluate', {
      expression: `(() => {
        const proj = document.getElementById('projects');
        const cards = Array.from(proj.querySelectorAll('article'));
        const card4 = cards[3];
        const card4Rect = card4.getBoundingClientRect();
        // card 4 sticky top is calc(5.25rem + 102px) = 186px
        // When card 4 top reaches 186px:
        return card4Rect.top + window.scrollY - 186;
      })()`,
      returnByValue: true
    });

    const targetScroll = card4StickyScroll.result.value;
    console.log('Target scroll for Card 4 fully docked:', targetScroll);

    await send('Runtime.evaluate', {
      expression: `window.scrollTo({ top: ${targetScroll}, behavior: 'instant' });`
    });
    await new Promise(r => setTimeout(r, 800));

    const snapDocked = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'stack_all_4_cards_docked.png'), Buffer.from(snapDocked.data, 'base64'));
    console.log('Saved stack_all_4_cards_docked.png');

    // Also get boundingClientRect of all 4 cards at this moment
    const rects = await send('Runtime.evaluate', {
      expression: `(() => {
        const cards = Array.from(document.querySelectorAll('#projects article'));
        return cards.map((c, i) => ({
          cardIndex: i,
          top: c.getBoundingClientRect().top,
          bottom: c.getBoundingClientRect().bottom,
          height: c.offsetHeight
        }));
      })()`,
      returnByValue: true
    });
    console.log('Cards Rects at docked state:', JSON.stringify(rects.result.value, null, 2));

    ws.close();
  } catch (e) {
    console.error('Error:', e);
  } finally {
    proc.kill();
  }
}

testDocked();
