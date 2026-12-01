// اختبار تسجيل اللاعب لنفسه بصورة في وضع السحابة (قاعدة وهمية) داخل مجموعة
const { chromium } = require('playwright');
const fs=require('fs');
(async()=>{
  const browser=await chromium.launch();
  const page=await (await browser.newContext({viewport:{width:390,height:844},locale:'ar'})).newPage();
  const errors=[]; page.on('pageerror',e=>errors.push('PAGEERR '+e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/net::|Failed to load resource/.test(m.text()))errors.push('CONSOLE '+m.text());});
  const mock=fs.readFileSync(__dirname+'/fbmock.js','utf8');
  await page.route(/gstatic\.com|googleapis\.com/,r=>{const u=r.request().url();
    if(u.includes('firebase-app-compat'))return r.fulfill({status:200,contentType:'application/javascript',body:mock});
    if(u.includes('firebasejs'))return r.fulfill({status:200,contentType:'application/javascript',body:'/*noop*/'});
    return r.abort();});
  await page.route(/cdn\.jsdelivr/,r=>r.abort());
  const ok=(c,m)=>{ if(!c){ console.log('❌ FAIL: '+m); process.exitCode=1;} else console.log('✓ '+m); };
  await page.addInitScript(()=>{window.__PERSIST=true;try{localStorage.setItem('saff_sp_open','*');localStorage.setItem('saff_sp_tour','1');}catch(e){}});
  const base='http://127.0.0.1:8765/sports.html';
  await page.goto(base); await page.waitForSelector('#grpNew');
  await page.click('#grpNew'); await page.fill('#gn','مجموعة الصور'); await page.fill('#gj','play77'); await page.fill('#gc','4321'); await page.click('#gSave');
  await page.waitForSelector('#pg-home.active',{timeout:8000}); await page.waitForTimeout(300);
  const gid=await page.evaluate(()=>GID);
  // نخرج من الإدارة: لاعب عادي
  await page.evaluate(()=>{coachLogout();}); await page.waitForTimeout(150); if(await page.isVisible('#ov.show')) await page.evaluate(()=>closeModal());
  await page.click('[data-t=players]'); await page.click('#selfRegBtn'); await page.waitForSelector('#sr_name');
  await page.fill('#sr_name','نواف الجديد'); await page.fill('#sr_age','24'); await page.fill('#sr_pin','2468'); await page.fill('#sr_pin2','2468');
  await page.setInputFiles('#f_file','ball.png'); await page.waitForSelector('#cropOk',{timeout:40000}); await page.click('#cropOk'); await page.waitForTimeout(300);
  await page.click('#sr_save'); await page.waitForTimeout(900);
  const t=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('__fb')||'{}'));
  const root=((t.tm||{})[gid]||{}).football||{}; const pid=Object.keys(root.players||{})[0];
  ok(!!pid&&root.players[pid].name==='نواف الجديد'&&root.players[pid].selfReg===true,'اللاعب انحفظ داخل مجموعته في قاعدة البيانات');
  ok(/^data:image\//.test((root.photos||{})[pid]||''),'صورته انحفظت في مسار الصور');
  ok(root.players[pid].pv>0,'رقم نسخة الصورة انحفظ');
  ok(!!(root.pins||{})[pid]&&!JSON.stringify(root.pins).includes('2468'),'كلمة السر انحفظت مشفّرة');
  const me=await page.evaluate(()=>({me:myId(),photo:!!(P(myId())&&photoSrc(P(myId())))}));
  ok(me.me===pid,'اللاعب دخل تلقائياً'); ok(me.photo,'صورته تظهر في التطبيق');
  ok(errors.length===0,'بدون أخطاء '+errors.slice(0,3).join('|'));
  await browser.close();
})().catch(e=>{console.log('CRASH',e.message);process.exit(1);});
