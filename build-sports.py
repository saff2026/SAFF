# يبني تطبيق «تمريني» (sports.html) متعدد الرياضات من training.html + sports-layer.js
# الاستخدام: python3 build-sports.py
import sys
SRC='training.html'; OUT='sports.html'
s=open(SRC,encoding='utf-8').read()
layer=open('sports-layer.js',encoding='utf-8').read()
volley=open('sports-sets.js',encoding='utf-8').read()+'\n'+open('sports-self.js',encoding='utf-8').read()

SPORT_DECL = ('var SPORT=(function(){try{var s=localStorage.getItem("saff_sp_sport");return ["football","volleyball","padel"].indexOf(s)>=0?s:"football";}catch(e){return "football";}})();\n'
              'var GID=(function(){var m=location.search.match(/[?&]g=([A-Za-z0-9_\\-]+)/),g=m&&m[1];try{if(g)localStorage.setItem("saff_sp_group",g);else g=localStorage.getItem("saff_sp_group");}catch(e){} if(/[?&]local(&|=|$)/.test(location.search))return "local"; return g||"";})();\n'
              'var ROOT = "tm/"+(GID||"none")+"/"+SPORT;')
CHANGES=[
 ('var ROOT = "training";',SPORT_DECL,1),
 ('manifest-training.json','manifest-sports.json',1),
 ("'saff_training_v1'","'saff_sports_v1'",1),
 ('saff_tr_','saff_sp_',10),
 ('<picture><source srcset="saff-white.png" media="(prefers-color-scheme: dark)"><img class="logo" src="saff.png" alt="الاتحاد السعودي لكرة القدم"></picture>',
  '<img class="logo" src="icon-sports-192.png" alt="" onclick="sportMenu()" style="cursor:pointer">',1),
 ('icon-saff-192.png','icon-sports-192.png',2),
 ("loadImg('saff-white.png')","loadImg('icon-sports-192.png')",2),
 # كلمة سر اللاعب مشتركة بين الرياضات
 ("var x=ROOT+'|'+id+'|'+pin+'|saff'","var x='sports|'+id+'|'+pin+'|saff'",1),
 # قيم افتراضية حسب الرياضة
 ("if(!POS[p.pos]){p.pos='CM';p._mig=true;}","if(!POS[p.pos]){p.pos=DEFPOS;p._mig=true;}",1),
 ("var w=W[pos]||W.CM;","var w=W[pos]||W[DEFPOS];",1),
 ("sm:3,wf:3,pos:'CM',pos2:''","sm:3,wf:3,pos:DEFPOS,pos2:''",1),
 ("pos:['GK','CB','CM','ST','LW','RB','CM','ST','CB','RW'][i%10]","pos:SBX_POS[i%10]",1),
 # زر الرياضة: الشعار يفتح قائمة الرياضات، واسم الرياضة بجنب العنوان
 ('<div class="org">تمرين ساف</div>','<div class="org" onclick="sportMenu()" style="cursor:pointer"><span id="sportIc"></span> تمريني</div>',1),
 # الكتابة في قاعدة البيانات تنعكس على الرياضات الثانية للاعبين المشتركين
 ("function putMany(map){\n  if(!isCoach){toast('⚠️ هذا الإجراء لمجلس الإدارة فقط');return;}\n  if(mode==='cloud'){",
  "function putMany(map){\n  if(!isCoach){toast('⚠️ هذا الإجراء لمجلس الإدارة فقط');return;}\n  if(mode==='cloud'){ mirrorMap(map);",1),
 ("function put(path,val){\n  if(!isCoach){toast('⚠️ هذا الإجراء لمجلس الإدارة فقط');return;}\n  if(mode==='cloud'){",
  "function put(path,val){\n  if(!isCoach){toast('⚠️ هذا الإجراء لمجلس الإدارة فقط');return;}\n  if(mode==='cloud'){ (function(){var m={};m[path]=val;mirrorMap(m);})();",1),
 ('/* ------------------------- state ------------------------- */','/*SPORTLAYER*/\n/* ------------------------- state ------------------------- */',1),
 ("||FORMS[7]['2-3-1'], out=[]","||FORMS[DEFSIZE][Object.keys(FORMS[DEFSIZE])[0]], out=[]",1),
 ("return {date:today(),time:'20:00',size:7};","return {date:today(),time:'20:00',size:DEFSIZE};",1),
 ("size:FORMS[last.size]?last.size:7};","size:FORMS[last.size]?last.size:DEFSIZE};",1),
 ("Object.keys(FORMS[nd.size])[0]:'2-3-1'","Object.keys(FORMS[nd.size])[0]:Object.keys(FORMS[DEFSIZE])[0]",1),
 ("gh('المؤقت')+timerHTML(s)","gh(SPORT==='volleyball'?'النقاط':SPORT==='padel'?'الجيمات':'المؤقت')+timerHTML(s)",1),
 ("lnk('هدف','openGoal()','addGoal','plus')","lnk(SETS_SPORT?'سيت':'هدف','openGoal()','addGoal','plus')",1),
 ('/* ---------- التشغيل ---------- */','/*SPORTLATE*/\n/* ---------- التشغيل ---------- */',1),

 # ===== نصوص الطائرة: بدون أهداف وصناعة =====
 ("  h+=board('الهدّافون','goals');\n  h+=board('المايسترو (صناعة الأهداف)','assists');",
  "  if(!SETS_SPORT){ h+=board('الهدّافون','goals');\n  h+=board('المايسترو (صناعة الأهداف)','assists'); }",1),
 ("cmpRow('الأهداف',sa.goals||0,sb.goals||0)+cmpRow('الصناعة',sa.assists||0,sb.assists||0)+\n    cmpRow('أهداف لكل تمرين',pg(sa,'goals'),pg(sb,'goals'))+",
  "(SETS_SPORT?'':cmpRow('الأهداف',sa.goals||0,sb.goals||0)+cmpRow('الصناعة',sa.assists||0,sb.assists||0)+\n    cmpRow('أهداف لكل تمرين',pg(sa,'goals'),pg(sb,'goals')))+",1),
 ("p:'الهدّافين وصنّاع الأهداف وأفضل لاعب — تتحدّث أول ما تنتهي المباراة.'",
  "p:(SETS_SPORT?'الأكثر فوزاً وحضوراً وأفضل لاعب — تتحدّث أول ما تنتهي المباراة.':'الهدّافين وصنّاع الأهداف وأفضل لاعب — تتحدّث أول ما تنتهي المباراة.')",1),
 ("f('ball','var(--tint)','الأهداف والصناعة حسب المركز')+","(SETS_SPORT?'':f('ball','var(--tint)','الأهداف والصناعة حسب المركز'))+",1),
 ("    // الأهداف: كل فريق في جهته\n",
  "    if(SETS_SPORT){ var vsets=vbOf(s).sets; if(vsets.length){ y=shead(y,'السيتات'); var vh=64; rowBox(y-6,vsets.length*vh+18);\n"
  "      vsets.forEach(function(x,i){ var yy=y+18+i*vh+vh/2-6; txt('السيت '+(i+1),R-34,yy,F(800,30),'#fff'); txt(x.a+'  –  '+x.b,P0+34,yy,F(900,32),x.done?PST.gold:PST.mute,'left'); });\n"
  "      y+=vsets.length*vh+18+50; } }\n    // الأهداف: كل فريق في جهته\n",1),

 # ===== فلاتر ومجموعات المراكز حسب الرياضة =====
 ("var caps=[['all','الكل'],['gk','حراس'],['def','دفاع'],['mid','وسط'],['att','هجوم']];","var caps=SPORT_CAPS;",1),
 ("var GROUPS=[['gk','حراس المرمى'],['def','الدفاع'],['mid','الوسط'],['att','الهجوم']];","var GROUPS=SPORT_GROUPS;",1),
 # ===== بطاقة اللاعب والنموذج: اليد بدل القدم في الطائرة والبادل =====
 ("<span>القدم الضعيفة '+starsHTML(p.wf)+'</span>","'+(SETS_SPORT?'':'<span>القدم الضعيفة '+starsHTML(p.wf)+'</span>')+'",1),
 ("'<span class=\"lbl\">القدم المفضلة</span><div class=\"seg\" id=\"f_foot\">'","'<span class=\"lbl\">'+(SETS_SPORT?'اليد المفضلة':'القدم المفضلة')+'</span><div class=\"seg\" id=\"f_foot\">'",1),
 ("  h+='<span class=\"lbl\">نجوم القدم الضعيفة</span>'+starPick('f_wf','wf',p.wf||3);","  if(!SETS_SPORT) h+='<span class=\"lbl\">نجوم القدم الضعيفة</span>'+starPick('f_wf','wf',p.wf||3);",1),
 ("<span>القدم الضعيفة '+starsHTML(p.wf,'big')+'</span>","'+(SETS_SPORT?'':'<span>القدم الضعيفة '+starsHTML(p.wf,'big')+'</span>')+'",1),
 ("'القدم: '+(FOOT[p.foot]||'—')","(SETS_SPORT?'اليد: ':'القدم: ')+(FOOT[p.foot]||'—')",1),
 # ===== ملف اللاعب: فوز وخسارة بدل الأهداف والصناعة =====
 ("<div><b class=\"num\">'+st.goals+'</b><span>'+nounFor(st.goals,'هدف')+'</span></div><div><b class=\"num\">'+st.assists+'</b><span>'+nounFor(st.assists,'صناعة')+'</span></div>",
  "'+(SETS_SPORT?'<div><b class=\"num\">'+st.w+'</b><span>فوز</span></div><div><b class=\"num\">'+st.l+'</b><span>خسارة</span></div>':'<div><b class=\"num\">'+st.goals+'</b><span>'+nounFor(st.goals,'هدف')+'</span></div><div><b class=\"num\">'+st.assists+'</b><span>'+nounFor(st.assists,'صناعة')+'</span></div>')+'",1),
 ("<div id=\"profWDL\"><b class=\"num\" style=\"font-size:18px\"><i style=\"font-style:normal;color:var(--green)\">'+st.w+'</i> · '+st.d+' · <i style=\"font-style:normal;color:var(--red)\">'+st.l+'</i></b><span>فوز · تعادل · خسارة</span></div>",
  "'+(SETS_SPORT?'<div id=\"profWDL\"><b class=\"num\">'+(st.w+st.l?Math.round(st.w/(st.w+st.l)*100)+'%':'—')+'</b><span>نسبة الفوز</span></div>':'<div id=\"profWDL\"><b class=\"num\" style=\"font-size:18px\"><i style=\"font-style:normal;color:var(--green)\">'+st.w+'</i> · '+st.d+' · <i style=\"font-style:normal;color:var(--red)\">'+st.l+'</i></b><span>فوز · تعادل · خسارة</span></div>')+'",1),
 # ===== عناوين أوضح، وبدون كلمات إنجليزية =====
 ("gh('النتيجة',lnk(","gh(SETS_SPORT?'النتيجة (السيتات)':'النتيجة',lnk(",1),
 ("gh(SPORT==='volleyball'?'النقاط':SPORT==='padel'?'الجيمات':'المؤقت')","gh(SPORT==='volleyball'?'تسجيل النقاط':SPORT==='padel'?'تسجيل الجيمات':'المؤقت')",1),
 ("«إيلو» (Elo)","«إيلو»",1),

 # ===== المجموعات =====
 ("if(typeof firebase!=='undefined' && !('local' in QS)) startCloud(); else startLocal();",
  "if(typeof firebase!=='undefined' && !('local' in QS)){ if(!GID) showGroups(); else grpBoot(); } else startLocal();",1),
 ("document.getElementById('cc').value.trim()===COACH_CODE","coachOk(document.getElementById('cc').value.trim())",1),
 ('<div class="org" onclick="sportMenu()" style="cursor:pointer"><span id="sportIc"></span> تمريني</div>','<div class="org" onclick="sportMenu()" style="cursor:pointer"><span id="sportIc"></span> <span id="grpName">تمريني</span></div>',1),
 ("'saff_sp_coach'","'saff_sp_coach_'+GID",3),
 ("function lk(k){return SBX&&/^saff_sp_(me|meh|me_skip|tour)$/.test(k)?k+'_sbx':k;}","function lk(k){if(/^saff_sp_(me|meh|me_skip)$/.test(k))k=k+'_'+GID; return SBX&&/^saff_sp_(me|meh|me_skip|tour)/.test(k)?k+'_sbx':k;}",1),

 # ===== الطاقات حسب الرياضة (بدل القائمة الثابتة للكورة) =====
 ("return ['pac','sho','pas','dri','def','phy'].concat(pr.indexOf('GK')>0?['gk']:[])","return ATTR_KEYS.filter(function(k){return k!=='gk';}).concat(pr.indexOf('GK')>0?['gk']:[])",1),
 ("var CROWD_ATTRS=['pac','sho','pas','dri','def','phy'],","var CROWD_ATTRS=ATTR_KEYS.filter(function(k){return k!=='gk';}),",1),
 ("phy:'مين أقوى بدنياً؟'};","phy:'مين أقوى بدنياً؟'}; if(SPORT_CROWD_Q)CROWD_Q=SPORT_CROWD_Q;",1),
 ("var a=CROWD_ATTRS[(a0+i)%6],","var a=CROWD_ATTRS[(a0+i)%CROWD_ATTRS.length],",1),
 ("keys=['pac','sho','pas','dri','def','phy'].concat(gk?['gk']:[]);","keys=ATTR_KEYS.filter(function(k){return k!=='gk';}).concat(gk?['gk']:[]);",1),
 ("if(['pac','sho','pas','dri','def','phy'].every(function(k){return (p.attrs||{})[k]===60;}))","if(ATTR_KEYS.filter(function(k){return k!=='gk';}).every(function(k){return (p.attrs||{})[k]===60;}))",1),
 ("var SORT_KEYS=['ovr','pac','sho','pas','dri','def','phy','gk','age','name'];","var SORT_KEYS=['ovr'].concat(ATTR_KEYS,['age','name']);",1),

 # ===== توزيعة المراكز (زر i) =====
 ("(الأول هو الأساسي)</span></span><div class=\"card prefs\" id=\"f_prefs\">","(الأول هو الأساسي)</span> '+infoBtn()+'</span><div class=\"card prefs\" id=\"f_prefs\">",1),
 # ===== نجوم المهارة: تنشال في الطائرة والبادل =====
 ("  h+='<div class=\"hstack\" style=\"align-items:flex-start\"><div class=\"grow\"><span class=\"lbl\">نجوم المهارة</span>'+starPick('f_sm','sm',p.sm||3)+'</div></div>';","  if(!SETS_SPORT) h+='<div class=\"hstack\" style=\"align-items:flex-start\"><div class=\"grow\"><span class=\"lbl\">نجوم المهارة</span>'+starPick('f_sm','sm',p.sm||3)+'</div></div>';",1),
 ("<div class=\"mt\" style=\"display:flex;gap:16px;justify-content:center;margin-top:8px\">","<div class=\"mt skillrow\" style=\"display:flex;gap:16px;justify-content:center;margin-top:8px\">",1),
 # ===== اللاعب يسجّل بياناته =====
 ("'<div class=\"m-foot\"><button class=\"btn gray\" id=\"meSkip\"","'<div style=\"text-align:center;margin:12px 0 0\"><button type=\"button\" class=\"lnk\" id=\"selfRegLink\" style=\"background:none;border:none;color:var(--tint);font-size:15px;font-weight:700;cursor:pointer\" onclick=\"closeModal();setTimeout(openSelfReg,250)\">ما لقيت اسمي؟ سجّل بياناتك</button></div><div class=\"m-foot\"><button class=\"btn gray\" id=\"meSkip\"",1),
 ("<button class=\"round-btn\" id=\"addPlayer\" onclick=\"openPlayerForm()\" aria-label=\"إضافة لاعب\">'+ic('plus','s')+'</button></div>':'');","<button class=\"round-btn\" id=\"addPlayer\" onclick=\"openPlayerForm()\" aria-label=\"إضافة لاعب\">'+ic('plus','s')+'</button></div>':(myId()?'':'<button class=\"btn sm tinted\" id=\"selfRegBtn\" onclick=\"openSelfReg()\">سجّل بياناتك</button>'));",1),
 ("<button class=\"lnk\" id=\"myAgeBtn\" style=\"background:none;border:none;color:var(--tint);font-size:15px;font-weight:700;cursor:pointer\" onclick=\"editMyAge()\">✎ '+(p.age?'تعديل عمري':'أضف عمري')+'</button>","<button class=\"lnk\" id=\"myAgeBtn\" style=\"background:none;border:none;color:var(--tint);font-size:15px;font-weight:700;cursor:pointer\" onclick=\"openSelfReg(\\''+id+'\\')\">✎ تعديل بياناتي</button>",1),
 ('تمرين ساف','تمريني',4),
]
for old,new,n in CHANGES:
    c=s.count(old)
    if c<n: sys.exit('خطأ: لم أجد "%s" (وجدت %d، المتوقع %d)'%(old[:60],c,n))
    s=s.replace(old,new)
s=s.replace('/*SPORTLAYER*/',layer,1)
s=s.replace('/*SPORTLATE*/',volley,1)
for left in ['تمرين ساف','saff_tr_','saff_training_v1','var ROOT = "training";','saff.png','saff-white.png','icon-saff','الاتحاد السعودي','training.html']:
    if left in s: sys.exit('خطأ: بقي "%s"'%left)
open(OUT,'w',encoding='utf-8').write(s); print('تم إنشاء',OUT)
