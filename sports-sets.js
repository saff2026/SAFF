/* ===== الطائرة والبادل: السيتات (نقاط في الطائرة، وجيمات في البادل) (تُحقن في sports.html بعد دوال التطبيق الأصلية) ===== */
(function(){
  if(!SETS_SPORT)return;
  document.documentElement.classList.add('sp-'+SPORT,'sp-sets');
  var st=document.createElement('style');
  st.textContent=
   'html.sp-volleyball body .pitch{background:#2F6FB5;}'+
   'html.sp-volleyball body .pitch .frame{background:#E39B52;border:2px solid rgba(255,255,255,.9);border-radius:4px;}'+
   'html.sp-volleyball body .pitch .circ{display:none;}'+
   'html.sp-volleyball body .pitch .mid{border-width:0;border-top:5px solid #fff;top:calc(50% - 2px);box-shadow:0 2px 0 rgba(0,0,0,.25);}'+
   'html.sp-volleyball body .pitch .boxT,html.sp-volleyball body .pitch .boxB{left:12px;right:12px;height:0;bottom:auto;border:0;border-top:1.5px solid rgba(255,255,255,.75);}'+
   'html.sp-volleyball body .pitch .boxT{top:36.7%;}html.sp-volleyball body .pitch .boxB{top:63.3%;}'+
   'html.sp-padel body .pitch{background:#16406E;}'+
   'html.sp-padel body .pitch .frame{background:#2C7BC7;border:2px solid rgba(255,255,255,.9);border-radius:4px;}'+
   'html.sp-padel body .pitch .mid{border-width:0;border-top:4px solid #fff;top:calc(50% - 2px);box-shadow:0 2px 0 rgba(0,0,0,.25);}'+
   'html.sp-padel body .pitch .boxT,html.sp-padel body .pitch .boxB{left:12px;right:12px;height:0;bottom:auto;border:0;border-top:1.5px solid rgba(255,255,255,.85);}'+
   'html.sp-padel body .pitch .boxT{top:22.2%;}html.sp-padel body .pitch .boxB{top:77.8%;}'+
   'html.sp-padel body .pitch .circ{width:0;aspect-ratio:auto;border-radius:0;border:0;border-left:1.5px solid rgba(255,255,255,.85);left:50%;top:22.2%;height:55.6%;transform:none;}'+
   '.vbp{display:flex;gap:10px;padding:6px 12px 12px}.vbp .col{flex:1 1 0;min-width:0;text-align:center}'+
   '.vbp .nm{font-size:14px;font-weight:700;display:flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
   '.vbp .pt{font-size:56px;font-weight:800;line-height:1.1;margin:4px 0 8px}'+
   '.vbp .plus{width:100%;height:56px;font-size:20px}.vbp .minus{width:100%;height:34px;margin-top:8px}'+
   '.vbp-top{text-align:center;font-size:15px;font-weight:700;padding:12px 12px 0}'+
   '.vbp-top small{display:block;font-weight:500;color:var(--label2);font-size:12px;margin-top:2px}'+
   'html.sp-sets .pc-stars,html.sp-sets .skillrow{display:none!important}'+
   '.vbp-lbl{display:block;font-size:12px;font-weight:600;color:var(--label2)}.vbp-clock{text-align:center;padding-bottom:6px;margin-bottom:8px;border-bottom:1px solid var(--fill)}.vbp-tbtn{display:flex;gap:8px;justify-content:center;margin-top:4px}'+
   '.pd-cap{font-size:11px;font-weight:600;color:var(--label2);margin:-8px 0 6px}.pd-pts{display:inline-block;min-width:76px;font-size:22px;font-weight:800;padding:4px 12px;margin:0 0 10px;border-radius:12px;background:var(--fill);color:var(--label)}.pd-pts.adv{background:#0B8A55;color:#fff}.vbp .game{width:100%;height:30px;margin-top:6px}.pd-note{text-align:center;font-size:12px;color:var(--label2);padding:0 12px 8px}'+
   '.vbp-foot{display:flex;gap:8px;padding:0 12px 14px;flex-wrap:wrap}';
  document.head.appendChild(st);
})();

