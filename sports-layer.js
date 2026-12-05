/* ===== طبقة الرياضات (تُحقن في sports.html وقت البناء من sports-layer.js) ===== */
var SPORT_CROWD_Q=null;
var SPORTS = {
  football:{ar:'كرة القدم',ic:'⚽',defPos:'CM',sbxPos:['GK','CB','CM','ST','LW','RB','CM','ST','CB','RW'],cfg:false},
  volleyball:{defSize:6,ar:'الكرة الطائرة',ic:'🏐',defPos:'OH',sbxPos:['SET','OH','MB','OPP','LIB','OH','MB','OPP','SET','OH'],cfg:true,
    POS:{SET:{ar:'معدّ'},OH:{ar:'ضارب جناح'},OPP:{ar:'ضارب معاكس'},MB:{ar:'صاد وسط'},LIB:{ar:'ليبرو'},BK:{ar:'خلفي'}},
    POS_ORDER:['SET','OH','OPP','MB','LIB','BK'],
    POS_GROUP:{SET:'mid',OH:'att',OPP:'att',MB:'def',LIB:'gk',BK:'gk'},
    ATTR:{sho:'الضرب',dri:'الإرسال',def:'الاستقبال',pas:'الإعداد',phy:'الصد'},
    ATTR_KEYS:['sho','dri','def','pas','phy'],
    CROWD_Q:{sho:'مين أقوى ضارب؟',dri:'مين أقوى في الإرسال؟',def:'مين أفضل في الاستقبال؟',pas:'مين أفضل معدّ؟',phy:'مين أقوى في الصد؟'},
    W:{SET:{pas:.5,def:.2,dri:.2,phy:.05,sho:.05}, OH:{sho:.45,def:.25,dri:.2,phy:.1}, OPP:{sho:.55,phy:.2,dri:.15,def:.1}, MB:{phy:.45,sho:.35,dri:.1,def:.1}, LIB:{def:.6,pas:.3,dri:.1}, BK:{def:.5,dri:.25,pas:.25}},
    FORMS:{4:{'4':[['LIB','SET'],['OH','MB']]}, 5:{'5':[['LIB','SET'],['OH','MB','OPP']]}, 6:{'5-1':[['OH','LIB','SET'],['OH','MB','OPP']], '6-2':[['OH','LIB','SET'],['MB','OPP','SET']], 'تشكيلتنا':[['BK','LIB','BK'],['OH','SET','OH']]}}},
  padel:{defSize:2,ar:'البادل',ic:'🎾',defPos:'RT',sbxPos:['RT','LF','RT','LF','RT','LF','RT','LF','RT','LF'],cfg:true,
    POS:{RT:{ar:'يمين (درايف)'},LF:{ar:'يسار (ريفيس)'}},
    POS_ORDER:['RT','LF'],
    POS_GROUP:{RT:'att',LF:'def'},
    ATTR:{pac:'السرعة',sho:'السمّاشة',pas:'التحكم والدقة',dri:'الإرسال والفالي',def:'الدفاع بالجدار',phy:'اللياقة'},
    ATTR_KEYS:['pac','sho','pas','dri','def','phy'],
    W:{RT:{sho:.3,pac:.2,dri:.2,pas:.15,phy:.1,def:.05}, LF:{def:.3,pas:.25,phy:.15,dri:.15,sho:.1,pac:.05}},
    FORMS:{1:{'فردي':[['RT']]}, 2:{'زوجي':[['LF','RT']]}}}
};
(function(){
  var c=SPORTS[SPORT]; if(!c||!c.cfg)return;
  POS=c.POS; POS_ORDER=c.POS_ORDER; POS_GROUP=c.POS_GROUP; ATTR=c.ATTR; ATTR_KEYS=c.ATTR_KEYS; W=c.W; FORMS=c.FORMS; OLD_POS={};
  TRAITS=[]; TRAIT_POS={}; SPORT_CROWD_Q=c.CROWD_Q||null;
})();
var SETS_SPORT=(SPORT==='volleyball'||SPORT==='padel');
var SPORT_CAPS=[['all','الكل'],['gk','حراس'],['def','دفاع'],['mid','وسط'],['att','هجوم']], SPORT_GROUPS=[['gk','حراس المرمى'],['def','الدفاع'],['mid','الوسط'],['att','الهجوم']];
if(SPORT==='volleyball'){ SPORT_CAPS=[['all','الكل'],['att','ضاربون'],['def','صادّون'],['mid','معدّون'],['gk','ليبرو وخلفي']]; SPORT_GROUPS=[['att','الضاربون'],['def','الصادّون'],['mid','المعدّون'],['gk','الليبرو والخلفيون']]; }
if(SPORT==='padel'){ SPORT_CAPS=[['all','الكل'],['att','يمين'],['def','يسار']]; SPORT_GROUPS=[['att','يمين (درايف)'],['def','يسار (ريفيس)']]; }
var DEFSIZE=SPORTS[SPORT].defSize||7, DEFPOS=SPORTS[SPORT].defPos, SBX_POS=SPORTS[SPORT].sbxPos;
function sportMenu(){
  var h=mh('الرياضة');
  h+='<div class="card">'+Object.keys(SPORTS).map(function(k){var s=SPORTS[k];return '<div class="cell tap" onclick="setSport(\''+k+'\')"><span style="font-size:24px">'+s.ic+'</span><div class="body"><div class="t">'+s.ar+'</div></div>'+(k===SPORT?'<span class="v" style="color:var(--green)">✓</span>':'')+'</div>';}).join('')+'</div>';
  if(GID!=='local') h+='<div class="gh"><h2>المجموعة</h2></div><div class="card"><div class="cell"><div class="body"><div class="t">'+esc(GROUP.name)+'</div></div></div><div class="cell tap" id="grpShare" onclick="grpShare()"><div class="body"><div class="t">نسخ رابط المجموعة</div><div class="s">أرسله للاعبين ليفتحوا مجموعتك مباشرة</div></div></div>'+(isCoach?'<div class="cell tap" id="grpPass" onclick="closeModal();setTimeout(grpPassForm,250)"><div class="body"><div class="t">تغيير كلمة سر الدخول</div><div class="s">الكلمة اللي تعطيها للاعبين</div></div></div>':'')+'<div class="cell tap" id="grpSwitch" onclick="grpSwitch()"><div class="body"><div class="t">تغيير المجموعة</div></div></div></div>';
  h+='<div class="foot">كل رياضة لها لاعبوها وتمارينها. تسجيل اللاعب في كل رياضة يدوي، وتعديل اسمه أو صورته ينعكس على الرياضات اللي هو مسجّل فيها.</div>';
  openModal(h);
}
function setSport(k){ if(!SPORTS[k])return; try{localStorage.setItem('saff_sp_sport',k);}catch(e){} location.reload(); }
/* تسجيل اللاعب في كل رياضة يدوي من مجلس الإدارة. التعديل على اللاعب (الاسم، الصورة، العمر...) ينعكس فقط على الرياضات اللي هو مسجّل فيها أصلاً.
   إضافة لاعب جديد وحذفه ما ينعكسان على أي رياضة ثانية أبداً. */
