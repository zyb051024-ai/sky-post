// node tests/browser.cjs [HTML path] [screenshot directory]
// Optional test dependency: playwright. Uses the local Edge installation.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),{pathToFileURL}=require('node:url');
const url=pathToFileURL(process.argv[2]||path.join(__dirname,'../index.html')).href;
const {field,position,route,round}=require('../rules.js');
const output=process.argv[3],errors=[];
(async()=>{
  const browser=await chromium.launch({channel:'msedge',headless:true});
  try{
    for(const [width,height] of [[1366,768],[390,844],[844,390]]){
      const touch=width!==1366;
      const page=await browser.newPage({viewport:{width,height},offline:true,hasTouch:touch,isMobile:touch});
      page.setDefaultTimeout(3000);
      page.on('pageerror',e=>errors.push(e.message));
      await page.clock.install({time:new Date('2026-01-01T00:00:00Z')});
      await page.goto(url);
      await page.clock.pauseAt(new Date('2026-01-01T00:00:30Z'));
      const advance=ms=>page.clock.fastForward(ms);
      const click=sel=>touch?page.tap(sel):page.click(sel);
      const shot=async name=>{
        if(output){fs.mkdirSync(output,{recursive:true});await page.screenshot({path:path.join(output,name+width+'.png')})}
      };
      await shot('menu');
      assert.ok(await page.locator('#start').evaluate(el=>el.scrollWidth<=el.clientWidth));
      await click('#help');assert.ok(await page.isVisible('#guide'));await click('.close');
      await click('#about');assert.match(await page.textContent('#license'),/2026 gamelabz/);await click('.close');
      await click('#sound');assert.equal(await page.getAttribute('#sound','aria-label'),'打开音效');
      await click('#start');assert.ok(await page.isVisible('#game'));await click('#pause');await click('#leave');
      await click('#route');await page.fill('#code','abcd');await click('#challenge');
      assert.match(await page.textContent('#error'),/数字/);
      const code='082601';
      await page.fill('#code',code);await click('#challenge');
      const area=await page.locator('#game').boundingBox(),f=field(area.width,area.height);
      const targets=route(code);
      const tap=async(id,time)=>{
        const p=position(targets[id],time,f);
        const xy=[area.x+p.x,area.y+p.y];
        if(touch)await page.touchscreen.tap(...xy);else await page.mouse.click(...xy);
      };
      await tap(0,0);assert.equal(await page.textContent('#score'),'0');
      await advance(2000);await tap(0,200);
      assert.equal(await page.textContent('#score'),'150');
      await click('#pause');await advance(5000);await click('#resume');await advance(1400);
      assert.equal(await page.textContent('#time'),'29');
      await tap(1,1600);await advance(200);await tap(2,1800);
      assert.equal(await page.textContent('#score'),'100');
      await advance(1200);await tap(3,3000);assert.equal(await page.textContent('#score'),'400');
      await advance(27000);
      assert.ok(await page.isVisible('#results'));assert.equal(await page.textContent('#used'),code);
      assert.equal(await page.textContent('#time'),'0');
      await shot('result');
      const summary=await page.textContent('#stats');
      const event=page.waitForEvent('download');await click('#save');const download=await event;
      const data=JSON.parse(fs.readFileSync(await download.path(),'utf8'));
      assert.equal(data.stats.score,400);assert.equal(data.stats.hits,3);
      const check=round(data.code);for(const e of data.shots)check.replay(e);
      check.advance(30000);assert.deepEqual(check.summary(),data.stats);
      await click('#watch');await advance(31850);
      assert.equal(await page.textContent('#stats'),summary);assert.match(await page.textContent('#total'),/400/);
      await click('#retry');await advance(4850);await shot('play');
      await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
      assert.ok(await page.isVisible('#break'));await click('#leave');
      await page.reload();assert.equal(await page.textContent('#best'),'400');
      assert.deepEqual(errors,[]);
      console.log('PASS',width,height,touch?'touch':'mouse',summary,'score',data.stats.score);
      await page.close();
    }
    console.log('Edge',browser.version());
  }finally{await browser.close()}
})();
