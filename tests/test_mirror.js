// اختبار: تسجيل اللاعب في رياضة ما ينعكس على رياضة ثانية، والتعديل ينعكس فقط على المسجّل فيها
const { chromium } = require('playwright');
(async()=>{
  const browser=await chromium.launch(); const page=await (await browser.newContext({viewport:{width:390,height:844}})).newPage();
  const errors=[]; page.on('pageerror',e=>errors.push(e.message));
  await page.route(/gstatic\.com|googleapis\.com|cdn\.jsdelivr/,r=>r.abort());
  const ok=(c,m)=>{ if(!c){ console.log('❌ FAIL: '+m); process.exitCode=1;} else console.log('✓ '+m); };
  await page.addInitScript(()=>{try{localStorage.setItem('saff_sp_open','*');localStorage.setItem('saff_sp_sport','football');localStorage.setItem('saff_sp_tour','1');}catch(e){}});
  await page.goto('http://127.0.0.1:8765/sports.html?local'); await page.waitForSelector('#pg-home.active');
  const r=await page.evaluate(async()=>{
    // قاعدة بيانات وهمية: في الطائرة اللاعب p1 مسجّل، و p2 مو مسجّل. البادل فاضي
    var store={'tm/local/volleyball/players/p1':{name:'قديم',pos:'OH'}}, writes=[];
    window.db={ref:function(p){return {once:function(){return Promise.resolve({exists:function(){return store[p]!==undefined;}});},update:function(u){writes.push({base:p,u:u});return Promise.resolve();}};}};
    mode='cloud';
    mirrorMap({'players/p1':{name:'جديد',age:30,pos:'CM',attrs:{pac:80}},'players/p2':{name:'ثاني',age:20},'players/p3':{name:'ثالث'},'photos/p2':'IMG2','photos/p1':'IMG1','pins/p1':'PIN1'});
    await new Promise(function(r){setTimeout(r,100);});
    var a=writes.slice(); writes.length=0;
    mirrorMap({'players/p1':null,'photos/p1':null,'players/p2':null});   // حذف: ما ينعكس
    await new Promise(function(r){setTimeout(r,100);});
    var b=writes.slice(); writes.length=0;
    mirrorMap({'players/p1/hidden':true,'players/p2/hidden':true});
    await new Promise(function(r){setTimeout(r,100);});
    return {a:a,b:b,c:writes.slice()};
  });
  const wv=r.a.filter(w=>w.base==='tm/local/volleyball'), wp=r.a.filter(w=>w.base==='tm/local/padel');
  ok(wp.length===0,'البادل: ما انكتب فيه شي (ما فيه لاعبين مسجّلين)');
  ok(wv.length===1,'الطائرة: كتابة وحدة');
  const u=wv[0]&&wv[0].u||{};
  ok(u['players/p1/name']==='جديد'&&u['players/p1/age']===30,'تعديل الاسم والعمر انعكس على p1 المسجّل في الطائرة');
  ok(!('players/p1/pos' in u)&&!Object.keys(u).some(k=>k.indexOf('attrs')>=0),'المركز والطاقات ما انلمسوا');
  ok(u['photos/p1']==='IMG1'&&u['pins/p1']==='PIN1','الصورة وكلمة السر انعكست على p1');
  ok(!Object.keys(u).some(k=>k.indexOf('p2')>=0||k.indexOf('p3')>=0),'p2 و p3 (غير مسجّلين في الطائرة) ما انضافوا');
  ok(r.b.length===0,'الحذف ما ينعكس');
  const uc=(r.c.filter(w=>w.base==='tm/local/volleyball')[0]||{}).u||{};
  ok(uc['players/p1/hidden']===true&&!('players/p2/hidden' in uc),'الإخفاء ينعكس على المسجّل فقط');
  ok(errors.length===0,'بدون أخطاء '+errors.join('|'));
  await browser.close();
})().catch(e=>{console.log('CRASH',e.message);process.exit(1);});
