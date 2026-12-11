/* Hand-built, self-contained dioramas. Coordinates are in miniature world units. */
export const world = (() => {
  'use strict';
  const PI = Math.PI, TAU = 2 * PI;
  const mix = (a,b,t) => a + (b-a)*t;
  const length = v => Math.hypot(...v);
  const unit = v => v.map(n => n / (length(v) || 1));
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const sub = (a,b) => a.map((n,i)=>n-b[i]);
  const dot = (a,b) => a.reduce((s,n,i)=>s+n*b[i],0);
  const point = (a,b,t) => a.map((n,i)=>mix(n,b[i],t));
  const colors = new Map();
  function color(hex) {
    if (Array.isArray(hex)) return hex;
    if (!colors.has(hex)) colors.set(hex,[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255));
    return colors.get(hex);
  }
  function tint(hex,f) { return color(hex).map(n=>Math.max(0,Math.min(1,n*f))); }
  let seed=1, faces=[], actor=null;
  function rand(){ seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296; }
  function tri(a,b,c,mat,flip=false) {
    let n=unit(cross(sub(b,a),sub(c,a)));
    if(flip)n=n.map(k=>-k);
    faces.push({p:[a,b,c],c:color(mat),n});
  }
  function quad(a,b,c,d,mat,flip=false){tri(a,b,c,mat,flip);tri(a,c,d,mat,flip);}
  function box(x,y,z,w,h,d,mat) {
    const l=x-w/2,r=x+w/2,f=z+d/2,k=z-d/2,t=y+h;
    quad([l,y,f],[r,y,f],[r,t,f],[l,t,f],mat);
    quad([r,y,k],[l,y,k],[l,t,k],[r,t,k],mat);
    quad([r,y,f],[r,y,k],[r,t,k],[r,t,f],mat);
    quad([l,y,k],[l,y,f],[l,t,f],[l,t,k],mat);
    quad([l,t,f],[r,t,f],[r,t,k],[l,t,k],mat);
    quad([l,y,k],[r,y,k],[r,y,f],[l,y,f],mat);
  }
  function tube(a,b,ra,rb,mat,sides=8) {
    const dir=unit(sub(b,a)), h=unit(cross(dir,Math.abs(dir[1])>.86?[1,0,0]:[0,1,0])),j=cross(dir,h);
    const at=(p,rad,i)=>p.map((n,k)=>n+rad*(h[k]*Math.cos(i*TAU/sides)+j[k]*Math.sin(i*TAU/sides)));
    for(let i=0;i<sides;i++){
      const p=at(a,ra,i),q=at(a,ra,i+1),r=at(b,rb,i+1),s=at(b,rb,i);
      if(ra>0&&rb>0)quad(p,q,r,s,mat);
      else if(ra>0)tri(p,q,b,mat);else if(rb>0)tri(a,r,s,mat);
      if(rb>0)tri(b,s,r,mat);
      if(ra>0)tri(a,q,p,mat);
    }
  }
  function mound(x,y,z,rx,ry,rz,mat,segments=12,rings=4) {
    const v=(a,b)=>[x+rx*Math.cos(b)*Math.cos(a),y+ry*Math.sin(b),z+rz*Math.cos(b)*Math.sin(a)];
    for(let j=0;j<rings;j++)for(let i=0;i<segments;i++) {
      const a=i*TAU/segments,b=(i+1)*TAU/segments,la=j*PI/(2*rings),lb=(j+1)*PI/(2*rings);
      quad(v(a,la),v(a,lb),v(b,lb),v(b,la),mat);
    }
  }
  function island(top,rock,w=5,d=4) {
    const outline=[[-.93,-.7],[-.62,-.98],[-.07,-1],[.48,-.98],[.91,-.76],[1,-.28],[.98,.28],[.86,.75],[.56,.97],[.12,1],[-.36,.98],[-.83,.81],[-1,.35],[-1,-.22]];
    const rings=[[1,.0],[1.015,-.17],[.987,-.34],[.977,-.52],[.95,-.71],[.89,-1.03],[.66,-1.27]];
    let last;
    rings.forEach(([scale,y],idx)=>{
      const row=outline.map(([x,z])=>[w*x*scale,y+(idx>1?(rand()-.5)*.17:0),d*z*scale]);
      for(let i=0;i<row.length;i++){
        const j=(i+1)%row.length;
        if(!idx){tri([0,0,0],row[j],row[i],top);continue;}
        const mat=idx===1?tint(top,.89):tint(rock,[0,.98,1.05,.86,1,.8,.69][idx]*(.93+rand()*.1));
        tri(last[i],last[j],row[j],mat);
        tri(last[i],row[j],row[i],tint(mat,.94+rand()*.12));
      }
      last=row;
    });
  }
  function tree(x,z,size=1,leaf='#51816d',base=0){
    tube([x,base,z],[x,base+.95*size,z],.085*size,.055*size,'#765041',6);
    mound(x,base+.75*size,z,.52*size,1.3*size,.48*size,leaf,8,3);
  }
  function palm(x,z,s=1,y=0,turn=0) {
    const h=2.65*s,cx=x+.19*s,cz=z-.05*s;
    for(let k=0;k<8;k++){
      const at=t=>[x+.19*s*t*t,y+t*h,z-.05*t*s];
      tube(at(k/8),at((k+1)/8),(.145-k*.007)*s,(.113-k*.006)*s,k%2?'#9a6950':'#b37f5a',7);
    }
    for(let j=0;j<11;j++){
      const a=turn+j*TAU/11, long=s*(j%2?1.18:.94), slope=j%3*.15;
      const at=t=>[cx+Math.cos(a)*long*t,y+h+s*(.58*Math.sin(t*PI)-(.34+slope)*t),cz+Math.sin(a)*long*t];
      const edge=(p,b)=>[p[0]-Math.sin(a)*b,p[1]-.06*s,p[2]+Math.cos(a)*b];
      const leaf=['#238773','#438b5b','#67a46d','#267965'][j%4];
      for(let k=0;k<5;k++){
        const p=at(k/5),q=at((k+1)/5),wid=s*.19*Math.sin(Math.PI*(k+.8)/5.8);
        const mid=at((k+.22)/5),end=at((k+.91)/5);
        tri(p,edge(end,wid),q,leaf,true);tri(p,q,edge(end,-wid),tint(leaf,.9),true);
        tube(mid,q,.014*s,.011*s,'#7c9f69',4);
      }
    }
  }
  function pottery(x,y,z,s,mat){
    tube([x,y,z],[x,y+.32*s,z],.15*s,.22*s,mat,9);
    tube([x,y+.32*s,z],[x,y+.55*s,z],.22*s,.1*s,mat,9);
    tube([x,y+.55*s,z],[x,y+.59*s,z],.11*s,.14*s,tint(mat,.82),9);
  }
  function person(x,y,z,s=1,jacket='#2b8489'){
    const p=(a,b,c)=>[x+a*s,y+b*s,z+c*s];
    tube(p(-.065,.01,0),p(-.059,.25,.01),s*.055,s*.063,'#354658',5);
    tube(p(.075,.01,.03),p(.058,.25,0),s*.055,s*.06,'#354658',5);
    tube(p(0,.22,0),p(0,.47,0),s*.095,s*.115,jacket,7);
    tube(p(0,.48,0),p(0,.63,0),s*.078,s*.086,'#bb805e',8);
    mound(x,y+.6*s,z,.099*s,.093*s,.095*s,'#382f34',8,3);
    box(x,y+.29*s,z-.095*s,.14*s,.15*s,.09*s,'#d58d45');
  }
  function archedPanel(x,y,z,w,h,wall,trim,door) {
    const shape=(offset,scale,mat)=>{
      const radius=w*scale/2, bottom=y+.013, rise=h*scale-radius, center=y+rise;
      const zz=z+offset;
      quad([x-radius,bottom,zz],[x+radius,bottom,zz],[x+radius,center,zz],[x-radius,center,zz],mat);
      for(let i=0;i<14;i++){
        const a=i*PI/14,b=(i+1)*PI/14;
        tri([x,center,zz],[x+radius*Math.cos(a),center+radius*Math.sin(a),zz],[x+radius*Math.cos(b),center+radius*Math.sin(b),zz],mat);
      }
    };
    shape(.014,1,trim);shape(.022,.82,door);
    box(x,y+.016,z+.037,w*.028,h*.69,.022,tint(door,.65));
    box(x+w*.14,y+h*.38,z+.057,w*.056,w*.056,.03,'#e7b266');
  }
  function medinaHouse(x,z,w,d,h,mat,detail=0,y=0) {
    const top=y+h,front=z+d/2;
    box(x,y,z,w,h,d,mat);
    box(x,top-.065,z,w+.07,.11,d+.07,tint(mat,1.1));
    box(x,top+.035,z,w-.1,.04,d-.1,'#c59878');
    for(const a of [-1,1]){
      box(x+a*(w/2-.055),top+.05,z,.12,.17,d,tint(mat,1.03));
      box(x,top+.05,z+a*(d/2-.055),w,.17,.12,tint(mat,1.03));
    }
    const door=['#286c73','#7d493a','#376567'][detail%3],trim=tint(mat,1.12);
    archedPanel(x-w*.17,y,front,w*.27,Math.min(h*.83,.95),mat,trim,door);
    for(let i=0;i<2;i++){
      const xx=x+w*(.17+.14*i);
      box(xx,y+h*.48,front+.012,.11,.26,.036,'#695650');
      box(xx,y+h*.46,front+.037,.15,.035,.075,'#e5bf89');
    }
    box(x+w/2+.011,y+h*.53,z,.026,.29,.21,'#695650');
    if(detail%3===0){
      const zz=z+d/2+.28;
      for(let i=0;i<7;i++){
        const xx=x-w*.36+i*w*.105;
        quad([xx,y+h*.85,front+.03],[xx+w*.105,y+h*.85,front+.03],[xx+w*.105,y+h*.69,zz],[xx,y+h*.69,zz],i%2?'#f4cb8e':'#ac4e3e',true);
      }
    }
  }
  function minaret(x,z){
    const stucco='#dba46e',tile='#5a9283',dark='#8f624c';
    box(x,0,z,1.05,.21,1.05,'#c59069');
    box(x,.2,z,.86,3.8,.86,stucco);
    for(const y of [.48,2.1,3.68,3.88])box(x,y,z,.9,.08,.9,tint(stucco,1.12));
    for(let i=0;i<2;i++){
      archedPanel(x+(i-.5)*.35,2.68,z+.432,.32,.61,stucco,'#f1c48b',dark);
      box(x+.436,2.89,z+(i-.5)*.33,.02,.38,.16,dark);
    }
    for(let i=0;i<6;i++)for(let j=0;j<2;j++){
      const xx=x+(i-2.5)*.13, yy=3.45+j*.075;
      box(xx,yy,z+.44,.10,.045,.02,(i+j)%2?tile:'#efd2a1');
    }
    box(x,4,z,.94,.13,.94,'#bc895e');
    for(const a of [-1,0,1]) for(const b of [-1,0,1])if(a||b)box(x+.39*a,4.13,z+.39*b,.16,.17,.16,stucco);
    box(x,4.11,z,.41,.69,.41,stucco);
    tube([x,4.78,z],[x,5.08,z],.34,0,tile,4);
    tube([x,4.96,z],[x,5.39,z],.028,.018,'#a57c45',6);
    for(let i=0;i<2;i++)mound(x,5.06+i*.13,z,.075-i*.018,.08,.075-i*.018,'#cda45c',8,3);
  }
  function morocco(homecoming=false){
    island('#e6bb86','#b27658',4.72,3.69);
    const houses=[
      [-2.64,-1.58,1.65,1.35,1.52,'#dba278'],[-.95,-1.82,1.5,1.65,2.0,'#efc697'],
      [1.01,-1.85,1.64,1.18,1.48,'#d68666'],[2.62,-1.63,1.27,1.48,1.7,'#eca576'],
      [-2.66,.08,1.58,1.16,1.02,'#efd2a8'],[-.92,-.13,1.24,1.17,1.25,'#c97a62'],
      [.84,-.12,1.48,1.22,1.13,'#ecb785'],[2.62,.12,1.32,1.54,1.12,'#dc9e77'],
      [-2.22,1.53,1.45,1.21,.98,'#da9a71'],[-.7,1.5,1.03,1.22,.86,'#efc698']];
    houses.forEach((v,i)=>medinaHouse(...v,i));
    medinaHouse(-1.06,-1.92,.8,.98,.69,'#e4b385',1,2.21);
    mound(1.03,1.71,-1.82,.57,.53,.49,'#37877d',14,5);
    minaret(-2.95,-1.78);
    palm(3.21,1.48,.96,0,1.9);palm(-3.48,.72,.72,0,1.1);palm(3.46,-1.28,.68);
    for(let i=0;i<5;i++){
      const x=.21+i*.44;
      box(x,.01,1.84,.32,.018,.8,i%2?'#ba604c':'#d99e61');
      for(let j=0;j<3;j++)box(x,.031,1.58+j*.24,.30,.008,.036,'#f3d09a');
    }
    // A cloth line and drying blankets span the narrow alley.
    tube([-.27,1.48,.34],[1.95,1.47,.56],.012,.012,'#8a6c58',4);
    for(let i=0;i<4;i++)box(.14+.39*i,1.1-i%2*.08,.39+i*.04,.26,.37+i%2*.08,.025,['#f6dfac','#b95348','#55857b','#e6b96f'][i]);
    pottery(-1.73,.02,2.34,.9,'#b5704c');pottery(-1.43,.02,2.39,.6,'#94614d');
    for(let i=0;i<15;i++)box(-3.2+i*.43,.01,2.64+.1*Math.sin(i),.25,.04,.17,'#d5a779');
    for(let i=0;i<3;i++)person(-.12+i*.57,.04,2.55-(i%2)*.28,.78,['#316d70','#ad5548','#cf9d57'][i]);
    // Public fountain and hand-painted border tiles face the open square.
    const fx=2.12,fz=2.49;
    tube([fx,.025,fz],[fx,.14,fz],.45,.49,'#d7ad79',8);
    tube([fx,.14,fz],[fx,.21,fz],.47,.45,'#528c81',8);
    tube([fx,.21,fz],[fx,.225,fz],.36,.37,'#70b5aa',8);
    tube([fx,.22,fz],[fx,.43,fz],.09,.064,'#dbc295',8);
    tube([fx,.43,fz],[fx,.48,fz],.14,.20,'#e1c798',8);
    pottery(.94,1.39,-.11,.48,'#a85e48');
    pottery(-.88,1.49,-.13,.53,'#bf7957');
    box(-2.87,1.755,-1.3,.61,.055,.65,'#548c80');
    for(let i=0;i<5;i++)box(-2.87,1.812,-1.57+i*.13,.54,.016,.028,'#dfb784');
    if(homecoming){
      for(let i=0;i<6;i++) {
        const px=-1.98+i*.67,py=1.89+.06*(i-2.5)**2;
        tube([px,py+.17,1.09],[px,py+.42,1.09],.01,.01,'#8e775a',4);
        tube([px,py,1.09],[px,py+.19,1.09],.07,.05,['#d18a4d','#dcaa57','#a86b5d'][i%3],6);
        if(i<5)tube([px,py+.42,1.09],[px+.67,2.31+.06*(i-1.5)**2,1.09],.013,.013,'#91795e',4);
      }
    }
    actor={p:()=>[1.49,.045,2.67],s:.85,jacket:homecoming?'#b45b49':'#326c71'};
  }
  function waterfront(){
    box(0,.015,2.38,7.8,.025,1.34,'#579b9b');
    for(let i=0;i<20;i++)box((rand()-.5)*7.2,.045,1.92+rand()*.95,.18+rand()*.36,.006,.02,'#8dc6bd');
    box(0,.025,1.65,7.8,.11,.14,'#bfac8a');
  }
  function office(x,z,w,d,h,mat,glass='#89b1b2',floor=.42) {
    box(x,0,z,w,h,d,mat);
    const rows=Math.floor((h-.15)/floor),cols=Math.max(2,Math.floor(w/.28));
    for(let i=0;i<rows;i++){
      const y=.17+i*floor;
      for(let j=0;j<cols;j++){
        const xx=x+w*((j+.5)/cols-.5);
        box(xx,y,z+d/2+.011,w/cols*.62,.18,.027,(i+j)%9?glass:'#d9c697');
      }
      for(let j=0;j<Math.ceil(d/.33);j++){
        const zz=z+d*((j+.5)/Math.ceil(d/.33)-.5);
        box(x+w/2+.012,y,zz,.025,.18,.18,glass);
      }
    }
    box(x,h,z,w+.06,.09,d+.06,tint(mat,1.1));
  }
  function nyc(){
    island('#bdb4a0','#736951');waterfront();
    const brick=['#bb816b','#ba9e87','#929b98','#c5ada2','#889ba7'];
    const blocks=[[-3.1,-.95,1.18,1.02,2.85],[-1.6,-1.34,1.02,1.15,3.8],[.23,-1.48,1.12,1.23,4.52],[1.84,-1.43,1.25,1.07,3.12],[3.32,-1.11,1.06,1.17,2.9],[-2.8,.45,1.4,1.11,1.77],[-1.17,.54,1.12,1.09,2.35],[.53,.39,1.27,1.21,2.0],[2.28,.37,1.28,1.16,1.68]];
    blocks.forEach(([x,z,w,d,h],i)=>{office(x,z,w,d,h,brick[i%brick.length],'#526878');box(x,h+.08,z,w*.64,.22,d*.65,brick[i%brick.length]);});
    box(.23,4.62,-1.48,.68,.44,.7,'#c7c7b1');
    tube([.23,5.02,-1.48],[.23,5.97,-1.48],.12,.025,'#acb8b2',6);
    for(let j=0;j<3;j++){box(-2.2+j*1.72,.05,1.33,.52,.18,.25,'#dca339');box(-2.2+j*1.72,.22,1.33,.28,.09,.19,'#cfb25d');}
    actor={p:()=>[2.95,.05,1.2],s:.9,jacket:'#365c79'};
  }
  function pitched(x,z,w,d,y,h,mat){
    const l=x-w/2,r=x+w/2,k=z-d/2,f=z+d/2;
    quad([l,y,k],[l,y,f],[x,y+h,f],[x,y+h,k],mat);
    quad([x,y+h,k],[x,y+h,f],[r,y,f],[r,y,k],mat);
    tri([l,y,f],[r,y,f],[x,y+h,f],tint(mat,.94));tri([r,y,k],[l,y,k],[x,y+h,k],tint(mat,.94));
  }
  function townhouse(x,z,w,d,h,mat,roof,steps=false){
    box(x,0,z,w,h,d,mat);pitched(x,z,w+.13,d+.15,h,.63,roof);
    if(steps)for(let i=0;i<4;i++){const ww=w*(1-(i+1)*.19);box(x,h+i*.16,z+d/2,ww,.19,.16,mat);}
    for(let i=0;i<2;i++)for(let j=0;j<3;j++){
      const xx=x+(j-1)*w*.26, y=.55+i*.65,zz=z+d/2+.016;
      box(xx,y,zz,.20,.32,.034,'#f1d8ac');box(xx,y+.035,zz+.023,.14,.245,.025,'#587079');
    }
    archedPanel(x-w*.18,0,z+d/2,.27,.54,mat,'#f2d2a4','#68483c');
    box(x+w*.32,h+.12,z-d*.28,.16,.46,.18,'#ae7465');
  }
  function canal(id){
    const isA=id==='amsterdam', isL=id==='lille', isI=id==='italy';
    island(isI?'#e1bd92':'#c3aea0','#8f756b');
    waterfront();
    const palette=isI?['#d49c70','#e9c183','#d58670','#e4bc96']:isL?['#b97a62','#d4a686','#ab7966','#cda28e']:['#a9614d','#8f5849','#c9a48c','#a77459'];
    const z=isI?-1.35:-1.6;
    for(let i=0;i<6;i++)townhouse(-3.24+i*1.25,z+.15*(i%2),1.08,1.41,1.58+(i%3)*.23,palette[i%4],isI?'#ad7059':isA?'#64575a':'#6d7172',isA||isL);
    if(isI){
      box(-2.65,.03,.45,1.15,2.77,.91,'#d6aa83');
      for(let i=0;i<3;i++){box(-2.65,.6+i*.69,.45,1.21,.09,.97,'#ead2a0');archedPanel(-2.65,1.96,.916,.47,.62,'#d6aa83','#efcf9d','#68554b');}
      tube([-2.65,2.8,.45],[-2.65,3.57,.45],.81,0,'#a56b51',4);
      for(let i=0;i<5;i++){box(-.65+i*.62,.03,.64,.19,1.29,.34,'#d3a77f');archedPanel(-.32+i*.62,.045,.84,.59,1.26,'#d3a77f','#d3a77f','#a37d64');}
      box(.6,1.34,.59,3.12,.15,.65,'#ead3ae');
    }else{
      for(let i=0;i<3;i++)tree(-2.8+i*2.15,.42,.71,'#57816c');
      if(!isA){townhouse(2.61,.14,1.33,1.24,2.43,palette[3],'#6b736f',true);}
    }
    for(let j=0;j<2;j++){
      const x=-1.98+j*3.48;box(x,.08,2.35,.93,.12,.27,'#65564c');box(x,.19,2.35,.53,.13,.22,j?'#887a65':'#c39d6c');
    }
    actor={p:()=>[.63,.045,1.37],s:.88,jacket:'#aa5a40'};
  }
  function academia(id){
    island('#adac85','#8e7c68');
    const yale=id==='newhaven';
    box(0,.007,.77,7.9,.036,.86,'#d2bd98');
    const stone=yale?'#baa991':'#ae806d',trim=yale?'#d8cbb2':'#dfbc95';
    for(let j=0;j<2;j++){
      const x=j?1.95:-1.95;
      box(x,0,-.92,2.47,1.59,1.5,stone);
      pitched(x,-.92,2.6,1.6,1.59,.66,yale?'#748082':'#866653');
      for(let i=0;i<4;i++)archedPanel(x+(i-1.5)*.49,.42,-.165,.35,.87,stone,trim,'#536a71');
    }
    box(0,0,-.77,1.55,2.56,1.75,stone);
    archedPanel(0,.02,.119,.89,1.55,stone,trim,'#594e4d');
    for(let i=0;i<3;i++)archedPanel((i-1)*.43,1.7,.117,.26,.59,stone,trim,'#68797a');
    box(0,2.54,-.77,1.67,.17,1.85,trim);
    if(yale){
      for(const x of [-.68,.68])for(const z of [-1.51,-.04]){
        box(x,2.65,z,.32,.32,.32,stone);
        tube([x,2.94,z],[x,3.37,z],.22,0,'#748082',4);
      }
      tube([0,2.7,-.79],[0,4.15,-.79],.026,.018,'#8d765b',6);
      quad([0,4.12,-.79],[.61,4.035,-.79],[.58,3.76,-.79],[0,3.85,-.79],'#486282');
    }else{pitched(0,-.77,1.73,1.91,2.71,1,'#667575');}
    for(let j=0;j<6;j++){const x=(j%3-1)*3.2,z=j<3?-2.41:1.75;if(Math.abs(x)<.1&&z>0)continue;tree(x,z,.82+(j%2)*.22,'#617e65');}
    actor={p:()=>[.45,.062,1.21],s:.94,jacket:'#437987'};
  }
  function tech(id){
    island('#b9b6a5','#7c7970');
    // Cutaway studio with a working floor, two open walls and benches.
    box(0,.02,0,6.45,.25,4.48,'#d8b792');box(0,.27,-2.16,6.45,2.51,.16,'#cdb99e');
    box(-3.13,.27,-.55,.18,2.51,3.18,'#bdab99');
    for(let i=0;i<5;i++){
      box(-2.4+i*.99,.88,-2.055,.79,1.29,.07,'#567483');
      box(-2.4+i*.99,1.51,-1.997,.82,.055,.05,'#b7bca9');
    }
    for(let i=0;i<4;i++){
      const x=-1.91+(i%2)*2.29,z=-.83+Math.floor(i/2)*1.46;
      box(x,.88,z,1.68,.09,.73,'#b2845c');
      for(const a of [-1,1])box(x+a*.7,.27,z,.1,.61,.52,'#667475');
      box(x,.97,z-.02,.13,.17,.13,'#48575d');
      box(x,1.12,z-.05,.78,.47,.075,'#364c55');
      box(x,1.16,z,.68,.37,.025,'#5b9294');
      for(let j=0;j<4;j++)box(x-.22+j%2*.08,1.21+j*.057,z+.023,.13+j*.055,.018,.023,j%2?'#e3bc76':'#cae0c3');
      box(x,.985,z+.2,.55,.026,.18,'#687479');
      box(x,.55,z+.6,.41,.09,.42,'#556a6d');box(x,.55,z+.79,.41,.52,.08,'#556a6d');
    }
    if(id==='acronis'){
      for(let j=0;j<2;j++){box(2.27,.28,-1.2+j*.82,.71,1.88,.67,'#48555b');
        for(let i=0;i<8;i++){box(2.27,.46+i*.19,-.853+j*.82,.55,.12,.035,'#63757a');box(2.46,.49+i*.19,-.827+j*.82,.045,.035,.02,'#99bc85');}}
    }else if(id==='datathon'){
      box(2.14,.27,-.82,.12,1.97,.14,'#5b6262');
      box(2.15,1.29,-.77,1.59,1.12,.08,'#52656b');
      box(2.15,1.34,-.714,1.47,.99,.048,'#e1dab7');
      const nodes=[[1.63,1.68],[1.98,2.13],[2.43,1.73],[2.63,2.08]];
      for(const [a,b] of [[0,1],[1,2],[2,3],[0,2]])tube([...nodes[a],-.673],[...nodes[b],-.673],.014,.014,'#738c81',4);
      nodes.forEach(([x,y],i)=>box(x,y-.07,-.65,.14,.14,.045,i%2?'#b47f57':'#64988d'));
      person(1.75,.28,.29,.88,'#9b6157');
    }else{
      box(2.34,.87,-.92,1.23,1,.09,'#f3e5c4');
      for(let i=0;i<8;i++)box(1.91+(i%4)*.26,1.08+Math.floor(i/4)*.29,-.86,.19,.14,.035,['#d18876','#80ada0','#e4bd70'][i%3]);
      tree(2.48,1.37,.59,'#5c8b73',.27);
    }
    actor={p:()=>[1.46,.285,1.54],s:.97,jacket:id==='datathon'?'#d19759':'#648e8e'};
  }
  function teide(){
    const rings=17, segs=76, rx=4.53,rz=3.56;
    const heights=[3.05,3.27,3.15,2.75,2.39,2.09,1.75,1.53,1.32,1.14,.96,.78,.64,.55,.43,.34,.23,.15];
    function height(r,a){
      const f=Math.min(rings,r*rings),k=Math.min(rings-1,Math.floor(f));
      const ridge=.18*Math.sin(a*7+r*3)+.09*Math.sin(a*12-r*4)+.065*Math.cos(a*17+r*5);
      return mix(heights[k],heights[k+1],f-k)+ridge*Math.sin(Math.PI*r)**.61+.07*r*Math.cos(a*4+1);
    }
    const pos=(r,a,lift=0)=>[rx*r*Math.cos(a)-.45*(1-r),height(r,a)+lift,rz*r*Math.sin(a)-.4*(1-r)];
    const mats=['#b8876e','#ab7663','#966d63','#ac7b66','#a4725f','#996d60','#c38e6c'];
    for(let j=0;j<rings;j++)for(let i=0;i<segs;i++){
      const a=i*TAU/segs,b=(i+1)*TAU/segs,r=j/rings,R=(j+1)/rings;
      const p=pos(r,a),q=pos(r,b),u=pos(R,b),v=pos(R,a);
      const mat=mats[Math.min(6,Math.floor((Math.sin(a*7+r*2)+1)*1.7+(Math.cos(14*a-r*4)+1)*.92+r*1.25))];
      tri(p,q,v,tint(j<2?'#c5987e':mat,.98+rand()*.04));tri(q,u,v,tint(j<2?'#bb8d78':mat,.97+rand()*.05));
      if(j===rings-1){const low=[u[0]*.91,-.7,u[2]*.91],low2=[v[0]*.91,-.7,v[2]*.91];quad(v,u,low,low2,tint('#78574e',.9+rand()*.17),true);}
    }
    const walk=t=>{const r=.93-.831*t,a=.54+t*2.25+.32*Math.sin(t*21);return pos(r,a,.052);};
    for(let j=0;j<104;j++)tube(walk(j/104),walk((j+1)/104),.024,.024,'#e3bd8c',5);
    for(let j=0;j<69;j++){
      const r=.65+rand()*.32,a=rand()*TAU,[x,y,z]=pos(r,a);
      const v=.04+rand()*.14;
      mound(x,y-.025,z,v*1.4,v,v,['#987362','#89766b','#ac8c73'][j%3],6,2);
    }
    actor={p:t=>walk(Math.min(1,.03+.97*t)),s:.86,jacket:'#258c90'};
  }
  const cache=new Map();
  function getModel(id) {
    if(cache.has(id))return cache.get(id);
    faces=[];actor=null;seed=1995;
    if(id==='teide')teide();
    else if(id==='nyc')nyc();
    else if(['newhaven','bremen'].includes(id))academia(id);
    else if(['lille','italy','amsterdam'].includes(id))canal(id);
    else if(['acronis','insytes','datathon'].includes(id))tech(id);
    else morocco(id==='return');
    const mesh=faces, character=actor; faces=[];
    person(0,0,0,character.s,character.jacket);
    const positions=new Map();
    for(const f of mesh)for(const p of f.p){
      const key=p.map(n=>Math.round(n*5)).join(',');
      if(!positions.has(key))positions.set(key,p);
    }
    const model={mesh,character,figure:faces,points:[...positions.values()]};
    cache.set(id,model);return model;
  }
  const lamp=unit([-.44,.94,.52]),lx=unit(cross([0,1,0],lamp)),ly=cross(lamp,lx);
  const W=384, shadeMaps=new WeakMap();
  function bakeShadow(mesh){
    if(shadeMaps.has(mesh))return shadeMaps.get(mesh);
    const img=new Uint8Array(W*W), scale=W/16;
    for(const f of mesh){
      const xy=f.p.map(p=>[W/2+scale*dot(p,lx),W/2+scale*dot(p,ly),dot(p,lamp)]);
      const [a,b,c]=xy, dx0=b[0]-a[0], dx1=c[0]-a[0],dy0=b[1]-a[1],dy1=c[1]-a[1],det=dx0*dy1-dx1*dy0;
      if(Math.abs(det)<.01)continue;
      const x0=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),x1=Math.min(W-1,Math.ceil(Math.max(a[0],b[0],c[0])));
      const y0=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),y1=Math.min(W-1,Math.ceil(Math.max(a[1],b[1],c[1])));
      for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
        const X=x+.5-a[0],Y=y+.5-a[1],u=(X*dy1-Y*dx1)/det,v=(Y*dx0-X*dy0)/det;
        if(u<0||v<0||u+v>1)continue;
        const idx=y*W+x,z=a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]),dep=Math.round((z/16+.5)*255);
        if(dep>img[idx])img[idx]=dep;
      }
    }
    shadeMaps.set(mesh,img);return img;
  }
  let cv,gl,ctx,program,attrib={},uni={},gpuModel,texture,frameTex,figureBuf,figureN,meshBuf,meshN,id='morocco',model;
  const xyz=a=>a.map(v=>v.toFixed(7)).join(',');
  function shader(type,src){
    const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
    return sh;
  }
  function setupGL(){
    gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:false});
    if(!gl)return false;
    const vs=shader(gl.VERTEX_SHADER,`
      attribute vec3 pos,norm,col;
      uniform vec3 right,up,look,offset,center;
      uniform vec2 zoom;
      varying vec3 vCol,vNorm,vPos;
      void main(){
        vec3 p=pos+offset, d=p-center;
        gl_Position=vec4(dot(d,right)*zoom.x,dot(d,up)*zoom.y,-dot(d,look)/22.0,1.);
        vCol=col;vNorm=norm;vPos=p;
      }`);
    const fs=shader(gl.FRAGMENT_SHADER,`
      precision mediump float;
      varying vec3 vCol,vNorm,vPos;
      uniform sampler2D shade;
      float shadowAt(vec2 uv,float z){
        return step(z+0.0065,texture2D(shade,uv).r);
      }
      void main(){
        vec3 lamp=vec3(${xyz(lamp)}), n=normalize(vNorm);
        vec2 uv=vec2(dot(vPos,vec3(${xyz(lx)})),dot(vPos,vec3(${xyz(ly)})))/16.+.5;
        float z=dot(vPos,lamp)/16.+.5;
        float d=0.0024;
        float s=.25*(shadowAt(uv+vec2(d,d),z)+shadowAt(uv+vec2(-d,d),z)+shadowAt(uv+vec2(d,-d),z)+shadowAt(uv-vec2(d,d),z));
        float sun=max(0.,dot(n,lamp)), sky=max(0.,n.y);
        vec3 light=vec3(.74,.725,.75)+.085*sky+vec3(.28,.225,.17)*sun*(1.-s);
        light*=1.-s*.16;
        gl_FragColor=vec4(vCol*light,1.);
      }`);
    program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    for(const a of ['pos','norm','col']){attrib[a]=gl.getAttribLocation(program,a);gl.enableVertexAttribArray(attrib[a]);}
    for(const a of ['right','up','look','offset','center','zoom','shade'])uni[a]=gl.getUniformLocation(program,a);
    texture=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.uniform1i(uni.shade,0);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);return true;
  }
  function pack(mesh) {
    const data=new Float32Array(mesh.length*27);
    mesh.forEach((f,i)=>f.p.forEach((p,j)=>{const k=i*27+j*9;data.set(p,k);data.set(f.n,k+3);data.set(f.c,k+6);}));
    const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);return buf;
  }
  function bindModel(){
    if(gpuModel===model)return;
    if(meshBuf)gl.deleteBuffer(meshBuf);if(figureBuf)gl.deleteBuffer(figureBuf);
    meshBuf=pack(model.mesh);meshN=model.mesh.length*3;figureBuf=pack(model.figure);figureN=model.figure.length*3;
    frameTex=bakeShadow(model.mesh);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,W,W,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,frameTex);gpuModel=model;
  }
  function drawBuffer(buf,n,off){gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    gl.vertexAttribPointer(attrib.pos,3,gl.FLOAT,false,36,0);gl.vertexAttribPointer(attrib.norm,3,gl.FLOAT,false,36,12);gl.vertexAttribPointer(attrib.col,3,gl.FLOAT,false,36,24);
    gl.uniform3fv(uni.offset,off);gl.drawArrays(gl.TRIANGLES,0,n);
  }
  let lastFrame, pixels, zbuf;
  function cpuDraw(w,h,right,up,look,center,s,off){
    // Depth is resolved per pixel, including recessed windows and layered clothing.
    // The fallback works without GPU access and skips identical idle frames.
    const signature=[id,w,h,Math.round(s*5),...right.map(n=>Math.round(n*250)),...up.map(n=>Math.round(n*250)),...off.map(n=>Math.round(n*75))].join('/');
    if(lastFrame===signature)return;
    lastFrame=signature;
    if(!pixels||pixels.width!==w||pixels.height!==h){pixels=ctx.createImageData(w,h);zbuf=new Float32Array(w*h);}
    const bytes=pixels.data;bytes.fill(0);zbuf.fill(-Infinity);
    const shadows=bakeShadow(model.mesh);
    function paint(mesh,shift){
      for(const f of mesh){
        const verts=f.p.map(p=>{
          const world=p.map((n,k)=>n+shift[k]),rel=sub(world,center);
          return [w/2+s*dot(rel,right),h/2-s*dot(rel,up),dot(rel,look),W*(.5+dot(world,lx)/16),W*(.5+dot(world,ly)/16),255*(.5+dot(world,lamp)/16)];
        });
        const [a,b,c]=verts,dx=b[0]-a[0],dy=b[1]-a[1],ex=c[0]-a[0],ey=c[1]-a[1],det=dx*ey-dy*ex;
        if(Math.abs(det)<.01)continue;
        const x0=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),x1=Math.min(w-1,Math.ceil(Math.max(a[0],b[0],c[0])));
        const y0=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),y1=Math.min(h-1,Math.ceil(Math.max(a[1],b[1],c[1])));
        const U=b.map((n,k)=>n-a[k]),V=c.map((n,k)=>n-a[k]);
        const sky=Math.max(0,f.n[1])*.085,lit=Math.max(0,dot(f.n,lamp));
        const ambient=[.74,.725,.75],direct=[.28,.225,.17];
        const bright=f.c.map((n,k)=>255*n*(ambient[k]+sky+direct[k]*lit));
        const dark=f.c.map((n,k)=>255*n*(ambient[k]+sky)*.84);
        for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
          const X=x+.5-a[0],Y=y+.5-a[1],u=(X*ey-Y*ex)/det,v=(Y*dx-X*dy)/det;
          if(u<0||v<0||u+v>1)continue;
          const i=y*w+x,z=a[2]+u*U[2]+v*V[2];if(z<zbuf[i])continue;
          zbuf[i]=z;
          const sx=(a[3]+u*U[3]+v*V[3])|0,sy=(a[4]+u*U[4]+v*V[4])|0,sz=a[5]+u*U[5]+v*V[5];
          const fill=shadows[sy*W+sx]>sz+2?dark:bright;
          bytes[i*4]=fill[0];bytes[i*4+1]=fill[1];bytes[i*4+2]=fill[2];bytes[i*4+3]=255;
        }
      }
    }
    paint(model.mesh,[0,0,0]);paint(model.figure,off);ctx.putImageData(pixels,0,0);
  }
  function mount(canvas){
    cv=canvas;gpuModel=null;gl=null;ctx=null;meshBuf=null;figureBuf=null;
    if(!setupGL())ctx=cv.getContext('2d');
    cv.addEventListener('webglcontextlost',event=>event.preventDefault());
    cv.addEventListener('webglcontextrestored',()=>{gpuModel=null;meshBuf=null;figureBuf=null;setupGL();draw({});});
    setScene(id);
  }
  function setScene(name){id=name||'morocco';model=getModel(id);}
  function draw({time=0,yaw=0,progress=0,travel=0,reduced=false}={}){
    if(!cv||(!gl&&!ctx))return;
    const dpr=gl?Math.min(window.devicePixelRatio||1,2):Math.min(1,850/Math.max(1,cv.clientWidth)),w=Math.max(1,Math.round(cv.clientWidth*dpr)),h=Math.max(1,Math.round(cv.clientHeight*dpr));
    if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
    const v=Math.max(0,Math.min(1,travel)),theta=.54+yaw+v*.49,el=.43+v*.62;
    const right=[Math.cos(theta),0,-Math.sin(theta)],look=[Math.sin(theta)*Math.cos(el),Math.sin(el),Math.cos(theta)*Math.cos(el)],up=cross(look,right);
    let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
    for(const p of model.points){
      const x=p[0]*right[0]+p[2]*right[2],y=p[0]*up[0]+p[1]*up[1]+p[2]*up[2];
      if(x<minX)minX=x;if(x>maxX)maxX=x;if(y<minY)minY=y;if(y>maxY)maxY=y;
    }
    const s=Math.min(w*.955/(maxX-minX),h*.88/(maxY-minY))*(1-v*.7);
    const cx=(minX+maxX)/2,cy=(minY+maxY)/2;
    const center=right.map((n,k)=>n*cx+up[k]*cy);
    if(!reduced&&gl)center[1]+=.024*Math.sin(time*.7);
    const off=model.character.p(progress);
    if(gl&&!gl.isContextLost()){
      bindModel();gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform3fv(uni.right,right);gl.uniform3fv(uni.up,up);gl.uniform3fv(uni.look,look);gl.uniform3fv(uni.center,center);gl.uniform2f(uni.zoom,s*2/w,s*2/h);
      drawBuffer(meshBuf,meshN,[0,0,0]);drawBuffer(figureBuf,figureN,off);
    }else if(ctx)cpuDraw(w,h,right,up,look,center,s,off);
  }
  return {mount,setScene,draw};
})();
