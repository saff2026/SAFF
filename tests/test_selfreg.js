// اختبار: زر i لتوزيعة المراكز، وإخفاء نجوم المهارة، وتسجيل اللاعب لبياناته بنفسه (وضع بدون إنترنت)
const { chromium } = require('playwright');
const SPORT = process.argv[2], THEME = process.argv[3]||'light';
(async()=>{
  const browser=await chromium.launch();
  const page=await (await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,locale:'ar',colorScheme:THEME})).newPage();
  const errors=[]; page.on('pageerror',e=>errors.push('PAGEERR '+e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/net::|Failed to load resource/.test(m.text()))errors.push('CONSOLE '+m.text());});
  await page.route(/gstatic\.com|googleapis\.com|cdn\.jsdelivr/,r=>r.abort());
  const ok=(c,m)=>{ if(!c){ console.log('❌ FAIL: '+m); process.exitCode=1;} else console.log('✓ '+m); };
  await page.addInitScript(s=>{try{localStorage.setItem('saff_sp_open','*');localStorage.setItem('saff_sp_sport',s);localStorage.setItem('saff_sp_tour','1');}catch(e){}},SPORT);
  await page.goto('http://127.0.0.1:8765/sports.html?local'); await page.waitForSelector('#pg-home.active');
  // ===== مجلس الإدارة: نموذج اللاعب =====
  await page.click('#coachBtn'); await page.fill('#cc','062001'); await page.click('#ccBtn'); await page.waitForTimeout(100);
  await page.click('[data-t=players]'); await page.click('#addPlayer');
  const formTxt=await page.textContent('#modal');
  if(SPORT==='football') ok(formTxt.includes('نجوم المهارة'),'الكورة: نجوم المهارة باقية'); else ok(!formTxt.includes('نجوم المهارة'),'نجوم المهارة مشالة من نموذج اللاعب');
  ok(await page.isVisible('#posInfoBtn'),'زر (i) ظاهر بجانب «مراكزه بالترتيب»');
  await page.fill('#f_name','اختبار الحفظ'); await page.fill('#f_age','31');
  await page.click('#posInfoBtn'); await page.waitForSelector('#ovPI #posInfoSvg svg');
  const items=await page.$$eval('#ovPI .cell .t',e=>e.map(x=>x.textContent.trim()));
  const want={volleyball:['معدّ','ضارب جناح','ضارب معاكس','صاد وسط','ليبرو'],padel:['يمين (درايف)','يسار (ريفيس)'],football:['حارس مرمى','مهاجم']}[SPORT];
  ok(want.every(w=>items.indexOf(w)>=0),'نافذة توزيعة المراكز فيها: '+items.join('، '));
  const svgTxt=await page.textContent('#posInfoSvg');
  ok(SPORT==='volleyball'?(svgTxt.includes('ليبرو')&&svgTxt.includes('الشبكة')):SPORT==='padel'?(svgTxt.includes('يمين')&&svgTxt.includes('يسار')):svgTxt.includes('GK'),'الصورة فيها المراكز على الملعب');
  await page.screenshot({path:`tests/.work/${SPORT}-posinfo.png`});
  await page.click('#posInfoOk'); await page.waitForTimeout(150);
  ok(!(await page.$('#ovPI'))&&(await page.inputValue('#f_name'))==='اختبار الحفظ','إغلاق النافذة يبقي النموذج وبياناته');
  await page.click('#ov .m-x'); await page.waitForTimeout(300);
  // نخرج من الإدارة: لاعب عادي
  await page.evaluate(()=>{coachLogout();}); await page.waitForTimeout(200);
  if(await page.isVisible('#ov.show')) await page.evaluate(()=>closeModal());
  ok(!(await page.evaluate(()=>isCoach)),'صرنا لاعب عادي');
  await page.click('[data-t=players]'); await page.waitForTimeout(100);
  ok(await page.isVisible('#selfRegBtn'),'زر «سجّل بياناتك» ظاهر للاعب العادي');
  ok(!(await page.isVisible('#addPlayer')),'اللاعب العادي ما عنده زر إضافة لاعب (للإدارة)');
  await page.click('#selfRegBtn'); await page.waitForSelector('#sr_name');
  const srTxt=await page.textContent('#modal');
  ok(!srTxt.includes('الطاقات')&&!(await page.$('#f_attrs'))&&!(await page.$('.slider')),'نموذج التسجيل بدون الطاقات');
  ok(!srTxt.includes('نجوم المهارة'),'بدون نجوم المهارة');
  ok(await page.isVisible('#posInfoBtn'),'زر (i) موجود في نموذج التسجيل أيضاً');
  const pk=await page.evaluate(()=>POS_ORDER.slice());
  // تحقق
  await page.click('#sr_save'); ok((await page.evaluate(()=>document.getElementById('toast').textContent)).includes('اسمك'),'اسم فاضي مرفوض');
  await page.fill('#sr_name','سالم اللاعب'); await page.fill('#sr_age','2'); await page.click('#sr_save'); ok((await page.evaluate(()=>document.getElementById('toast').textContent)).includes('عمر'),'عمر غير صحيح مرفوض');
  await page.fill('#sr_age','27'); await page.selectOption('#sr_pos',pk[1]); await page.selectOption('#sr_pos2',pk[0]);
  await page.fill('#sr_pin','1234'); await page.fill('#sr_pin2','9999'); await page.click('#sr_save'); ok((await page.evaluate(()=>document.getElementById('toast').textContent)).includes('غير متطابقتين'),'كلمتا سر مختلفتان مرفوضتان');
  await page.fill('#sr_pin2','1234'); await page.selectOption('#sr_bm','03'); await page.selectOption('#sr_bd','15');
  ok(await page.isVisible('#sr_pick')&&await page.isVisible('#f_pv'),'نموذج التسجيل فيه اختيار الصورة');
  await page.setInputFiles('#f_file','ball.png'); await page.waitForSelector('#cropOk',{timeout:40000}); await page.click('#cropOk'); await page.waitForTimeout(400);
  ok(await page.evaluate(()=>/^data:image\//.test(pf.p.photo||''))&&(await page.$('#f_pv img.pv')),'الصورة انقصّت وظهرت في النموذج');
  await page.click('#sr_save'); await page.waitForTimeout(600);
  const r=await page.evaluate(()=>{var me=myId(),p=me&&P(me);return {me:!!me,p:p&&{name:p.name,age:p.age,pos:p.pos,pos2:p.pos2,bday:p.bday,self:p.selfReg,attrs:p.attrs,photo:!!photoSrc(p),pv:p.pv},pin:!!(me&&S.pins[me]),n:playersArr().length};});
  ok(r.me&&r.p.name==='سالم اللاعب'&&r.p.age===27&&r.p.bday==='03-15','اللاعب انسجّل ودخل تلقائياً: '+JSON.stringify(r.p&&{n:r.p.name,a:r.p.age,pos:r.p.pos}));
  ok(r.p.pos===pk[1]&&r.p.pos2===pk[0],'مراكزه انحفظت بالترتيب');
  ok(r.p.photo&&r.p.pv>0,'صورته انحفظت مع رقم نسختها');
  ok(r.pin,'كلمة سره انحفظت (مشفّرة)');
  ok(r.p.self===true&&Object.keys(r.p.attrs).filter(k=>k!=='gk').every(k=>r.p.attrs[k]===60),'طاقاته افتراضية 60 (للإدارة تحدّدها)');
  ok(!(await page.isVisible('#selfRegBtn')),'بعد التسجيل يختفي زر «سجّل بياناتك»');
  // اسم مكرر
  await page.evaluate(()=>{logoutMe();render();}); await page.waitForTimeout(150);
  await page.click('[data-t=players]'); await page.click('#selfRegBtn'); await page.waitForSelector('#sr_name');
  await page.fill('#sr_name','سالم اللاعب'); await page.fill('#sr_age','30'); await page.fill('#sr_pin','1111'); await page.fill('#sr_pin2','1111'); await page.click('#sr_save');
  ok((await page.evaluate(()=>document.getElementById('toast').textContent)).includes('بنفس الاسم'),'اسم مكرر مرفوض');
  await page.evaluate(()=>closeModal()); await page.waitForTimeout(250);
  // رابط التسجيل في نافذة الدخول
  await page.evaluate(()=>askMe()); await page.waitForSelector('#selfRegLink'); ok(true,'نافذة الدخول فيها «ما لقيت اسمي؟ سجّل بياناتك»');
  await page.evaluate(()=>closeModal()); await page.waitForTimeout(250);
  // الإدارة تشوف اللاعب «ناقص البيانات: الطاقات»
  await page.evaluate(()=>{isCoach=true;render();}); await page.click('[data-t=players]'); await page.waitForTimeout(150);
  const miss=await page.evaluate(()=>playersArr().filter(p=>p.selfReg).map(p=>missingOf(p)).join('|'));
  ok(miss.indexOf('الطاقات')>=0,'الإدارة ترى اللاعب الجديد في «ناقص البيانات»: '+miss);
  // تعديل بياناتي: يدخل بنفس اللاعب
  const id=await page.evaluate(()=>playersArr().filter(p=>p.selfReg)[0].id);
  await page.evaluate((id)=>{isCoach=false; lsSet('saff_sp_me',id); lsSet('saff_sp_meh',S.pins[id]); render();},id); await page.waitForTimeout(100);
  await page.evaluate((id)=>openPlayer(id),id); await page.waitForSelector('#myAgeBtn'); ok((await page.textContent('#myAgeBtn')).includes('تعديل بياناتي'),'ملفك فيه «تعديل بياناتي»');
  await page.click('#myAgeBtn'); await page.waitForSelector('#sr_name'); ok((await page.inputValue('#sr_age'))==='27'&&!(await page.$('#sr_pin')),'التعديل بياناتك الحالية وبدون كلمة سر');
  await page.fill('#sr_age','28'); const p3=pk.find(k=>k!==pk[0]&&k!==pk[1]); if(p3) await page.selectOption('#sr_pos3',p3); await page.click('#sr_save'); await page.waitForTimeout(300);
  const a2=await page.evaluate((id)=>P(id).age,id); ok(a2===28,'تعديل العمر انحفظ (28)');
  ok(await page.evaluate((id)=>Object.keys(P(id).attrs).filter(k=>k!=='gk').every(k=>P(id).attrs[k]===60),id),'التعديل ما لمس الطاقات');
  // إزالة الصورة من التعديل
  await page.evaluate((id)=>openPlayer(id),id); await page.waitForSelector('#myAgeBtn'); ok(await page.evaluate((id)=>!!photoSrc(P(id)),id),'ملفه فيه صورته');
  await page.click('#myAgeBtn'); await page.waitForSelector('#sr_name'); ok(await page.isVisible('#f_pv img.pv'),'التعديل يعرض صورته الحالية');
  await page.click('#f_rmphoto'); await page.click('#sr_save'); await page.waitForTimeout(300);
  ok(await page.evaluate((id)=>!photoSrc(P(id)),id),'إزالة الصورة من التعديل تشتغل');
  ok(errors.length===0,'بدون أخطاء في الصفحة '+errors.slice(0,3).join(' | '));
  await browser.close();
})().catch(e=>{console.log('CRASH',e.message);process.exit(1);});
