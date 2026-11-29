# يبني تطبيق «تمريني» (sports.html) متعدد الرياضات من training.html + sports-layer.js
# الاستخدام: python3 build-sports.py
import sys
SRC='training.html'; OUT='sports.html'
s=open(SRC,encoding='utf-8').read()
layer=open('sports-layer.js',encoding='utf-8').read()
volley=open('sports-volleyball.js',encoding='utf-8').read()

SPORT_DECL = ('var SPORT=(function(){try{var s=localStorage.getItem("saff_sp_sport");return ["football","volleyball","padel"].indexOf(s)>=0?s:"football";}catch(e){return "football";}})();\n'
              'var ROOT = "sports_"+SPORT;')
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
 ("gh('المؤقت')+timerHTML(s)","gh(SPORT==='volleyball'?'النقاط':'المؤقت')+timerHTML(s)",1),
 ("lnk('هدف','openGoal()','addGoal','plus')","lnk(SPORT==='volleyball'?'سيت':'هدف','openGoal()','addGoal','plus')",1),
 ('/* ---------- التشغيل ---------- */','/*SPORTLATE*/\n/* ---------- التشغيل ---------- */',1),

 # ===== نصوص الطائرة: بدون أهداف وصناعة =====
 ("  h+=board('الهدّافون','goals');\n  h+=board('المايسترو (صناعة الأهداف)','assists');",
  "  if(SPORT!=='volleyball'){ h+=board('الهدّافون','goals');\n  h+=board('المايسترو (صناعة الأهداف)','assists'); }",1),
 ("cmpRow('الأهداف',sa.goals||0,sb.goals||0)+cmpRow('الصناعة',sa.assists||0,sb.assists||0)+\n    cmpRow('أهداف لكل تمرين',pg(sa,'goals'),pg(sb,'goals'))+",
  "(SPORT==='volleyball'?'':cmpRow('الأهداف',sa.goals||0,sb.goals||0)+cmpRow('الصناعة',sa.assists||0,sb.assists||0)+\n    cmpRow('أهداف لكل تمرين',pg(sa,'goals'),pg(sb,'goals')))+",1),
 ("p:'الهدّافين وصنّاع الأهداف وأفضل لاعب — تتحدّث أول ما تنتهي المباراة.'",
  "p:(SPORT==='volleyball'?'الأكثر فوزاً وحضوراً وأفضل لاعب — تتحدّث أول ما تنتهي المباراة.':'الهدّافين وصنّاع الأهداف وأفضل لاعب — تتحدّث أول ما تنتهي المباراة.')",1),
 ("f('ball','var(--tint)','الأهداف والصناعة حسب المركز')+","(SPORT==='volleyball'?'':f('ball','var(--tint)','الأهداف والصناعة حسب المركز'))+",1),
 ("    // الأهداف: كل فريق في جهته\n",
  "    if(SPORT==='volleyball'){ var vsets=vbOf(s).sets; if(vsets.length){ y=shead(y,'السيتات'); var vh=64; rowBox(y-6,vsets.length*vh+18);\n"
  "      vsets.forEach(function(x,i){ var yy=y+18+i*vh+vh/2-6; txt('السيت '+(i+1),R-34,yy,F(800,30),'#fff'); txt(x.a+'  –  '+x.b,P0+34,yy,F(900,32),x.done?PST.gold:PST.mute,'left'); });\n"
  "      y+=vsets.length*vh+18+50; } }\n    // الأهداف: كل فريق في جهته\n",1),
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
