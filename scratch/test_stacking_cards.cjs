const { spawn } = require('child_process');
const fs = require('fs');

async function testStackingCards() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const proc = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9244',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1440,1000'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const res = await fetch('http://127.0.0.1:9244/json/list');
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

    // Scroll to projects section top
    await send('Runtime.evaluate', {
      expression: 'document.getElementById("projects")?.scrollIntoView({ behavior: "instant", block: "start" });'
    });
    await new Promise(r => setTimeout(r, 1000));

    const snap1 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:\\Users\\harsh\\.gemini\\antigravity-ide\\brain\\9c51bf30-be44-401e-892c-e994242a7632\\stack_step1_bookstore.png', Buffer.from(snap1.data, 'base64'));
    console.log('Saved stack_step1_bookstore.png');

    // Scroll down to reveal Card 2 (ApplyTogether)
    await send('Runtime.evaluate', {
      expression: 'window.scrollBy({ top: 750, behavior: "instant" });'
    });
    await new Promise(r => setTimeout(r, 1000));

    const snap2 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:\\Users\\harsh\\.gemini\\antigravity-ide\\brain\\9c51bf30-be44-401e-892c-e994242a7632\\stack_step2_applytogether.png', Buffer.from(snap2.data, 'base64'));
    console.log('Saved stack_step2_applytogether.png');

    // Scroll down to reveal Card 3 (EcoAudit AI)
    await send('Runtime.evaluate', {
      expression: 'window.scrollBy({ top: 750, behavior: "instant" });'
    });
    await new Promise(r => setTimeout(r, 1000));

    const snap3 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:\\Users\\harsh\\.gemini\\antigravity-ide\\brain\\9c51bf30-be44-401e-892c-e994242a7632\\stack_step3_ecoaudit.png', Buffer.from(snap3.data, 'base64'));
    console.log('Saved stack_step3_ecoaudit.png');

    // Scroll down to reveal Card 4 (Facial Emotion Detection)
    await send('Runtime.evaluate', {
      expression: 'window.scrollBy({ top: 750, behavior: "instant" });'
    });
    await new Promise(r => setTimeout(r, 1000));

    const snap4 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:\\Users\\harsh\\.gemini\\antigravity-ide\\brain\\9c51bf30-be44-401e-892c-e994242a7632\\stack_step4_emotion.png', Buffer.from(snap4.data, 'base64'));
    console.log('Saved stack_step4_emotion.png');

    ws.close();
  } catch (err) {
    console.error('Test error:', err);
  } finally {
    proc.kill();
  }
}

testStackingCards();
