(function(){var exports={};
// datos simulados
const dia=864e5,iso=(n,h=12)=>{const d=new Date(Date.now()-n*dia);d.setHours(h,0,0,0);return d.toISOString()};
exports.semilla=function({coach=true,menor=false,edad=null}={}){
 let k=0;const id=()=>'id'+(++k).toString(36).padStart(5,'0'),u=Date.now()-5*dia;
 const db={athletes:[],jumps:[],sprints:[],bodies:[],sessions:[],wellness:[],tests:[],injuries:[],plans:[],routines:[],rms:[],events:[],notes:[],atts:[],segs:[],kudos:[],cmts:[],posts:[],chals:[],foods:[],waters:[],mplans:[],groups:[],cfgs:[],videos:[],deleted:[],goals:[]};
 const N=coach?[['Ana Ruiz','F',58,168,'voleibol',22],['Bruno Díaz','M',80,185,'voleibol',24],['Carla Peña','F',50,160,'futbol',15],['Diego "El Rayo" O\'Neil','M',72,176,'futbol',19],['Eva','F',61,171,'velocidad',28],['Felipe <b>X</b>','M',90,190,'rugby',31]]:[['Luis Mora','M',menor?55:74,menor?165:178,'futbol',menor?15:23]];
 if(coach)db.groups.push({id:'g1',name:'Sub 20',u,sport:'voleibol'},{id:'g2',name:'Mayores',u,sport:'futbol'});
 N.forEach(([name,sex,kg,cm,sport,age],i)=>{const a={id:'a'+(i+1),name,sex,kg,cm,age,sport,u,act:1.55,obj:1,...(coach?{grp:i<3?'g1':'g2'}:{})};db.athletes.push(a);
  for(let d=0;d<60;d+=4){const h=30+i*2+Math.sin(d)*3-d*.05;db.jumps.push({id:id(),u,athlete:a.id,date:iso(d),type:d%8?'CMJ':'SJ',load:0,fps:240,h,ft:Math.sqrt(8*h/100/9.81)*1000,pw:60.7*h+45.3*kg-2055});}
  db.jumps.push({id:id(),u,athlete:a.id,date:iso(3),type:'DJ',load:0,fps:240,h:28,ft:478,ct:210,rsi:1.33},{id:id(),u,athlete:a.id,date:iso(6),type:'BOSCO',load:0,fps:240,h:25,ft:450,n:12,ct:250,rsi:1,pwkg:40,dur:15,fatigue:12},{id:id(),u,athlete:a.id,date:iso(9),type:'CMJ',load:20,fps:240,h:22,ft:420,pw:3000},{id:id(),u,athlete:a.id,date:iso(9),type:'CMJ',load:40,fps:240,h:16,ft:360,pw:3000});
  for(const d of [2,20,40])db.sprints.push({id:id(),u,athlete:a.id,date:iso(d),fps:60,splits:[[5,1.2],[10,1.95],[20,3.2],[30,4.4]],vmax:8.5,tau:1.1,err:.01,F0:7.5,V0:8.8,Pmax:16.5,km:.005,Sfv:-.85,d:30,tModel:4.39,ratio:1,FVimb:20});
  for(let d=0;d<35;d++){if(d%7!==6)db.sessions.push({id:id(),u,athlete:a.id,date:iso(d),min:60+d%3*15,rpe:4+d%5,load:(60+d%3*15)*(4+d%5),type:['Fuerza','Velocidad','Pliometría','Resistencia','Técnica','Partido'][d%6]});
   if(d<25)db.wellness.push({id:id(),u,athlete:a.id,date:iso(d,8),sleep:3+d%3,fatigue:3,soreness:3+d%2,stress:4,mood:4,score:17+d%3+d%2,hrs:7+d%2});}
  for(const d of [0,14,28])db.bodies.push({id:id(),u,athlete:a.id,date:iso(d),kg:kg+d/20,cm,bmi:kg/(cm/100)**2,fat:15+i,ffm:kg*.85,waist:75,neck:36,...(d===14?{soma:[2.5,4.5,3]}:{})});
  const T=[{test:'broad',dist:210},{test:'triple',left:600,right:580},{test:'hop',ex:'cmj1',left:15,right:17},{test:'nav',n:9,v:12.5},{test:'ift',v:18},{test:'505',t:2.4},{test:'pro',t:4.9},{test:'T',t:10.1},{test:'illinois',t:16},{test:'flying',t:1.15},{test:'vbt',kg:80,v:.6,rom:50,ex:'Sentadilla'},{test:'vbtset',kg:80,v:.7,rom:50,n:6,loss:18,ex:'Sentadilla'},{test:'hrv',v:62},{test:'grip',left:38,right:41},{test:'mob',ex:'lunge',left:10,right:12},{test:'ybal',left:92,right:95,d:3},{test:'sway',left:2,right:2,n:1},{test:'less',n:5},{test:'tuck',n:3},{test:'bronco',t:300},{test:'cop',left:30,right:32},{test:'slb',left:20,right:22},{test:'disc',left:18,right:42},{test:'mbt',v:6,kg:3},{test:'gct',ct:.19,n:6},{test:'stride',freq:4,len:2,t:1,n:5,d:10},{test:'chrono',t:12,n:2},{test:'warm'},{test:'ostrc',v:25,q:[1,1,1,1],sub:'rodilla'},{test:'parq',ok:true,n:0,med:false},{test:'psico',s:{mot:60,conf:55,conc:70,pres:40,err:50,meta:65,apr:80,calma:45}},{test:'enf',ex:'cab',fb:false,n:0},{test:'rm1',ex:'Sentadilla',kg:110,tipo:'d',a:[[100,1],[110,1]]},{test:'vbw',ex:'Sentadilla',n:8,v:1.1,vm:1,loss:12,r:[1.1,1,1]},{test:'vstat',name:'Final',c:{A:[3,1,2,0,1]}},{test:'mjump',n:20,h:30,max:40,dur:600},{test:'mat',off:.5,age:14},{test:'tec',ex:'futbol:pase',v:4}];
  T.forEach((t,j)=>db.tests.push({id:id(),u,athlete:a.id,date:iso(1+j%20),...t}));
  db.rms.push({id:id(),u,athlete:a.id,date:iso(5),ex:'Sentadilla',kg:110,m:'d'},{id:id(),u,athlete:a.id,date:iso(5),ex:'Press banca',kg:70});
  if(i===1||!coach)db.injuries.push({id:id(),u,athlete:a.id,date:iso(12),zone:'Tobillo',side:'Izquierda',sev:2,days:30,note:'esguince'});
  for(let d=-6;d<6;d++)db.plans.push({id:id(),u,athlete:a.id,date:iso(d),type:d%7?'Fuerza':'Descanso',min:60,rpe:6});
  for(let d=0;d<8;d++){db.foods.push({id:id(),u,athlete:a.id,date:iso(d),meal:'Almuerzo',name:'Arroz blanco cocido',g:200,kcal:260,p:5,f:.6,c:56},{id:id(),u,athlete:a.id,date:iso(d),meal:'Desayuno',name:'Huevo',g:100,kcal:150,p:13,f:11,c:1});db.waters.push({id:id(),u,athlete:a.id,date:iso(d),ml:1500});}
  db.notes.push({id:id(),u,athlete:a.id,date:iso(2),text:'Buen trabajo'});
  db.goals.push({id:id(),u,athlete:a.id,date:iso(30),metric:'CMJ (altura)',target:45,start:30,deadline:null});
 });
 db.events.push({id:id(),u,athlete:'equipo',date:iso(-20),end:iso(-19),type:'Competición',name:'Nacional'});
 db.routines.push({id:id(),u,athlete:'team',date:iso(10),name:'Fuerza A',rows:[['Sentadilla',4,'5',80],['Press banca',3,'8',70]]});
 return db;};
;window.semilla=exports.semilla})();
