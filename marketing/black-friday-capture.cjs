const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),cp=require('node:child_process'),crypto=require('node:crypto');
const {chromium}=require('/tmp/mavvix-marketing/node_modules/playwright');
const base='http://127.0.0.1:31467', out='marketing/black-friday-2026';
const sha=cp.execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
const sourceSha=sha;
const baselineSha='7b0b82a50eb2279164b00ebb3b907f77041847f0';
const sectors={
 'interiors-kitchens':['Forma Atelier','services','consultation','services/l-shaped'],
 furniture:['Oakline','collections','quote','collections/modular-sofa'],
 construction:['Atlas Structures','projects','request-quote'],
 'real-estate':['Meridian','properties','viewing'],
 dental:['Lumen Dental','services','request-appointment'],
 'car-detailing':['GlossBay','packages','quote','packages/ceramic-protection']
};
const devices={desktop:{width:1440,height:900,dpr:2},mobile:{width:390,height:844,dpr:3}};
const assets=[],failures=[];
for(const d of ['logos','screenshots/desktop','screenshots/mobile','screenshots/full-page','recordings/desktop','recordings/mobile','dashboard','creative-source'])fs.mkdirSync(path.join(out,d),{recursive:true});
function manifest(){fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify({status:'AUTOMATED_CAPTURE_PENDING_VISUAL_REVIEW',source_commit_sha:sourceSha,capture_runner_commit:sha,assets,failures,advertising_screenshots:[],baseline_commit_sha:baselineSha},null,2));}
function add(file,sector,locale,route,res,issues,type,extra={}){assets.push({filename:path.relative(out,file),website_name:sectors[sector]?.[0]||'Mavvix',sector,locale,route,resolution:res,source_commit_sha:sourceSha,capture_date:new Date().toISOString(),qa_status:issues.length?'FAILED_AUTOMATED_QA':'PENDING_VISUAL_REVIEW',issues,type,sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),...extra});manifest();}
function pngSize(file){const b=fs.readFileSync(file);return [b.readUInt32BE(16),b.readUInt32BE(20)];}
for(const name of ['mavvix-symbol-transparent-512.png','site-logo-dark-bg.png','site-logo-light-bg.png']){let src=path.join('public/assets/mavvix',name),dest=path.join(out,'logos',name);fs.copyFileSync(src,dest);add(dest,'brand','n/a',null,pngSize(dest),[],'official-logo',{qa_status:'BYTE_COPY'});}
fs.copyFileSync(__filename,path.join(out,'creative-source/capture.cjs'));
async function settle(page,full=false){await page.evaluate(async full=>{await document.fonts.ready;const images=[...document.images].filter(i=>{const b=i.getBoundingClientRect();return full||b.top<innerHeight&&b.bottom>0});if(full)images.forEach(i=>i.loading='eager');await Promise.race([Promise.allSettled(images.map(i=>i.decode())),new Promise(r=>setTimeout(r,12000))]);},full);await page.waitForTimeout(300);}
async function go(page,route){const r=await page.goto(base+route,{waitUntil:'load',timeout:45000});if(!r||!r.ok()||new URL(page.url()).origin!==base)throw Error('HTTP/navigation failure: '+route);await settle(page);}
async function qa(page,locale,full=false){return page.evaluate(({locale,full})=>{const issues=[];if(document.documentElement.lang!==locale||document.documentElement.dir!==(locale==='ar'?'rtl':'ltr'))issues.push('Incorrect root HTML locale or direction');const main=document.querySelector('main');const scope=main?.closest('[lang][dir]');if(!scope)issues.push('Missing localized layout');else{if(getComputedStyle(main).direction!==(locale==='ar'?'rtl':'ltr')||scope.dir!==(locale==='ar'?'rtl':'ltr'))issues.push('Incorrect effective direction');if(scope.lang!==locale)issues.push('Incorrect effective language');}if(document.documentElement.scrollWidth>innerWidth+2)issues.push('Horizontal overflow');for(const i of document.images){const b=i.getBoundingClientRect();if(b.width&&b.height&&(full||b.bottom>0&&b.top<innerHeight)&&(!i.complete||!i.naturalWidth))issues.push('Missing image: '+(i.alt||'untitled'));}if(!document.body.innerText.trim()||/Application error:|Unhandled Runtime Error|404: This page could not be found/.test(document.body.innerText))issues.push('Error page');return issues;},{locale,full});}
async function context(browser,device,videoDir){const {width,height,dpr}=devices[device];const c=await browser.newContext({viewport:{width,height},deviceScaleFactor:dpr,isMobile:device==='mobile',hasTouch:device==='mobile',acceptDownloads:false,...(videoDir?{recordVideo:{dir:videoDir,size:{width,height}}}:{})});await c.route('**/*',r=>{const u=new URL(r.request().url());return ['GET','HEAD','OPTIONS'].includes(r.request().method())||(u.origin===base&&u.pathname.startsWith('/api/sandbox/'))?r.continue():r.abort();});return c;}
async function snapshot(p,sector,locale,device,tag,folder,full=false){await settle(p,full);const issues=await qa(p,locale,full),file=path.join(out,folder,sector+'-'+locale+'-'+device+'-'+tag+'.png');await p.screenshot({path:file,fullPage:full,animations:'disabled',scale:'device',timeout:45000});const res=pngSize(file),d=devices[device];if(res[0]!==d.width*d.dpr||(!full&&res[1]!==d.height*d.dpr))issues.push('Unexpected resolution');add(file,sector,locale,new URL(p.url()).pathname,res,issues,'screenshot');}
async function detail(p,listing,home,preferred){if(preferred)return home+'/'+preferred;const links=await p.locator('a[href]').evaluateAll(links=>links.map(a=>a.getAttribute('href')));const hit=links.find(h=>h&&h.startsWith(listing+'/')&&h.slice(listing.length+1).split(/[?#]/)[0].replace(/\/$/,'').split('/').length===1);if(!hit)throw Error('No detail link');return hit;}
async function feature(p,sector,locale,home,listing){
 if(sector==='interiors-kitchens'){await go(p,home);const b=p.locator('#layout-studio').getByRole('button',{name:locale==='ar'?'حرف U':'U-shaped',exact:true});await b.click();await p.locator('#layout-studio button[aria-pressed=true]').filter({hasText:locale==='ar'?'حرف U':'U-shaped'}).waitFor({state:'visible'});}
 else if(sector==='furniture'){await go(p,home);await p.locator('#studio-configurator').getByRole('button',{name:locale==='ar'?'المعيشة':'Living',exact:true}).click();}
 else if(sector==='construction'){await go(p,listing);await p.getByRole('button',{name:'residential',exact:true}).click();}
 else if(sector==='real-estate'){await go(p,listing);await p.locator('select').filter({has:p.locator('option[value="7000000"]')}).first().selectOption('7000000');}
 else if(sector==='dental'){await go(p,home);const b=p.locator('button[aria-controls=lumen-visit-topic]').nth(3);await b.click();if(await b.getAttribute('aria-pressed')!=='true')throw Error('Care selection not confirmed');}
 else{await go(p,home);await p.getByRole('heading',{name:/Paint Correction Stage Comparator|حاسبة مراحل تصحيح الطلاء/}).locator('../..').getByRole('button').nth(1).click();}
}
async function smooth(p,d=550,ms=2300){await p.evaluate(([d,ms])=>new Promise(resolve=>{const s=scrollY,t=performance.now();function f(n){const x=Math.min(1,(n-t)/ms);scrollTo(0,s+d*x*x*(3-2*x));if(x<1)requestAnimationFrame(f);else resolve();}requestAnimationFrame(f);}),[d,ms]);}
async function cmsOpen(p,locale){await go(p,'/'+locale+'/studio/interiors-kitchens');const opening=p.waitForResponse(r=>new URL(r.url()).pathname==='/api/sandbox/interiors-kitchens'&&r.request().method()==='POST');await p.getByRole('button',{name:locale==='ar'?'فتح مساحة العمل':'Open workspace',exact:true}).click();const opened=await opening;if(!opened.ok())throw Error('CMS open HTTP '+opened.status());const mark=p.locator('section').filter({has:p.getByRole('heading',{name:locale==='ar'?'محتوى الصفحة':'Page content',exact:true})}).locator('input[lang='+locale+']').first();await mark.waitFor({state:'visible'});return mark;}
async function cmsSave(p,mark,locale){await mark.fill(locale==='ar'?'تصميم مطبخ حسب احتياجاتك — عرض تجريبي':'Made-to-measure kitchen design — demo');const saving=p.waitForResponse(r=>new URL(r.url()).pathname==='/api/sandbox/interiors-kitchens'&&r.request().method()==='POST');await p.getByRole('button',{name:locale==='ar'?'حفظ التعديلات':'Save changes',exact:true}).first().click();const saved=await saving;if(!saved.ok())throw Error('CMS save HTTP '+saved.status());await p.getByRole('status').filter({hasText:locale==='ar'?'تم حفظ التعديلات.':'Your changes were saved.'}).waitFor({timeout:10000});}
async function clip(browser,sector,locale,device,route,prepare,action,tag){
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'mavvix-video-'));
 const c=await context(browser,device),p=await c.newPage();
 let session,recording=false,firstTimer;
 try{
  await go(p,route);const prepared=prepare?await prepare(p):null;await settle(p);
  const issues=await qa(p,locale),{width,height}=devices[device];
  const frames=[];let started=null,resolveFirst;
  const first=new Promise(resolve=>{resolveFirst=resolve;});
  session=await c.newCDPSession(p);await session.send('Page.enable');
  session.on('Page.screencastFrame',event=>{
   const now=performance.now();
   if(started===null){started=now;resolveFirst();}
   frames.push({ms:now-started,data:Buffer.from(event.data,'base64')});
   session.send('Page.screencastFrameAck',{sessionId:event.sessionId}).catch(()=>{});
  });
  await session.send('Page.startScreencast',{format:'jpeg',quality:92,maxWidth:width,maxHeight:height,everyNthFrame:1});recording=true;
  await Promise.race([first,new Promise((_,reject)=>{firstTimer=setTimeout(()=>reject(Error('No initial Chromium screencast frame')),5000);})]);clearTimeout(firstTimer);
  await p.waitForTimeout(1250);
  const actionStart=performance.now()-started;
  await action(p,prepared);
  const actionEnd=performance.now()-started;
  issues.push(...await qa(p,locale));
  const durationTarget=4700;
  if(actionEnd>durationTarget-900)issues.push('Interaction exceeded visible post-action window');
  await p.waitForTimeout(Math.max(0,durationTarget-(performance.now()-started)));
  await session.send('Page.stopScreencast');recording=false;
  const usable=frames.filter(frame=>frame.ms<=durationTarget);
  if(!usable.length)throw Error('No live Chromium frames');
  const before=usable.filter(frame=>frame.ms<actionStart).at(-1)||usable[0];
  const after=usable.filter(frame=>frame.ms>=actionStart).at(-1);
  if(!after||before.data.equals(after.data))issues.push('No distinct recorded post-action frame');
  const fps=30,total=Math.round(durationTarget/1000*fps);
  let index=0,lastIndex=-1,source='';
  for(let i=0;i<total;i++){
   const ms=i*1000/fps;while(index+1<usable.length&&usable[index+1].ms<=ms)index++;
   if(index!==lastIndex){source=path.join(tmp,'source-'+index+'.jpg');fs.writeFileSync(source,usable[index].data);lastIndex=index;}
   fs.linkSync(source,path.join(tmp,'frame-'+String(i).padStart(4,'0')+'.jpg'));
  }
  const file=path.join(out,'recordings',device,tag+'-'+locale+'-'+device+'.mp4');
  cp.execFileSync('ffmpeg',['-v','error','-y','-framerate',String(fps),'-start_number','0','-i',path.join(tmp,'frame-%04d.jpg'),'-vf','scale='+width+':'+height+':flags=lanczos,setsar=1','-frames:v',String(total),'-c:v','libx264','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',file]);
  const info=JSON.parse(cp.execFileSync('ffprobe',['-v','error','-select_streams','v:0','-show_streams','-show_format','-of','json',file]));
  const s=info.streams[0],duration=Number(info.format.duration);
  if(duration<3||duration>5)issues.push('Duration outside target');
  if(s.width!==width||s.height!==height)issues.push('Incorrect recording viewport dimensions');
  add(file,sector,locale,route,[s.width,s.height],issues,'recording',{duration_seconds:duration,encoded_fps:s.r_frame_rate,capture_method:'Timestamped live Chromium CDP screencast frames; resampled to 30 fps without tail trimming',captured_frame_count:usable.length,pre_action_seconds:Math.round(actionStart)/1000,post_action_seconds:Math.max(0,Math.round(durationTarget-actionEnd)/1000),note:'Frame sampling rate varies with actual browser repaint; not a native 30 fps guarantee. Individual motion review required.'});
 }finally{
  clearTimeout(firstTimer);
  if(recording&&session)await session.send('Page.stopScreencast').catch(()=>{});
  if(session)await session.detach().catch(()=>{});
  await c.close().catch(()=>{});fs.rmSync(tmp,{recursive:true,force:true});
 }
}
async function prepareInteraction(p,sector,locale){
 let target;
 if(sector==='interiors-kitchens')target=p.locator('#layout-studio').getByRole('button',{name:locale==='ar'?'حرف U':'U-shaped',exact:true});
 else if(sector==='furniture')target=p.getByRole('navigation',{name:locale==='ar'?'تصفية حسب الغرفة':'Filter by room'}).getByRole('link',{name:locale==='ar'?'المعيشة':'Living',exact:true});
 else if(sector==='car-detailing')target=p.getByRole('navigation',{name:locale==='ar'?'تصفية الخدمات':'Service filters'}).getByRole('link',{name:locale==='ar'?'الحماية':'Protection',exact:true});
 else if(sector==='dental')target=p.getByRole('button',{name:locale==='ar'?'المتابعة لاختيار الطبيب والموعد':'Continue to Specialist & Window',exact:true});
 else if(sector==='construction')target=p.getByRole('button',{name:'residential',exact:true});
 else if(sector==='real-estate')target=p.locator('select').filter({has:p.locator('option[value="7000000"]')}).first();
 if(target){await target.waitFor({state:'visible'});await target.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));await settle(p);}
 return target;
}
async function performInteraction(p,sector,locale,target){
 if(sector==='interiors-kitchens'){await target.click();await target.locator('xpath=..').locator('button[aria-pressed=true]').filter({hasText:locale==='ar'?'حرف U':'U-shaped'}).waitFor({state:'visible'});if(p.viewportSize().width<600){await p.locator('#layout-studio svg[role=img]').evaluate(el=>el.scrollIntoView({block:'center',behavior:'smooth'}));await p.waitForTimeout(500);}return;}
 if(sector==='furniture'||sector==='car-detailing'){
  const key=sector==='furniture'?'room':'category',value=sector==='furniture'?'living':'protection';
  await target.click();await p.waitForURL(u=>u.searchParams.get(key)===value,{timeout:8000});
  await p.locator('nav a[aria-current="page"][href*="'+key+'='+value+'"]').waitFor({state:'visible'});
  const item=p.locator('main article').first();await item.waitFor({state:'visible'});await item.evaluate(el=>el.scrollIntoView({block:'start',behavior:'smooth'}));await p.waitForTimeout(900);return;
 }
 if(sector==='dental'){await target.click();const label=p.getByText(locale==='ar'?'1. اختر الطبيب المتخصص (اختياري)':'1. Select Practitioner (Optional)',{exact:true});await label.waitFor({state:'visible'});await label.evaluate(el=>el.scrollIntoView({block:'center',behavior:'smooth'}));await p.waitForTimeout(900);return;}
 if(sector==='real-estate'){await target.selectOption('7000000');if(await target.inputValue()!=='7000000')throw Error('Property filter not applied');await smooth(p,240,1200);return;}
 await target.click();if(p.viewportSize().width<600){const result=p.locator('main article').first();if(await result.count())await result.evaluate(el=>el.scrollIntoView({block:'center',behavior:'smooth'}));else await smooth(p,420,900);}else await smooth(p,180,900);
}
function fail(sector,locale,device,tag,e){failures.push({sector,locale,device,asset:tag,error:String(e).slice(0,500)});manifest();console.log('Capture failed:',sector,locale,device,tag,String(e).slice(0,500));}
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox']});try{
for(const [sector,[name,list,form,preferred]] of Object.entries(sectors))for(const locale of ['ar','en'])for(const device of Object.keys(devices)){
 const home='/'+locale+'/preview/'+sector,listing=home+'/'+list,formRoute=home+'/'+form,c=await context(browser,device),p=await c.newPage();
 const shots=device==='desktop'?[['hero',()=>go(p,home)],['full-home',()=>go(p,home)],['listing',()=>go(p,listing)],['detail',async()=>{await go(p,listing);await go(p,await detail(p,listing,home,preferred));}],['interactive',()=>feature(p,sector,locale,home,listing)],['request-form',()=>go(p,formRoute)]]:[['home',()=>go(p,home)],['nav-cta',async()=>{await go(p,home);await p.locator('[data-mobile-sector-nav] button').first().click();await p.locator('[data-mobile-sector-nav] nav').first().waitFor({state:'visible'});}]];
 for(const [tag,act] of shots)try{await act();await snapshot(p,sector,locale,device,tag,tag==='full-home'?'screenshots/full-page':'screenshots/'+device,tag==='full-home');}catch(e){fail(sector,locale,device,tag,e);}
 await c.close();const route=sector==='interiors-kitchens'?home:sector==='dental'?formRoute:listing;
 try{await clip(browser,sector,locale,device,route,p=>prepareInteraction(p,sector,locale),(p,target)=>performInteraction(p,sector,locale,target),sector);}catch(e){fail(sector,locale,device,'video',e);}
}
for(const locale of ['ar','en'])for(const device of Object.keys(devices)){const sector='interiors-kitchens',route='/'+locale+'/studio/'+sector,c=await context(browser,device),p=await c.newPage();try{const mark=await cmsOpen(p,locale);await cmsSave(p,mark,locale);await p.getByRole('status').scrollIntoViewIfNeeded();await snapshot(p,sector,locale,device,'cms-saved','dashboard');}catch(e){fail(sector,locale,device,'cms',e);}finally{await c.close();}
try{await clip(browser,sector,locale,device,route,async p=>{const m=await cmsOpen(p,locale);await m.scrollIntoViewIfNeeded();return m;},async(p,m)=>{await cmsSave(p,m,locale);await p.getByRole('status').scrollIntoViewIfNeeded();},'cms-forma');}catch(e){fail(sector,locale,device,'cms-video',e);}}
}finally{await browser.close();manifest();fs.writeFileSync(path.join(out,'QA_REPORT.md'),'# Automated capture report\n\nSource: '+sourceSha+'\n\nScreenshots: '+assets.filter(a=>a.type==='screenshot').length+'\n\nRecordings: '+assets.filter(a=>a.type==='recording').length+'\n\nFailures: '+failures.length+'\n\nRoot HTML locale and direction are now explicitly checked alongside effective content direction. Mobile dock uses smaller touch targets (minimum 44 CSS pixels) and a scrollable expanded panel. Individual visual review remains required. All browser assets require individual visual inspection before advertising. The improved capture shows catalogue filter selection and the appointment preference wizard without submitting a request; CMS changes only affect a private demo workspace. No real requests, bookings or payments were submitted. All businesses are fictional concepts. Logo copies are unmodified repository assets.\n');}console.log('CAPTURE_SUMMARY',JSON.stringify({screenshots:assets.filter(a=>a.type==='screenshot').length,recordings:assets.filter(a=>a.type==='recording').length,logos:assets.filter(a=>a.type==='official-logo').length,automated_qa_failed:assets.filter(a=>a.qa_status==='FAILED_AUTOMATED_QA').map(a=>({filename:a.filename,issues:a.issues})),failures}));if(failures.length||assets.some(a=>a.qa_status==='FAILED_AUTOMATED_QA')||assets.filter(a=>a.type==='screenshot').length!==100||assets.filter(a=>a.type==='recording').length!==28)process.exitCode=1;})().catch(e=>{console.error(e);process.exitCode=1;});
