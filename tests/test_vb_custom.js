// اختبار مركز «خلفي» وتشكيلة «تشكيلتنا» في طائرة «تمريني» (وضع بدون إنترنت)
const { chromium } = require('playwright');
const THEME = process.argv[2]||'light';
(async()=>{
  const browser=await chromium.launch();
  const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,locale:'ar',colorScheme:THEME});
  const page=await ctx.newPage(); const errors=[];
  page.on('pageerror',e=>errors.push('PAGEERR '+e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/net::|Failed to load resource/.test(m.text()))errors.push('CONSOLE '+m.text());});
  await page.route(/gstatic\.com|googleapis\.com|cdn\.jsdelivr/,r=>r.abort());
  const ok=(c,m)=>{ if(!c){ console.log('❌ FAIL: '+m); process.exitCode=1;} else console.log('✓ '+m); };
  await page.addInitScript(()=>{try{localStorage.setItem('saff_sp_open','*');localStorage.setItem('saff_sp_sport','volleyball');localStorage.setItem('saff_sp_tour','1');}catch(e){}});
  await page.goto('http://127.0.0.1:8765/sports.html?local');
  await page.waitForSelector('#pg-home.active');
  await page.click('#coachBtn'); await page.fill('#cc','062001'); await page.click('#ccBtn'); await page.waitForTimeout(100);
  ok(await page.evaluate(()=>!!(POS.BK&&POS.BK.ar==='خلفي')),'مركز «خلفي» موجود');
  // 12 لاعب: 4 ضاربين، 2 معدّ، 2 ليبرو، 4 خلفي
  await page.click('[data-t=players]');
  const plan=['OH','OH','SET','LIB','BK','BK','OH','OH','SET','LIB','BK','BK'];
  await page.click('#addPlayer'); await page.waitForSelector('#f_pos');
  const opts=await page.$$eval('#f_pos option',e=>e.map(x=>x.textContent.trim()));
  ok(opts.includes('خلفي'),'«خلفي» في قائمة المراكز: '+opts.join('، '));
  await page.click('#ov .m-x'); await page.waitForTimeout(300);
  for(let i=0;i<plan.length;i++){
    await page.click('#addPlayer'); await page.fill('#f_name','لاعب '+(i+1)); await page.fill('#f_age','25');
    await page.selectOption('#f_pos',plan[i]); await page.click('#f_save'); await page.waitForTimeout(40);
  }
  ok(await page.evaluate(()=>playersArr().filter(p=>p.pos==='BK').length)===4,'4 لاعبين مركزهم خلفي');
  // فلتر «ليبرو وخلفي»
  await page.click('.caps .cap >> text=ليبرو وخلفي'); await page.waitForTimeout(80);
  ok((await page.$$('.pcard')).length===6,'فلتر «ليبرو وخلفي» يعرض 6');
  await page.click('.caps .cap >> text=الكل'); await page.waitForTimeout(80);
  // توزيعة المراكز (i)
  await page.evaluate(()=>posInfo()); await page.waitForTimeout(100);
  ok(/خلفي/.test(await page.textContent('#modalPI')),'شرح «خلفي» في توزيعة المراكز');
  await page.click('#posInfoOk');
  // تمرين جديد: الفريق A «تشكيلتنا»، والفريق B يبقى 5-1
  await page.click('[data-t=session]'); await page.waitForTimeout(100);
  await page.click('text=تمرين جديد'); await page.waitForSelector('#ns_save');
  await page.click('#ns_save'); await page.waitForTimeout(400);
  if(await page.isVisible('#ov.show')) await page.click('#ov .m-x');
  await page.waitForTimeout(200);
  // اختيار الخطة من زر خطة الفريق A
  await page.click('#formA'); await page.waitForSelector('.formopt');
  const fA=await page.$$eval('.formopt',e=>e.map(x=>x.dataset.f));
  ok(JSON.stringify(fA)===JSON.stringify(['5-1','6-2','تشكيلتنا']),'خيارات الخطة: '+fA.join('، '));
  await page.click('.formopt[data-f="تشكيلتنا"]'); await page.waitForTimeout(400);
  if(await page.isVisible('#ov.show')) await page.click('#ov .m-x');
  await page.waitForTimeout(200);
  ok((await page.textContent('#formA')).includes('تشكيلتنا'),'زر الخطة يعرض «تشكيلتنا»');
  let r=await page.evaluate(()=>{const s=openSession();return {fa:teamForm(s,'A'),fb:teamForm(s,'B'),sa:slotsOf(s,'A').map(x=>x.pos)};});
  ok(r.fa==='تشكيلتنا'&&r.fb==='5-1','الفريق A تشكيلتنا والفريق B 5-1 ('+r.fa+' / '+r.fb+')');
  ok(JSON.stringify(r.sa)==='["BK","LIB","BK","OH","SET","OH"]','مراكز تشكيلتنا: '+r.sa.join(','));
  // تحضير الكل وتوزيع تلقائي
  await page.evaluate(()=>attAll(true)); await page.waitForTimeout(200);
  await page.evaluate(()=>autoBalance()); await page.waitForTimeout(400);
  r=await page.evaluate(()=>{const s=openSession();return slotsOf(s,'A').map(x=>{const id=s.teams.A.slots&&s.teams.A.slots[x.id];return {slot:x.pos,pl:id&&S.players[id]?S.players[id].pos:null};});});
  const filled=r.filter(x=>x.pl).length;
  ok(filled===6,'الفريق A فيه 6 لاعبين بعد التوزيع ('+filled+')');
  ok(r.filter(x=>x.slot==='BK').every(x=>x.pl==='BK'),'خانتا «خلفي» فيهما لاعبين مركزهم خلفي: '+JSON.stringify(r));
  // تغيير خطة الفريق B لتشكيلتنا
  await page.evaluate(()=>setTeamForm('B','تشكيلتنا')); await page.waitForTimeout(400);
  if(await page.isVisible('#ov.show')) await page.click('#ov .m-x');
  r=await page.evaluate(()=>slotsOf(openSession(),'B').map(x=>x.pos).join(','));
  ok(r==='BK,LIB,BK,OH,SET,OH','الفريق B تحوّل لتشكيلتنا ('+r+')');
  await page.waitForTimeout(300);
  await page.screenshot({path:process.env.SHOT||('/tmp/vb_custom_'+THEME+'.png'),fullPage:true});
  if(process.env.COURT){ await page.evaluate(()=>{const n=document.querySelector('.tabbar,nav.tabs');if(n)n.style.display='none';}); const el=await page.$('.pitch'); await el.scrollIntoViewIfNeeded(); await el.screenshot({path:process.env.COURT}); }
  ok(/خلفي/.test(await page.textContent('body')),'كلمة «خلفي» ظاهرة في الصفحة');
  ok(errors.length===0,'بدون أخطاء: '+errors.join(' | '));
  await browser.close();
})();