var SHARED_F=['name','num','age','bday','pv','hidden'];
function mirrorMap(map){
  if(mode!=='cloud'||/\/sandbox$/.test(ROOT))return;
  var ids={};
  Object.keys(map).forEach(function(path){var m=path.match(/^(?:players|photos|pins|phones)\/([^\/]+)/); if(m)ids[m[1]]=1;});
  var idList=Object.keys(ids); if(!idList.length)return;
  Object.keys(SPORTS).forEach(function(sp){
    if(sp===SPORT)return; var base='tm/'+GID+'/'+sp;
    Promise.all(idList.map(function(id){return db.ref(base+'/players/'+id).once('value').then(function(sn){return sn.exists()?id:null;}).catch(function(){return null;});})).then(function(ex){
      var has={}; ex.forEach(function(id){if(id)has[id]=1;}); var upd={}, any=false;
      Object.keys(map).forEach(function(path){
        var m=path.match(/^(players|photos|pins|phones)\/([^\/]+)(?:\/(.+))?$/); if(!m||!has[m[2]])return;
        var v=map[path]; if(v===undefined)v=null;
        if(m[1]==='players'){
          if(!m[3]){ if(v===null)return; SHARED_F.forEach(function(f){ upd['players/'+m[2]+'/'+f]=(v[f]!==undefined?v[f]:null); any=true; }); }
          else if(SHARED_F.indexOf(m[3])>=0){ upd[path]=v; any=true; }
        } else if(v!==null){ upd[path]=v; any=true; }
      });
      if(any) db.ref(base).update(upd).catch(function(e){console.warn(e);});
    });
  });
}
document.addEventListener('DOMContentLoaded',function(){var e=document.getElementById('sportIc');if(e)e.textContent=SPORTS[SPORT].ic;});
// أيقونة الرياضة جنب الاسم تبقى بألوانها (العنوان ملوّن بتدرّج أخضر كان يغطّيها ويخليها دائرة خضراء)
(function(){var st=document.createElement('style');st.textContent='#sportIc{color:initial;-webkit-text-fill-color:initial;background:none;font-family:"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif}';document.head.appendChild(st);})();