function vbOf(s){
  var v=(s&&s.vb)||{}, raw=v.sets||{}, sets=[];
  Object.keys(raw).sort(function(a,b){return (+a.slice(1))-(+b.slice(1));}).forEach(function(k){var x=raw[k]; if(x)sets.push({k:k,a:+x.a||0,b:+x.b||0,done:!!x.done});});
  return {best:SPORT==='padel'?(v.best===1?1:3):(v.best===5?5:3),sets:sets,pt:typeof v.pt==='string'?v.pt:'',lg:typeof v.lg==='string'?v.lg:'',gp:!!v.gp};
}
function vbNeed(v){return v.best===5?3:v.best===3?2:1;}
function vbWon(v){var a=0,b=0;v.sets.forEach(function(x){if(x.done){if(x.a>x.b)a++;else b++;}});return {A:a,B:b};}
function vbTarget(v,idx){return idx===v.best-1?15:25;}   // السيت الأخير الفاصل إلى 15
// نهاية السيت: الطائرة 25 (والفاصل 15) بفارق نقطتين · البادل 6 جيمات بفارق جيمين، أو 7–5 أو 7–6
function vbSetDoneAt(x,idx,v){ if(SPORT==='padel'){var m=Math.max(x.a,x.b),d=Math.abs(x.a-x.b);return m>=7||(m>=6&&d>=2);} return vbSetDone(x,vbTarget(v,idx)); }
function vbSetDone(x,target){return Math.max(x.a,x.b)>=target&&Math.abs(x.a-x.b)>=2;}
function vbCur(v){var l=v.sets[v.sets.length-1];return l&&!l.done?l:null;}
function vbSave(s,v){var o={};v.sets.forEach(function(x,i){o['s'+(i+1)]={a:x.a,b:x.b,done:x.done};});put('sessions/'+s.id+'/vb',{best:v.best,sets:v.sets.length?o:null,pt:v.pt||null,lg:v.lg||null,gp:v.gp||null});}

/* ===== البادل نقطة نقطة: 0 · 15 · 30 · 40 · جيم، وعند 40–40 أفضلية أو نقطة ذهبية، وعند 6–6 جيم فاصل لـ 7 نقاط ===== */
// v.pt = نقاط الجيم الحالي بالترتيب ('a' أو 'b' لكل نقطة) · v.lg = نقاط آخر جيم انتهى (للتراجع) · v.gp = النقطة الذهبية
function pdCount(pt){var a=0,b=0;for(var i=0;i<pt.length;i++){if(pt[i]==='a')a++;else b++;}return {a:a,b:b};}
function pdTB(cur){return !!cur&&cur.a===6&&cur.b===6;}
function pdGameWon(c,tb,gp){
  if(tb)return (c.a>=7||c.b>=7)&&Math.abs(c.a-c.b)>=2;
  if(gp&&c.a>=3&&c.b>=3&&c.a+c.b>6)return true;   // النقطة الذهبية: أول نقطة بعد 40–40
  return (c.a>=4||c.b>=4)&&Math.abs(c.a-c.b)>=2;
}
// نص نقاط الجيم: يرجّع {A,B,note}
function pdLabel(v,cur){
  var c=pdCount(v.pt), tb=pdTB(cur), L=['0','15','30','40'];
  if(tb)return {A:''+c.a,B:''+c.b,note:'جيم فاصل · أول لـ 7 نقاط بفارق نقطتين'};
  if(c.a>=3&&c.b>=3){
    if(c.a===c.b)return {A:'40',B:'40',note:v.gp?'النقطة الذهبية: اللي يكسبها ياخذ الجيم':'تعادل: لازم يكسب نقطتين ورا بعض'};
    return c.a>c.b?{A:'أفضلية',B:'',note:''}:{A:'',B:'أفضلية',note:''};
  }
  return {A:L[c.a],B:L[c.b],note:''};
}
function pdPoint(t,d){
  var s=openSession(); if(!s||!isCoach||s.matchEnd)return;
  var v=vbOf(s), w=vbWon(v), need=vbNeed(v), cur=vbCur(v), f=t==='A'?'a':'b';
  if(d>0){
    if(w.A>=need||w.B>=need){toast('انتهت السيتات — اضغط «نهاية المباراة»');return;}
    var tb=pdTB(cur); v.pt+=f;
    if(pdGameWon(pdCount(v.pt),tb,v.gp)){
      v.lg=v.pt; v.pt='';
      if(!cur){cur={k:'s'+(v.sets.length+1),a:0,b:0,done:false};v.sets.push(cur);}
      cur[f]++;
      if(vbSetDoneAt(cur,v.sets.length-1,v)){cur.done=true;var w2=vbWon(v);toast('انتهى السيت '+v.sets.length+(w2.A>=need||w2.B>=need?' — فاز '+s.teams[w2.A>w2.B?'A':'B'].name+' بالمباراة':''));}
      else toast((tb?'الجيم الفاصل لـ ':'جيم لـ ')+s.teams[t].name);
    }
    vbSave(s,v); return;
  }
  // تراجع: آخر نقطة في الجيم الحالي، وإذا الجيم فاضي يرجع الجيم اللي قبله بنقاطه
  if(v.pt){v.pt=v.pt.slice(0,-1);vbSave(s,v);return;}
  var last=v.sets[v.sets.length-1];
  if(v.lg&&last){
    var g=v.lg[v.lg.length-1]; if(last[g]>0)last[g]--; last.done=false;
    v.pt=v.lg.slice(0,-1); v.lg=''; if(last.a+last.b===0&&!v.pt)v.sets.pop();
    vbSave(s,v); return;
  }
  toast('ما فيه نقاط في هذا الجيم — استخدم «−1 جيم» لتنقيص جيم');
}
// جيم كامل مباشرة (إذا ما سجّلت النقاط)، والنقاط الجارية تنمسح
function pdGame(t,d){
  var s=openSession(); if(!s||!isCoach||s.matchEnd)return;
  var v=vbOf(s); v.pt=''; v.lg=''; vbPoint(t,d,v);
}
function pdGolden(on){var s=openSession(); if(!s)return; var v=vbOf(s); v.gp=!!on; vbSave(s,v);}

