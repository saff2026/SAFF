// اختبار واجهة الطائرة والبادل: الفلاتر، المؤقت، النصوص العربية، وبقايا الكورة
const { chromium } = require('playwright');
const SPORT = process.argv[2], THEME = process.argv[3]||'light';
(async()=>{
  const browser=await chromium.launch();
  const page=await (await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,locale:'ar',colorScheme:THEME})).newPage();
  const errors=[]; page.on('pageerror',e=>errors.push('PAGEERR '+e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/net::|Failed to load resource/.test(m.text()))errors.push('CONSOLE '+m.text());});
  await page.route(/gstatic\.com|googleapis\.com|cdn\.jsdelivr/,r=>r.abort());
  const ok=(c,m)=>{ if(!c){ console.log('❌ FAIL: '+m); process.exitCode=1;} else console.log('✓ '+m); };
  await page.addInitScript(s=>{localStorage.setItem('saff_sp_open','*');localStorage.setItem('saff_sp_sport',s);localStorage.setItem('saff_sp_tour','1');},SPORT);
  await page.goto('http://127.0.0.1:8765/sports.html?local'); await page.waitForSelector('#pg-home.active');
  await page.click('#coachBtn'); await page.fill('#cc','062001'); await page.click('#ccBtn'); await page.waitForTimeout(100);
  await page.click('[data-t=players]');
  const pk=await page.evaluate(()=>POS_ORDER.slice());
  const N=pk.length*3;
  await page.click('#addPlayer');
  const formTxt=await page.textContent('#modal');
  ok(formTxt.includes('اليد المفضلة')&&!formTxt.includes('القدم'),'النموذج: «اليد المفضلة» وبدون القدم');
  const sl=await page.$$eval('#f_attrs .slider span',e=>e.map(x=>x.textContent.trim()));
  if(SPORT==='volleyball'){ ok(JSON.stringify(sl)===JSON.stringify(['الضرب','الإرسال','الاستقبال','الإعداد','الصد']),'طاقات الطائرة في النموذج: '+sl.join('، ')); ok(!sl.includes('السرعة')&&!formTxt.includes('القفز')&&!formTxt.includes('اللياقة'),'بدون السرعة والقفز واللياقة'); }
  else ok(sl.length===6,'طاقات البادل 6: '+sl.join('، '));
  await page.click('#ov .m-x'); await page.waitForTimeout(300);
  for(let i=0;i<N;i++){ await page.click('#addPlayer'); await page.fill('#f_name','لاعب '+(i+1)); await page.fill('#f_age','25'); await page.selectOption('#f_pos',pk[i%pk.length]); await page.click('#f_save'); await page.waitForTimeout(40); }
  await page.waitForTimeout(100);
  // الفلاتر
  const caps=await page.$$eval('.caps .cap',e=>e.map(x=>x.textContent.trim()));
  const expect=SPORT==='padel'?['الكل','يمين','يسار']:['الكل','ضاربون','صادّون','معدّون','ليبرو وخلفي'];
  ok(JSON.stringify(caps.slice(0,expect.length))===JSON.stringify(expect),'فلاتر المراكز: '+caps.slice(0,expect.length).join('،'));
  ok(!caps.some(c=>/حراس|دفاع|وسط|هجوم/.test(c)),'لا فلاتر كورة (حراس/دفاع/وسط/هجوم)');
  for(let i=1;i<expect.length;i++){
    await page.click('.caps .cap >> text=الكل'); await page.click('.caps .cap >> text='+expect[i]); await page.waitForTimeout(80);
    const G={'ضاربون':'att','صادّون':'def','معدّون':'mid','ليبرو وخلفي':'gk','يمين':'att','يسار':'def'}[expect[i]];
    const n=(await page.$$('.pcard')).length, want=await page.evaluate(g=>playersArr().filter(p=>POS_GROUP[p.pos]===g).length,G);
    ok(n===want&&n>0,'فلتر «'+expect[i]+'» يعرض '+n+' لاعبين (المتوقع '+want+')');
  }
  await page.click('.caps .cap >> text=الكل'); await page.waitForTimeout(80);
  // الملف
  await page.click('.pcard'); await page.waitForTimeout(200);
  const prof=await page.textContent('#modal');
  ok(!prof.includes('القدم')&&!prof.includes('أهداف')&&!prof.includes('صناعات')&&!prof.includes('تعادل'),'ملف اللاعب بدون قدم/أهداف/صناعات/تعادل');
  ok(prof.includes('اليد:')&&prof.includes('نسبة الفوز'),'ملف اللاعب: اليد ونسبة الفوز');
  if(SPORT==='volleyball'){ ok(!prof.includes('السرعة')&&!prof.includes('القفز')&&prof.includes('الضرب')&&prof.includes('الصد'),'ملف لاعب الطائرة: طاقاته الجديدة بدون سرعة وقفز'); const ovs=await page.evaluate(()=>playersArr().map(p=>ovr(p))); ok(ovs.every(o=>o>=1&&o<=99),'التقييمات بين 1 و99'); const q=await page.evaluate(()=>CROWD_ATTRS.map(a=>CROWD_Q[a]).join('|')); ok(q.indexOf('ضارب')>=0&&q.indexOf('التسديد')<0,'أسئلة تقييم الزملاء بالطائرة: '+q); }
  await page.click('#ov .m-x'); await page.waitForTimeout(300);
  // التمرين والمؤقت
  await page.click('[data-t=session]'); await page.waitForTimeout(100);
  await page.click('text=تمرين جديد'); await page.waitForSelector('#ns_save'); await page.click('#ns_save'); await page.waitForTimeout(400);
  if(await page.isVisible('#ov.show')) await page.click('#ov .m-x'); await page.waitForTimeout(200);
  const pg=await page.textContent('#pg-session');
  ok(pg.includes('النتيجة (السيتات)')&&pg.includes(SPORT==='padel'?'تسجيل الجيمات':'تسجيل النقاط'),'عناوين: «تسجيل ...» و«النتيجة (السيتات)»');
  ok(await page.isVisible('#tmStart'),'زر «ابدأ الوقت» ظاهر');
  await page.click('#tmStart'); await page.waitForTimeout(2300);
  const run=await page.evaluate(()=>{var s=openSession(),t=tmOf(s);return {run:t.run,el:tmElapsed(t)};});
  ok(run.run&&run.el>=2000,'المؤقت يشتغل ('+Math.round(run.el/1000)+' ثانية)');
  const shown=await page.textContent('#tmCard .tm-clock'); ok(/^\d\d:0[1-9]$/.test(shown.trim()),'الساعة تتحدّث على الشاشة: '+shown.trim());
  ok(await page.evaluate(()=>liveState(openSession()))==='live','المباراة «مباشر» بمجرد تشغيل الوقت');
  await page.click('#tmPause'); const p1=await page.evaluate(()=>tmElapsed(tmOf(openSession()))); await page.waitForTimeout(700);
  const p2=await page.evaluate(()=>tmElapsed(tmOf(openSession()))); ok(p2===p1&&p1>=2000,'الإيقاف المؤقت يثبّت الوقت');
  await page.click('#tmStart'); await page.waitForTimeout(500); ok((await page.evaluate(()=>tmElapsed(tmOf(openSession()))))>p1,'الاستئناف يكمّل من نفس الوقت');
  await page.click('#tmPause');
  await page.click('#tmReset'); await page.waitForSelector('#ov2.show'); await page.click('#cfYes'); await page.waitForTimeout(250);
  ok((await page.evaluate(()=>tmElapsed(tmOf(openSession()))))===0,'التصفير يرجّع الوقت للصفر');
  // نهاية المباراة تحفظ مدة المباراة
  await page.click('#tmStart'); await page.waitForTimeout(1200);
  await page.evaluate(()=>{ var s=openSession(); put('sessions/'+s.id+'/vb',{best:SPORT==='padel'?1:3,sets:{s1:{a:SPORT==='padel'?6:25,b:0,done:true}}}); }); await page.waitForTimeout(100);
  await page.click('#endMatch'); await page.waitForSelector('#ov2.show'); await page.click('#cfYes'); await page.waitForTimeout(300);
  const fin=await page.textContent('#tmCard .tm-clock'); ok(/^00:0[1-3]$/.test(fin.trim()),'بعد نهاية المباراة تبقى مدتها ظاهرة: '+fin.trim());
  const arch=await page.evaluate(()=>document.body.innerText);
  ok(!/Elo/.test(arch),'بدون كلمات إنجليزية في الصفحة');
  await page.click('[data-t=stats]'); await page.waitForTimeout(150);
  ok(!/[A-Za-z]{2,}/.test(await page.textContent('#pg-stats')),'صفحة الإحصائيات بدون كلمات إنجليزية');
  ok(errors.length===0,'بدون أخطاء في الصفحة '+errors.slice(0,3).join(' | '));
  await browser.close();
})().catch(e=>{console.log('CRASH',e.message);process.exit(1);});
