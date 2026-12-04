// اللاعب يغيّر صورته بنفسه (تمرين ساف / نخبة السبت) — وضع بدون إنترنت وقاعدة بيانات وهمية
const { chromium } = require('playwright');
const fs=require('fs');
const APP=process.argv[2]||'training', MODE=process.argv[3]||'local', THEME=process.argv[4]||'light';
const PFX=APP==='elite'?'saff_el_':'saff_tr_';
(async()=>{
  const browser=await chromium.launch();
  const ctx=await browser.newContext({viewport:{width:390,height:844},locale:'ar',colorScheme:THEME});
  const page=await ctx.newPage(); const errors=[];
  page.on('pageerror',e=>errors.push('PAGEERR '+e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/net::|Failed to load resource/.test(m.text()))errors.push('CONSOLE '+m.text());});
  const mock=fs.readFileSync(__dirname+'/fbmock.js','utf8');
  await page.route(/gstatic\.com|googleapis\.com/,r=>{const u=r.request().url();
    if(MODE==='cloud'&&u.includes('firebase-app-compat'))return r.fulfill({status:200,contentType:'application/javascript',body:mock});
    if(MODE==='cloud'&&u.includes('firebasejs'))return r.fulfill({status:200,contentType:'application/javascript',body:'/*noop*/'});
    return r.abort();});
  await page.route(/cdn\.jsdelivr/,r=>r.abort());
  const ok=(c,m)=>{ if(!c){ console.log('❌ FAIL: '+m); process.exitCode=1;} else console.log('✓ '+m); };
  await page.addInitScript((p)=>{window.__PERSIST=true;try{localStorage.setItem(p+'open','*');localStorage.setItem(p+'tour','1');}catch(e){}},PFX);
  await page.goto(`http://127.0.0.1:8765/${APP}.html${MODE==='local'?'?local':''}`);
  await page.waitForSelector('#pg-home.active');
  // لاعب مسجّل وعنده كلمة سر، والجهاز عارف إنه هو
  await page.evaluate((p)=>{ var was=isCoach; isCoach=true;
    putMany({'players/me1':{name:'لاعب الصورة',pos:'CM',age:25,attrs:{pac:60,sho:60,pas:60,dri:60,def:60,phy:60,gk:25}},'players/o1':{name:'لاعب ثاني',pos:'ST',age:25,attrs:{pac:60,sho:60,pas:60,dri:60,def:60,phy:60,gk:25}}});
    var h=pinHash('me1','1234'); putVote('pins/me1',h); isCoach=false; localStorage.setItem(p+'me','me1'); localStorage.setItem(p+'meh',h); render(); },PFX);
  await page.waitForTimeout(300);
  ok(await page.evaluate(()=>myId()==='me1'&&!isCoach),'الجهاز معروف إنه للاعب (مو إدارة)');
  await page.evaluate(()=>openPlayer('me1')); await page.waitForSelector('#myPhotoBtn');
  ok((await page.textContent('#myPhotoBtn')).includes('أضف صورتي'),'في ملفه زر «أضف صورتي»');
  await page.evaluate(()=>{closeModal();openPlayer('o1');}); await page.waitForTimeout(300);
  ok(!(await page.$('#myPhotoBtn')),'ملف لاعب ثاني ما فيه الزر');
  await page.evaluate(()=>{closeModal();openPlayer('me1');}); await page.waitForSelector('#myPhotoBtn');
  await page.click('#myPhotoBtn'); await page.waitForSelector('#mp_save');
  await page.setInputFiles('#f_file','ball.png'); await page.waitForSelector('#cropOk',{timeout:40000}); await page.click('#cropOk'); await page.waitForTimeout(300);
  ok(!!(await page.$('#f_pv img.pv')),'الصورة انقصّت وظهرت قبل الحفظ');
  await page.click('#mp_save'); await page.waitForTimeout(900);
  const r=await page.evaluate(()=>({photo:!!photoSrc(P('me1')),pv:P('me1').pv,other:!!photoSrc(P('o1'))}));
  ok(r.photo&&r.pv>0&&!r.other,'صورته انحفظت (ورقم نسختها) وما لمست غيره');
  if(MODE==='cloud'){ const t=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('__fb')||'{}')); const root=t[ROOT_NAME()]||{};
    ok(!!(root.photos&&root.photos.me1)&&!!(root.players&&root.players.me1&&root.players.me1.pv),'انكتبت في قاعدة البيانات (photos + pv)'); }
  await page.reload(); await page.waitForSelector('#pg-home.active'); await page.waitForTimeout(600);
  ok(await page.evaluate(()=>!!photoSrc(P('me1'))),'الصورة باقية بعد إعادة فتح التطبيق');
  await page.evaluate(()=>openPlayer('me1')); await page.waitForSelector('#myPhotoBtn');
  ok((await page.textContent('#myPhotoBtn')).includes('تغيير صورتي'),'الزر صار «تغيير صورتي»');
  await page.screenshot({path:`${__dirname}/.work/myphoto-${APP}-${MODE}-${THEME}.png`});
  await page.click('#myPhotoBtn'); await page.waitForSelector('#mp_del'); await page.click('#mp_del'); await page.click('#mp_save'); await page.waitForTimeout(700);
  ok(await page.evaluate(()=>!photoSrc(P('me1'))),'«إزالة» تشيل صورته');
  ok(errors.length===0,'بدون أخطاء في الصفحة '+errors.slice(0,3).join(' | '));
  await browser.close();
})().catch(e=>{console.log('CRASH',e.message);process.exit(1);});
function ROOT_NAME(){return APP==='elite'?'training_elite':'training';}
