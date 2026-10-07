const { spawn } = require('child_process');
const fs = require('fs');

async function testApplyTogether() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const proc = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9243',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1440,1080'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const res = await fetch('http://127.0.0.1:9243/json/list');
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

    // Scroll to projects
    await send('Runtime.evaluate', {
      expression: 'document.getElementById("projects")?.scrollIntoView({ behavior: "instant", block: "start" });'
    });
    await new Promise(r => setTimeout(r, 800));

    // 1. Capture 2x2 projects grid with ApplyTogether
    const shotGrid = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:\\Users\\harsh\\.gemini\\antigravity-ide\\brain\\9c51bf30-be44-401e-892c-e994242a7632\\applytogether_grid.png', Buffer.from(shotGrid.data, 'base64'));
    console.log('Saved applytogether_grid.png');

    // 2. Click Details on ApplyTogether (card 2)
    await send('Runtime.evaluate', {
      expression: '(() => { const cards = Array.from(document.querySelectorAll("#projects article")); const b = cards[1]?.querySelector("button"); if (b) b.click(); })()'
    });
    await new Promise(r => setTimeout(r, 800));

    // Capture ApplyTogether modal top (hero + uncropped screenshot)
    const shotModalTop = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:\\Users\\harsh\\.gemini\\antigravity-ide\\brain\\9c51bf30-be44-401e-892c-e994242a7632\\applytogether_modal_top.png', Buffer.from(shotModalTop.data, 'base64'));
    console.log('Saved applytogether_modal_top.png');

    // Scroll down to sections 01, 02, 03
    await send('Runtime.evaluate', {
      expression: '(() => { const m = document.querySelector("div[role=\'dialog\']"); if (m) m.scrollTop = 950; })()'
    });
    await new Promise(r => setTimeout(r, 800));

    const shotModalSections = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:\\Users\\harsh\\.gemini\\antigravity-ide\\brain\\9c51bf30-be44-401e-892c-e994242a7632\\applytogether_modal_sections.png', Buffer.from(shotModalSections.data, 'base64'));
    console.log('Saved applytogether_modal_sections.png');

    // Scroll down to sections 04, 05 (Tech Stack & Project Workflow)
    await send('Runtime.evaluate', {
      expression: '(() => { const m = document.querySelector("div[role=\'dialog\']"); if (m) m.scrollTop = 1650; })()'
    });
    await new Promise(r => setTimeout(r, 800));

    const shotModalWorkflow = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:\\Users\\harsh\\.gemini\\antigravity-ide\\brain\\9c51bf30-be44-401e-892c-e994242a7632\\applytogether_modal_workflow.png', Buffer.from(shotModalWorkflow.data, 'base64'));
    console.log('Saved applytogether_modal_workflow.png');

    ws.close();
  } catch (err) {
    console.error('Error during test:', err);
  } finally {
    proc.kill();
  }
}

testApplyTogether().then(() => {
  console.log('Test completed successfully!');
  process.exit(0);
});
