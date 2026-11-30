// اختبار المجموعات في «تمريني» (وضع السحابة بقاعدة بيانات وهمية تنحفظ بين التحميلات)
const { chromium } = require('playwright');
const fs=require('fs'), SP=process.argv[2], THEME=process.argv[3]||'light';
(async()=>{
  const browser=await chromium.launch();
  const page=await (await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,locale:'ar',colorScheme:THEME})).newPage();
  const errors=[]; page.on('pageerror',e=>errors.push('PAGEERR '+e.message));
  page.on('console',m=>{if(m.type()==='error'&&!/net::|Failed to load resource/.test(m.text()))errors.push('CONSOLE '+m.text());});
  const mock=fs.readFileSync(__dirname+'/fbmock.js','utf8');
  await page.route(/gstatic\.com|googleapis\.com/,r=>{const u=r.request().url();
    if(u.includes('firebase-app-compat'))return r.fulfill({status:200,contentType:'application/javascript',body:mock});
    if(u.includes('firebasejs'))return r.fulfill({status:200,contentType:'application/javascript',body:'/*noop*/'});
    return r.abort();});
  await page.route(/cdn\.jsdelivr/,r=>r.abort());
  const ok=(c,m)=>{ if(!c){ console.log('❌ FAIL: '+m); process.exitCode=1;} else console.log('✓ '+m); };
  await page.addInitScript(()=>{window.__PERSIST=true;try{localStorage.setItem('saff_sp_open','*');localStorage.setItem('saff_sp_tour','1');}catch(e){}});
  const base='http://127.0.0.1:8765/sports.html';
  const tree=()=>page.evaluate(()=>JSON.parse(sessionStorage.getItem('__fb')||'{}'));
  const createGroup=async(name,code)=>{
    await page.click('#grpNew'); await page.fill('#gn',name); await page.fill('#gj',name==='شباب الحي'?'play1':'play2'); await page.fill('#gc',code); await page.click('#gSave');
    await page.waitForSelector('#pg-home.active',{timeout:8000}); await page.waitForTimeout(300);
  };
  // 1) بدون مجموعة: قائمة المجموعات فاضية
  await page.goto(base); await page.waitForSelector('#grpOv #grpNew');
  ok((await page.textContent('#grpOv')).includes('ما فيه مجموعات بعد'),'أول فتح: قائمة المجموعات فاضية');
  ok(!(await page.isVisible('#pg-home.active')),'التطبيق ما يفتح قبل اختيار مجموعة');
  // التحقق من النموذج
  await page.click('#grpNew'); await page.fill('#gn','أ'); await page.fill('#gj','play1'); await page.fill('#gc','12'); await page.click('#gSave');
  ok((await page.textContent('#gErr')).includes('حرفين'),'اسم قصير مرفوض');
  await page.fill('#gn','شباب الحي'); await page.click('#gSave'); ok((await page.textContent('#gErr')).includes('4 أرقام'),'كلمة سر الإدارة القصيرة مرفوضة');
  await page.fill('#gj','ab'); await page.fill('#gc','2468'); await page.click('#gSave'); ok((await page.textContent('#gErr')).includes('كلمة سر دخول'),'كلمة دخول قصيرة مرفوضة');
  await page.fill('#gj','2468'); await page.click('#gSave'); ok((await page.textContent('#gErr')).includes('مختلفتين'),'كلمة الدخول لازم تختلف عن كلمة الإدارة');
  await page.fill('#gj','play1');
  // 2) إنشاء مجموعة
  await page.fill('#gc','2468'); await page.click('#gSave');
  await page.waitForSelector('#pg-home.active',{timeout:8000}); await page.waitForTimeout(300);
  const g1=await page.evaluate(()=>({gid:GID,root:ROOT,name:GROUP.name,coach:isCoach,title:document.title,hdr:document.getElementById('grpName').textContent}));
  ok(/^g[a-z0-9]+$/.test(g1.gid)&&g1.root==='tm/'+g1.gid+'/football','الجذر خاص بالمجموعة: '+g1.root);
  ok(g1.name==='شباب الحي'&&g1.hdr==='شباب الحي'&&g1.title.includes('شباب الحي'),'اسم المجموعة في العنوان');
  ok(g1.coach===true,'منشئ المجموعة صار مجلس إدارتها');
  let t=await tree(); ok(t.tm_groups&&t.tm_groups[g1.gid]&&t.tm_groups[g1.gid].name==='شباب الحي','المجموعة انحفظت في قائمة المجموعات');
  ok(!JSON.stringify(t.tm_groups).includes('2468')&&!JSON.stringify(t.tm_groups).includes('play1'),'كلمتا السر ما تنحفظان كنص صريح');
  // 3) لاعب في المجموعة الأولى
  await page.click('[data-t=players]'); await page.click('#addPlayer'); await page.fill('#f_name','سالم'); await page.fill('#f_age','25'); await page.click('#f_save'); await page.waitForTimeout(300);
  t=await tree(); ok(t.tm&&t.tm[g1.gid]&&t.tm[g1.gid].football&&Object.keys(t.tm[g1.gid].football.players||{}).length===1,'اللاعب انحفظ داخل مجموعته فقط');
  // 4) تغيير المجموعة ثم إنشاء ثانية
  await page.click('#grpName'); await page.waitForSelector('#grpSwitch'); await page.click('#grpSwitch');
  await page.waitForSelector('#grpOv .grprow'); ok((await page.$$('#grpOv .grprow')).length===1,'القائمة فيها المجموعة الأولى');
  await createGroup('دوري العمل','1357');
  const g2=await page.evaluate(()=>({gid:GID,n:playersArr().length,coach:isCoach}));
  ok(g2.gid!==g1.gid&&g2.n===0,'المجموعة الثانية فاضية (بيانات معزولة)');
  // 5) رجوع للأولى من القائمة
  await page.click('#grpName'); await page.click('#grpSwitch'); await page.waitForSelector('#grpOv .grprow');
  ok((await page.$$('#grpOv .grprow')).length===2,'القائمة فيها المجموعتين');
  await page.click('#grpOv .grprow:has-text("شباب الحي")'); await page.waitForSelector('#pg-home.active',{timeout:8000}); await page.waitForTimeout(400);
  ok((await page.evaluate(()=>GID))===g1.gid&&(await page.evaluate(()=>playersArr().length))===1,'اختيار المجموعة الأولى يرجّع لاعبيها');
  ok(await page.evaluate(()=>isCoach),'صلاحيات الإدارة محفوظة للمجموعة الأولى على نفس الجهاز');
  // 6) كلمة سر كل مجموعة لحالها
  await page.click('#coachBtn'); await page.waitForTimeout(100);
  const outBtn=await page.$('#coachOut, [onclick*=coachLogout]'); if(outBtn){await outBtn.click();} await page.waitForTimeout(150);
  ok(!(await page.evaluate(()=>isCoach)),'الخروج من صلاحيات الإدارة');
  await page.click('#coachBtn'); await page.fill('#cc','1357'); await page.click('#ccBtn'); await page.waitForTimeout(100);
  ok(!(await page.evaluate(()=>isCoach)),'كلمة سر المجموعة الثانية ما تفتح الأولى');
  await page.fill('#cc','2468'); await page.click('#ccBtn'); await page.waitForTimeout(100);
  ok(await page.evaluate(()=>isCoach),'كلمة سر المجموعة الأولى تفتحها');
  // 7) المجموعة الثانية ما فيها صلاحيات من الأولى
  await page.goto(base+'?g='+g2.gid); await page.waitForSelector('#pg-home.active',{timeout:8000}); await page.waitForTimeout(300);
  ok((await page.evaluate(()=>GID))===g2.gid&&(await page.evaluate(()=>GROUP.name))==='دوري العمل','رابط ?g= يفتح المجموعة مباشرة');
  // 7ب) لاعب جديد (جهاز بدون صلاحيات ولا تذكّر): يحتاج كلمة الدخول
  await page.evaluate(()=>{Object.keys(localStorage).filter(k=>/^saff_sp_(coach|join)_/.test(k)).forEach(k=>localStorage.removeItem(k));});
  await page.goto(base+'?g='+g2.gid); await page.waitForSelector('#grpOv #jc',{timeout:8000});
  ok(!(await page.isVisible('#pg-home.active')),'اللاعب الجديد ما يدخل بدون كلمة الدخول');
  await page.fill('#jc','xxxx'); await page.click('#jGo'); ok((await page.textContent('#jErr')).includes('غير صحيحة'),'كلمة دخول خاطئة مرفوضة');
  await page.fill('#jc','1357'); await page.click('#jGo'); await page.waitForTimeout(200); ok(await page.isVisible('#grpOv #jc'),'كلمة الإدارة ما تُقبل ككلمة دخول');
  await page.fill('#jc','play2'); await page.click('#jGo'); await page.waitForSelector('#pg-home.active',{timeout:8000});
  ok((await page.evaluate(()=>GID))===g2.gid&&!(await page.evaluate(()=>isCoach)),'كلمة الدخول الصحيحة تدخل اللاعب (بدون صلاحيات إدارة)');
  await page.goto(base+'?g='+g2.gid); await page.waitForSelector('#pg-home.active',{timeout:8000});
  ok(true,'الجهاز يتذكّر الدخول (ما يطلب الكلمة مرة ثانية)');
  await page.goto(base+'?g='+g1.gid); await page.waitForSelector('#grpOv #jc',{timeout:8000});
  ok(true,'كلمة دخول كل مجموعة مستقلة (المجموعة الأولى تطلب كلمتها)');
  // تغيير كلمة الدخول من الإدارة
  await page.fill('#jc','play1'); await page.click('#jGo'); await page.waitForSelector('#pg-home.active',{timeout:8000});
  await page.waitForTimeout(600); await page.evaluate(()=>{closeModal();}); await page.waitForTimeout(300); await page.click('#coachBtn'); await page.waitForSelector('#cc'); await page.fill('#cc','2468'); await page.evaluate(()=>coachLogin()); await page.waitForTimeout(300);
  ok(await page.evaluate(()=>isCoach),'مجلس الإدارة يدخل بكلمته');
  await page.click('#grpName'); await page.waitForSelector('#grpPass'); await page.click('#grpPass'); await page.waitForSelector('#gjn'); await page.fill('#gjn','new99'); await page.click('#gjSave'); await page.waitForTimeout(300);
  await page.evaluate(()=>{Object.keys(localStorage).filter(k=>/^saff_sp_(coach|join)_/.test(k)).forEach(k=>localStorage.removeItem(k));});
  await page.goto(base+'?g='+g1.gid); await page.waitForSelector('#grpOv #jc',{timeout:8000});
  await page.fill('#jc','play1'); await page.click('#jGo'); ok((await page.textContent('#jErr')).includes('غير صحيحة'),'الكلمة القديمة ما تدخل بعد التغيير');
  await page.fill('#jc','new99'); await page.click('#jGo'); await page.waitForSelector('#pg-home.active',{timeout:8000}); ok(true,'الكلمة الجديدة تدخل');
  // قائمة المجموعات تبيّن القفل
  await page.waitForTimeout(500); await page.evaluate(()=>{closeModal();}); await page.waitForTimeout(300);
  await page.click('#grpName'); await page.waitForSelector('#grpSwitch'); await page.click('#grpSwitch'); await page.waitForSelector('#grpOv .grprow');
  ok((await page.textContent('#grpOv')).includes('🔒'),'القائمة تبيّن 🔒 للمجموعات المحمية');
  // 8) رابط مجموعة غير موجودة
  await page.goto(base+'?g=gbogus'); await page.waitForSelector('#grpOv #grpNew',{timeout:8000});
  ok((await page.textContent('#grpOv')).includes('غير موجودة'),'مجموعة غير موجودة: رسالة وقائمة المجموعات');
  ok(errors.length===0,'بدون أخطاء في الصفحة '+errors.slice(0,3).join(' | '));
  await browser.close();
})().catch(e=>{console.log('CRASH',e.message);process.exit(1);});
