// اختبار نقاط وسيتات الكرة الطائرة في «تمريني» (وضع بدون إنترنت)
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
  await page.addInitScript(()=>{try{localStorage.setItem('saff_sp_open','*');localStorage.setItem('saff_sp_sport','volleyball');localStorage.setItem('saff_sp_tour','1');}catch(e){}});
  await page.goto('http://127.0.0.1:8765/sports.html?local');
  await page.waitForSelector('#pg-home.active');
  await page.click('#coachBtn'); await page.fill('#cc','062001'); await page.click('#ccBtn'); await page.waitForTimeout(100);
  // 12 لاعب
  await page.click('[data-t=players]');
  const pk=await page.evaluate(()=>POS_ORDER.slice());
  for(let i=0;i<12;i++){
    await page.click('#addPlayer'); await page.fill('#f_name','لاعب '+(i+1)); await page.fill('#f_age','25');
    await page.selectOption('#f_pos',pk[i%pk.length]); await page.click('#f_save'); await page.waitForTimeout(40);
  }
  await page.click('[data-t=session]'); await page.waitForTimeout(100);
  await page.click('text=تمرين جديد'); await page.waitForSelector('#ns_save'); await page.click('#ns_save'); await page.waitForTimeout(400);
  // أغلق نافذة الدعوة إن انفتحت
  if(await page.isVisible('#ov.show')) await page.click('#ov .m-x');
  await page.waitForTimeout(300);
  ok(await page.isVisible('#vbPlusA'),'بطاقة النقاط ظاهرة');
  const sc=()=>page.evaluate(()=>{const s=openSession();return {sc:scoreOf(s),vb:vbOf(s)};});
  // السيت الأول: A يفوز 25-0
  for(let i=0;i<24;i++) await page.click('#vbPlusA');
  let r=await sc(); ok(r.vb.sets.length===1&&r.vb.sets[0].a===24&&!r.vb.sets[0].done,'24 نقطة: السيت ما انتهى');
  await page.click('#vbPlusA'); r=await sc(); ok(r.vb.sets[0].done&&r.sc.A===1&&r.sc.B===0,'25 نقطة: السيت انتهى والنتيجة 1–0');
  // تراجع: −1 يعيد فتح السيت
  await page.click('#vbMinusA'); r=await sc(); ok(!r.vb.sets[0].done&&r.vb.sets[0].a===24&&r.sc.A===0,'تراجع −1 يعيد فتح السيت');
  await page.click('#vbPlusA'); r=await sc(); ok(r.sc.A===1,'رجع السيت منتهي');
  // السيت الثاني: قاعدة فارق نقطتين: 24-24 ثم 25-24 ما ينتهي ثم 26-24 ينتهي
  for(let i=0;i<24;i++){ await page.click('#vbPlusB'); await page.click('#vbPlusA'); }
  r=await sc(); ok(r.vb.sets.length===2&&!r.vb.sets[1].done&&r.vb.sets[1].a===24&&r.vb.sets[1].b===24,'24–24 السيت مفتوح');
  await page.click('#vbPlusB'); r=await sc(); ok(!r.vb.sets[1].done,'25–24 ما ينتهي (فارق نقطة)');
  await page.click('#vbPlusB'); r=await sc(); ok(r.vb.sets[1].done&&r.sc.B===1&&r.sc.A===1,'26–24 ينتهي: السيتات 1–1');
  // السيت الفاصل (الثالث في أفضل من 3) إلى 15
  for(let i=0;i<15;i++) await page.click('#vbPlusB');
  r=await sc(); ok(r.vb.sets.length===3&&r.vb.sets[2].done&&r.sc.B===2,'الفاصل ينتهي عند 15: B فاز 2–1');
  const before=r.vb.sets.length; await page.click('#vbPlusA'); r=await sc(); ok(r.vb.sets.length===before,'بعد نهاية المباراة ما تنضاف نقاط');
  // القائمة والبطاقة
  ok((await page.textContent('#tmCard')).includes('انتهت السيتات'),'النص: انتهت السيتات');
  // نهاية المباراة
  await page.click('#endMatch'); await page.waitForSelector('#ov2.show'); await page.click('#ov2 .alert button:last-child, #ov2 button.danger, #ov2 .btn.primary').catch(()=>{});
  await page.waitForTimeout(300);
  // صورة الملخص فيها السيتات
  const poster=await page.evaluate(()=>{try{return drawPoster('sum',openSession(),null,{});}catch(e){return 'ERR '+e.message;}});
  ok(typeof poster==='string'&&poster.indexOf('data:image/png')===0,'صورة الملخص تنرسم');
  require('fs').writeFileSync(`${SP}/vb-poster.png`,Buffer.from(poster.split(',')[1],'base64'));
  // الإحصائيات بدون هدّافين
  await page.click('[data-t=stats]'); await page.waitForTimeout(150);
  const stTxt=await page.textContent('#pg-stats');
  ok(!stTxt.includes('الهدّافون')&&!stTxt.includes('المايسترو'),'الإحصائيات بدون هدّافين ومايسترو'); ok(stTxt.includes('الأكثر فوزاً'),'الأكثر فوزاً موجود');
  ok(!stTxt.includes('الأهداف والصناعة'),'نظام التقييم بدون الأهداف');
  // مقارنة لاعبين بدون أهداف
  const cmp=await page.evaluate(()=>{var ids=playersArr().map(function(p){return p.id;}); try{openCompare&&openCompare(ids[0],ids[1]);}catch(e){return 'ERR '+e.message;} return document.getElementById('modal').textContent;});
  ok(typeof cmp==='string'&&!cmp.startsWith('ERR')&&!cmp.includes('أهداف لكل تمرين'),'مقارنة اللاعبين بدون أهداف');
  await page.screenshot({path:`${SP}/vb-${THEME}-match.png`,fullPage:true});
  ok(errors.length===0,'بدون أخطاء في الصفحة '+errors.slice(0,3).join(' | '));
  await browser.close();
})().catch(e=>{console.log('CRASH',e.message);process.exit(1);});
