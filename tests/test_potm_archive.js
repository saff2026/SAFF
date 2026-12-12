// أرشيف لاعب الشهر + متى تنكشف النتيجة للاعبين (بعد يوم من نهاية أول تمرين بعد قفل التصويت)
const { chromium } = require('playwright');
const APP = process.argv[2]||'training', THEME = process.argv[3]||'light';
const PFX = APP==='elite'?'saff_el_':'saff_tr_';
(async()=>{
  const browser=await chromium.launch();
  const ok=(c,m)=>{ if(!c){ console.log('❌ FAIL: '+m); process.exitCode=1;} else console.log('✓ '+m); };
  // when: 'before' = بعد القفل وبدون تمرين · 'done' = تمرين خلص قبل أقل من يوم · 'pub' = بعد يوم من نهايته
  for(const [when,clock] of [['before','2026-12-10T12:00:00'],['done','2026-12-13T08:00:00'],['pub','2026-12-14T12:00:00']]) for(const coach of [false,true]){
    const ctx=await browser.newContext({viewport:{width:390,height:844},locale:'ar',colorScheme:THEME});
    const page=await ctx.newPage(); const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route(/gstatic\.com|googleapis\.com|cdn\.jsdelivr/,r=>r.abort());
    await page.addInitScript(([p,c])=>{ localStorage.setItem(p+'tour','1'); if(c) localStorage.setItem(p+'coach','1'); },[PFX,coach]);
    await page.clock.setFixedTime(new Date(clock));
    await page.goto(`http://127.0.0.1:8765/${APP}.html?local`);
    await page.waitForSelector('#pg-home.active');
    const who=(coach?'الإدارة':'اللاعب')+' ['+when+']';
    await page.evaluate(([coach,when])=>{ isCoach=true; var m={};
      ['w1','w2','w3'].forEach(function(id,i){m['players/'+id]={name:['عمر','يزن','سعود'][i],pos:'ST',age:25,attrs:{pac:60,sho:60,pas:60,dri:60,def:60,phy:60,gk:25}};});
      if(when!=='before'){ var d=new Date(2026,11,12,20,0,0); m['sessions/sx']={date:'2026-12-12',time:'20:00',status:'done',finished:new Date(2026,11,12,22,0,0).getTime(),teams:{A:{name:'أ'},B:{name:'ب'}}}; }
      putMany(m);
      putVote('potm/'+POTM_FROM,{c:['w1','w2','w3'],r:2,v:{a:'w1',b:'w1',c:'w1',d:'w2',e:'w2',f:'w3'}});
      isCoach=coach; render(); },[coach,when]);
    await page.waitForTimeout(200);
    const pub=await page.evaluate(()=>potmPublic(POTM_FROM));
    ok(pub===(when==='pub'),who+': النتيجة '+(when==='pub'?'انكشفت':'مخفية')+' للكل');
    const home=await page.evaluate(()=>potmHomeH());
    if(!coach){
      if(when==='pub'){ ok(home.includes('potmWin')&&home.includes('عمر')&&home.includes('potm-2026-11.jpg')&&!home.includes('potmPriv'),who+': بطاقة الفائز (مع صورة التتويج) تطلع في الرئيسية'); ok(await page.evaluate(()=>potmBadge('w1').includes('🏅')),who+': وسام 🏅 جنب اسم الفائز'); }
      else { ok(!home.includes('potmWin'),who+': ما فيه بطاقة الفائز'); ok(await page.evaluate(()=>potmBadge('w1')===''),who+': ما فيه وسام'); }
    } else ok(home.includes('potmWin')&&home.includes('potm-2026-11.jpg')&&(when==='pub'?!home.includes('potmPriv'):home.includes('potmPriv')),who+': بطاقة الفائز'+(when==='pub'?' بدون ملاحظة القفل':' مع ملاحظة «تشوفه الإدارة بس»'));
    await page.evaluate(()=>go('archive')); await page.waitForTimeout(250);
    const hasBtn=!!(await page.$('#potmArchBtn'));
    if(!coach&&when!=='pub') ok(!hasBtn,who+': الأرشيف ما فيه لاعب الشهر للحين');
    else {
      ok(hasBtn,who+': زر «لاعبين الشهر» في صفحة الأرشيف');
      await page.click('#potmArchBtn'); await page.waitForSelector('.potm-arch');
      const a=await page.evaluate(()=>{var c=document.querySelector('.potm-arch');return {txt:c.textContent,rows:[...c.querySelectorAll('.pa-row')].map(r=>r.dataset.id+':'+r.querySelector('b').textContent)};});
      ok(a.rows.join(',')==='w1:3,w2:2,w3:1'&&a.txt.includes('🏆 عمر')&&a.txt.includes('صوّت 6 لاعبين'),who+': نتائج التصويت مرتبة (3،2،1) والفائز والمجموع — '+a.rows.join(','));
      ok(await page.evaluate(()=>new Promise(r=>{var i=document.querySelector('.potm-arch img');if(!i)return r(false);var d=()=>r(i.complete&&i.naturalWidth>0);i.complete?d():(i.onload=d,i.onerror=()=>r(false));})),who+': صورة التتويج تظهر في الأرشيف وتنحمّل');
      ok(a.txt.includes('🔒')===(coach&&when!=='pub'),who+': ملاحظة القفل '+(coach&&when!=='pub'?'موجودة':'مو موجودة'));
      if(coach&&when==='pub'&&THEME==='light') await page.screenshot({path:`${__dirname}/.work/potm-archive-${APP}.png`});
    }
    ok(errors.length===0,who+': بدون أخطاء '+errors.slice(0,2).join(' | '));
    await ctx.close();
  }
  await browser.close();
})().catch(e=>{console.log('CRASH',e.message);process.exit(1);});
