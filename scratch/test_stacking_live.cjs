const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

async function testStackingLive() {
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  const proc = spawn(chromePath, [
    '--headless=new',
    '--remote-debugging-port=9425',
    '--remote-allow-origins=*',
    '--disable-gpu',
    '--no-sandbox',
    '--window-size=1440,900'
  ]);

  await new Promise(r => setTimeout(r, 2000));

  try {
    const res = await fetch('http://127.0.0.1:9425/json/list');
    const tabs = await res.json();
    const pageTab = tabs.find(t => t.type === 'page');
    if (!pageTab) throw new Error('No page tab found!');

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

    const metrics = await send('Runtime.evaluate', {
      expression: `(() => {
        const proj = document.getElementById('projects');
        const cards = Array.from(proj.querySelectorAll('article'));
        const nextSec = proj.nextElementSibling;
        return {
          projTop: proj.getBoundingClientRect().top + window.scrollY,
          projHeight: proj.offsetHeight,
          cardTops: cards.map(w => w.getBoundingClientRect().top + window.scrollY),
          cardHeights: cards.map(w => w.offsetHeight),
          gapToNext: nextSec ? (nextSec.getBoundingClientRect().top - proj.getBoundingClientRect().bottom) : 0
        };
      })()`,
      returnByValue: true
    });

    console.log('Metrics:', JSON.stringify(metrics.result.value, null, 2));
    const base = metrics.result.value.projTop;

    // Step 1: Scroll so Card 01 is stuck
    await send('Runtime.evaluate', {
      expression: `window.scrollTo({ top: ${base + 200}, behavior: 'instant' });`
    });
    await new Promise(r => setTimeout(r, 800));
    const snap1 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'stack_01_card1_stuck.png'), Buffer.from(snap1.data, 'base64'));
    console.log('Saved stack_01_card1_stuck.png');

    // Step 2: Scroll so Card 02 stacks on Card 01
    await send('Runtime.evaluate', {
      expression: `window.scrollTo({ top: ${base + 850}, behavior: 'instant' });`
    });
    await new Promise(r => setTimeout(r, 800));
    const snap2 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'stack_02_card2_stacked_on_card1.png'), Buffer.from(snap2.data, 'base64'));
    console.log('Saved stack_02_card2_stacked_on_card1.png');

    // Step 3: Scroll so Card 03 stacks on Card 02
    await send('Runtime.evaluate', {
      expression: `window.scrollTo({ top: ${base + 1500}, behavior: 'instant' });`
    });
    await new Promise(r => setTimeout(r, 800));
    const snap3 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'stack_03_card3_stacked_on_card2.png'), Buffer.from(snap3.data, 'base64'));
    console.log('Saved stack_03_card3_stacked_on_card2.png');

    // Step 4: Scroll so Card 04 stacks on Card 03
    await send('Runtime.evaluate', {
      expression: `window.scrollTo({ top: ${base + 2150}, behavior: 'instant' });`
    });
    await new Promise(r => setTimeout(r, 800));
    const snap4 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'stack_04_card4_stacked_deck.png'), Buffer.from(snap4.data, 'base64'));
    console.log('Saved stack_04_card4_stacked_deck.png');

    // Step 5: Scroll past Card 04 to verify natural release into Skills
    await send('Runtime.evaluate', {
      expression: `window.scrollTo({ top: ${base + 2800}, behavior: 'instant' });`
    });
    await new Promise(r => setTimeout(r, 800));
    const snap5 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'stack_05_natural_release_skills.png'), Buffer.from(snap5.data, 'base64'));
    console.log('Saved stack_05_natural_release_skills.png');

    // Step 6: Mobile 390x844
    await send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true
    });
    await send('Runtime.evaluate', {
      expression: `document.getElementById('projects')?.scrollIntoView({ behavior: 'instant' });`
    });
    await new Promise(r => setTimeout(r, 800));
    const snapMob1 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'stack_mobile_01_card1.png'), Buffer.from(snapMob1.data, 'base64'));

    await send('Runtime.evaluate', {
      expression: `window.scrollBy({ top: 750, behavior: 'instant' });`
    });
    await new Promise(r => setTimeout(r, 800));
    const snapMob2 = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(outDir, 'stack_mobile_02_card2.png'), Buffer.from(snapMob2.data, 'base64'));

    console.log('ALL STACKING TEST SNAPSHOTS SAVED!');
    ws.close();
  } catch (err) {
    console.error('Stacking test failed:', err);
  } finally {
    proc.kill();
  }
}

testStackingLive();