/* ===================== المجموعات: تطبيق واحد تستخدمه عدة مجموعات =====================
   قائمة المجموعات: tm_groups/<id> = {name, created, ch: بصمة كلمة سر مجلس الإدارة}
   بيانات كل مجموعة: tm/<id>/<الرياضة>/... */
var GROUP={id:GID,name:GID==='local'?'تمريني':'',ch:'',jh:''};
function grpHash(gid,code){var x='tm-coach|'+gid+'|'+code+'|saff',h1=0x811c9dc5,h2=5381;for(var i=0;i<x.length;i++){var c=x.charCodeAt(i);h1=Math.imul(h1^c,16777619)>>>0;h2=(Math.imul(h2,33)+c)>>>0;}return h1.toString(16)+'.'+h2.toString(16);}
function coachOk(v){ if(GID==='local')return v===COACH_CODE; return !!GROUP.ch&&grpHash(GID,v)===GROUP.ch; }
function applyGroupName(){ var e=document.getElementById('grpName'); if(e&&GROUP.name)e.textContent=GROUP.name; if(GROUP.name&&GID!=='local')document.title=GROUP.name+' · تمريني'; }
function grpDb(cb,fail){
  try{ if(!firebase.apps.length)firebase.initializeApp(firebaseConfig); db=firebase.database(); }catch(e){ fail&&fail(e); return; }
  var u=null; try{u=firebase.auth().currentUser;}catch(e){}
  if(u)return cb();
  firebase.auth().signInAnonymously().then(function(){cb();}).catch(function(e){ fail&&fail(e); });
}
function grpGo(gid){ try{localStorage.setItem('saff_sp_group',gid);}catch(e){} location.href=location.pathname+'?g='+encodeURIComponent(gid); }
function grpOv(){
  var o=document.getElementById('grpOv');
  if(!o){ o=document.createElement('div'); o.id='grpOv'; o.style.cssText='position:fixed;inset:0;z-index:200;background:var(--bg);overflow:auto;padding:28px 16px calc(28px + env(safe-area-inset-bottom))'; document.body.appendChild(o); }
  var l=document.getElementById('loading'); if(l)l.style.display='none';
  return o;
}
function showGroups(msg){
  var o=grpOv();
  o.innerHTML='<div class="wrap"><div style="text-align:center;font-size:54px">🏅</div><h1 style="text-align:center;margin:6px 0 4px;font-size:30px">تمريني</h1>'+
    '<p class="foot" style="text-align:center;margin:0 0 16px">'+esc(msg||'اختر مجموعتك، أو أنشئ مجموعة جديدة.')+'</p>'+
    '<div id="grpList"><div class="card"><div class="cell"><div class="body"><div class="s" style="text-align:center">جارِ التحميل…</div></div></div></div></div>'+
    '<button class="btn block" id="grpNew" style="margin-top:16px" onclick="grpForm()">+ إنشاء مجموعة جديدة</button></div>';
  grpDb(function(){
    db.ref('tm_groups').once('value').then(function(sn){
      var v=sn.val()||{}, list=Object.keys(v).filter(function(k){return v[k]&&v[k].name;}).map(function(k){return {id:k,name:v[k].name,created:v[k].created||0,lock:!!v[k].jh};}).sort(function(a,b){return a.name.localeCompare(b.name,'ar');});
      window._grpList=list; grpRender('');
    }).catch(function(e){ console.error(e); var g=document.getElementById('grpList'); if(g)g.innerHTML='<div class="card"><div class="cell"><div class="body"><div class="s" style="text-align:center;color:var(--red)">تعذّر تحميل المجموعات. تأكد من الإنترنت وحدّث الصفحة.</div></div></div></div>'; });
  },function(e){ console.error(e); var g=document.getElementById('grpList'); if(g)g.innerHTML='<div class="card"><div class="cell"><div class="body"><div class="s" style="text-align:center;color:var(--red)">تعذّر الاتصال بقاعدة البيانات.</div></div></div></div>'; });
}
function grpRender(q){
  var g=document.getElementById('grpList'); if(!g)return; var list=(window._grpList||[]).filter(function(x){return !q||x.name.indexOf(q)>=0;});
  var h=(window._grpList||[]).length>7?'<div class="search" style="margin-bottom:10px"><input id="grpQ" placeholder="ابحث عن مجموعتك" value="'+esc(q)+'" oninput="grpRender(this.value)"></div>':'';
  h+=list.length?'<div class="card">'+list.map(function(x){return '<div class="cell tap grprow" data-id="'+esc(x.id)+'" onclick="grpGo(\''+esc(x.id)+'\')"><div class="body"><div class="t">'+(x.lock?'🔒 ':'')+esc(x.name)+'</div></div><span class="v" style="color:var(--label3)">‹</span></div>';}).join('')+'</div>':'<div class="card"><div class="cell"><div class="body"><div class="s" style="text-align:center">'+(q?'ما فيه مجموعة بهذا الاسم':'ما فيه مجموعات بعد. أنشئ أول مجموعة!')+'</div></div></div></div>';
  g.innerHTML=h; var qi=document.getElementById('grpQ'); if(qi&&q){qi.focus();qi.setSelectionRange(q.length,q.length);}
}
function grpForm(){
  var o=grpOv();
  o.innerHTML='<div class="wrap"><h1 style="text-align:center;margin:6px 0 16px;font-size:26px">مجموعة جديدة</h1>'+
    '<span class="lbl">اسم المجموعة</span><input class="field" id="gn" maxlength="30" placeholder="مثال: شباب الحي">'+
    '<span class="lbl">كلمة سر دخول المجموعة (للاعبين، 4 أحرف أو أكثر)</span><input class="field" id="gj" maxlength="20" dir="ltr" placeholder="مثال: 1234"><div class="foot">تعطيها للاعبين، وما يدخل المجموعة إلا من يعرفها.</div>'+
    '<span class="lbl">كلمة سر مجلس الإدارة (4 أرقام أو أكثر)</span><input class="field num" id="gc" type="tel" inputmode="numeric" maxlength="12" dir="ltr" placeholder="مثال: 2468">'+
    '<div class="foot">من يعرف هذي الكلمة يقدر يضيف ويعدّل في مجموعتك. لا تعطيها للاعبين، وخلها غير كلمة الدخول، وتذكّرها: ما فيه طريقة لاسترجاعها.</div>'+
    '<div class="notice banner show" id="gErr" style="display:none;margin-top:10px"></div>'+
    '<button class="btn block" id="gSave" style="margin-top:16px" onclick="grpCreate()">إنشاء المجموعة</button>'+
    '<button class="btn gray block" id="gBack" style="margin-top:10px" onclick="showGroups()">رجوع</button></div>';
}
function grpErr(m){var e=document.getElementById('gErr'); if(e){e.style.display='block'; e.innerHTML='<div class="body"><b>تنبيه</b>'+esc(m)+'</div>';}}
function grpCreate(){
  var name=(document.getElementById('gn').value||'').trim(), code=(document.getElementById('gc').value||'').trim(), jcode=(document.getElementById('gj').value||'').trim();
  if(name.length<2){grpErr('اكتب اسماً للمجموعة (حرفين على الأقل).');return;}
  if(jcode.length<4){grpErr('كلمة سر دخول المجموعة 4 أحرف أو أكثر.');return;}
  if(code.length<4){grpErr('كلمة سر مجلس الإدارة 4 أرقام أو أكثر.');return;}
  if(code===jcode){grpErr('كلمة الدخول وكلمة الإدارة لازم تكون مختلفتين.');return;}
  if((window._grpList||[]).some(function(x){return x.name===name;})){grpErr('فيه مجموعة بنفس هذا الاسم. غيّر الاسم.');return;}
  var b=document.getElementById('gSave'); b.disabled=true;
  var gid='g'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
  grpDb(function(){
    db.ref('tm_groups/'+gid).set({name:name,created:Date.now(),ch:grpHash(gid,code),jh:grpHash(gid,'join|'+jcode)}).then(function(){
      try{localStorage.setItem('saff_sp_coach_'+gid,'1');localStorage.setItem('saff_sp_join_'+gid,grpHash(gid,'join|'+jcode));}catch(e){}   // منشئ المجموعة يصير مجلس إدارتها ويدخلها
      grpGo(gid);
    }).catch(function(e){ console.error(e); b.disabled=false; grpErr('تعذّر إنشاء المجموعة. تأكد أنك نشرت قواعد Firebase الجديدة.'); });
  },function(){ b.disabled=false; grpErr('تعذّر الاتصال بقاعدة البيانات.'); });
}
function grpShare(){
  var url=location.origin+location.pathname+'?g='+encodeURIComponent(GID);
  try{ navigator.clipboard.writeText(url).then(function(){toast('تم نسخ رابط المجموعة');},function(){toast(url);}); }catch(e){ toast(url); }
}
function grpSwitch(){ try{localStorage.removeItem('saff_sp_group');}catch(e){} location.href=location.pathname; }
function grpBoot(){
  grpDb(function(){
    db.ref('tm_groups/'+GID).once('value').then(function(sn){
      var g=sn.val();
      if(!g||!g.name){ try{localStorage.removeItem('saff_sp_group');}catch(e){} showGroups('هذي المجموعة غير موجودة. اختر مجموعتك:'); return; }
      GROUP={id:GID,name:g.name,ch:g.ch||'',jh:g.jh||''}; applyGroupName();
      var saved=null,isC=false; try{saved=localStorage.getItem('saff_sp_join_'+GID);isC=localStorage.getItem('saff_sp_coach_'+GID)==='1';}catch(e){}
      if(GROUP.jh&&saved!==GROUP.jh&&!isC){ grpJoinForm(); return; }
      startCloud();
    }).catch(function(e){ console.error(e); showErr('تعذّر تحميل المجموعة. تأكد من الإنترنت ثم حدّث الصفحة.'); });
  },function(e){ console.error(e); showErr('تعذّر الاتصال بقاعدة البيانات.'); });
}

