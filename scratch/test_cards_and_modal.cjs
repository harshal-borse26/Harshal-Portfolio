const { spawn } = require('child_process');
const fs = require('fs');

async function testCardsAndModal() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const proc = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9234',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1440,1080'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const res = await fetch('http://127.0.0.1:9234/json/list');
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

    // 1. Scroll to projects
    await send('Runtime.evaluate', {
      expression: 'document.getElementById("projects")?.scrollIntoView({ behavior: "instant", block: "start" });'
    });
    await new Promise(r => setTimeout(r, 1000));

    // 2. Click "Details" button
    await send('Runtime.evaluate', {
      expression: '(() => { const btns = Array.from(document.querySelectorAll("#projects button")); const detailsBtn = btns.find(b => b.textContent.includes("Details")); if (detailsBtn) detailsBtn.click(); })()'
    });
    await new Promise(r => setTimeout(r, 800));

    // Capture modal dialog top
    const shotModal = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:\\Users\\harsh\\.gemini\\antigravity-ide\\brain\\9c51bf30-be44-401e-892c-e994242a7632\\projects_modal_view.png', Buffer.from(shotModal.data, 'base64'));
    console.log('Saved projects_modal_view.png');

    // Scroll modal down
    await send('Runtime.evaluate', {
      expression: '(() => { const m = document.querySelector("div[role=\'dialog\']"); if (m) m.scrollTop = 800; })()'
    });
    await new Promise(r => setTimeout(r, 600));

    // Capture modal dialog scrolled
    const shotScrolled = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:\\Users\\harsh\\.gemini\\antigravity-ide\\brain\\9c51bf30-be44-401e-892c-e994242a7632\\projects_modal_scrolled.png', Buffer.from(shotScrolled.data, 'base64'));
    console.log('Saved projects_modal_scrolled.png');

    // Click "Back to Projects" button
    await send('Runtime.evaluate', {
      expression: '(() => { const b = document.querySelector("button[aria-label=\'Back to projects grid\']"); if (b) b.click(); })()'
    });
    await new Promise(r => setTimeout(r, 600));

    // Capture page returned to normal
    const shotReturned = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:\\Users\\harsh\\.gemini\\antigravity-ide\\brain\\9c51bf30-be44-401e-892c-e994242a7632\\projects_returned.png', Buffer.from(shotReturned.data, 'base64'));
    console.log('Saved projects_returned.png');

    ws.close();
  } catch (err) {
    console.error('Error during test:', err);
  } finally {
    proc.kill();
  }
}

testCardsAndModal().then(() => {
  console.log('Test completed successfully!');
  process.exit(0);
});
