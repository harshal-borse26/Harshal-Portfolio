const { spawn } = require('child_process');
const fs = require('fs');

async function testWorkflow() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const proc = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9241',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1440,1080'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const res = await fetch('http://127.0.0.1:9241/json/list');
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

    // Click Details on EcoAudit AI (the 2nd card)
    await send('Runtime.evaluate', {
      expression: '(() => { const cards = Array.from(document.querySelectorAll("#projects article")); const b = cards[1]?.querySelector("button"); if (b) b.click(); })()'
    });
    await new Promise(r => setTimeout(r, 800));

    // Scroll down to the Architecture Workflow section
    await send('Runtime.evaluate', {
      expression: '(() => { const m = document.querySelector("div[role=\'dialog\']"); if (m) m.scrollTop = 950; })()'
    });
    await new Promise(r => setTimeout(r, 800));

    const shotWorkflow1 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:\\Users\\harsh\\.gemini\\antigravity-ide\\brain\\9c51bf30-be44-401e-892c-e994242a7632\\workflow_ecoaudit_part1.png', Buffer.from(shotWorkflow1.data, 'base64'));
    console.log('Saved workflow_ecoaudit_part1.png');

    // Scroll down further to see the full pipeline & specs
    await send('Runtime.evaluate', {
      expression: '(() => { const m = document.querySelector("div[role=\'dialog\']"); if (m) m.scrollTop = 1500; })()'
    });
    await new Promise(r => setTimeout(r, 800));

    const shotWorkflow2 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync('C:\\Users\\harsh\\.gemini\\antigravity-ide\\brain\\9c51bf30-be44-401e-892c-e994242a7632\\workflow_ecoaudit_part2.png', Buffer.from(shotWorkflow2.data, 'base64'));
    console.log('Saved workflow_ecoaudit_part2.png');

    ws.close();
  } catch (err) {
    console.error('Error during test:', err);
  } finally {
    proc.kill();
  }
}

testWorkflow().then(() => {
  console.log('Test completed successfully!');
  process.exit(0);
});
