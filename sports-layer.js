/* ===== طبقة الرياضات (تُحقن في sports.html وقت البناء من sports-layer.js) ===== */
var SPORTS = {
  football:{ar:'كرة القدم',ic:'⚽',defPos:'CM',sbxPos:['GK','CB','CM','ST','LW','RB','CM','ST','CB','RW'],cfg:false},
  volleyball:{defSize:6,ar:'الكرة الطائرة',ic:'🏐',defPos:'OH',sbxPos:['SET','OH','MB','OPP','LIB','OH','MB','OPP','SET','OH'],cfg:true,
    POS:{SET:{ar:'معدّ'},OH:{ar:'ضارب جناح'},OPP:{ar:'ضارب معاكس'},MB:{ar:'صاد وسط'},LIB:{ar:'ليبرو'}},
    POS_ORDER:['SET','OH','OPP','MB','LIB'],
    POS_GROUP:{SET:'mid',OH:'att',OPP:'att',MB:'def',LIB:'gk'},
    ATTR:{pac:'السرعة',sho:'الضرب',pas:'الإعداد',dri:'الإرسال',def:'الاستقبال والدفاع',phy:'الصد والقفز'},
    ATTR_KEYS:['pac','sho','pas','dri','def','phy'],
    W:{SET:{pas:.5,dri:.15,def:.15,pac:.1,phy:.1}, OH:{sho:.4,def:.2,dri:.15,phy:.15,pac:.1}, OPP:{sho:.5,phy:.2,dri:.15,pac:.15}, MB:{phy:.4,sho:.25,pac:.2,def:.15}, LIB:{def:.6,pas:.25,pac:.15}},
    FORMS:{4:{'4':[['LIB','SET'],['OH','MB']]}, 5:{'5':[['LIB','SET'],['OH','MB','OPP']]}, 6:{'5-1':[['OH','LIB','SET'],['OH','MB','OPP']], '6-2':[['OH','LIB','SET'],['MB','OPP','SET']]}}},
  padel:{defSize:2,ar:'البادل',ic:'🎾',defPos:'RT',sbxPos:['RT','LF','RT','LF','RT','LF','RT','LF','RT','LF'],cfg:true,
    POS:{RT:{ar:'يمين (درايف)'},LF:{ar:'يسار (ريفيس)'}},
    POS_ORDER:['RT','LF'],
    POS_GROUP:{RT:'att',LF:'def'},
    ATTR:{pac:'السرعة',sho:'السمّاشة',pas:'التحكم والدقة',dri:'الإرسال والفالي',def:'الدفاع بالجدار',phy:'اللياقة'},
    ATTR_KEYS:['pac','sho','pas','dri','def','phy'],
    W:{RT:{sho:.3,pac:.2,dri:.2,pas:.15,phy:.1,def:.05}, LF:{def:.3,pas:.25,phy:.15,dri:.15,sho:.1,pac:.05}},
    FORMS:{1:{'فردي':[['RT']]}, 2:{'زوجي':[['RT','LF']]}}}
};
(function(){
  var c=SPORTS[SPORT]; if(!c||!c.cfg)return;
  POS=c.POS; POS_ORDER=c.POS_ORDER; POS_GROUP=c.POS_GROUP; ATTR=c.ATTR; ATTR_KEYS=c.ATTR_KEYS; W=c.W; FORMS=c.FORMS; OLD_POS={};
  TRAITS=[]; TRAIT_POS={};
})();
var SETS_SPORT=(SPORT==='volleyball'||SPORT==='padel');
var DEFSIZE=SPORTS[SPORT].defSize||7, DEFPOS=SPORTS[SPORT].defPos, SBX_POS=SPORTS[SPORT].sbxPos;
function sportMenu(){
  var h=mh('الرياضة');
  h+='<div class="card">'+Object.keys(SPORTS).map(function(k){var s=SPORTS[k];return '<div class="cell tap" onclick="setSport(\''+k+'\')"><span style="font-size:24px">'+s.ic+'</span><div class="body"><div class="t">'+s.ar+'</div></div>'+(k===SPORT?'<span class="v" style="color:var(--green)">✓</span>':'')+'</div>';}).join('')+'</div>';
  h+='<div class="foot">اللاعبون مشتركين بين الرياضات (الاسم والصورة والعمر)، وطاقاتهم وتمارينهم لكل رياضة لحالها.</div>';
  openModal(h);
}
function setSport(k){ if(!SPORTS[k])return; try{localStorage.setItem('saff_sp_sport',k);}catch(e){} location.reload(); }
/* اللاعبون مشتركين: أي إضافة/تعديل/حذف لاعب أو صورته أو كلمة سره تنكتب في الرياضات الثانية */
var SHARED_F=['name','num','age','bday','pv','hidden'];
function mirrorMap(map){
  if(mode!=='cloud'||ROOT.indexOf('/')>=0)return;
  Object.keys(SPORTS).forEach(function(sp){
    if(sp===SPORT)return; var base='sports_'+sp, upd={}, pend=0, fin=function(){ if(pend===0&&Object.keys(upd).length) db.ref(base).update(upd).catch(function(e){console.warn(e);}); };
    Object.keys(map).forEach(function(path){
      var m=path.match(/^players\/([^\/]+)(?:\/(.+))?$/), v=map[path]; if(v===undefined)v=null;
      if(m&&!m[2]){
        if(v===null){ upd[path]=null; return; }
        pend++;
        db.ref(base+'/'+path).once('value').then(function(sn){
          var ex=sn.val(), c=SPORTS[sp], p=ex||{pos:c.defPos,pos2:'',foot:'R',sm:3,wf:3,created:v.created||Date.now(),attrs:{pac:60,sho:60,pas:60,dri:60,def:60,phy:60,gk:25}};
          SHARED_F.forEach(function(f){ if(v[f]!==undefined&&v[f]!==null)p[f]=v[f]; else if(ex)delete p[f]; });
          upd[path]=p;
        }).catch(function(){}).then(function(){ pend--; fin(); });
      } else if(m&&SHARED_F.indexOf(m[2])>=0){ upd[path]=v; }
      else if(/^(photos|pins|phones)\//.test(path)){ upd[path]=v; }
    });
    fin();
  });
}
document.addEventListener('DOMContentLoaded',function(){var e=document.getElementById('sportIc');if(e)e.textContent=SPORTS[SPORT].ic;});