if(SETS_SPORT){
scoreOf=function(s){var w=vbWon(vbOf(s));return {A:w.A,B:w.B};};
sbAdd=function(t,d){ if(SPORT==='padel')pdPoint(t,d); else vbPoint(t,d); };
sbHalfWord=function(){return SPORT==='padel'?'جيم فردي':'سيت';};
sbHalfSwap=function(s){var v=vbOf(s); if(SPORT==='padel'){var g=0;v.sets.forEach(function(x){g+=x.a+x.b;});return g%2===1;} return v.sets.filter(function(x){return x.done;}).length%2===1;};
sbBig=function(s){var v=vbOf(s),last=v.sets[v.sets.length-1]; if(liveState(s)==='ended'||!last)return scoreOf(s); return {A:last.a,B:last.b};};
sbTop=function(s){var v=vbOf(s),t=tmOf(s),n=v.sets.length,end=liveState(s)==='ended'; if(end)return 'انتهت المباراة 🏁'; return (n?'السيت '+n:'')+((t.run||t.acc>0)?'<span class="sb-clock num" data-tm="'+s.id+'">'+tmFmt(tmElapsed(t))+'</span>':'');};
sbExtra=function(s){var v=vbOf(s),cur=vbCur(v),h='',w=vbWon(v);
  h+='<span class="sb-set cur"><small>السيتات</small>'+sbPair(w.A,w.B)+'</span>';
  v.sets.forEach(function(x,i){h+='<span class="sb-set'+(x.done?'':' cur')+'"><small>سيت '+(i+1)+'</small>'+sbPair(x.a,x.b)+'</span>';});
  if(SPORT==='padel'&&cur){var l=pdLabel(v,cur);h+='<span class="sb-set cur"><small>النقطة</small>'+sbPair(l.A,l.B)+'</span>';}
  return h;};
tmActive=function(s){if(!s||s.matchEnd)return false;var t=tmOf(s);return vbOf(s).sets.length>0||t.run||t.acc>0;};
h2HTML=function(){return '';};
rotationHTML=function(){return '';};
goalCount=function(){return {g:{},a:{}};};
}

