import { chapters, routes } from './chapters.js';
import { world } from './scenes/world.js';
import { flight } from './scenes/flight.js';
import { shot } from './scenes/rabat.js';

(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const opening = $('opening');
  const openingCanvas = $('rabatFrame');
  const openingContext = openingCanvas.getContext('2d');
  let openingStart = null, openingDrawn = -1;
  let harborArrival = false;
  let useDepthDuringFlight = false;
  function showOpening(show) {
    opening.hidden = !show;
    document.body.classList.toggle('has-opening',show);
    document.body.classList.toggle('has-harbor',harborArrival);
    if (!show) return;
    $('openingCopy').hidden = openingStart !== null || harborArrival;
    $('skipOpening').hidden = openingStart === null;
    openingDrawn = -1;
    if (!harborArrival) shot.prepareStreet().then(() => { openingDrawn = -1; });
  }
  function drawOpening(elapsed,idle) {
    const dpr = Math.min(1.75, window.devicePixelRatio || 1);
    const w=openingCanvas.clientWidth,h=openingCanvas.clientHeight;
    if(!w||!h||!openingContext) return;
    if(openingCanvas.width!==Math.round(w*dpr)||openingCanvas.height!==Math.round(h*dpr)){
      openingCanvas.width=Math.round(w*dpr);openingCanvas.height=Math.round(h*dpr);
    }
    openingContext.setTransform(dpr,0,0,dpr,0,0);
    const useDepth = openingStart === null ? shot.depthReady() : useDepthDuringFlight;
    shot.draw(openingContext,w,h,elapsed,idle,useDepth);
  }
  function focusNext() { $('next').focus({preventScroll:true}); }
  function stopOpening() {
    openingStart=null;
    harborArrival=false;
    showOpening(mode==='life'&&id==='morocco');
  }
  function landOpening() {
    openingStart=null;
    harborArrival=true;
    if(location.hash!=='#life/nyc')location.hash='#life/nyc';
    syncChapter('life','nyc');
    focusNext();
  }
  function firstFlight() {
    if(mode!=='life'||id!=='morocco'||openingStart!==null) return;
    if(reduced.matches||!openingContext){landOpening();return;}
    useDepthDuringFlight=shot.depthReady();
    openingStart=performance.now();
    showOpening(true);
    $('skipOpening').focus({preventScroll:true});
    speak('In transit to New York.');
  }
  $('takeFlight').onclick=firstFlight;
  $('skipOpening').onclick=landOpening;
  $('replayFlight').onclick=()=>{
    stopOpening();
    location.hash='#life/morocco';
    syncChapter('life','morocco');
    firstFlight();
  };
  for (const link of [$('lifeNav'), document.querySelector('header .brand')]) {
    link.addEventListener('click',()=>{if(openingStart!==null)stopOpening();});
  }
  reduced.addEventListener('change',()=>{if(reduced.matches&&openingStart!==null)landOpening();});
  let mode, id, transit, yaw = 0, targetYaw = 0, climb = 0, previousFrame = 0, dirty = true;
  let drag = null, clipUrl = '', context, gain, soundOn = false;
  const nameOf = key => chapters[key].short || chapters[key].name;
  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = x => x * x * (3 - 2 * x);
  const video = $('mediaView').querySelector('video');
  const label = (tag, text, cls) => {const node = document.createElement(tag);node.textContent = text;if(cls)node.className = cls;return node;};
  function address() {
    const [rawMode, key] = location.hash.slice(1).split('/');
    const route = rawMode === 'work' ? 'work' : 'life';
    return [route, routes[route].includes(key) ? key : routes[route][0]];
  }
  function goto(route, chapter) {
    if ($('drawer').open) $('drawer').close();
    const hash = '#' + route + '/' + chapter;
    if (location.hash !== hash) location.hash = hash;
  }
  function speak(text) { $('live').textContent = text; }
  function syncChapter(route, key) {
    mode = route; id = key; const ch = chapters[key], stops = routes[route], n = stops.indexOf(key);
    document.title = ch.name + ' · ' + (route === 'life' ? 'Personal' : 'Work') + ' · Between Places';
    document.documentElement.style.setProperty('--accent', ch.accent || '#f1ad7f');
    $('routeTitle').textContent = route === 'work' ? 'Work atlas' : 'Personal atlas';
    $('count').textContent = String(n+1).padStart(2,'0') + ' / ' + String(stops.length).padStart(2,'0');
    $('name').textContent=ch.name; $('name').classList.toggle('long', ch.name.length>=10);
    $('subtitle').textContent=ch.subtitle; $('lead').textContent=ch.lead; $('area').textContent=ch.area+'  /  '+ch.tag;
    for(const [nav,active] of [[$('lifeNav'),route==='life'],[$('workNav'),route==='work']]) {if(active)nav.setAttribute('aria-current','page');else nav.removeAttribute('aria-current');}
    $('railTitle').textContent=(route==='work'?'Work':'Personal')+' itinerary';
    $('replayFlight').hidden=!(key==='nyc'&&harborArrival);
    $('cvLink').hidden=route!=='work'; $('railStatus').textContent=stops.length+' chapters'; $('notes').textContent=route==='work'?'Open work notes':'Field notes';
    const dest = stops[n+1];
    $('next').querySelector('span').textContent = dest ? (route === 'work' ? 'Next: ' : 'To ') + nameOf(dest) : (route==='work'?'Project notes':'Explore work');
    $('rail').replaceChildren(...stops.map((s,i)=>{
      const b=label('button',s==='return'?'Homecoming':nameOf(s));b.setAttribute('aria-label',(i+1)+'. '+chapters[s].name+' · '+chapters[s].tag);
      if(s===key)b.setAttribute('aria-current','step'); b.onclick=()=>goto(route,s);return b;
    }));
    const current=$('rail').querySelector('[aria-current]');
    $('rail').scrollLeft += current.getBoundingClientRect().left - $('rail').getBoundingClientRect().left - ($('rail').clientWidth-current.clientWidth)/2;
    $('ascentTools').hidden=key!=='teide'; climb=0; $('climb').value='0'; $('climbNum').textContent='0%';
    video.pause();$('mediaView').hidden=true;targetYaw=yaw=0; world.setScene(key==='studio'?'datathon':key);dirty=true;
    $('world').setAttribute('aria-label',ch.name+' miniature, drag or use the rotate buttons to orbit.');
    showOpening(route==='life'&&(key==='morocco'||(key==='nyc'&&harborArrival)));
    speak(ch.name+'. '+ch.subtitle);
  }
  function finishTransit() {
    if(!transit)return;
    const dest=transit;transit=null;
    if(mode!==dest.route||id!==dest.to)syncChapter(dest.route,dest.to);
    $('flightLayer').hidden=true;$('flightLayer').style.opacity='';
    $('stage').style.opacity='';$('intro').style.transform='';document.body.classList.remove('in-transit');dirty=true;
    if(document.activeElement===$('land'))$('next').focus({preventScroll:true});
  }
  function navigate() {
    const [route,to]=address();
    if($('drawer').open)$('drawer').close();
    if(transit)finishTransit();
    if(route===mode&&to===id)return;
    const wasOpening=mode==='life'&&id==='morocco';
    if(openingStart!==null||harborArrival)stopOpening();
    if(!id||reduced.matches||route!==mode||wasOpening||to==='morocco'){syncChapter(route,to);return;}
    const editorial=route!==mode||id==='datathon'||to==='datathon';
    transit={from:id,to,route,start:performance.now(),swapped:false,editorial,duration:editorial?1300:Math.abs(chapters[id].lon-chapters[to].lon)>30?3950:2450};
    $('journeyLabel').textContent=chapters[id].name+'  /  '+chapters[to].name;
    $('flightLayer').querySelector('.flight-label>span').textContent=editorial?'CHANGING CHAPTER':'IN TRANSIT';
    $('flightLayer').style.opacity='0';$('flightLayer').hidden=false;
    $('land').focus({preventScroll:true}); tone(0.06);
  }
  function next() {
    if(mode==='life'&&id==='morocco'){firstFlight();return;}
    const stops=routes[mode], key=stops[stops.indexOf(id)+1];if(key)goto(mode,key);
    else location.href='./work/';
  }
  function rotate(amount){targetYaw+=amount;dirty=true;}
  $('rotateL').onclick=()=>rotate(-.36);$('rotateR').onclick=()=>rotate(.36);
  $('world').addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,yaw:targetYaw};$('world').setPointerCapture(e.pointerId);});
  $('world').addEventListener('pointermove',e=>{if(drag){targetYaw=drag.yaw+(e.clientX-drag.x)*.012;dirty=true;}});
  for(const name of ['pointerup','pointercancel','lostpointercapture'])$('world').addEventListener(name,()=>drag=null);
  $('land').onclick=finishTransit;$('next').onclick=next;
  function showDrawer() {if(!$('drawer').open)$('drawer').showModal();$('drawer').scrollTop=0;}
  function link(text,url) {const a=label('a',text,'detail-link');a.href=url;if(url.startsWith('https:')){a.target='_blank';a.rel='noopener noreferrer';}return a;}
  function workLinks(holder){holder.append(link('Read project notes','./work/'));}
  function openNotes() {
    const c=chapters[id],body=$('drawerBody');body.replaceChildren(label('div',c.area+' / '+c.artifact,'detail-kicker'),label('h2',c.title,'detail-title'),label('p',c.body,'detail-text'));
    if(id==='teide'){
      const b=label('button','Explore the ascent','detail-link');b.onclick=()=>{$('drawer').close();$('climb').focus();};body.append(b);
      body.append(label('p','The miniature is an interpretation of the terrain. The clip preview stays on your device.','caption'));
    }else if(mode==='work'){
      workLinks(body);
    }else{
      const paper=label('div','','object');paper.append(label('span','Between Places','caption'),label('strong',c.entry),label('span',c.tag+' · '+c.area,'caption'));body.append(paper);
    }
    showDrawer();
  }
  function openIndex() {
    const body=$('drawerBody');body.replaceChildren(label('div','Between Places / Contents','detail-kicker'),label('h2','Chapter index','detail-title'));
    for(const route of [mode,mode==='work'?'life':'work']){
      body.append(label('div',route==='life'?'Personal journey':'Professional journey','index-meta'));
      const list=label('div','','index-list');routes[route].forEach((s,i)=>{const ch=chapters[s],b=label('button','','index-row');b.append(label('i',String(i+1).padStart(2,'0')),label('b',ch.name),label('small',ch.tag));b.onclick=()=>goto(route,s);list.append(b);});body.append(list);
      if(route==='work')workLinks(body);
    }showDrawer();
  }
  $('openIndex').onclick=openIndex;$('notes').onclick=openNotes;$('close').onclick=()=>$('drawer').close();
  $('drawer').onclick=e=>{if(e.target===$('drawer')&&e.clientX<$('drawer').getBoundingClientRect().left)$('drawer').close();};
  function updateClip() {
    const visible=id==='teide'&&clipUrl&&climb>.65;
    $('mediaView').hidden=!visible;
    if(visible){$('mediaView').style.opacity=ease(clamp((climb-.65)/.35));if(Number.isFinite(video.duration))video.currentTime=Math.min(video.duration-.001,clamp((climb-.65)/.35)*video.duration);}
  }
  $('climb').oninput=e=>{climb=Number(e.target.value)/100;$('climbNum').textContent=e.target.value+'%';targetYaw=.95*climb;dirty=true;updateClip();};
  $('clip').onchange=e=>{const file=e.target.files[0];if(!file)return;if(clipUrl)URL.revokeObjectURL(clipUrl);clipUrl=URL.createObjectURL(file);video.src=clipUrl;video.load();};
  video.onloadedmetadata=()=>{document.querySelector('.clip-label').textContent='Change clip';speak('Clip ready. Move the ascent slider beyond 65 percent.');updateClip();};
  video.onerror=()=>{if(clipUrl)URL.revokeObjectURL(clipUrl);clipUrl='';$('mediaView').hidden=true;document.querySelector('.clip-label').textContent='Try another clip';speak('This video could not be played. Try an MP4 or WebM clip.');};
  function tone(volume){if(!soundOn||!context)return;const t=context.currentTime;gain.gain.cancelScheduledValues(t);gain.gain.setTargetAtTime(volume,t,.22);gain.gain.setTargetAtTime(.017,t+1.1,.55);}
  $('sound').onclick=async()=>{try{if(!context){context=new (window.AudioContext||window.webkitAudioContext)();gain=context.createGain();gain.gain.value=0;gain.connect(context.destination);[87.31,130.81,174.78].forEach((freq,i)=>{const osc=context.createOscillator();osc.frequency.value=freq;osc.type=i?'sine':'triangle';osc.connect(gain);osc.start();});}await context.resume();soundOn=!soundOn;gain.gain.setTargetAtTime(soundOn?.017:0,context.currentTime,.25);$('sound').setAttribute('aria-pressed',String(soundOn));$('sound').querySelector('span').textContent=soundOn?'Sound on':'Sound off';}catch{speak('Audio is unavailable in this browser.');}};
  document.addEventListener('keydown',e=>{if($('drawer').open||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,textarea'))return;
    if(openingStart!==null){if(e.key==='Escape'){e.preventDefault();landOpening();}return;}
    if(transit){if(e.key==='Escape'){e.preventDefault();finishTransit();}return;}
    if(e.key==='ArrowRight'){e.preventDefault();next();}if(e.key==='ArrowLeft'){const s=routes[mode],prev=s[s.indexOf(id)-1];if(prev){e.preventDefault();goto(mode,prev);}}
  });
  function background(){
    const c=$('contours'),w=c.clientWidth,h=c.clientHeight,ctx=c.getContext('2d');c.width=w;c.height=h;
    // Stacked open contours have a common hill field across the full stage.
    ctx.lineWidth=.8;
    for(let i=0;i<55;i++){ctx.beginPath();for(let x=-5;x<=w+7;x+=7){
      const offset=32*Math.sin(x/w*7+i*.105)+17*Math.sin(x/w*15-i*.052)+15*Math.sin(x/w*3+i*.19);
      const y=(i-8)*h/38+offset*(.45+.55*x/w);
      if(x===-5)ctx.moveTo(x,y);else ctx.lineTo(x,y);
    }ctx.strokeStyle=i%5===0?'rgba(234,216,168,.075)':'rgba(234,216,168,.042)';ctx.stroke();}
    let seed=501;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
    for(let i=0;i<w*h/220;i++){ctx.fillStyle='rgba(233,225,199,'+(rand()*.16)+')';ctx.fillRect(rand()*w,rand()*h,1,1);}
    openingDrawn=-1;dirty=true;
  }
  function frame(t){
    requestAnimationFrame(frame);if(document.hidden||t-previousFrame<32)return;previousFrame=t;
    if(!opening.hidden){
      if(openingStart!==null){
        const elapsed=Math.max(0,(t-openingStart)/1000);
        if(elapsed>=shot.duration)landOpening();else drawOpening(elapsed,t/1000);
      }else if(openingDrawn<0||(!harborArrival&&!reduced.matches&&t-openingDrawn>200)){
        drawOpening(harborArrival ? shot.duration : 0, reduced.matches ? 0 : t/1000);
        openingDrawn=t;
      }
      return;
    }
    const moving=Math.abs(yaw-targetYaw)>.0005;
    yaw=moving?yaw+(targetYaw-yaw)*.23:targetYaw;
    let travel=0;
    if(transit){
      const tr=transit,p=clamp((t-tr.start)/tr.duration);const opacity=ease(clamp(p/.23))*ease(clamp((1-p)/.25));
      $('flightLayer').style.opacity=opacity;
      if(p>.5&&!tr.swapped){syncChapter(tr.route,tr.to);tr.swapped=true;}
      travel=ease(clamp((p<.5?p:1-p)/.28));$('intro').style.transform='translateY('+(-12*travel)+'px)';
      if(!tr.editorial)flight.draw($('flight'),chapters[tr.from],chapters[tr.to],clamp((p-.11)/.77),t/1000);
      else{const c=$('flight'),ctx=c.getContext('2d');c.width=c.clientWidth;c.height=c.clientHeight;const w=c.width,h=c.height;
        ctx.fillStyle='#19211d';ctx.fillRect(0,0,w,h);for(let i=0;i<18;i++){ctx.strokeStyle='rgba(222,181,125,'+(.03+i*.005)+')';ctx.beginPath();ctx.ellipse(w/2,h*.45,Math.max(1,(i+p*3)*w*.028),Math.max(1,(i+p*3)*h*.034),-.25,0,Math.PI*2);ctx.stroke();}ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#edc398';ctx.font='italic '+Math.min(96,w*.12)+'px Georgia';ctx.fillText(chapters[p<.5?tr.from:tr.to].mark,w*.5,h*.45);}
      if(p===1)finishTransit();
    }
    if((!transit||Number($('flightLayer').style.opacity)<.999)&&(dirty||moving||transit||!reduced.matches&&t-Number(frame.lastWorld||0)>100)){
      world.draw({time:t/1000,yaw,progress:climb,travel,reduced:reduced.matches});dirty=false;frame.lastWorld=t;
    }
  }
  world.mount($('world'));syncChapter(...address());background();
  window.addEventListener('resize',background);window.addEventListener('hashchange',navigate);
  requestAnimationFrame(frame);
})();
