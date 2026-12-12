// مؤشرات الطاقات في تعديل اللاعب: أثناء السحب ما نعيد ترتيب المؤشرات (هذا اللي كان يبطّئ السحب)
// والرقم والتقييم العام يتحدّثون.
const { chromium } = require('playwright');
const APP = process.argv[2]||'training', URL_BASE = process.argv[3]||'http://127.0.0.1:8765';
const KEY = APP==='elite'?'saff_el_coach':'saff_tr_coach';
(async()=>{
  const browser=await chromium.launch();
  const ok=(c,m)=>{ if(!c){ console.log('❌ FAIL: '+m); process.exitCode=1;} else console.log('✓ '+m); };
  const ctx=await browser.newContext({viewport:{width:390,height:844},locale:'ar'});
  const page=await ctx.newPage(); const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route(/gstatic\.com|googleapis\.com|cdn\.jsdelivr/,r=>r.abort());
  await page.addInitScript(k=>localStorage.setItem(k,'1'),KEY);
  await page.goto(`${URL_BASE}/${APP}.html?local`);
  await page.waitForSelector('#pg-home.active');
  await page.evaluate(()=>{ putMany({'players/p1':{name:'تجربة',pos:'ST',age:25,attrs:{pac:60,sho:60,pas:60,dri:60,def:60,phy:60,gk:25}}}); openPlayerForm('p1'); });
  await page.waitForSelector('#f_pac',{state:'attached'});
  const r=await page.evaluate(async()=>{
    var box=document.getElementById('f_attrs'), moves=0;
    var mo=new MutationObserver(function(l){l.forEach(function(m){moves+=m.addedNodes.length+m.removedNodes.length;});});
    mo.observe(box,{childList:true});
    var before=document.getElementById('f_ovr').textContent, inp=document.getElementById('f_pac'), t0=performance.now();
    for(var i=0;i<200;i++){ inp.value=20+(i%80); inp.dispatchEvent(new Event('input',{bubbles:true})); }
    var ms=performance.now()-t0;
    inp.value=99; inp.dispatchEvent(new Event('input',{bubbles:true}));
    await new Promise(function(r){requestAnimationFrame(function(){requestAnimationFrame(r);});});
    await new Promise(function(r){setTimeout(r,50);});
    await Promise.resolve(); mo.takeRecords();
    return {moves:moves, ms:ms, before:before, after:document.getElementById('f_ovr').textContent, label:document.getElementById('fv_pac').textContent, val:pf.p.attrs.pac, ovr:ovr(pf.p)};
  });
  ok(r.moves===0,'السحب ما يعيد ترتيب المؤشرات (تغييرات: '+r.moves+')');
  ok(r.label==='99'&&r.val===99,'رقم الطاقة وقيمتها تتحدّث (99)');
  ok(+r.after===r.ovr&&r.after!==r.before,'التقييم العام يتحدّث ('+r.before+' → '+r.after+')');
  console.log('  زمن 200 حركة: '+r.ms.toFixed(1)+' ms');
  ok(errors.length===0,'بدون أخطاء '+errors.slice(0,2).join(' | '));
  await browser.close();
})().catch(e=>{console.log('CRASH',e.message);process.exit(1);});
