/* ===== تمريني: توزيعة المراكز (زر i) + تسجيل اللاعب لبياناته بنفسه (بدون الطاقات) ===== */

/* ---------- توزيعة المراكز بصورة ---------- */
function posDiagram(){
  var dot=function(x,y,t,sub,col){return '<g><circle cx="'+x+'" cy="'+y+'" r="27" fill="'+(col||'#0A3528')+'" stroke="#fff" stroke-width="3"/><text x="'+x+'" y="'+(y+6)+'" text-anchor="middle" font-size="17" font-weight="800" fill="#fff" font-family="Tajawal,sans-serif">'+sub+'</text><text x="'+x+'" y="'+(y+49)+'" text-anchor="middle" font-size="15" font-weight="800" fill="#fff" font-family="Tajawal,sans-serif" stroke="#000" stroke-opacity=".35" stroke-width="3" paint-order="stroke">'+t+'</text></g>';};
  if(SPORT==='volleyball'){
    return {
      svg:'<svg viewBox="0 0 360 430" style="width:100%;max-width:360px;display:block;margin:0 auto" role="img" aria-label="توزيعة مراكز الطائرة"><rect width="360" height="430" rx="18" fill="#2F6FB5"/><rect x="24" y="44" width="312" height="362" fill="#E39B52" stroke="#fff" stroke-width="3"/><rect x="24" y="40" width="312" height="7" fill="#fff"/><text x="180" y="30" text-anchor="middle" font-size="16" font-weight="700" fill="#fff" font-family="Tajawal,sans-serif">الشبكة</text><line x1="24" y1="178" x2="336" y2="178" stroke="#fff" stroke-width="2" stroke-dasharray="7 5"/>'+
        dot(78,98,'ضارب جناح','4','#0A3528')+dot(180,98,'صاد وسط','3','#0A3528')+dot(282,98,'ضارب معاكس','2','#0A3528')+
        dot(78,286,'ضارب جناح','5','#0A3528')+dot(180,286,'ليبرو','6','#B8860B')+dot(282,286,'معدّ','1','#0A3528')+
        '<text x="180" y="418" text-anchor="middle" font-size="14" fill="#fff" font-family="Tajawal,sans-serif" opacity=".9">فريقك من تحت، والشبكة قدامك</text></svg>',
      list:[['معدّ','يعطي الكرة للضارب ويقود الهجوم'],['ضارب جناح','يهاجم من الجهة اليسرى ويستقبل الإرسال'],['ضارب معاكس','يهاجم من الجهة اليمنى (قدّام المعدّ)'],['صاد وسط','يصدّ عند الشبكة ويهاجم الكرات السريعة'],['ليبرو','متخصص دفاع واستقبال، يلعب بالخط الخلفي بس'],['خلفي','يلعب ورا مع الليبرو: يستقبل ويدافع ويرسل (في «تشكيلتنا»: قدّام ضاربين ومعدّ، وورا خلفيين وليبرو)']]};
  }
  if(SPORT==='padel'){
    return {
      svg:'<svg viewBox="0 0 360 430" style="width:100%;max-width:360px;display:block;margin:0 auto" role="img" aria-label="توزيعة مراكز البادل"><rect width="360" height="430" rx="18" fill="#16406E"/><rect x="24" y="44" width="312" height="362" fill="#2C7BC7" stroke="#fff" stroke-width="3"/><rect x="24" y="40" width="312" height="7" fill="#fff"/><text x="180" y="30" text-anchor="middle" font-size="16" font-weight="700" fill="#fff" font-family="Tajawal,sans-serif">الشبكة</text><line x1="24" y1="130" x2="336" y2="130" stroke="#fff" stroke-width="2"/><line x1="180" y1="130" x2="180" y2="406" stroke="#fff" stroke-width="2"/><line x1="24" y1="270" x2="336" y2="270" stroke="#fff" stroke-width="2" opacity=".5"/>'+
        dot(100,290,'يسار (ريفيس)','يسار','#0A3528')+dot(260,290,'يمين (درايف)','يمين','#0A3528')+
        '<text x="180" y="418" text-anchor="middle" font-size="14" fill="#fff" font-family="Tajawal,sans-serif" opacity=".9">فريقك من تحت، والشبكة قدامك</text></svg>',
      list:[['يمين (درايف)','يلعب الجهة اليمنى من الملعب'],['يسار (ريفيس)','يلعب الجهة اليسرى من الملعب']]};
  }
  return {
    svg:'<svg viewBox="0 0 360 495" style="width:100%;max-width:360px;display:block;margin:0 auto" role="img" aria-label="توزيعة مراكز الكرة"><rect width="360" height="495" rx="18" fill="#2E9B5E"/><rect x="18" y="18" width="324" height="459" fill="none" stroke="#fff" stroke-width="3"/><line x1="18" y1="247" x2="342" y2="247" stroke="#fff" stroke-width="3"/><circle cx="180" cy="247" r="40" fill="none" stroke="#fff" stroke-width="3"/><rect x="110" y="18" width="140" height="56" fill="none" stroke="#fff" stroke-width="3"/><rect x="110" y="421" width="140" height="56" fill="none" stroke="#fff" stroke-width="3"/>'+
      dot(180,66,'مهاجم','ST','#0A3528')+dot(66,110,'جناح أيسر','LW','#0A3528')+dot(294,110,'جناح أيمن','RW','#0A3528')+
      dot(180,196,'وسط','CM','#0A3528')+dot(66,300,'ظهير أيسر','LB','#0A3528')+dot(294,300,'ظهير أيمن','RB','#0A3528')+
      dot(130,358,'قلب دفاع','CB','#0A3528')+dot(230,358,'قلب دفاع','CB','#0A3528')+dot(180,436,'حارس','GK','#B8860B')+'</svg>',
    list:[['حارس مرمى','يحمي المرمى ويبدأ اللعب'],['قلب دفاع','قلب الدفاع، يمنع الهجمات'],['ظهير أيمن / أيسر','يدافع ويصعد على الأطراف'],['وسط','يربط بين الدفاع والهجوم'],['جناح أيمن / أيسر','يهاجم من الأطراف'],['مهاجم','هدّاف الفريق في الأمام']]};
}
function posInfo(){
  var d=posDiagram(), o=document.getElementById('ovPI');
  if(o)o.remove();
  o=document.createElement('div'); o.className='ov-bg ov3 show'; o.id='ovPI'; o.style.zIndex=120;
  o.addEventListener('click',function(e){if(e.target===o)closePosInfo();});
  o.innerHTML='<div class="sheet" id="modalPI"><div class="grabber"></div><div class="m-h"><span class="side"></span><h3>توزيعة المراكز</h3><button class="m-x" id="posInfoX" onclick="closePosInfo()" aria-label="إغلاق">'+ic('x','xs')+'</button></div>'+
    '<div id="posInfoSvg">'+d.svg+'</div>'+
    '<div class="card" style="margin-top:14px">'+d.list.map(function(x){return '<div class="cell"><div class="body"><div class="t" style="font-size:16px">'+x[0]+'</div><div class="s">'+x[1]+'</div></div></div>';}).join('')+'</div>'+
    '<div class="m-foot"><button class="btn" id="posInfoOk" onclick="closePosInfo()">تمام</button></div></div>';
  document.body.appendChild(o);
}
function closePosInfo(){var o=document.getElementById('ovPI'); if(o)o.remove();}
function infoBtn(){return '<button type="button" class="info-i" id="posInfoBtn" onclick="posInfo()" aria-label="توزيعة المراكز">i</button>';}

