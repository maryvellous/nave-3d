import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import assert from 'node:assert/strict';
import { setTimeout as pause } from 'node:timers/promises';

const server=spawn('python3',['-m','http.server','8877','--bind','127.0.0.1'],{stdio:'ignore'});
let browser;
try{
 await pause(1400);
 browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-gpu-sandbox']});
 const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const response=await page.goto('http://127.0.0.1:8877',{waitUntil:'domcontentloaded',timeout:45000});
 assert.equal(response?.status(),200);
 await page.locator('#viewport canvas').waitFor({timeout:30000});
 await page.locator('#status').waitFor({state:'detached',timeout:120000});
 assert.equal(await page.locator('#viewport').getAttribute('data-metric-scale'),'verified');
 await page.locator('#reset').click();
 const canvas=await page.locator('#viewport canvas').boundingBox();
 assert.ok(canvas?.width>100&&canvas?.height>100,'3D viewer did not initialize');
 // Exercise the real pointer interaction, using a grid near the model centre.
 const ruler=page.locator('#measure');
 const hint=page.locator('#measure-hint');
 const value=page.locator('#measure-value');
 await ruler.click();
 assert.equal(await ruler.getAttribute('aria-pressed'),'true');
 const hits=[];
 for(const y of [0.50,0.55,0.45,0.60,0.40,0.65,0.35]){
  for(const x of [0.50,0.55,0.45,0.60,0.40,0.65,0.35]){
   await page.mouse.click(canvas.x+canvas.width*x,canvas.y+canvas.height*y);
   if((await hint.textContent()).includes('secondo punto')&&hits.length===0)hits.push([x,y]);
   if((await value.textContent()).includes('quadretti')){hits.push([x,y]);break;}
  }
  if((await value.textContent()).includes('quadretti'))break;
 }
 const rulerText=await value.textContent();
 assert.match(rulerText,/\d+,\d{2} m · \d+,\d{2} quadretti/);
 const readMetres=text=>parseFloat(text.replace(',','.'));
 const rulerMetres=readMetres(rulerText);
 assert.ok(rulerMetres>0);
 const squares=readMetres(rulerText.split(' · ')[1]);
 assert.ok(Math.abs(squares-rulerMetres/1.5)<=.012,'correct D&D conversion');
 await page.keyboard.press('Escape');
 assert.equal(await ruler.getAttribute('aria-pressed'),'false');
 assert.equal(await page.locator('#measure-panel').isVisible(),false);
 // Place a real stick figure, edit it and drag it between the two known ship hits.
 const tokenKey='nave-3d:ship-pinnace:tokens:v1';
 const stored=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)||'[]'),tokenKey);
 await page.locator('#tokens').click();
 await page.locator('#token-name').fill('Audrakin');
 await page.locator('#token-color').fill('#e05252');
 await page.locator('#token-add').click();
 const at=([x,y])=>[canvas.x+canvas.width*x,canvas.y+canvas.height*y];
 assert.equal(hits.length,2,'two usable surface points');
 await page.mouse.click(...at(hits[0]));
 assert.equal(await page.locator('#token-count').textContent(),'1');
 const initial=(await stored())[0];
 assert.equal(initial.name,'Audrakin');
 assert.equal(initial.color,'#e05252');
 assert.equal(await page.locator('#token-panel').isVisible(),false,'creation auto-closes panel');
 await page.locator('#tokens').click();
 await page.locator('#token-name').fill('Malindra');
 assert.equal((await stored())[0].name,'Malindra');
 await page.locator('#token-close').click();
 assert.equal(await page.locator('#token-panel').isVisible(),false,'explicit close button works');
 await page.mouse.move(...at(hits[0]));
 await page.mouse.down();
 const destination=at(hits[1]);
 await page.mouse.move(destination[0],destination[1],{steps:8});
 await page.locator('#token-movement').waitFor({state:'visible'});
 assert.match(await page.locator('#token-metres').textContent(),/\d+(?:,\d+)? m/);
 const liveMetres=readMetres(await page.locator('#token-metres').textContent());
 assert.ok(liveMetres>0,'nonzero live distance');
 await page.mouse.up();
 assert.equal(await page.locator('#token-movement').isVisible(),false);
 const end=(await stored())[0].position;
 assert.notDeepEqual(end,initial.position,'figure dragged to new world position');
 const expected=Math.hypot(...end.map((v,i)=>v-initial.position[i]));
 assert.ok(Math.abs(liveMetres-expected)<=.006,'movement matches independent world-space Euclidean distance');
 assert.ok(Math.abs(liveMetres-rulerMetres)<=.06,'ruler and drag agree between the same points');
 await page.reload({waitUntil:'domcontentloaded'});
 await page.locator('#status').waitFor({state:'detached',timeout:120000});
 // Regression: move a restored figure immediately, without reopening the panel.
 assert.equal(await page.locator('#token-panel').isVisible(),false);
 assert.equal((await stored())[0].name,'Malindra');
 const restored=(await stored())[0].position;
 await page.mouse.move(...destination);
 await page.mouse.down();
 const back=at(hits[0]);
 await page.mouse.move(back[0],back[1],{steps:8});
 await page.locator('#token-movement').waitFor({state:'visible'});
 assert.ok(parseFloat((await page.locator('#token-metres').textContent()).replace(',','.'))>0);
 await page.mouse.up();
 assert.notDeepEqual((await stored())[0].position,restored,'restored figure moves with panel closed');
 // A restored figure remains selected when the panel is opened/closed.
 await page.locator('#token-quick-delete').waitFor({state:'visible'});
 assert.equal(await page.locator('#token-quick-delete span').textContent(),'Elimina Malindra');
 await page.locator('#tokens').click();
 assert.equal(await page.locator('#token-count').textContent(),'1');
 assert.equal(await page.locator('#token-delete').isEnabled(),true);
 await page.locator('#tokens').click();
 await page.locator('#token-quick-delete').click();
 assert.deepEqual(await stored(),[]);
 assert.equal(await page.locator('#token-quick-delete').isVisible(),false);
 await page.reload({waitUntil:'domcontentloaded'});
 await page.locator('#status').waitFor({state:'detached',timeout:120000});
 assert.deepEqual(await stored(),[],'deleted figure stays deleted after reload');
 await page.locator('#tokens').click();
 assert.equal(await page.locator('#token-count').textContent(),'0');
 await page.locator('#token-add').click();
 await page.mouse.click(...back);
 assert.equal(await page.locator('#token-count').textContent(),'1');
 assert.equal(await page.locator('#token-panel').isVisible(),false);
 await page.locator('#tokens').click();
 await page.locator('#token-delete').click();
 assert.deepEqual(await stored(),[]);
 await page.keyboard.press('Escape');
 mkdirSync('artifacts',{recursive:true});
 await page.screenshot({path:'artifacts/desktop.png',animations:'disabled'});
 await page.setViewportSize({width:390,height:844});
 await pause(700);
 await page.screenshot({path:'artifacts/mobile.png',animations:'disabled'});
 assert.deepEqual(errors,[],'browser JavaScript errors');
 console.log('Galleon loaded; desktop and mobile screenshots saved');
}finally{
 if(browser)await browser.close();
 server.kill();
}
