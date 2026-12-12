// لوحة النتيجة بالعرض: فتح تلقائي لما ينقلب الجوال (والخيار يتوقف) — ساف/النخبة/تمريني (طائرة)
const { chromium } = require('playwright');
const APP = process.argv[2]||'training', THEME = process.argv[3]||'light';
const SPORTS = APP==='sports', PFX = APP==='elite'?'saff_el_':SPORTS?'saff_sp_':'saff_tr_';
(async()=>{
  const browser=await chromium.launch();
  const ok=(c,m)=>{ if(!c){ console.log('❌ FAIL: '+m); process.exitCode=1;} else console.log('✓ '+m); };
  const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:'ar',colorScheme:THEME});
  const page=await ctx.newPage(); const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route(/gstatic\.com|googleapis\.com|cdn\.jsdelivr/,r=>r.abort());
  await page.addInitScript(([p,sp])=>{ localStorage.setItem(p+'tour','1'); localStorage.setItem(p+'coach','1'); localStorage.setItem(p+'open','*'); if(sp)localStorage.setItem(p+'sport','volleyball'); },[PFX,SPORTS]);
  await page.clock.setFixedTime(new Date('2026-12-10T21:00:00'));
  await page.goto(`http://127.0.0.1:8765/${APP==='sports'?'sports':APP}.html?local`);
  await page.waitForSelector('#pg-home.active');
  const portrait=()=>page.setViewportSize({width:390,height:844}), land=()=>page.setViewportSize({width:844,height:390});
  const open=()=>page.evaluate(()=>document.getElementById('sbOv').classList.contains('show'));
  await page.evaluate((sp)=>{ isCoach=true; var m={};
    ['a','b','c','d'].forEach(function(id,i){m['players/'+id]={name:'لاعب'+i,pos:sp?'OH':'ST',age:25,attrs:{pac:60,sho:60,pas:60,dri:60,def:60,phy:60,gk:25}};});
    var ses={date:'2026-12-10',time:'20:00',status:'open',created:1,size:2,teams:{A:{name:'الأخضر'},B:{name:'الأبيض'}},att:{a:true,b:true,c:true,d:true}};
    if(sp) ses.vb={best:3,sets:{s1:{a:25,b:20,done:true},s2:{a:10,b:12,done:false}}};
    else ses.goals={g1:{t:'A',h:1,at:1},g2:{t:'A',h:1,at:2},g3:{t:'B',h:1,at:3}};
    m['sessions/sx']=ses; putMany(m); render(); },SPORTS);
  await page.waitForTimeout(300);
  ok(await page.$('#sbOpen')===null&&await page.$('.sb-btn')===null,'ما فيه زر ⛶ على بطاقة النتيجة');
  const cen=await page.evaluate(()=>{var c=document.querySelector('.score[data-sid]'),m=c.querySelector(':scope>div:not(.tm)'),a=c.getBoundingClientRect(),b=m.getBoundingClientRect();return Math.abs((a.left+a.right)/2-(b.left+b.right)/2);});
  ok(cen<=1.5,'الرقم في نص البطاقة (فرق '+cen.toFixed(1)+'px)');
  ok(!(await open()),'اللوحة مقفولة في الأول');
  await page.evaluate(()=>openScoreBoard(true)); await page.waitForTimeout(200);
  ok(await open(),'الزر يفتح اللوحة');
  const more=async(on)=>{ const cur=await page.evaluate(()=>SB.more); if(cur!==on){ await page.click('#sbMore'); await page.waitForTimeout(120);} };
  const nums=()=>page.$eval('#sbOv .sb-nums',e=>e.textContent.replace(/\s+/g,''));
  ok((await nums())===(SPORTS?'12–10':'2–1'),'الرقم الكبير = نتيجة الشوط/السيت الحالي (طائرة: بعد سيت يتبدّلون) — '+await nums());
  ok(!(await page.$('.sb-panel'))&&!(await page.$('.sb-extra')),'الافتراضي: أرقام وأزرار بس (الخيارات مخبّية)');
  await more(true);
  const txt=await page.$eval('#sbOv',e=>e.textContent);
  ok(txt.includes('الأخضر')&&txt.includes('الأبيض'),'أسماء الفريقين ظاهرة');
  if(SPORTS) ok(/(20\s*–\s*25)/.test(txt)&&/(12\s*–\s*10)/.test(txt),'نتائج السيتات ظاهرة (السيت الحالي ومنتهي)');
  await page.screenshot({path:`${__dirname}/.work/sb-portrait-${APP}.png`});
  await more(false);
  // إضافة من اللوحة (الإدارة)
  const sc=()=>page.evaluate(()=>JSON.stringify(scoreOf(openSession())));
  const cur=()=>page.evaluate(()=>{var v=vbOf(openSession());var c=vbCur(v);return c?c.a+'-'+c.b:''});
  ok(await page.$('#sbPlusA')!==null&&await page.$('#sbMinusB')!==null,'أزرار + و − ظاهرة للإدارة');
  if(!SPORTS){
    await page.click('#sbPlusA'); await page.waitForTimeout(200);
    ok((await sc())==='{"A":3,"B":1}','زر + يضيف هدف لفريق أ — '+await sc());
    ok((await page.evaluate(()=>Object.keys(openSession().goals).length))===4,'الهدف انحفظ في التمرين');
    ok(await page.evaluate(()=>{var u=SB.undo[SB.undo.length-1];return openSession().goals[u.k].h===1;}),'والهدف المضاف من اللوحة له شوط (1) حتى لو المؤقت واقف');
    await page.click('#sbMinusB'); await page.waitForTimeout(200);
    ok((await sc())==='{"A":3,"B":1}','− على فريق ما أضفت له من هنا ما يحذف هدف قديم');
    await page.click('#sbMinusA'); await page.waitForTimeout(200);
    ok((await sc())==='{"A":2,"B":1}','زر − يتراجع عن هدفي الأخير');
    await page.click('#sbPlusB'); await page.waitForTimeout(200);
    ok((await sc())==='{"A":2,"B":2}','زر + لفريق ب يضيف له');
    await page.click('#sbMinusB'); await page.waitForTimeout(200);
    ok((await sc())==='{"A":2,"B":1}','وتراجع عنه');
  }else{
    ok((await cur())==='10-12','السيت الحالي قبل الإضافة');
    await page.click('#sbPlusA'); await page.waitForTimeout(200);
    ok((await cur())==='11-12','زر + يضيف نقطة لفريق أ في السيت الحالي — '+await cur());
    await page.click('#sbMinusA'); await page.waitForTimeout(200);
    ok((await cur())==='10-12','زر − ينقص النقطة');
  }
  await page.evaluate(()=>{isCoach=false;render();}); await page.waitForTimeout(150);
  ok(await page.$('#sbPlusA')===null,'اللاعب (بدون صلاحيات) ما يشوف أزرار الإضافة');
  await page.evaluate(()=>{isCoach=true;render();}); await page.waitForTimeout(150);
  // تبديل الجهتين
  await more(true);
  const first=()=>page.$eval('#sbOv .sb-ctl',e=>e.classList.contains('A')?'A':'B');
  const f0=await first();
  await page.click('#sbSwap'); await page.waitForTimeout(100);
  ok((await first())===(f0==='A'?'B':'A'),'زر ⇄ يبدّل جهة الفريقين');
  ok((await nums())===(SPORTS?'10–12':'1–2'),'والأرقام تتبدّل معهم — '+await nums());
  await page.click('#sbSwap'); await page.waitForTimeout(100);
  ok((await first())===f0,'الضغط مرة ثانية يرجّعهم');
  if(!SPORTS){
    await page.evaluate(()=>{var s=openSession();put('sessions/'+s.id+'/timer',{half:2,run:false,st:0,acc:1000,done:false,halves:[60000]});}); await page.waitForTimeout(300);
    ok((await first())==='B','الشوط الثاني: الفريقين يتبدّلون تلقائياً');
    ok((await nums())==='0–0','الشوط الثاني: الرقم الكبير = نتيجة الشوط (0–0) مو المجموع — '+await nums());
    const t2=await page.$eval('#sbOv .sb-extra',e=>e.textContent.replace(/\s+/g,' '));
    ok(t2.includes('الشوط الأول')&&t2.includes('المجموع'),'ونتيجة الشوط الأول والمجموع تطلع صغيرة تحت — '+t2);
    await more(false);
    await page.click('#sbPlusA'); await page.waitForTimeout(200);
    ok((await nums())==='0–1'&&await page.evaluate(()=>{var u=SB.undo[SB.undo.length-1];return openSession().goals[u.k].h===2;}),'هدف الشوط الثاني يرفع الرقم الكبير ويتسجّل بشوط 2 — '+await nums());
    await more(true);
    ok(/1\s*–\s*3/.test(await page.$eval('#sbOv .sb-extra',e=>e.textContent)),'والمجموع (3–1) يتحدث');
    await more(false);
    await page.click('#sbMinusA'); await page.waitForTimeout(200);
    ok((await nums())==='0–0','التراجع يرجّع نتيجة الشوط');
    await more(true);
    await page.uncheck('#sbHalf'); await page.waitForTimeout(150);
    ok((await first())==='A'&&(await nums())==='0–0','إيقاف التبديل التلقائي يرجّع الجهات');
    await page.check('#sbHalf'); await page.waitForTimeout(100);
    await page.evaluate(()=>{var s=openSession();put('sessions/'+s.id+'/timer',null);}); await page.waitForTimeout(200);
  }
  await page.click('#sbClose'); ok(!(await open()),'زر الإغلاق يقفل اللوحة');
  // قلب الجوال: فتح تلقائي
  await land(); await page.waitForTimeout(300);
  ok(await open(),'قلب الجوال بالعرض يفتح اللوحة تلقائياً');
  ok((await page.evaluate(()=>{var o=document.getElementById('sbOv').getBoundingClientRect();return o.width>=840&&o.height>=385;})),'اللوحة تملأ الشاشة بالعرض');
  ok(await page.evaluate(()=>{var n=document.querySelector('#sbOv .sb-nums').getBoundingClientRect();var c=document.querySelector('#sbOv .sb-ctls').getBoundingClientRect();return n.bottom<=c.top+2&&c.bottom<=innerHeight&&n.left>=0&&n.right<=innerWidth;}),'الأرقام فوق الأزرار وبدون قص');
  await page.screenshot({path:`${__dirname}/.work/sb-land-${APP}.png`});
  // تحديث مباشر
  await page.evaluate((sp)=>{ var s=openSession(); if(sp)put('sessions/'+s.id+'/vb/sets/s2',{a:25,b:12,done:true}); else put('sessions/'+s.id+'/goals/g9',{t:'B',h:1,at:9}); },SPORTS);
  await page.waitForTimeout(300);
  ok((await nums())===(SPORTS?'25–12':'2–2'),'النتيجة تتحدث مباشرة وهي مفتوحة — '+await nums());
  await portrait(); await page.waitForTimeout(300);
  ok(!(await open()),'الرجوع للطولي يقفل اللوحة المفتوحة تلقائياً');
  // إيقاف الخيار
  await page.evaluate(()=>{});
  await land(); await page.waitForTimeout(250);
  await more(true);
  await page.check('#sbAuto'); // موجود وفعّال
  await page.uncheck('#sbAuto'); await page.waitForTimeout(100);
  ok(await page.evaluate((p)=>localStorage.getItem(p+'sbauto'),PFX)==='0','إيقاف الخيار يتحفظ في الجوال');
  await portrait(); await page.waitForTimeout(250); await land(); await page.waitForTimeout(300);
  ok(!(await open()),'مع إيقاف الخيار: قلب الجوال ما يفتح اللوحة');
  // فتح باليد يبقى حتى لو ما قلبت
  await portrait(); await page.waitForTimeout(200); await page.evaluate(()=>openScoreBoard(true)); await land(); await page.waitForTimeout(200); await portrait(); await page.waitForTimeout(250);
  ok(await open(),'اللي انفتح بالزر يبقى مفتوح بعد القلب');
  await page.click('#sbClose');
  // بدون مباراة جارية
  await page.evaluate((sp)=>{ var s=openSession(); putMany({['sessions/'+s.id+'/status']:'done'}); },SPORTS);
  await page.evaluate((p)=>localStorage.setItem(p+'sbauto','1'),PFX);
  await land(); await page.waitForTimeout(300);
  ok(!(await open()),'ما فيه مباراة جارية: ما تنفتح اللوحة');
  ok(errors.length===0,'بدون أخطاء '+errors.slice(0,2).join(' | '));
  await browser.close();
})().catch(e=>{console.log('CRASH',e.message);process.exit(1);});
