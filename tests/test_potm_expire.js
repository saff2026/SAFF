// لاعب الشهر: بطاقة الفائز في الرئيسية تبقى أسبوع واحد بعد الجائزة ثم تختفي.
// الوسام وملف اللاعب والأرشيف ما تتأثر (تبقى دائماً).
const { chromium } = require('playwright');
const APP = process.argv[2]||'training', THEME = process.argv[3]||'light';
const KEY = APP==='elite'?'saff_el_coach':'saff_tr_coach';
(async()=>{
  const browser=await chromium.launch();
  const ok=(c,m)=>{ if(!c){ console.log('❌ FAIL: '+m); process.exitCode=1;} else console.log('✓ '+m); };
  // التمرين خلص 7 ديسمبر 22:00 → الجائزة تنعلن للكل 8 ديسمبر 22:00 → بطاقة الرئيسية تختفي 15 ديسمبر 22:00
  const cases=[['2026-12-09T12:00:00','يوم 9 (داخل الأسبوع)',true],['2026-12-14T12:00:00','يوم 14 (آخر يوم بالأسبوع)',true],['2026-12-14T20:01:00','يوم 14 بعد بداية التمرين التالي',false],['2026-12-16T12:00:00','يوم 16 (بعد الأسبوع)',false]];
  for(const coach of [false,true]) for(const [when,label,shown] of cases){
    const who=(coach?'الإدارة':'لاعب')+' '+label;
    const ctx=await browser.newContext({viewport:{width:390,height:844},locale:'ar',colorScheme:THEME});
    const page=await ctx.newPage(); const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route(/gstatic\.com|googleapis\.com|cdn\.jsdelivr/,r=>r.abort());
    await page.addInitScript(([k,c])=>{ if(c) localStorage.setItem(k,'1'); },[KEY,coach]);
    await page.clock.setFixedTime(new Date(when));
    await page.goto(`http://127.0.0.1:8765/${APP}.html?local`);
    await page.waitForSelector('#pg-home.active');
    const r=await page.evaluate((coach)=>{
      var was=isCoach; isCoach=true;
      putMany({'players/w1':{name:'الفائز',pos:'ST',age:25,attrs:{pac:70,sho:70,pas:70,dri:70,def:70,phy:70,gk:25}},'players/w2':{name:'ثاني',pos:'CM',age:25,attrs:{pac:60,sho:60,pas:60,dri:60,def:60,phy:60,gk:25}},
        'sessions/after':{date:'2026-12-07',time:'20:00',status:'done',finished:new Date(2026,11,7,22,0,0).getTime()}});
      var ym=POTM_FROM; putVote('potm/'+ym,{c:['w1','w2'],r:2,w:'w1',v:{a:'w1',b:'w1',c:'w2'}});
      isCoach=coach; render();
      return {pub:potmPublic(ym), exp:potmExpired(ym), badge:potmBadge('w1'), home:potmHomeH()};
    },coach);
    ok(r.pub,'('+who+') الجائزة معلنة للكل');
    ok(r.exp===!shown,'('+who+') انتهى الأسبوع: '+(r.exp?'نعم':'لا'));
    ok(r.home.includes('potmWin')===shown,'('+who+') بطاقة الفائز في الرئيسية '+(shown?'ظاهرة':'مختفية'));
    ok(!!(await page.$('#potmWin'))===shown,'('+who+') الرئيسية فعلياً '+(shown?'فيها البطاقة':'ما فيها البطاقة'));
    ok(r.badge.includes('🏅'),'('+who+') الوسام يبقى ظاهر');
    await page.evaluate(()=>openPlayer('w1')); await page.waitForTimeout(300);
    ok(!!(await page.$('#profPotm')),'('+who+') «لاعب الشهر» يبقى في ملف اللاعب');
    await page.evaluate(()=>{closeModal();go('archive');}); await page.waitForTimeout(300);
    ok(!!(await page.$('#potmArchBtn')),'('+who+') أرشيف «لاعبين الشهر» يبقى');
    ok(errors.length===0,'بدون أخطاء '+errors.slice(0,2).join(' | '));
    await ctx.close();
  }
  await browser.close();
})().catch(e=>{console.log('CRASH',e.message);process.exit(1);});
