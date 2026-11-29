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
var SPORT_CAPS=[['all','الكل'],['gk','حراس'],['def','دفاع'],['mid','وسط'],['att','هجوم']], SPORT_GROUPS=[['gk','حراس المرمى'],['def','الدفاع'],['mid','الوسط'],['att','الهجوم']];
if(SPORT==='volleyball'){ SPORT_CAPS=[['all','الكل'],['att','ضاربون'],['def','صادّون'],['mid','معدّون'],['gk','ليبرو']]; SPORT_GROUPS=[['att','الضاربون'],['def','الصادّون'],['mid','المعدّون'],['gk','الليبرو']]; }
if(SPORT==='padel'){ SPORT_CAPS=[['all','الكل'],['att','يمين'],['def','يسار']]; SPORT_GROUPS=[['att','يمين (درايف)'],['def','يسار (ريفيس)']]; }
var DEFSIZE=SPORTS[SPORT].defSize||7, DEFPOS=SPORTS[SPORT].defPos, SBX_POS=SPORTS[SPORT].sbxPos;
function sportMenu(){
  var h=mh('الرياضة');
  h+='<div class="card">'+Object.keys(SPORTS).map(function(k){var s=SPORTS[k];return '<div class="cell tap" onclick="setSport(\''+k+'\')"><span style="font-size:24px">'+s.ic+'</span><div class="body"><div class="t">'+s.ar+'</div></div>'+(k===SPORT?'<span class="v" style="color:var(--green)">✓</span>':'')+'</div>';}).join('')+'</div>';
  h+='<div class="foot">كل رياضة لها لاعبوها وتمارينها. تسجيل اللاعب في كل رياضة يدوي، وتعديل اسمه أو صورته ينعكس على الرياضات اللي هو مسجّل فيها.</div>';
  openModal(h);
}
function setSport(k){ if(!SPORTS[k])return; try{localStorage.setItem('saff_sp_sport',k);}catch(e){} location.reload(); }
/* تسجيل اللاعب في كل رياضة يدوي من مجلس الإدارة. التعديل على اللاعب (الاسم، الصورة، العمر...) ينعكس فقط على الرياضات اللي هو مسجّل فيها أصلاً.
   إضافة لاعب جديد وحذفه ما ينعكسان على أي رياضة ثانية أبداً. */
var SHARED_F=['name','num','age','bday','pv','hidden'];
function mirrorMap(map){
  if(mode!=='cloud'||ROOT.indexOf('/')>=0)return;
  var ids={};
  Object.keys(map).forEach(function(path){var m=path.match(/^(?:players|photos|pins|phones)\/([^\/]+)/); if(m)ids[m[1]]=1;});
  var idList=Object.keys(ids); if(!idList.length)return;
  Object.keys(SPORTS).forEach(function(sp){
    if(sp===SPORT)return; var base='sports_'+sp;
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
