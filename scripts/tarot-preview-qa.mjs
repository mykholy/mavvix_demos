import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {spawn} from 'node:child_process';
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {setTimeout as sleep} from 'node:timers/promises';
import {DatabaseSync} from 'node:sqlite';
const base='http://127.0.0.1:31469';
assert.ok(process.env.SQLITE_DB_PATH&&process.env.MAVVIX_SANDBOX_DB_PATH&&process.env.SQLITE_DB_PATH!==process.env.MAVVIX_SANDBOX_DB_PATH,'Use disposable separate databases');
const {chromium}=await import(pathToFileURL(join(process.env.MAVVIX_TAROT_QA_PACKAGES||'/tmp/tarot-qa','node_modules/playwright/index.mjs')).href);
const output='test-results/tarot-preview';
mkdirSync(output,{recursive:true});
const checks=[],screenshots=[];
function pass(label){checks.push(label);console.log('PASS '+label);}
function snapshot(){
 const db=new DatabaseSync(process.env.SQLITE_DB_PATH,{readOnly:true});
 try{return Object.fromEntries(db.prepare("SELECT name FROM sqlite_schema WHERE type='table' ORDER BY name").all().map(({name})=>[name,db.prepare('SELECT * FROM "'+name.replaceAll('"','""')+'" ORDER BY rowid').all()]));}
 finally{db.close();}
}
const password=randomUUID()+randomUUID();
const credentials={username:'tarot',password};
const authorization='Basic '+Buffer.from('tarot:'+password).toString('base64');
let log='',browser;
const server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-p','31469','-H','127.0.0.1'],{env:{...process.env,MAVVIX_TAROT_PREVIEW:'enabled',MAVVIX_TAROT_PREVIEW_PASSWORD:password,MAVVIX_SANDBOX_ORIGIN:base,NEXT_TELEMETRY_DISABLED:'1'},stdio:['ignore','pipe','pipe']});
for(const s of [server.stdout,server.stderr])s.on('data',v=>{log=(log+v).slice(-12000);});
try{
 let ready=false;
 for(let i=0;i<90;i++){try{if((await fetch(base+'/en/preview/tarot-egypt',{headers:{Authorization:authorization}})).ok){ready=true;break;}}catch{}await sleep(700);}
 assert.ok(ready,log);
 const before=snapshot();
 browser=await chromium.launch({headless:true});
 const context=await browser.newContext({baseURL:base,httpCredentials:credentials,reducedMotion:'reduce',viewport:{width:1440,height:900}});
 const outsider=await browser.newContext({baseURL:base,httpCredentials:credentials});
 const anonymous=await browser.newContext({baseURL:base});
 for(const route of ['/en/preview/tarot-egypt','/ar/studio/tarot-egypt','/en/preview/tarot-egypt/products/TE-001','/api/tarot-preview/media/TE-001'])assert.equal((await anonymous.request.get(route)).status(),401);
 for(const route of ['/api/tarot-preview','/api/sandbox/tarot-egypt'])assert.equal((await anonymous.request.post(route,{headers:{Origin:base},data:{action:'open'}})).status(),401);
 for(const locale of ['ar','en'])for(const slug of ['construction','wholesale'])assert.equal((await anonymous.request.get('/'+locale+'/preview/'+slug)).status(),200);
 assert.equal((await anonymous.request.get('/en/showcase')).status(),200);
 await anonymous.close();pass('Private preview access challenge protects pages and APIs; existing public sites remain accessible');
 const page=await context.newPage();
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const preview='/en/preview/tarot-egypt',studio='/en/studio/tarot-egypt';
 async function request(ctx,endpoint,{headers={},...options}={}){
  const cookie=(await ctx.cookies()).map(c=>c.name+'='+c.value).join('; ');
  return ctx.request.fetch(endpoint,{...options,headers:{Cookie:cookie,...headers}});
 }
 const post=(ctx,endpoint,data)=>request(ctx,endpoint,{method:'POST',headers:{Origin:base},data});
 assert.equal((await page.goto(preview)).status(),200);
 assert.equal(await page.locator('#shop article').count(),8);
 for(const id of ['home','collections','editorial-story','featured-edit','gift-edit','gem-finder','sessions','gem-guide','social-edit'])assert.equal(await page.locator('#'+id).count(),1,id);
 assert.equal(await page.locator('#featured-edit a[href*="/products/"]').count(),4);
 assert.equal(await page.locator('#collections a[href*="/collections/"]').count(),7);
 assert.equal(await page.locator('#gem-guide figure').count(),8);
 assert.equal(await page.locator('#home img[src*="/assets/tarot-egypt/generated/hero-01.webp"]').count(),1);
 for(let i=2;i<=5;i++){
  const filename='hero-0'+i+'.webp';
  const url='/assets/tarot-egypt/generated/'+filename;
  const response=await context.request.get(url);assert.equal(response.status(),200,filename);assert.match(response.headers()['content-type']??'',/image\/webp/);
  await page.getByRole('button',{name:'Next slide',exact:true}).click();
  await page.waitForFunction(name=>{const img=document.querySelector('#home img');return img?.getAttribute('src')?.endsWith(name)&&img.complete&&img.naturalWidth>0;},filename,{timeout:15000});
  assert.ok(await page.locator('#home img').evaluate(img=>img.naturalWidth>0),filename);
 }
 await page.getByRole('button',{name:'Slide 1',exact:true}).click();
 await page.locator('#home img[src$="hero-01.webp"]').waitFor();
 for(const image of await page.locator('#gem-guide img').all()){
  await image.scrollIntoViewIfNeeded();await image.evaluate(el=>el.decode());
  assert.ok(await image.evaluate(el=>el.naturalWidth>0));
 }
 assert.equal(await page.locator('#shop img[src*="/assets/tarot-egypt/generated/"]').count(),8);
 await page.getByRole('button',{name:'Show more here',exact:true}).click();
 assert.equal(await page.locator('#shop article').count(),48);
 assert.equal(await page.locator('#shop img[src*="/assets/tarot-egypt/generated/"]').count(),48);
 pass('48 listings with generated imagery, five functioning slider banners and eight editorial gallery images');
 await page.goto(preview+'/products/TE-001');
 await page.getByRole('heading',{name:'Amethyst cluster',level:1}).waitFor();
 await page.getByRole('button',{name:'Add to bag',exact:true}).first().click();
 await page.goto(preview+'/collections/stones');
 await page.getByRole('heading',{name:'Gemstones & crystals',level:1}).waitFor();
 assert.equal(await page.locator('#shop article').count(),10);
 await page.getByRole('button',{name:'Bag',exact:true}).click();
 await page.getByRole('button',{name:'Decrease',exact:true}).first().click();
 await page.getByRole('button',{name:'Close',exact:true}).click();
 for(const section of ['shop','sessions','guide','about']){assert.equal((await page.goto(preview+'/'+section)).status(),200);if(section==='shop')assert.equal(await page.locator('#shop article').count(),48);}
 assert.equal((await page.goto(preview+'/products/TE-999')).status(),404);
 await page.goto(preview);
 pass('Standalone routes, unknown SKU rejection and cart continuity between product and collection pages');
 await page.getByRole('textbox',{name:'Search products'}).fill('Amethyst cluster');
 assert.equal(await page.locator('#shop article').count(),1);
 await page.getByRole('button',{name:'Add to bag',exact:true}).click();
 await page.getByRole('button',{name:'Save order request',exact:true}).click();
 await page.getByRole('status').filter({hasText:'Request saved without payment'}).waitFor();
 pass('Actual browser checkout saves a sample order without payment');
 const date=new Date(Date.now()+3*86400000).toISOString().slice(0,10);
 const booking={action:'book',id:randomUUID(),sessionId:'00000000-0000-4000-8000-000000000101',date,slot:'10:00'};
 const bookingResult=await post(context,'/api/tarot-preview',booking);
 assert.equal(bookingResult.status(),200,await bookingResult.text());
 const state=(await bookingResult.json()).state;
 assert.equal(state.orders.length,1);assert.equal(state.bookings.length,1);
 assert.equal((await post(context,'/api/tarot-preview',{...booking,id:randomUUID()})).status(),409);
 assert.equal((await post(context,'/api/tarot-preview',booking)).status(),200);
 const saved=await post(context,'/api/tarot-preview',{action:'settings',revision:state.revision,settings:{...state.settings,announcement:{ar:'معاينة اختبار الصور',en:'Tarot media QA'}}});
 assert.equal(saved.status(),200,await saved.text());
 const current=(await saved.json()).state;
 const hidden=await post(context,'/api/tarot-preview',{action:'settings',revision:current.revision,settings:{...current.settings,homeBlocks:['featured','finder','social'],featuredSkus:['TE-005','TE-016'],featuredTitle:{ar:'مختارات الاختبار',en:'Curated QA picks'},mobileDock:false,sliderIds:['hero-02','hero-04'],sliderAutoplay:false}});
 assert.equal(hidden.status(),200);
 await page.goto(preview);assert.equal(await page.locator('#gift-edit').count(),0);
 assert.equal(await page.locator('#home img[src$="hero-02.webp"]').count(),1);
 assert.equal(await page.getByRole('button',{name:'Slide 3',exact:true}).count(),0);
 assert.equal(await page.locator('#featured-edit a[href*="/products/"]').count(),2);
 await page.getByRole('heading',{name:'Curated QA picks'}).waitFor();
 assert.equal(await page.locator('nav[aria-label="Mobile quick navigation"]').count(),0);
 const h=(await hidden.json()).state;
 assert.equal((await post(context,'/api/tarot-preview',{action:'settings',revision:h.revision,settings:{...h.settings,homeBlocks:['featured','finder','gifts','social'],featuredSkus:['TE-001','TE-002','TE-011','TE-021'],featuredTitle:{ar:'مختارات تستحق الاكتشاف',en:'Pieces worth discovering'},mobileDock:true,sliderIds:['hero-01','hero-02','hero-03','hero-04','hero-05'],sliderAutoplay:true}})).status(),200);
 pass('Atomic booking collision, idempotency, editable brand settings and homepage section visibility');
 assert.equal((await page.goto(studio)).status(),200);
 await page.getByRole('button',{name:'Media library',exact:true}).click();
 await page.getByLabel('I have permission to use this photograph in the preview.').check();
 const mediaEndpoint='/api/tarot-preview/media/TE-001';
 const response=page.waitForResponse(res=>new URL(res.url()).pathname===mediaEndpoint&&res.request().method()==='POST',{timeout:15000}).catch(()=>null);
 await page.locator('input[type=file]').setInputFiles('public/assets/tarot-egypt/generated/TE-001.webp');
 const upload=await response;
 const status=await page.getByRole('status').allTextContents();
 assert.ok(upload,'Media upload not sent: '+status.join(' | '));
 assert.equal(upload.status(),200,await upload.text());
 await page.getByRole('status').filter({hasText:'Product image saved'}).waitFor();
 const stored=await request(context,mediaEndpoint);
 assert.equal(stored.status(),200);assert.equal(stored.headers()['content-type'],'image/webp');
 await outsider.request.get(preview);
 assert.equal((await request(outsider,mediaEndpoint)).status(),404);
 const rejected=await request(context,mediaEndpoint,{method:'POST',headers:{Origin:base,'Content-Type':'image/webp'},data:Buffer.from('bad-image')});
 assert.equal(rejected.status(),422);
 await page.goto(preview);
 await page.locator('#shop img[src*="/api/tarot-preview/media/TE-001"]').waitFor();
 await page.getByText('Tarot media QA',{exact:true}).waitFor();
 const other=await outsider.newPage();await other.goto(preview);
 assert.equal(await other.getByText('Tarot media QA',{exact:true}).count(),0);
 assert.equal(await other.locator('#shop img[src*="/api/tarot-preview/media/TE-001"]').count(),0);
 pass('Private photo upload, storefront propagation, malformed image rejection and cross-browser isolation');
 for(const locale of ['ar','en']){
  for(const route of ['preview','studio']){
   await page.goto('/'+locale+'/'+route+'/tarot-egypt');
   for(const width of [320,360,390,414,768,1024,1280,1440,1920]){
    await page.setViewportSize({width,height:900});
    const overflow=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,elements:Array.from(document.querySelectorAll('body *')).map(el=>({tag:el.tagName,classes:typeof el.className==='string'?el.className.slice(0,150):'',left:Math.round(el.getBoundingClientRect().left),right:Math.round(el.getBoundingClientRect().right)})).filter(v=>v.left < -1||v.right > innerWidth+1).slice(0,20)}));
    if(overflow.scroll>width){await page.screenshot({path:join(output,'overflow-'+locale+'-'+route+'-'+width+'.png'),animations:'disabled'});console.log('OVERFLOW_DETAIL',JSON.stringify(overflow));}
    assert.ok(overflow.scroll<=width,'Overflow '+locale+' '+route+' '+width);
    if(width===390||width===1440){
     await page.evaluate(()=>window.scrollTo(0,0));
     const name=locale+'-'+route+'-'+width+'.png';
     await page.screenshot({path:join(output,name),animations:'disabled',fullPage:route==='studio'});
     screenshots.push(name);
     if(route==='preview'){
      await page.evaluate(async()=>{const images=Array.from(document.images);for(const img of images)img.loading='eager';await Promise.all(images.map(img=>img.decode()));await document.fonts.ready;});
      assert.equal(await page.locator('img').evaluateAll(images=>images.filter(img=>!img.complete||img.naturalWidth===0).length),0);
      if(width===390)assert.ok(await page.locator('nav[aria-label]').filter({has:page.getByRole('button',{name:locale==='ar'?'فتح حقيبة التسوق':'Open shopping bag'})}).isVisible());
      const full=locale+'-homepage-full-'+width+'.png';await page.screenshot({path:join(output,full),fullPage:true,animations:'disabled'});screenshots.push(full);
     }
    }
   }
  }
 }
 await page.goto(studio);await page.getByRole('button',{name:'Media library',exact:true}).click();
 const removed=page.waitForResponse(res=>new URL(res.url()).pathname===mediaEndpoint&&res.request().method()==='POST');
 await page.getByRole('button',{name:'Remove image',exact:true}).click();
 assert.equal((await removed).status(),200);
 assert.equal((await request(context,mediaEndpoint)).status(),404);
 assert.deepEqual(snapshot(),before,'Preview must not modify the live database');
 assert.deepEqual(errors,[],'Browser runtime errors');
 pass('Arabic and English responsive layouts, real browser screenshots, photo removal and live DB isolation');
}finally{
 writeFileSync(join(output,'report.json'),JSON.stringify({checks,screenshots,serverLog:log.slice(-3000)},null,2));
 await browser?.close();server.kill();
}
