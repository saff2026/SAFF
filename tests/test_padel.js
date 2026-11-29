// اختبار البادل في «تمريني»: توزيع الفرق وقواعد الجيمات والسيتات (وضع بدون إنترنت)
const { chromium } = require('playwright');
const SP = process.argv[2], THEME = process.argv[3]||'light';
(async()=>{
  const browser=await chromium.launch();
  const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,locale:'ar',colorScheme:THEME});
  const page=await ctx.newPage(); const errors=[];
  page.on('pageerror',e=>errors.push('PAGEERR '+e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/net::|Failed to load resource/.test(m.text()))errors.push('CONSOLE '+m.text());});
  await page.route(/gstatic\.com|googleapis\.com|cdn\.jsdelivr/,r=>r.abort());
  const ok=(c,m)=>{ if(!c){ console.log('❌ FAIL: '+m); process.exitCode=1;} else console.log('✓ '+m); };
  await page.addInitScript(()=>{try{localStorage.setItem('saff_sp_open','*');localStorage.setItem('saff_sp_sport','padel');localStorage.setItem('saff_sp_tour','1');}catch(e){}});
  await page.goto('http://127.0.0.1:8765/sports.html?local');
  await page.waitForSelector('#pg-home.active');
  await page.click('#coachBtn'); await page.fill('#cc','062001'); await page.click('#ccBtn'); await page.waitForTimeout(100);
  await page.click('[data-t=players]');
  for(let i=0;i<8;i++){
    await page.click('#addPlayer'); await page.fill('#f_name','لاعب '+(i+1)); await page.fill('#f_age','25');
    await page.selectOption('#f_pos',['RT','LF'][i%2]); await page.click('#f_save'); await page.waitForTimeout(40);
  }
  await page.click('[data-t=session]'); await page.waitForTimeout(100);
  await page.click('text=تمرين جديد'); await page.waitForSelector('#ns_save'); await page.click('#ns_save'); await page.waitForTimeout(400);
  if(await page.isVisible('#ov.show')) await page.click('#ov .m-x');
  await page.waitForTimeout(300);
  // حضور 4 لاعبين وتوزيعهم: كل فريق زوج
  await page.evaluate(()=>{var s=openSession(),m={};playersArr().slice(0,4).forEach(function(p){m['sessions/'+s.id+'/att/'+p.id]=true;});putMany(m);});
  await page.waitForTimeout(100);
  await page.evaluate(()=>autoBalance('mix',true)); await page.waitForTimeout(300);
  const lin=await page.evaluate(()=>{var s=openSession();return {A:slotPlayers(s,'A').length,B:slotPlayers(s,'B').length,size:s.size};});
  ok(lin.size===2&&lin.A===2&&lin.B===2,'توزيع 4 لاعبين: زوجين (كل فريق 2) — '+JSON.stringify(lin));
  ok(await page.isVisible('#vbPlusA'),'بطاقة الجيمات ظاهرة');
  const sc=()=>page.evaluate(()=>{const s=openSession();return {sc:scoreOf(s),vb:vbOf(s)};});
  // سيت واحد: 6–0 تنهي المباراة
  await page.click('#vbBest button:has-text("سيت واحد")');
  for(let i=0;i<6;i++) await page.click('#vbPlusA');
  let r=await sc(); ok(r.vb.best===1&&r.vb.sets[0].done&&r.sc.A===1,'سيت واحد: 6–0 تنهي السيت والمباراة');
  await page.click('#vbMinusA'); r=await sc(); ok(!r.vb.sets[0].done&&r.vb.sets[0].a===5,'تراجع −1 يعيد فتح السيت (5–0)');
  await page.click('#vbBest button:has-text("أفضل من 3")'); r=await sc(); ok(r.vb.best===3,'التحويل إلى أفضل من 3');
  await page.click('#vbPlusA'); r=await sc(); ok(r.vb.sets[0].done&&r.sc.A===1,'6–0: انتهى السيت الأول 1–0');
  // السيت الثاني: 5–5 ثم B يفوز 7–5
  for(let i=0;i<5;i++){ await page.click('#vbPlusA'); await page.click('#vbPlusB'); }
  r=await sc(); ok(r.vb.sets.length===2&&!r.vb.sets[1].done,'5–5 مفتوح');
  await page.click('#vbPlusB'); r=await sc(); ok(!r.vb.sets[1].done,'5–6 ما ينتهي (فارق جيم)');
  await page.click('#vbPlusB'); r=await sc(); ok(r.vb.sets[1].done&&r.sc.B===1&&r.sc.A===1,'5–7 ينتهي: السيتات 1–1');
  // السيت الثالث: 6–6 ثم A يفوز 7–6 (تاي بريك)
  for(let i=0;i<5;i++){ await page.click('#vbPlusA'); await page.click('#vbPlusB'); }
  await page.click('#vbPlusA'); r=await sc(); ok(!r.vb.sets[2].done&&r.vb.sets[2].a===6,'6–5 ما ينتهي');
  await page.click('#vbPlusB'); r=await sc(); ok(!r.vb.sets[2].done&&r.vb.sets[2].b===6,'6–6 ما ينتهي');
  await page.click('#vbPlusA'); r=await sc(); ok(r.vb.sets[2].done&&r.sc.A===2&&r.sc.B===1,'7–6 ينتهي: A فاز 2–1');
  const n=r.vb.sets.length; await page.click('#vbPlusB'); r=await sc(); ok(r.vb.sets.length===n,'بعد نهاية المباراة ما تنضاف جيمات');
  ok((await page.textContent('#tmCard')).includes('جيم'),'النص بالجيمات');
  // صورة، إحصائيات، ملعب
  await page.screenshot({path:`${SP}/padel-${THEME}-match.png`,fullPage:true});
  const poster=await page.evaluate(()=>{try{return drawPoster('sum',openSession(),null,{});}catch(e){return 'ERR '+e.message;}});
  ok(typeof poster==='string'&&poster.indexOf('data:image/png')===0,'صورة الملخص تنرسم');
  await page.click('[data-t=stats]'); await page.waitForTimeout(150);
  const st=await page.textContent('#pg-stats');
  ok(!st.includes('الهدّافون')&&!st.includes('المايسترو'),'الإحصائيات بدون هدّافين');
  ok(errors.length===0,'بدون أخطاء في الصفحة '+errors.slice(0,3).join(' | '));
  await browser.close();
})().catch(e=>{console.log('CRASH',e.message);process.exit(1);});
