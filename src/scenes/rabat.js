/* The opening shot. Geometry, aperture and plates share one clock in seconds. */
export const shot = (() => {
  'use strict';
  const END = 4.65, CUT = 1.88, ARRIVE = 3.92;
  const CLOUD_IN = 3.40, CLOUD_OUT = 4.40;
  const clamp = n => Math.max(0, Math.min(1, n));
  const mix = (a,b,t) => a+(b-a)*t;
  function glide(a,b,t){const x=clamp((t-a)/(b-a));return x*x*(3-2*x);}
  function random(seed){return () => ((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);}
  function polygon(g, points, fill, stroke) {
    g.beginPath();
    points.forEach(([x,y],i) => i ? g.lineTo(x,y) : g.moveTo(x,y));
    g.closePath();g.fillStyle=fill;g.fill();
    if(stroke){g.strokeStyle=stroke;g.stroke();}
  }
  function line(g,points,color,width=1) {
    g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
    g.strokeStyle=color;g.lineWidth=width;g.stroke();
  }
  function gradient(g,y,h,colors) {
    const paint=g.createLinearGradient(0,y,0,y+h);
    colors.forEach(([stop,color])=>paint.addColorStop(stop,color));return paint;
  }
  function sky(g,w,h,horizon,kind) {
    const day=kind==='rabat';
    const colors=day?[[0,'#1c344b'],[.47,'#777e8d'],[.78,'#e3a58a'],[1,'#ffcb94']]:
      [[0,'#152c49'],[.43,'#42698b'],[.82,'#a6b0bd'],[1,'#e5c4a4']];
    g.fillStyle=gradient(g,0,Math.max(1,horizon),colors);g.fillRect(0,0,w,h);
    const x=w*(day?.72:.82), y=horizon*(day?.66:.68), radius=Math.min(w,h)*.36;
    const glow=g.createRadialGradient(x,y,0,x,y,radius);
    glow.addColorStop(0, day?'#ffd297':'#f9d6a8');glow.addColorStop(.12,day?'#eeb680a8':'#ebc8a07a');glow.addColorStop(1,'#e4b58700');
    g.fillStyle=glow;g.fillRect(0,0,w,h);
    g.fillStyle=day?'#ffdab1':'#ffe6c4';g.beginPath();g.arc(x,y,Math.max(4,w*.013),0,Math.PI*2);g.fill();
    const rng=random(day?91:87);
    for(let i=0;i<36;i++){
      const left=rng()*w-w*.1, top=(.2+rng()*.69)*horizon, length=w*(.04+rng()*.34);
      line(g,[[left,top],[left+length*.66,top-1.6],[left+length,top+1]],day?'#f5ba9b2c':'#fbdcba28',.5+rng()*1.4);
    }
  }
  function water(g,w,h,y,shift,day) {
    g.fillStyle=gradient(g,y,Math.max(h-y,1),[[0,day?'#7c8683':'#697e9d'],[.24,day?'#537476':'#3e688c'],[1,day?'#20343b':'#102944']]);
    g.fillRect(0,y,w,h-y);
    const rng=random(12);
    for(let i=0;i<200;i++){
      const depth=rng()**1.9, yy=y+depth*(h-y);
      const x=((rng()*w-shift*(.08+depth)*120)%w+w)%w, length=(3+rng()*w*.12)*(.13+depth);
      const palette=day?['#e1ab8259','#9ebebe43','#18353866']:['#e8c1a14a','#7197bd60','#19304a60'];
      line(g,[[x,yy],[x+length,yy-.2]],palette[i%3],.55+depth);
    }
  }
  function farBank(g,w,h,y) {
    const r=random(320);
    polygon(g,[[0,y],[w*.16,y-3],[w*.31,y+4],[w*.56,y+2],[w*.76,y-1],[w,y-4],[w,y+12],[0,y+11]],'#364649');
    for(let i=0;i<53;i++){
      const x=i*w/51, hh=(.009+.029*r())*h, ww=(.011+.028*r())*w;
      g.fillStyle=['#a17a6a','#806b63','#626566','#b59c82'][i%4];
      g.fillRect(x,y-hh,ww,hh);
      if(i%4===2){g.fillStyle='#ffcb8f88';g.fillRect(x+ww*.22,y-hh*.65,Math.max(.7,ww*.1),1.2);}
    }
    const tx=w*.641, base=y+5, tall=h*.198, tw=Math.max(11,w*.017), top=base-tall;
    polygon(g,[[tx-tw*.6,base],[tx-tw*.32,top+8],[tx-tw*.11,top+2],[tx+tw*.13,top],[tx+tw*.42,top+5],[tx+tw*.51,base]],'#403d46');
    polygon(g,[[tx-tw*.43,base],[tx-tw*.21,top+5],[tx+tw*.13,top],[tx+tw*.24,base]],'#94858a');
    polygon(g,[[tx+.4,base],[tx+tw*.08,top+1],[tx+tw*.13,top],[tx+tw*.34,base]],'#b99686');
    for(let i=1;i<26;i++){
      const a=i/26, z=mix(top+5,base,a), width=mix(tw*.39,tw*.8,a);
      line(g,[[tx-width*.54,z],[tx+width*.48,z-1]],i%4?'#31394470':'#f3bc9473',.65);
    }
    line(g,[[tx+tw*.13,top],[tx+tw*.25,base]],'#ffe0b0',.85);
    g.fillStyle='#ffe2ad';g.fillRect(tx+tw*.13-.7,top-.9,1.3,1.3);
    const bridgeY=y+8;
    line(g,[[w*.04,bridgeY],[w*.45,bridgeY-3]],'#c6a48b',1.4);
    for(let i=1;i<=5;i++){const x=w*(.04+i*.065);line(g,[[x,bridgeY-2],[x,bridgeY+7]],'#625853',1.3);}
  }

  // Street coordinates are in metres, with positive z pointing along the avenue.
  const buildings=[
    [-1,3.8,2.4,6.6,4.7,'#c29c7b','#81675b'],[1,5.1,1.6,6.7,5.1,'#d7ad8b','#a57969'],
    [-1,4.1,9.0,6.3,5.45,'#e2cbac','#9d8b7b'],[1,4.5,8.36,5.8,5.6,'#d2b193','#865e55'],
    [-1,4.25,15.3,7.7,5.8,'#b67d65','#825b56'],[1,4.35,14.18,7.6,4.6,'#c5ad90','#8d7e6a'],
    [-1,4.75,23,9,5.2,'#a69b83','#756f6b'],[1,4.85,21.8,10.3,4.7,'#c2b19a','#817b74']
  ];
  let depthStreet;
  let streetLoading;
  function prepareStreet() {
    streetLoading ??= import('./rabat-street.js')
      .then(({ createStreet }) => { depthStreet = createStreet(buildings); })
      .catch(() => { depthStreet = null; });
    return streetLoading;
  }
  function depthReady() { return Boolean(depthStreet?.available()); }

  function street(g,w,h,t,useDepth) {
    const rise=glide(.23,1.22,t), f=Math.max(w*.63,h*.81);
    const cameraY=mix(.62,10.65,rise), cameraZ=mix(.11,2.85,rise);
    const horizon=h*mix(.42,.32,rise), pitch=mix(.18,.29,rise);
    const focusX=w*mix(w/h>1.3?.59:.51,w/h>1.3?.57:.47,rise);
    sky(g,w,h,horizon,'rabat');
    const bankY=horizon + h*mix(.11,-.086,rise);
    water(g,w,h,bankY+6,rise,'rabat');farBank(g,w,h,bankY);
    const project=([x,y,z])=>{
      const relativeY=y-cameraY, relativeZ=z-cameraZ;
      const depth=Math.max(.08,relativeZ*Math.cos(pitch)-relativeY*Math.sin(pitch));
      return [focusX+f*x/depth,horizon-f*(relativeY*Math.cos(pitch)+relativeZ*Math.sin(pitch))/depth];
    };
    if (useDepth && depthReady()) {
      try {
        depthStreet.draw(g,w,h,{ cameraY, cameraZ, pitch, horizon, focusX, f },rise);
        return project([.105,.019,1.14]);
      } catch {
        depthStreet = null;
      }
    }
    const fns=[];
    const face=(coords,fill,edge)=>polygon(g,coords.map(project),fill,edge);
    const rule=(coords,ink,width)=>line(g,coords.map(project),ink,width);
    const start=cameraZ+.27;
    const surface=(a,b,y,z0,z1,color)=>face([[a,y,z0],[b,y,z0],[b,y,z1],[a,y,z1]],color);
    surface(-60,60,-.12,start,34,'#5d554b');
    surface(-2.4,2.4,0,start,34,'#71685c');
    surface(-4.4,-2.36,.075,start,34,'#a18b72');surface(2.36,4.7,.075,start,34,'#bc9c7f');
    for(let z=32;z>start+.6;z-=.88){
      for(const [a,b,y] of [[-4.4,-2.36,.074],[-2.35,2.35,.001],[2.36,4.7,.074]]){
        const c=z%2<1?'#e4b29255':'#362e3e52';
        const rng=random(Math.round(z*100)+Math.round(a*13));
        for(let x=a;x<b-.18;x+=.17+rng()*.52){
          const spread=Math.min(.09+rng()*.62,b-x);
          if(rng()<.45)surface(x,x+spread,y+.003,z,z+.10+rng()*.56,rng()>.57?'#f2c39412':'#1f28391e');
        }
        rule([[a,y,z],[b,y,z]],c,.7);
      }
    }
    for(const x of [-4.3,-3.72,-3.03,-2.4,-1.62,-.80,0,.8,1.62,2.4,3.03,3.72,4.4]){
      rule([[x,Math.abs(x)>2.35?.079:.003,34],[x,Math.abs(x)>2.35?.079:.003,start]],'#292f385c',1);
    }
    for(const [side,d,z,len,ht] of buildings){
      if(side>0||z+len<start)continue;
      const a=Math.max(start,z), b=z+len, x=-d;
      face([[x,.013,a],[x,.013,b],[x+ht*.95,.013,b-1.6],[x+ht*.95,.013,Math.max(start,a-1.6)]],'#342d3066');
    }
    const gravel=random(95);
    for(let i=0;i<165;i++){
      const z=5+gravel()**2*16,x=(gravel()-.5)*8.8;
      if(z<=start)continue;
      const y=Math.abs(x)>2.38?.085:.018, span=.025+gravel()*.17;
      face([[x,y,z],[x+span,y,z+.03],[x+span*.84,y,z+.09],[x-.03,y,z+.07]],i%2?'#39373535':'#c3b29434');
    }
    for(const side of [-1,1]){
      const x=side*2.39;
      rule([[x,.08,34],[x,.08,start]],side>0?'#ead0a4':'#c6a38f',1.5);
      for(let z=9;z<33;z+=7){fns.push([z,()=>{
        if(z<start+.5)return;
        rule([[x,0,z],[x,2.7,z],[x-side*.43,2.71,z]],'#26383d',2.4);
        const [u,v]=project([x-side*.42,2.68,z]);
        g.fillStyle='#f0bd85';g.fillRect(u-2,v,4,2);
      }]);}
    }
    // A low parapet gives the rise a real occluder. Its top drops below the river at the crane apex.
    face([[-16,0,34],[16,0,34],[16,2.1,34],[-16,2.1,34]],'#54484a');
    rule([[-16,2.1,34],[16,2.1,34]],'#b48c77',2);
    for(const [side,d,z,len,ht,light,shade] of buildings){
      fns.push([z,()=>{
        if(z+len<=start)return;
        const x=side*d, outer=side*(d+5), near=Math.max(start,z), end=z+len;
        const wall=(low,high,a=near,b=end,c=light,x0=x)=>face([[x0,low,a],[x0,low,b],[x0,high,b],[x0,high,a]],c);
        if(z>start)face([[x,0,z],[outer,0,z],[outer,ht,z],[x,ht,z]],shade);
        face([[x,ht,near],[outer,ht,near],[outer,ht,end],[x,ht,end]],'#e2bb94');wall(0,ht);
        wall(0,.35,near,end,shade);wall(1.7,1.78,near,end,'#f2d9b6');wall(ht-.21,ht-.09,near,end,'#e8bb98');
        for(let a=z+.42;a<end-.65;a+=1.36){
          if(a<start)continue;
          for(let level=2.28;level<ht-.62;level+=1.14){
            wall(level-.04,level+.78,a-.048,a+.83,'#f0cfad');
            wall(level,level+.72,a,a+.77,'#323741');
            wall(level+.061,level+.65,a+.055,a+.71,'#647177');
            const blink=(Math.round(a+level)%4===0);
            wall(level+.083,level+.59,a+.13,a+.34,blink?'#dca475':'#3a505e');
            wall(level+.13,level+.57,a+.45,a+.64,'#3b4e56');
            wall(level+.28,level+.33,a,a+.77,'#d9b095');
            face([[x,level-.12,a-.10],[x-side*.39,level-.12,a-.10],[x-side*.39,level-.12,a+.9],[x,level-.12,a+.9]],'#574e50');
            const railX=x-side*.38;
            rule([[railX,level-.1,a-.1],[railX,level+.21,a-.1],[railX,level+.21,a+.9],[railX,level-.1,a+.9]],'#263638',1);
            for(let s=.07;s<.87;s+=.2)rule([[railX,level-.1,a+s],[railX,level+.22,a+s]],'#293938b0',.65);
          }
          wall(.24,1.56,a,a+.82,side>0?'#304448':'#3d4746');
          wall(.62,1.46,a+.1,a+.71,Math.round(a)%3===0?'#dca678':'#637776');
          const q=x-side*.58;
          face([[x,1.65,a-.1],[x,1.65,a+.92],[q,1.42,a+.92],[q,1.42,a-.1]],side>0?'#a45648':'#426466');
          for(let stripe=0;stripe<4;stripe++){
            const dz=a+stripe*.24;rule([[x,1.65,dz],[q,1.42,dz]],'#ead3a38f',1.3);
          }
        }
      }]);
    }
    for(const [x,z,height] of [[-3.2,7,3.1],[3.57,13,3.8],[-3.14,22,3.35],[3.57,29,3.1]]){
      fns.push([z,()=>{
        if(z<=start)return;
        const root=project([x,0,z]), top=project([x-.20,height,z]);
        line(g,[root,top],'#514942',Math.max(1,f*.043/(z-cameraZ)));
        const rng=random(Math.round(z));
        for(let i=0;i<9;i++){
          const a=i*Math.PI*2/9, dx=Math.cos(a), dz=Math.sin(a), span=.48+rng()*.5;
          const p=project([x-.2+dx*span,height+.17,z+dz*span]), q=project([x-.2+dx*span*1.35,height-.32-rng()*.18,z+dz*span]);
          polygon(g,[top,[p[0],p[1]-2],q,[p[0]+1.5,p[1]+4]],i%2?'#3b5958':'#5f735e');
        }
      }]);
    }
    fns.sort((a,b)=>b[0]-a[0]).forEach(([,draw])=>draw());
    return project([.105,.019,1.14]);
  }

  function rounded(g,r,hw,hh) {
    const k=.5522848*r;
    g.moveTo(-hw+r,-hh);g.lineTo(hw-r,-hh);
    g.bezierCurveTo(hw-r+k,-hh,hw,-hh+r-k,hw,-hh+r);g.lineTo(hw,hh-r);
    g.bezierCurveTo(hw,hh-r+k,hw-r+k,hh,hw-r,hh);g.lineTo(-hw+r,hh);
    g.bezierCurveTo(-hw+r-k,hh,-hw,hh-r+k,-hw,hh-r);g.lineTo(-hw,-hh+r);
    g.bezierCurveTo(-hw,-hh+r-k,-hw+r-k,-hh,-hw+r,-hh);g.closePath();
  }
  function contour(g,inset=0) {rounded(g,31-inset*.70,49-inset,65-inset);}
  // The ceramic rim and the window share one coordinate system. Only the
  // surface behind the aperture changes at CUT. The paint chip rides the rim.
  function framePose(w,h,t,start) {
    const turn=glide(.27,1.52,t), lift=glide(.06,1.37,t);
    const travel=clamp((t-.72)/2.30);
    const unit=Math.min(w,h);
    const dolly=unit*(.0095*travel**1.8 + .030*Math.max(0,travel-.55)**1.5);
    return {
      x:mix(start[0],w*.537,lift) + Math.sin(t*1.52)*lift*w*.018,
      y:mix(Math.min(start[1],h*.79),h*.488,lift) - glide(1.5,2.95,t)*h*.037,
      scale:unit*.00148+dolly,
      vertical:mix(.43,1,turn),
      shear:mix(-.42,-.01,turn),
      roll:mix(-.12,.065,turn)-.035*glide(1.7,3,t)
    };
  }
  function windowSpace(g,pose) {
    const {x,y,scale,vertical,shear,roll}=pose;
    g.translate(x,y);
    g.rotate(roll);
    g.transform(scale,0,shear*scale,scale*vertical,0,0);
  }
  function mark(g) {
    // A small chipped cobalt stroke on the upper-right shoulder of the rim.
    polygon(g,[[37,-58],[41,-59.2],[48,-51],[46.9,-46.8],[43.9,-47.7],[38.8,-53.6]],'#1b48a2');
    line(g,[[37.7,-57.7],[41,-58.1],[47.6,-51.1]],'#7ba9fa',.65);
    polygon(g,[[43.4,-51.2],[45.5,-50.7],[46.5,-48.7],[44.9,-49]],'#a98464');
  }
  function wear(g,metal) {
    const rng=random(8901);
    for(let i=0;i<1350;i++){
      const x=rng()*500-250,y=rng()*500-250,u=rng();
      g.fillStyle=u<.3?'#1f22252b':u<.79?'#fcddad28':'#a4784b34';
      const n=metal?2.2+rng()*30:.18+rng()*1.7;
      g.fillRect(x,y,n,metal?.17:.15+rng()*.50);
    }
  }
  function tile(g,w,h,t,start) {
    const pose=framePose(w,h,t,start), opened=t>=CUT;
    g.save();
    windowSpace(g,pose);
    const cabin=glide(1.77,2.67,t);
    const panelWidth=mix(61,w/pose.scale+110,cabin);
    const panelHeight=mix(79,h/pose.scale+110,cabin);
    const edge=gradient(g,-100,200,[[0,'#a89277'],[.35,'#766453'],[.56,'#424647'],[.76,'#3c4445'],[1,'#686459']]);
    // The panel grows along its own silhouette while both worlds remain visible.
    g.save();
    g.beginPath();rounded(g,9,panelWidth+2,panelHeight+3);
    if(opened)contour(g);
    g.clip(opened?'evenodd':'nonzero');
    g.fillStyle=edge;
    g.fillRect(-panelWidth-3,-panelHeight-4,2*panelWidth+6,2*panelHeight+8);
    wear(g,true);
    g.beginPath();rounded(g,10,panelWidth,panelHeight);g.strokeStyle='#e7c7a682';g.lineWidth=.85;g.stroke();
    if(t>1.38){
      g.save();
      g.globalAlpha=glide(1.38,1.66,t);
      g.beginPath();contour(g,-13);g.strokeStyle='#292f31';g.lineWidth=1.35;g.stroke();
      g.beginPath();contour(g,-14.5);g.strokeStyle='#ddc9aa93';g.lineWidth=.6;g.stroke();
      for(const [x,y] of [[-54,-59],[54,-59],[-53,61],[53,61]]){
        g.fillStyle='#594d41';g.beginPath();g.arc(x,y,1.9,0,Math.PI*2);g.fill();
        line(g,[[x-1,y+.5],[x+1,y-.5]],'#202729',.52);
      }
      g.restore();
    }
    g.restore();

    if(opened){
      // Render the new plate through the exact rounded aperture in screen space.
      g.save();g.beginPath();contour(g);g.clip();
      const p=pose;
      g.transform(1/p.scale,0,-p.shear/(p.scale*p.vertical),1/(p.scale*p.vertical),0,0);
      g.rotate(-p.roll);
      g.translate(-p.x,-p.y);
      atlantic(g,w,h,t);
      g.restore();
    }else{
      g.save();
      g.beginPath();contour(g);g.clip();
      g.fillStyle=gradient(g,-70,140,[[0,'#a8b2a3'],[.31,'#808b7a'],[.75,'#5b635b'],[1,'#384647']]);
      g.fillRect(-50,-66,100,132);wear(g,false);
      // A streak of reflected sky brings out the uneven glaze at grazing angles.
      g.rotate(-.53);
      const glint=gradient(g,-8,45,[[0,'#ffffd800'],[.28,'#fff3d476'],[.37,'#fffae7ad'],[.49,'#ecd9b325'],[1,'#dcd7ad00']]);
      g.fillStyle=glint;g.fillRect(-100,-8,200,45);
      g.restore();
    }
    const bevel=gradient(g,-69,140,[[0,'#e7d4b8'],[.18,'#c7af91'],[.44,'#e0c49f'],[.48,'#98816c'],[.79,'#857567'],[.93,'#c1a78a'],[1,'#8e7c6d']]);
    g.beginPath();contour(g,-8);contour(g);g.fillStyle=bevel;g.fill('evenodd');
    g.save();g.beginPath();contour(g,-8);contour(g);g.clip('evenodd');
    wear(g,false);
    line(g,[[-47,41],[-38,53],[-29,58]],'#f6e5c7bd',.72);
    line(g,[[47,-44],[50,-36],[50,-20]],'#e9d8bd9e',.70);
    mark(g);
    g.restore();

    g.beginPath();contour(g,-8);g.strokeStyle='#292a27';g.lineWidth=1.06;g.stroke();
    g.beginPath();contour(g);g.strokeStyle='#faf0d093';g.lineWidth=.75;g.stroke();
    g.beginPath();contour(g,2.1);g.strokeStyle='#20272a9e';g.lineWidth=2;g.stroke();
    g.restore();
  }

  function atlantic(g,w,h,t) {
    const drift=clamp((t-CUT)/1.74), horizon=h*(.39-.12*drift);
    sky(g,w,h,horizon,'atlantic');water(g,w,h,horizon,drift*2,'atlantic');
    const rng=random(18);
    for(let i=0;i<34;i++){
      const d=rng(), x=(rng()*1.4-.2)*w-drift*d*w*.21, y=horizon+(d*d)*h*.47;
      const span=(.02+d*.14)*w, height=2.3+d*4.9;
      const light=g.createRadialGradient(x-span*.08,y-height*.14,0,x,y,span);
      light.addColorStop(0,'#e1d8cca9');light.addColorStop(.58,'#b8c5c41f');light.addColorStop(1,'#ced4d800');
      g.fillStyle=light;g.beginPath();g.ellipse(x,y,span,height,-.026,0,Math.PI*2);g.fill();
    }
    const tx=w*(.34+.24*drift), ty=h*.4895;
    const steel=gradient(g,ty,h*.3,[[0,'#c0c5c3'],[.11,'#89969f'],[.35,'#b0b8b8'],[.59,'#777f88'],[1,'#3f505e']]);
    polygon(g,[[w+15,h*.79],[tx,ty],[tx+w*.026,ty-h*.002],[tx+w*.121,h*.525],[w+15,h*.68]],steel);
    polygon(g,[[w+15,h*.79],[tx,ty],[tx+w*.061,h*.548],[w+15,h*.83]],'#44586c');
    line(g,[[tx,ty],[tx+w*.12,h*.526],[w+12,h*.686]],'#e4cfc198',1);
    line(g,[[tx+w*.11,h*.526],[tx+w*.12,h*.55],[w+15,h*.78]],'#4d637b6b',.8);
    line(g,[[tx+w*.22,h*.555],[tx+w*.231,h*.589]],'#5a6773',.9);
    polygon(g,[[tx,ty],[tx-w*.014,h*.454],[tx+w*.017,h*.477],[tx+w*.027,ty-h*.002]],'#a8b2b5');
    line(g,[[tx,ty],[tx-w*.014,h*.454]],'#f7dfb3',1.2);
  }
  function harbor(g,w,h,t) {
    const a=glide(ARRIVE,END,t), y=h*mix(.65,.62,a);
    sky(g,w,h,y,'atlantic');water(g,w,h,y,a*.35,false);
    const r=random(330), u=w*.5, van=w*.005*a;
    for(let layer=0;layer<3;layer++){
      const step=w*(.018+layer*.008);
      for(let i=0;i<1/step*w;i++){
        const x=step*i-van, hh=h*(.017+r()*(.09+layer*.009)), ww=step*(.6+r()*.34);
        const shade=['#5f7185','#344d64','#263c54'][layer], b=y+layer*7;
        g.fillStyle=shade;g.fillRect(x,b-hh,ww,b-hh<0?b:hh);
        if(layer===2&&i%3===0){g.fillStyle='#c3ae99aa';for(let j=3;j<hh-3;j+=6)g.fillRect(x+2,b-hh+j,1,1.6);}
      }
    }
    const mainX=u-w*.042-van, base=y+13, top=y-h*.25, ww=w*.044;
    polygon(g,[[mainX-ww*.63,base],[mainX-ww*.43,top+12],[mainX+ww*.36,top+12],[mainX+ww*.68,base]],'#263a51');
    polygon(g,[[mainX,base],[mainX+ww*.1,top+12],[mainX+ww*.36,top+12],[mainX+ww*.68,base]],'#60798e');
    line(g,[[mainX+ww*.11,top-h*.09],[mainX+ww*.11,top+12]],'#435b71',1.5);
    line(g,[[0,y+22],[w*.2,y+20],[w*.56,y+22],[w,y+21]],'#b3a493',1.1);
  }
  function cloudPass(g,w,h,t) {
    const p=clamp((t-CLOUD_IN)/(CLOUD_OUT-CLOUD_IN));
    const edge=w*mix(1.12,-2.36,p), width=w*1.94;
    const wave=n=>w*(.075*Math.sin(n*.27)+.032*Math.sin(n*.75));
    const steps=48;
    g.beginPath();
    for(let i=0;i<=steps;i++) {
      const y=h*i/steps,x=edge+wave(i);
      if(i===0)g.moveTo(x,y);else g.lineTo(x,y);
    }
    for(let i=steps;i>=0;i--)g.lineTo(edge+width+wave(i+15),h*i/steps);
    g.closePath();
    g.fillStyle=gradient(g,0,h,[[0,'#c7cdd0'],[.43,'#e1d6cb'],[1,'#9bafbf']]);
    g.fill();g.save();g.clip();
    const rng=random(914);
    for(let n=0;n<34;n++){
      const row=n%14, cy=h*(row/13-.01)+(rng()-.5)*h*.07;
      const rx=w*(.24+rng()*.23), ry=h*(.045+rng()*.12), x=edge+width*rng();
      const light=g.createRadialGradient(x,cy,0,x,cy,Math.max(rx,ry)*1.12);
      light.addColorStop(0,['#f5e1cd','#e5e3db','#dce2e0','#bbcbd3'][n%4]);
      light.addColorStop(1,['#d7c8bb00','#c6d0d500','#b4c5d000','#a4bac800'][n%4]);
      g.fillStyle=light;g.beginPath();g.ellipse(x,cy,rx,ry,.09,0,Math.PI*2);g.fill();
    }
    g.restore();
  }
  function grain(g,w,h) {
    const rng=random(793);
    for(let i=0;i<950;i++){
      g.fillStyle=i%3?'#ffe9c426':'#081c2e38';
      const size=rng()<.08?1.5:.65;g.fillRect(rng()*w,rng()*h,size,size);
    }
  }
  function draw(g,w,h,t=0,idle=0,useDepth=false) {
    g.save();
    if(t<3.12){
      const start=t<2.66 ? street(g,w,h,Math.min(t,1.64),useDepth) : [w*.537,h*.488];
      if(t>=2.66)atlantic(g,w,h,t);
      tile(g,w,h,t,start);
    }else if(t<ARRIVE){
      atlantic(g,w,h,t);
    }else harbor(g,w,h,t);
    if(t>CLOUD_IN&&t<CLOUD_OUT)cloudPass(g,w,h,t);
    grain(g,w,h);
    g.restore();
  }
  return {draw, prepareStreet, depthReady, duration:END, cut:CUT, arrival:ARRIVE};
})();