function grpJoinForm(msg){
  var o=grpOv();
  o.innerHTML='<div class="wrap"><div style="text-align:center;font-size:54px">🔒</div><h1 style="text-align:center;margin:6px 0 4px;font-size:26px">'+esc(GROUP.name)+'</h1>'+
    '<p class="foot" style="text-align:center;margin:0 0 16px">اكتب كلمة سر دخول المجموعة.</p>'+
    '<input class="field" id="jc" maxlength="20" dir="ltr" placeholder="كلمة سر الدخول" autocomplete="off">'+
    '<div class="notice banner show" id="jErr" style="display:none;margin-top:10px"></div>'+
    '<button class="btn block" id="jGo" style="margin-top:16px" onclick="grpJoin()">دخول</button>'+
    '<button class="btn gray block" id="jBack" style="margin-top:10px" onclick="grpSwitch()">رجوع للمجموعات</button></div>';
  if(msg){var e=document.getElementById('jErr');e.style.display='block';e.innerHTML='<div class="body"><b>تنبيه</b>'+esc(msg)+'</div>';}
  var i=document.getElementById('jc'); i.addEventListener('keydown',function(ev){if(ev.key==='Enter')grpJoin();});
}
function grpJoin(){
  var v=(document.getElementById('jc').value||'').trim(), h=grpHash(GID,'join|'+v);
  if(!v||h!==GROUP.jh){ grpJoinForm('كلمة السر غير صحيحة.'); return; }
  try{localStorage.setItem('saff_sp_join_'+GID,h);}catch(e){}
  var o=document.getElementById('grpOv'); if(o)o.remove();
  var l=document.getElementById('loading'); if(l)l.style.display='';
  startCloud();
}
// مجلس الإدارة: تغيير كلمة سر دخول المجموعة
function grpPassForm(){
  if(!isCoach||GID==='local')return;
  var h=mh('كلمة سر دخول المجموعة')+'<div class="foot" style="margin:0 4px 8px">اللاعب الجديد يحتاجها ليدخل المجموعة. اللي دخلوا قبل ما يحتاجون يكتبونها من جديد على نفس الجهاز، إلا إذا غيّرتها.</div>'+
    '<input class="field" id="gjn" maxlength="20" dir="ltr" placeholder="الكلمة الجديدة (4 أحرف أو أكثر)">'+
    '<div class="m-foot"><button class="btn" id="gjSave" onclick="grpPassSave()">حفظ</button></div>';
  openModal(h);
}
function grpPassSave(){
  var v=(document.getElementById('gjn').value||'').trim();
  if(v.length<4){toast('⚠️ 4 أحرف أو أكثر');return;}
  var jh=grpHash(GID,'join|'+v);
  db.ref('tm_groups/'+GID+'/jh').set(jh).then(function(){ GROUP.jh=jh; try{localStorage.setItem('saff_sp_join_'+GID,jh);}catch(e){} closeModal(); toast('تم تغيير كلمة سر الدخول'); }).catch(writeErr);
}
