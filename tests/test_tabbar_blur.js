// بعد ما تتسكّر لوحة المفاتيح (آيفون يعلّق ارتفاع الشاشة): الشريط والنوافذ ترجع لمكانها
// 1) الحالة العادية: الشريط بأسفل الشاشة والصفحة ترجع لمكانها بعد blur
// 2) نقلّد العلقة: الشاشة تبان قصيرة (innerHeight=544 والحجم الحقيقي 844) → يتفعّل التحديد اليدوي ويرجع الوضع طبيعي بعد ما تنحل
const { chromium } = require('playwright');
const APP = process.argv[2]||'training';
const PFX = APP==='elite'?'saff_el_':'saff_tr_';
(async()=>{
  const browser=await chromium.launch();
  const ok=(c,m)=>{ if(!c){ console.log('❌ FAIL: '+m); process.exitCode=1;} else console.log('✓ '+m); };
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'ar'});
  const page=await ctx.newPage(); const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route(/gstatic\.com|googleapis\.com|cdn\.jsdelivr/,r=>r.abort());
  await page.addInitScript(p=>{ localStorage.setItem(p+'tour','1'); localStorage.setItem(p+'coach','1'); localStorage.setItem(p+'open','*'); },PFX);
  await page.clock.setFixedTime(new Date('2026-12-10T21:00:00'));
  await page.goto(`http://127.0.0.1:8765/${APP}.html?local`);
  await page.waitForSelector('#pg-home.active');
  await page.evaluate(()=>{ isCoach=true; var m={};
    ['a','b','c'].forEach(function(id,i){m['players/'+id]={name:'لاعب'+i,pos:'ST',age:25,attrs:{pac:60,sho:60,pas:60,dri:60,def:60,phy:60,gk:25}};});
    m['sessions/sx']={date:'2026-12-10',time:'20:00',status:'open',created:1,size:2,teams:{A:{name:'الأخضر'},B:{name:'الأبيض'}},att:{a:true,b:true,c:true}};
    putMany(m); render(); go('session'); });
  await page.waitForSelector('#rin-a');
  // 1) الحالة العادية
  await page.evaluate(()=>window.scrollTo(0,300)); await page.waitForTimeout(150);
  const y0=await page.evaluate(()=>window.pageYOffset);
  await page.evaluate(()=>document.getElementById('rin-a').focus({preventScroll:true})); await page.waitForTimeout(100);
  await page.evaluate(()=>document.getElementById('rin-a').blur());
  await page.waitForTimeout(700);
  const r=await page.evaluate(()=>{var b=document.querySelector('.tabbar').getBoundingClientRect();return {gap:innerHeight-b.bottom,y:window.pageYOffset,fix:document.documentElement.classList.contains('vvfix')};});
  ok(r.gap>=0&&r.gap<=16,'الشريط بأسفل الشاشة (المسافة '+r.gap.toFixed(1)+'px)');
  ok(Math.abs(r.y-y0)<=1,'الصفحة رجعت لمكانها ('+y0+' ← '+r.y+')');
  ok(!r.fix,'ما يتفعّل التحديد اليدوي في الوضع العادي');
  // 2) نقلّد العلقة
  await page.setViewportSize({width:390,height:544});
  await page.evaluate(()=>{ Object.defineProperty(window.visualViewport,'height',{configurable:true,get:()=>844}); window.healViewport(); });
  await page.waitForTimeout(900);
  const st=await page.evaluate(()=>{ openModal('<div style="height:200px">x</div>'); var t=document.querySelector('.tabbar').getBoundingClientRect(), o=document.getElementById('ov').getBoundingClientRect();
    return {fix:document.documentElement.classList.contains('vvfix'),vvh:getComputedStyle(document.documentElement).getPropertyValue('--vvh').trim(),tb:t.bottom,ob:o.bottom,oh:o.height}; });
  ok(st.fix&&st.vvh==='844px','يتفعّل التحديد اليدوي لما تنعلق الشاشة (--vvh='+st.vvh+')');
  ok(Math.abs(st.tb-(844-10))<=2,'الشريط رجع لأسفل الشاشة الحقيقية ('+st.tb.toFixed(0)+' من 844)');
  ok(Math.abs(st.ob-844)<=1&&Math.abs(st.oh-844)<=1,'النافذة تغطي الشاشة كاملة (ارتفاع '+st.oh.toFixed(0)+')');
  // ننحل العلقة
  await page.setViewportSize({width:390,height:844});
  await page.evaluate(()=>{ delete window.visualViewport.height; closeModal(); window.healViewport(); });
  await page.waitForTimeout(900);
  const fin=await page.evaluate(()=>{var b=document.querySelector('.tabbar').getBoundingClientRect();return {fix:document.documentElement.classList.contains('vvfix'),gap:innerHeight-b.bottom};});
  ok(!fin.fix&&fin.gap>=0&&fin.gap<=16,'بعد ما تنحل يرجع الوضع الطبيعي (مسافة '+fin.gap.toFixed(1)+'px)');
  ok(errors.length===0,'بدون أخطاء '+errors.slice(0,2).join(' | '));
  await browser.close();
})().catch(e=>{console.log('CRASH',e.message);process.exit(1);});