/* ---------- اللاعب يسجّل بياناته بنفسه (بدون الطاقات) ---------- */
var sr=null;
function srOpts(sel,allowNone){return (allowNone?'<option value="">لا يوجد</option>':'')+POS_ORDER.map(function(k){return '<option value="'+k+'"'+(sel===k?' selected':'')+'>'+POS[k].ar+'</option>';}).join('');}
function openSelfReg(id){
  var edit=!!id&&myId()===id, p=edit?P(id):{name:'',age:'',foot:'R',pos:DEFPOS,pos2:'',pos3:'',pos4:'',bday:''};
  if(!edit&&!_srOk())return;
  sr={id:edit?id:null,foot:p.foot||'R',oldPhoto:edit?(photoSrc(p)||''):''};
  pf={id:sr.id,p:{name:p.name||'',photo:sr.oldPhoto}};
  var bdp=String(p.bday||'').split('-');
  var h=mh(edit?'تعديل بياناتي':'سجّل بياناتك');
  if(!edit)h+='<div class="foot" style="margin:0 4px 6px">أضف بياناتك، وطاقاتك (الأرقام) يحدّدها مجلس الإدارة.</div>';
  h+='<div class="photo-edit"><div id="f_pv">'+pfPhotoBox()+'</div><div class="hstack"><label class="btn sm tinted" id="sr_pick" style="cursor:pointer">'+ic('cam','xs')+'اختيار صورة<input type="file" accept="image/*" id="f_file" style="display:none" onchange="pickPhoto(this)"></label><button type="button" class="btn sm gray" id="f_adjphoto" onclick="adjustPhoto()">ضبط</button><button type="button" class="btn sm gray" id="f_rmphoto" onclick="pf.p.photo=\'\';document.getElementById(\'f_pv\').innerHTML=pfPhotoBox()">إزالة</button></div></div>';
  h+='<span class="lbl">الاسم</span><input class="field" id="sr_name" maxlength="30" oninput="pf.p.name=this.value" value="'+esc(p.name)+'" placeholder="مثال: سالم الدوسري">';
  h+='<span class="lbl">العمر</span><input class="field num" id="sr_age" type="number" inputmode="numeric" min="5" max="70" value="'+esc(p.age)+'">';
  h+='<span class="lbl">يوم الميلاد (اختياري)</span><div style="display:flex;gap:8px"><select class="field" id="sr_bd" style="flex:1"><option value="">اليوم</option>'+Array.from({length:31},function(_,i){var v=('0'+(i+1)).slice(-2);return '<option value="'+v+'"'+(bdp[1]===v?' selected':'')+'>'+(i+1)+'</option>';}).join('')+'</select><select class="field" id="sr_bm" style="flex:2"><option value="">الشهر</option>'+Array.from({length:12},function(_,i){var v=('0'+(i+1)).slice(-2);return '<option value="'+v+'"'+(bdp[0]===v?' selected':'')+'>'+ymName('2026-'+v)+'</option>';}).join('')+'</select></div>';
  h+='<span class="lbl">'+(SETS_SPORT?'اليد المفضلة':'القدم المفضلة')+'</span><div class="seg" id="sr_foot">'+['R','L','B'].map(function(k){return '<button type="button" data-k="'+k+'" class="'+(sr.foot===k?'on':'')+'" onclick="sr.foot=\''+k+'\';this.parentNode.querySelectorAll(\'button\').forEach(function(b){b.classList.remove(\'on\')});this.classList.add(\'on\')">'+FOOT[k]+'</button>';}).join('')+'</div>';
  h+='<span class="lbl">مراكزك بالترتيب <span style="opacity:.7">(الأول هو الأساسي)</span> '+infoBtn()+'</span><div class="card prefs">'+
     [['sr_pos','pos','الأول'],['sr_pos2','pos2','الثاني'],['sr_pos3','pos3','الثالث'],['sr_pos4','pos4','الرابع']].map(function(x,i){
       return '<div class="cell prow"><span class="prank num">'+(i+1)+'</span><div class="body"><div class="s">'+x[2]+'</div></div><select class="field" id="'+x[0]+'">'+srOpts(p[x[1]]||'',i>0)+'</select></div>';}).join('')+'</div>';
  if(!edit)h+='<span class="lbl">كلمة سر من 4 أرقام (تدخل فيها من أي جوال)</span><div class="hstack" style="gap:8px">'+pinIn('sr_pin','• • • •')+pinIn('sr_pin2','أعدها')+'</div>';
  h+='<div class="m-foot"><button class="btn" id="sr_save" onclick="saveSelfReg()">'+(edit?'حفظ':'تسجيل')+'</button></div>';
  openModal(h);
}
function srSavePhoto(id){
  var nu=photoSrc(pf.p)||'', old=sr.oldPhoto||'';
  if(nu===old)return;
  if(nu){ var v=Date.now(); putVote('photos/'+id,nu); putVote('players/'+id+'/pv',v); if(mode==='cloud')phSave(id,v,nu); }
  else { putVote('photos/'+id,null); putVote('players/'+id+'/pv',null); }
}
function _srOk(){ if(myId()){toast('أنت مسجّل: '+pname(myId())+'. عدّل بياناتك من ملفك.');return false;} return true; }
function saveSelfReg(){
  var name=(document.getElementById('sr_name').value||'').trim().replace(/\s+/g,' ');
  if(name.length<2){toast('⚠️ اكتب اسمك');return;}
  var age=parseInt(arNum(document.getElementById('sr_age').value),10);
  if(!(age>=5&&age<=70)){toast('⚠️ اكتب عمر صحيح');return;}
  var o=[]; ['sr_pos','sr_pos2','sr_pos3','sr_pos4'].forEach(function(k){var v=document.getElementById(k).value; if(v&&o.indexOf(v)<0)o.push(v);});
  if(!o.length){toast('⚠️ اختر مركزك الأول');return;}
  var dup=playersArr().filter(function(x){return x.id!==sr.id&&x.name===name;});
  if(dup.length){toast('⚠️ فيه لاعب بنفس الاسم. إذا هذا أنت، اختر اسمك من قائمة الدخول.');return;}
  var bm=document.getElementById('sr_bm').value, bd=document.getElementById('sr_bd').value, bday=(bm&&bd)?bm+'-'+bd:'';
  if(sr.id){
    putVote('players/'+sr.id+'/name',name); putVote('players/'+sr.id+'/age',age); putVote('players/'+sr.id+'/foot',sr.foot);
    putVote('players/'+sr.id+'/pos',o[0]); putVote('players/'+sr.id+'/pos2',o[1]||''); putVote('players/'+sr.id+'/pos3',o[2]||''); putVote('players/'+sr.id+'/pos4',o[3]||'');
    putVote('players/'+sr.id+'/bday',bday||null);
    srSavePhoto(sr.id);
    closeModal(); toast('تم حفظ بياناتك'); return;
  }
  var pin=document.getElementById('sr_pin').value, pin2=document.getElementById('sr_pin2').value;
  if(!/^\d{4}$/.test(pin)){toast('⚠️ كلمة السر 4 أرقام');return;}
  if(pin!==pin2){toast('⚠️ كلمتا السر غير متطابقتين');return;}
  var id=uid('p'), attrs={}; ATTR_KEYS.forEach(function(k){attrs[k]=k==='gk'?25:60;});
  var rec={name:name,age:age,foot:sr.foot,sm:3,wf:3,pos:o[0],pos2:o[1]||'',pos3:o[2]||'',pos4:o[3]||'',never:{},attrs:attrs,created:Date.now(),selfReg:true};
  if(bday)rec.bday=bday;
  var h=pinHash(id,pin);
  var nu=photoSrc(pf.p); if(nu)rec.pv=Date.now();
  putVote('players/'+id,rec); putVote('pins/'+id,h); if(S.pins)S.pins[id]=h;
  if(nu){ putVote('photos/'+id,nu); if(mode==='cloud')phSave(id,rec.pv,nu); }
  lsSet('saff_sp_me',id); lsSet('saff_sp_meh',h); meSkip(true);
  closeModal(); toast('أهلاً '+name+'! تم تسجيلك');
  setTimeout(function(){try{render();}catch(e){}},300);
}
(function(){
  var st=document.createElement('style');
  st.textContent='.info-i{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;border:1.5px solid var(--tint);background:none;color:var(--tint);font:italic 800 14px/1 Georgia,serif;margin-inline-start:6px;cursor:pointer;vertical-align:middle;padding:0}';
  document.head.appendChild(st);
})();
