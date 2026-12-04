// لاعب الشهر: الفائز ما يطلع للاعبين (ينعلن في الملعب)، والإدارة تشوفه
const { chromium } = require('playwright');
const APP = process.argv[2]||'training', THEME = process.argv[3]||'light';
const KEY = APP==='elite'?'saff_el_coach':'saff_tr_coach';
(async()=>{
  const browser=await chromium.launch();
  const ok=(c,m)=>{ if(!c){ console.log('❌ FAIL: '+m); process.exitCode=1;} else console.log('✓ '+m); };
  for(const coach of [false,true]){
    const ctx=await browser.newContext({viewport:{width:390,height:844},locale:'ar',colorScheme:THEME});
    const page=await ctx.newPage(); const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route(/gstatic\.com|googleapis\.com|cdn\.jsdelivr/,r=>r.abort());
    await page.addInitScript(([k,c])=>{ if(c) localStorage.setItem(k,'1'); },[KEY,coach]);
    await page.clock.setFixedTime(new Date('2026-12-10T12:00:00')); // بعد ما يقفل تصويت نوفمبر
    await page.goto(`http://127.0.0.1:8765/${APP}.html?local`);
    await page.waitForSelector('#pg-home.active');
    // شهر منتهي تصويته وله فائز
    const r=await page.evaluate((coach)=>{
      var was=isCoach; isCoach=true;
      putMany({'players/w1':{name:'الفائز',pos:'ST',age:25,attrs:{pac:70,sho:70,pas:70,dri:70,def:70,phy:70,gk:25}},'players/w2':{name:'ثاني',pos:'CM',age:25,attrs:{pac:60,sho:60,pas:60,dri:60,def:60,phy:60,gk:25}}});
      var ym=POTM_FROM; putVote('potm/'+ym,{c:['w1','w2'],r:2,w:'w1',v:{a:'w1',b:'w1',c:'w2'}});
      isCoach=coach; render();
      var cur=potmCurYm(), closed=potmCurYm()===ym&&Date.now()>=potmCloseTs(ym);
      return {winner:potmWinner(ym), badge:potmBadge('w1'), wins:potmWins('w1').length, ym:ym, cur:cur, closed:closed, home:potmHomeH()};
    },coach);
    ok(r.winner==='w1'&&r.closed,'('+(coach?'الإدارة':'لاعب')+') الفائز محسوب داخلياً');
    if(!coach){
      ok(r.badge==='','اللاعب: ما فيه وسام 🏅 جنب اسم الفائز');
      ok(!r.home.includes('potmWin'),'اللاعب: ما فيه بطاقة الفائز في الرئيسية');
      ok(r.home.includes('potmClosed')&&r.home.includes('انتهى التصويت')&&r.home.includes('ستُعلن في الملعب')&&!r.home.includes('الفائز'),'اللاعب: بطاقة «انتهى التصويت · النتيجة ستُعلن في الملعب» بدون اسم الفائز');
      ok(await page.isVisible('#potmClosed'),'اللاعب: البطاقة ظاهرة في الرئيسية');
      await page.evaluate(()=>openPlayer('w1')); await page.waitForTimeout(300);
      ok(!(await page.$('#profPotm')),'اللاعب: ملف الفائز ما فيه «لاعب الشهر»');
      await page.evaluate(()=>{closeModal();go('players');}); await page.waitForTimeout(300);
      ok(!(await page.$('.potm-b')),'اللاعب: صفحة اللاعبين ما فيها وسام');
    } else {
      ok(r.wins===1&&r.badge.includes('🏅'),'الإدارة: الوسام يطلع لها');
      if(r.cur===r.ym) ok(r.home.includes('potmWin')&&r.home.includes('potmPriv')&&!r.home.includes('potmClosed'),'الإدارة: بطاقة الفائز مع ملاحظة إنها للإدارة بس');
      await page.evaluate(()=>openPlayer('w1')); await page.waitForTimeout(300);
      ok(!!(await page.$('#profPotm')),'الإدارة: ملف الفائز فيه «لاعب الشهر»');
    }
    ok(errors.length===0,'بدون أخطاء '+errors.slice(0,2).join(' | '));
    await ctx.close();
  }
  await browser.close();
})().catch(e=>{console.log('CRASH',e.message);process.exit(1);});
