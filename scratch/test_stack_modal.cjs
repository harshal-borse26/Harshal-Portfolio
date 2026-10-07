const { spawn } = require('child_process');
const fs = require('fs');

async function testModalFromStack() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const proc = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9250',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1440,1000'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const res = await fetch('http://127.0.0.1:9250/json/list');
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
    await new Promise(r => setTimeout(r, 2500));

    // Scroll to ApplyTogether
    const projTopRes = await send('Runtime.evaluate', {
      expression: 'document.getElementById("projects")?.getBoundingClientRect().top + window.scrollY',
      returnByValue: true
    });
    const base = projTopRes.result.value || 0;
    await send('Runtime.evaluate', {
      expression: `window.scrollTo({ top: ${base + 550}, behavior: "instant" });`
    });
    await new Promise(r => setTimeout(r, 800));

    // Click "Case Study" button on ApplyTogether
    const clickRes = await send('Runtime.evaluate', {
      expression: `
        const btns = Array.from(document.querySelectorAll('button'));
        const btnTexts = btns.map(b => b.innerText.trim());
        const target = btns.find(b => b.innerText.toUpperCase().includes('CASE STUDY'));
        if (target) {
          target.click();
          ({ found: true, text: target.innerText, count: btns.length });
        } else {
          ({ found: false, all: btnTexts, count: btns.length });
        }
      `,
      returnByValue: true
    });
    console.log('Click result:', clickRes.result?.value);
    await new Promise(r => setTimeout(r, 1200));

    const snap = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:\\Users\\harsh\\.gemini\\antigravity-ide\\brain\\9c51bf30-be44-401e-892c-e994242a7632\\modal_from_stack.png', Buffer.from(snap.data, 'base64'));
    console.log('Saved modal_from_stack.png');


    ws.close();
  } catch (err) {
    console.error('Test error:', err);
  } finally {
    proc.kill();
  }
}

testModalFromStack();
