/* The opening shot. Geometry, aperture and plates share one clock in seconds. */
export const shot = (() => {
  'use strict';
  const END = 3.65, CUT = 1.24, ARRIVE = 2.92;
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
    const tx=w*.602, base=y+5, tall=h*.182, tw=Math.max(12,w*.021), top=base-tall;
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
    const rise=glide(.065,.80,t), f=Math.max(w*.64,h*.82);
    const cameraY=mix(1.53,10.65,rise), cameraZ=mix(-2.2,3.1,rise);
    const horizon=h*mix(.408,.30,rise), pitch=mix(.11,.29,rise);
    const focusX=w*(w/h>1.3?.60:.50);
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
        return project([0,.019,2.52]);
      } catch {
        depthStreet = null;
      }
    }
    const fns=[];
    const face=(coords,fill,edge)=>polygon(g,coords.map(project),fill,edge);
    const rule=(coords,ink,width)=>line(g,coords.map(project),ink,width);
    const start=cameraZ+.27;
    const surface=(a,b,y,z0,z1,color)=>face([[a,y,z0],[b,y,z0],[b,y,z1],[a,y,z1]],color);
    surface(-60,60,-.12,start,34,'#483941');
    surface(-2.4,2.4,0,start,34,'#62514d');
    surface(-4.4,-2.36,.075,start,34,'#9b7e6b');surface(2.36,4.7,.075,start,34,'#c0997c');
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
    return project([0,.019,2.52]);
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
  function tile(g,w,h,t,start) {
    const lift=glide(.16,.88,t), turn=glide(.24,.89,t);
    const fly=clamp((t-.36)/1.82);
    const zoom=Math.min(w,h)*(.0165*fly**1.62 + .034*Math.max(0,fly-.52)**1.53);
    const base=Math.min(w,h)*.00075;
    const s=base+zoom+lift*.19;
    const x=mix(start[0],w*.52,lift), y=mix(start[1],h*.45,lift);
    const squash=mix(.32,1,turn), skew=mix(-.29,.008,turn);
    const switched=t>=CUT;
    const outer=gradient(g,-130,260,[[0,'#2d4b52'],[.34,'#486867'],[.55,'#304b54'],[1,'#0e2432']]);
    g.save();
    g.translate(x,y);g.rotate(mix(-.06,.025,turn));g.transform(s,0,skew*s,s*squash,0,0);
    if(switched){
      // Opaque foreground: the lens sees the destination only inside this aperture.
      g.save();g.beginPath();g.rect(-4096,-4096,8192,8192);contour(g);g.clip('evenodd');
      g.fillStyle=outer;
      g.fillRect(-4096,-4096,8192,8192);
      g.restore();
    } else {
      const surround=1+glide(.78,CUT,t)*6.8;
      g.save();g.scale(surround,surround);
      g.beginPath();rounded(g,4,68,85);g.fillStyle='#182a30';g.fill();
      g.translate(0,-5);
      g.beginPath();rounded(g,5,68,83);g.fillStyle=outer;g.fill();g.strokeStyle='#c19b70';g.lineWidth=2;g.stroke();
      for(const dx of [-1,1]) for(const dy of [-1,1]){
        for(let i=0;i<4;i++){
          const a=53+i*3,b=65+i*3;
          line(g,[[a*dx,dy*45],[a*dx,b*dy],[dx*35,b*dy]],i%2?'#82a48f':'#bd9b73',.85);
        }
      }
      g.restore();
      g.beginPath();contour(g);g.fillStyle=gradient(g,-65,130,[[0,'#97ab94'],[.31,'#587a73'],[1,'#163740']]);g.fill();
      const relief=1-glide(.56,1.16,t);
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4,b=a+Math.PI/8,sp=30*relief;
        if(sp<1)break;
        polygon(g,[[Math.cos(a)*sp,Math.sin(a)*sp],[Math.cos(b)*sp*.49,Math.sin(b)*sp*.49],[0,0]],i%2?'#d9bd87':'#abc0a3');
      }
    }
    if(t>.83) {
      // The grooves travel in from the tile edge and continue into the cabin panel.
      const fit=1-glide(.83,1.15,t);
      for(let z=0;z<5;z++){
        const gap=z*4.5+fit*(24+z*13);
        g.beginPath();rounded(g,38+gap*.58,61+gap,78+gap);
        g.strokeStyle=['#7b8985','#53666c','#29434a','#657976','#32494f'][z];
        g.lineWidth=1.65;g.stroke();
      }
    }
    // This contour, tangent and scale are identical on both sides of CUT.
    const bevel=gradient(g,-70,142,[[0,'#f9dfae'],[.31,'#c0aa8d'],[.59,'#5b635e'],[.83,'#a79176'],[1,'#e7c7a2']]);
    g.beginPath();contour(g,-8);contour(g);g.fillStyle=bevel;g.fill('evenodd');
    g.beginPath();contour(g,-8);g.strokeStyle='#263a3f';g.lineWidth=1.5;g.stroke();
    g.beginPath();contour(g);g.strokeStyle='#f7d8ac';g.lineWidth=1.05;g.stroke();
    g.restore();
  }

  function atlantic(g,w,h,t) {
    const drift=clamp((t-CUT)/1.74), horizon=h*(.39-.12*drift);
    sky(g,w,h,horizon,'atlantic');water(g,w,h,horizon,drift*2,'atlantic');
    const rng=random(18);
    for(let i=0;i<22;i++){
      const d=rng(), x=(rng()*1.4-.2)*w-drift*d*w*.21, y=horizon+(d*d)*h*.47;
      const width=(.02+d*.14)*w;
      polygon(g,[[x-width,y+4],[x-width*.62,y],[x-width*.40,y-3-d*6],[x-width*.2,y-2-d*7],[x+width*.11,y-4-d*4],[x+width*.5,y],[x+width,y+5]],'#d2d3d5ad');
    }
    const wingX=w*(.82+.24*drift);
    polygon(g,[[w+15,h*.79],[wingX-w*.48,h*.4895],[wingX-w*.45,h*.489],[wingX-w*.36,h*.525],[w+15,h*.68]],'#a9b5c3');
    polygon(g,[[w+15,h*.79],[wingX-w*.48,h*.4895],[wingX-w*.42,h*.555],[w+15,h*.83]],'#4b637d');
    line(g,[[wingX-w*.48,h*.4895],[wingX-w*.49,h*.46],[wingX-w*.46,h*.485],[wingX-w*.45,h*.489]],'#e9d0b6',2);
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
    const p=clamp((t-2.42)/.92);
    const edge=w*mix(1.12,-2.36,p), width=w*1.72;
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
    if(t<CUT){
      const start=street(g,w,h,t,useDepth);
      tile(g,w,h,t,start);
      if(t<.14){const v=.5+.4*Math.sin(idle*2.7);line(g,[[start[0]-9,start[1]-7],[start[0]+9,start[1]-8]],'rgba(255,222,167,'+v+')',1);}
    } else if(t<ARRIVE){
      atlantic(g,w,h,t);tile(g,w,h,t,[w*.52,h*.45]);
    } else harbor(g,w,h,t);
    if(t>2.42&&t<3.34)cloudPass(g,w,h,t);
    grain(g,w,h);
    g.restore();
  }
  return {draw, prepareStreet, depthReady, duration:END, cut:CUT, arrival:ARRIVE};
})();