function vbPoint(t,d,vIn){
  var s=openSession(); if(!s||!isCoach||s.matchEnd)return;
  var v=vIn||vbOf(s), w=vbWon(v), need=vbNeed(v), cur=vbCur(v), f=t==='A'?'a':'b';
  if(d>0){
    if(w.A>=need||w.B>=need){toast('انتهت السيتات — اضغط «نهاية المباراة»');return;}
    if(!cur){cur={k:'s'+(v.sets.length+1),a:0,b:0,done:false};v.sets.push(cur);}
    cur[f]++;
    if(vbSetDoneAt(cur,v.sets.length-1,v)){cur.done=true;var w2=vbWon(v);toast('انتهى السيت '+v.sets.length+(w2.A>=need||w2.B>=need?' — فاز '+s.teams[w2.A>w2.B?'A':'B'].name+' بالمباراة':''));}
  }else{
    if(!cur){var last=v.sets[v.sets.length-1]; if(!last||last[f]<=0)return; last.done=false; cur=last;}
    if(cur[f]>0)cur[f]--;
    if(cur.a+cur.b===0)v.sets.pop();
  }
  vbSave(s,v);
}
function vbBest(n){var s=openSession(); if(!s)return; var v=vbOf(s); v.best=n; vbSave(s,v);}
function vbDel(sid,k){
  askConfirm('<b>حذف هذا السيت؟</b>',function(){var s=S.sessions[sid]; if(!s)return; var v=vbOf(s); v.sets=v.sets.filter(function(x){return x.k!==k;}); v.pt=''; v.lg=''; vbSave(s,v);},'حذف');
}
// إضافة سيت كامل يدوياً (إذا نسيت تسجّل النقاط مباشرة)
function vbSaveSet(){
  var s=openSession(); if(!s)return; var a=parseInt(document.getElementById('vb_a').value,10), b=parseInt(document.getElementById('vb_b').value,10);
  if(!(a>=0)||!(b>=0)||a===b){toast('⚠️ اكتب نتيجة صحيحة (ما فيه تعادل في الطائرة)');return;}
  var v=vbOf(s); if(vbCur(v))v.sets.pop(); v.pt=''; v.lg='';
  v.sets.push({k:'s'+(v.sets.length+1),a:a,b:b,done:true}); vbSave(s,v); closeModal(); toast('تم تسجيل السيت');
}
if(SETS_SPORT){
openGoal=function(){
  var s=openSession(); if(!s)return;
  var h=mh('تسجيل سيت كامل');
  h+='<div class="foot" style="margin:0 4px 6px">اكتب نتيجة السيت بعد ما انتهى.</div>';
  h+='<span class="lbl"><span class="dot A"></span> '+esc(s.teams.A.name)+'</span><input class="field num" id="vb_a" type="number" inputmode="numeric" min="0" max="99" value="'+(SPORT==='padel'?6:25)+'">';
  h+='<span class="lbl"><span class="dot B"></span> '+esc(s.teams.B.name)+'</span><input class="field num" id="vb_b" type="number" inputmode="numeric" min="0" max="99" value="'+(SPORT==='padel'?4:20)+'">';
  h+='<div class="m-foot"><button class="btn" id="vb_save" onclick="vbSaveSet()">حفظ السيت</button></div>';
  openModal(h);
};
goalsHTML=function(s,C){
  var v=vbOf(s);
  if(!v.sets.length)return '<div class="cell"><div class="body" style="text-align:center"><div class="s">لم تُسجَّل '+(SPORT==='padel'?'جيمات':'نقاط')+' بعد</div></div></div>';
  return v.sets.map(function(x,i){
    var win=x.done?(x.a>x.b?'A':'B'):'';
    return '<div class="cell"><div class="body"><div class="t">السيت '+(i+1)+(x.done?'':' <span class="sesspos">جارٍ</span>')+'</div>'+(win?'<div class="s">فاز '+esc(s.teams[win].name)+'</div>':'')+'</div>'+
      '<span class="v num" dir="ltr" style="font-weight:700;color:var(--label)">'+x.b+' – '+x.a+'</span>'+
      (C?'<button class="m-x gx" onclick="vbDel(\''+s.id+'\',\''+x.k+'\')" aria-label="حذف السيت">'+ic('x','xs')+'</button>':'')+'</div>';
  }).join('');
};
timerHTML=function(s){
  var v=vbOf(s), w=vbWon(v), need=vbNeed(v), cur=vbCur(v), ended=!!s.matchEnd, over=w.A>=need||w.B>=need;
  var idx=cur?v.sets.length-1:v.sets.length, tg=vbTarget(v,idx), ca=cur?cur.a:0, cb=cur?cur.b:0;
  var title=ended?'انتهت المباراة 🏁':over?'انتهت السيتات — اضغط «نهاية المباراة»':'السيت '+(idx+1)+(SPORT==='padel'?(pdTB(cur)?' · الجيم الفاصل':' · أول لـ 6 جيمات'):' · إلى '+tg+' نقطة');
  var pl=SPORT==='padel'&&!ended&&!over?pdLabel(v,cur):null;
  var unit=SPORT==='padel'?'جيم':'نقطة';
  var col=function(t,pts){
    if(SPORT==='padel'){
      var lb=pl?pl[t]:'';
      return '<div class="col"><div class="nm"><span class="dot '+t+'"></span>'+esc(s.teams[t].name)+'</div><div class="pt num" title="الجيمات">'+pts+'</div><div class="pd-cap">جيمات</div>'+
        (pl?'<div class="pd-cap" style="margin:0 0 2px">نقاط الجيم</div><div class="pd-pts num'+(lb==='أفضلية'?' adv':'')+'" id="pdPts'+t+'">'+(lb||'–')+'</div>':'')+
        (ended?'':'<button class="btn plus" id="vbPlus'+t+'" onclick="pdPoint(\''+t+'\',1)">+1 نقطة</button><button class="btn gray sm minus" id="vbMinus'+t+'" onclick="pdPoint(\''+t+'\',-1)">تراجع</button>'+
          '<div style="display:flex;gap:6px"><button class="btn gray sm game" id="vbGame'+t+'" onclick="pdGame(\''+t+'\',1)">+1 جيم</button><button class="btn gray sm game" id="vbGameMinus'+t+'" onclick="pdGame(\''+t+'\',-1)">−1 جيم</button></div>')+'</div>';
    }
    return '<div class="col"><div class="nm"><span class="dot '+t+'"></span>'+esc(s.teams[t].name)+'</div><div class="pt num">'+pts+'</div>'+
    (ended?'':'<button class="btn plus" id="vbPlus'+t+'" onclick="vbPoint(\''+t+'\',1)">+1 '+unit+'</button><button class="btn gray sm minus" id="vbMinus'+t+'" onclick="vbPoint(\''+t+'\',-1)">−1</button>')+'</div>';};
  var tt=tmOf(s), totalMs=tt.halves.reduce(function(a,b){return a+b;},0), clockMs=ended?totalMs:tmElapsed(tt);
  var clock='<div class="vbp-clock"><div class="tm-clock num" '+(ended?'':'data-tm="'+s.id+'" ')+'style="font-size:40px;margin:4px 0">'+tmFmt(clockMs)+'</div>'+
    (ended?'':'<div class="vbp-tbtn">'+(tt.run?'<button class="btn gray sm" id="tmPause" onclick="tmPause()">⏸ إيقاف مؤقت</button>':'<button class="btn sm" id="tmStart" onclick="tmStart()">▶ '+(clockMs>0?'استئناف':'ابدأ الوقت')+'</button>')+(clockMs>0?'<button class="btn gray sm" id="tmReset" onclick="tmReset()">تصفير</button>':'')+'</div>')+'</div>';
  var h='<div class="card" id="tmCard"'+teamVars(s)+'><div class="vbp-top"><span class="vbp-lbl">وقت المباراة</span>'+clock+title+'<small>السيتات: '+w.A+' – '+w.B+' · '+(v.best===1?'المباراة سيت واحد':'المباراة أفضل من '+v.best)+'</small></div><div class="vbp">'+col('A',ca)+col('B',cb)+'</div>'+(pl&&pl.note?'<div class="pd-note" id="pdNote">'+pl.note+'</div>':'')+'<div class="vbp-foot">';
  if(ended) h+='<button class="btn gray sm" id="undoEnd" onclick="undoEndMatch()">'+ic('undo','s')+'رجّع المباراة</button>';
  else{
    var opts=SPORT==='padel'?[[1,'سيت واحد'],[3,'أفضل من 3']]:[[3,'أفضل من 3'],[5,'أفضل من 5']];
    h+='<div class="seg" id="vbBest" style="flex:1 1 100%">'+opts.map(function(o){return '<button type="button" class="'+(v.best===o[0]?'on':'')+'" onclick="vbBest('+o[0]+')">'+o[1]+'</button>';}).join('')+'</div>';
    if(SPORT==='padel')h+='<div class="seg" id="pdGold" style="flex:1 1 100%">'+[[0,'40–40: أفضلية'],[1,'40–40: نقطة ذهبية']].map(function(o){return '<button type="button" class="'+((v.gp?1:0)===o[0]?'on':'')+'" onclick="pdGolden('+o[0]+')">'+o[1]+'</button>';}).join('')+'</div>';
    h+='<button class="btn block endmatch" id="endMatch" onclick="endMatch()">🏁 نهاية المباراة</button>';
  }
  return h+'</div></div>';
};
}
