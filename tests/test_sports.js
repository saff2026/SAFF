// اختبار «تمريني»: كل رياضة (كورة/طائرة/بادل) في وضع بدون إنترنت
const { chromium } = require('playwright');
const SP = process.argv[2], SPORT = process.argv[3], THEME = process.argv[4]||'light';
(async()=>{
  const browser=await chromium.launch();
  const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,locale:'ar',colorScheme:THEME});
  const page=await ctx.newPage(); const errors=[];
  page.on('pageerror',e=>errors.push('PAGEERR '+e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/net::|Failed to load resource/.test(m.text()))errors.push('CONSOLE '+m.text());});
  await page.route(/gstatic\.com|googleapis\.com|cdn\.jsdelivr/,r=>r.abort());
  const ok=(c,m)=>{ if(!c){ console.log('❌ FAIL: '+m); process.exitCode=1;} else console.log('✓ '+m); };
  await page.addInitScript(s=>{try{localStorage.setItem('saff_sp_open','*');localStorage.setItem('saff_sp_sport',s);localStorage.setItem('saff_sp_tour','1');}catch(e){}},SPORT);
  await page.goto('http://127.0.0.1:8765/sports.html?local');
  await page.waitForSelector('#pg-home.active');
  ok((await page.evaluate(()=>SPORT))===SPORT,'الرياضة: '+SPORT);
  ok((await page.evaluate(()=>ROOT))==='tm/local/'+SPORT,'قاعدة البيانات منفصلة لكل رياضة');
  ok((await page.title()).includes('تمريني'),'اسم التطبيق');
  await page.click('#coachBtn'); await page.fill('#cc','062001'); await page.click('#ccBtn'); await page.waitForTimeout(100);
  const posKeys=await page.evaluate(()=>POS_ORDER.slice());
  const need=SPORT==='padel'?8:14;
  await page.click('[data-t=players]');
  for(let i=0;i<need;i++){
    await page.click('#addPlayer'); await page.fill('#f_name','لاعب '+(i+1)); await page.fill('#f_age',String(20+i));
    await page.selectOption('#f_pos',posKeys[i%posKeys.length]);
    await page.click('#f_save'); await page.waitForTimeout(40);
  }
  await page.waitForTimeout(100);
  ok((await page.$$('.pcard')).length===need,need+' لاعبين انضافوا');
  const ovrs=await page.evaluate(()=>playersArr().map(p=>ovr(p)));
  ok(ovrs.every(o=>o>=1&&o<=99),'التقييمات بين 1 و99');
  ok((await page.evaluate(()=>playersArr().every(p=>POS[p.pos]))),'كل المراكز صحيحة لهذي الرياضة');
  await page.click('[data-t=session]'); await page.waitForTimeout(100);
  const nb=await page.$('text=تمرين جديد'); ok(!!nb,'زر تمرين جديد');
  await nb.click(); await page.waitForSelector('#ns_save');
  const sizes=await page.$$eval('#ns_size button',b=>b.map(x=>x.textContent));
  ok(sizes.length>0,'أحجام الفرق: '+sizes.join('،'));
  await page.click('#ns_save'); await page.waitForTimeout(400);
  ok(await page.evaluate(()=>!!openSession()),'انعمل تمرين مفتوح');
  await page.screenshot({path:`${SP}/${SPORT}-${THEME}-session.png`,fullPage:true});
  ok(errors.length===0,'بدون أخطاء في الصفحة '+errors.slice(0,3).join(' | '));
  await browser.close();
})().catch(e=>{console.log('CRASH',e.message);process.exit(1);});
