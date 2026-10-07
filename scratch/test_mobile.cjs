const { spawn } = require('child_process');
const fs = require('fs');

async function captureMobile() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const proc = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9229',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=390,844'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const res = await fetch('http://127.0.0.1:9229/json/list');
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

    const send = (method, params = {}) => new Promise((resolve) => {
      const msgId = id++;
      callbacks.set(msgId, resolve);
      ws.send(JSON.stringify({ id: msgId, method, params }));
    });

    await new Promise(r => ws.onopen = r);

    await send('Page.enable');
    await send('Page.navigate', { url: 'http://localhost:5173/' });
    await new Promise(r => setTimeout(r, 3500));

    const sections = ['about', 'projects', 'skills', 'journey', 'contact'];

    for (const sec of sections) {
      await send('Runtime.evaluate', {
        expression: `document.getElementById("${sec}")?.scrollIntoView({ behavior: "instant", block: "start" });`
      });
      await new Promise(r => setTimeout(r, 1200));

      const shot = await send('Page.captureScreenshot', { format: 'png' });
      fs.writeFileSync(`C:\\Users\\harsh\\.gemini\\antigravity-ide\\brain\\9c51bf30-be44-401e-892c-e994242a7632\\mobile_${sec}.png`, Buffer.from(shot.data, 'base64'));
      console.log(`Saved mobile_${sec}.png`);
    }

    ws.close();
  } catch (err) {
    console.error('Error during capture:', err);
  } finally {
    proc.kill();
  }
}

captureMobile().then(() => {
  console.log('Mobile capture complete!');
  process.exit(0);
});
