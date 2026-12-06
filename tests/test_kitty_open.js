// القطة تبقى مفتوحة بعد نهاية التمرين + نتيجة اللاعب اللي تبدّل بين الشوطين
const { chromium } = require('playwright');
const APP = process.argv[2]||'training', THEME = process.argv[3]||'light';
const PFX = APP==='elite'?'saff_el_':'saff_tr_';
(async()=>{
  const browser=await chromium.launch();
  const ok=(c,m)=>{ if(!c){ console.log('❌ FAIL: '+m); process.exitCode=1;} else console.log('✓ '+m); };
  for(const coach of [true,false]){
    const ctx=await browser.newContext({viewport:{width:390,height:844},locale:'ar',colorScheme:THEME});
    const page=await ctx.newPage(); const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.route(/gstatic\.com|googleapis\.com|cdn\.jsdelivr/,r=>r.abort());
    await page.addInitScript(([p,c])=>{ localStorage.setItem(p+'tour','1'); if(c) localStorage.setItem(p+'coach','1'); else { localStorage.setItem(p+'me','k3'); localStorage.setItem(p+'meh','hh'); } },[PFX,coach]);
    await page.clock.setFixedTime(new Date('2026-12-06T12:00:00'));
    await page.goto(`http://127.0.0.1:8765/${APP}.html?local`);
    await page.waitForSelector('#pg-home.active');
    const who=coach?'الإدارة':'اللاعب';
    await page.evaluate((coach)=>{ isCoach=true; var m={};
      ['k1','k2','k3','k4'].forEach(function(id,i){m['players/'+id]={name:['خالد','فهد','ماجد','نواف'][i],pos:'ST',age:25,attrs:{pac:60,sho:60,pas:60,dri:60,def:60,phy:60,gk:25}};});
      // تمرين قديم (قبل أكثر من 3 أسابيع) خلص وباقي فيه ناس ما دفعوا
      m['sessions/old']={date:'2026-10-20',time:'20:00',status:'done',finished:new Date(2026,9,20,22,0,0).getTime(),
        att:{k1:true,k2:true,k3:true,k4:true},
        teams:{A:{name:'الأخضر',slots:{s0:'k1',s1:'k2'}},B:{name:'الأبيض',slots:{s0:'k3',s1:'k4'}}},
        h2swap:{k2:'B',k3:'A'},
        goals:{g1:{t:'A',h:1,at:1},g2:{t:'A',h:1,at:2},g3:{t:'B',h:1,at:3},g4:{t:'B',h:2,at:4},g5:{t:'B',h:2,at:5},g6:{t:'B',h:2,at:6}},
        kitty:{per:20,paid:{k1:true}}};
      // تمرين ثاني خلص والكل دفع
      m['sessions/paid']={date:'2026-10-27',time:'20:00',status:'done',finished:new Date(2026,9,27,22,0,0).getTime(),att:{k1:true,k2:true},teams:{A:{name:'أ'},B:{name:'ب'}},kitty:{per:15,paid:{k1:true,k2:true}}};
      m['pins/k3']='hh'; putMany(m); isCoach=coach; render(); },coach);
    await page.waitForTimeout(250);
    // نتيجة اللاعبين: الشوط الأول الأخضر 2-1، الشوط الثاني الأبيض 3-0 (المجموع 2-4)
    const st=await page.evaluate(()=>{var s=computeStats(true);var o={};['k1','k2','k3','k4'].forEach(function(id){o[id]=s[id].w+'/'+s[id].d+'/'+s[id].l;});return o;});
    ok(st.k1==='0/0/1','خالد (الأخضر كامل): خسارة — '+st.k1);
    ok(st.k4==='1/0/0','نواف (الأبيض كامل): فوز — '+st.k4);
    ok(st.k2==='1/0/0','فهد (أخضر ثم أبيض: 2-1 + 3-0 = 5-1): فوز — '+st.k2);
    ok(st.k3==='0/0/1','ماجد (أبيض ثم أخضر: 1-2 + 0-3 = 1-5): خسارة — '+st.k3);
    if(coach){
      await page.evaluate(()=>go('home')); await page.waitForTimeout(150);
      const rows=await page.$$eval('#kittyOpen .kopen',e=>e.map(x=>x.dataset.sid+':'+x.textContent.trim()));
      ok(rows.length===1&&rows[0].startsWith('old:')&&/باقي\s*3\s*ما دفعوا/.test(rows[0])&&rows[0].includes('60'),'الرئيسية: «قطّات ما اكتملت» فيها التمرين القديم بس (باقي 3، 60 ريال) — '+rows.join(' | '));
      await page.evaluate(()=>go('session')); await page.waitForTimeout(150);
      ok(!!(await page.$('#pg-session #kittyOpen')),'صفحة التمرين (ما فيه تمرين مفتوح): القطّات المفتوحة ظاهرة');
      await page.click('#pg-session .kopen[data-sid=old]'); await page.waitForSelector('.krow');
      ok((await page.$$('.krow')).length===4,'نافذة القطة تنفتح ويطلع فيها 4 لاعبين');
      await page.evaluate(()=>kittyAll('old',true)); await page.waitForTimeout(200);
      await page.evaluate(()=>{closeModal();go('home');}); await page.waitForTimeout(200);
      ok(!(await page.$('#kittyOpen')),'بعد ما دفع الكل: القطة تختفي من القائمة');
      if(THEME==='light'){ await page.evaluate(()=>{put('sessions/old/kitty/paid',{k1:true});go('home');}); await page.waitForTimeout(200); const el=await page.$('#kittyOpen'); if(el) await el.screenshot({path:`${__dirname}/.work/kitty-open-${APP}.png`}); }
    } else {
      ok(!(await page.$('#kittyOpen')),'اللاعب ما يشوف قائمة الإدارة');
      const me=await page.evaluate(()=>kittyMeH());
      ok(me.includes('kMe')&&me.includes('data-sid="old"'),'اللاعب اللي ما دفع: بطاقة القطة باقية حتى بعد أكثر من 3 أسابيع');
      await page.evaluate(()=>{isCoach=true;put('sessions/old/kitty/paid/k3',true);isCoach=false;}); await page.waitForTimeout(150);
      ok(!(await page.evaluate(()=>kittyMeH())).includes('data-sid="old"'),'بعد ما دفع: البطاقة القديمة تختفي');
    }
    ok(errors.length===0,who+': بدون أخطاء '+errors.slice(0,2).join(' | '));
    await ctx.close();
  }
  await browser.close();
})();
