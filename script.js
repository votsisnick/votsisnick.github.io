// V02 — original SVG optics for Chromium; tested Canvas optics for Safari.
'use strict';
(function () {
  function initSvg(plain = false) {
// 2× optical loupe, adapted from the working standalone Safari test.

const LENS_SIZE = 252, GLASS_INSET = 7, ZOOM = 2;
const stage = document.getElementById('stage');
const original = document.getElementById('original');
const lens = document.getElementById('lens');
const zoom = document.getElementById('zoom');
const toggle = document.getElementById('toggle-loupe');
if (plain) lens.classList.add('no-distortion');
const copy = original.cloneNode(true);
copy.removeAttribute('id'); copy.setAttribute('aria-hidden','true'); copy.inert = true;
copy.querySelectorAll('a,button,[tabindex]').forEach(el => el.tabIndex = -1);
zoom.appendChild(copy);
const fine = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 761px)');
let enabled = true, suspended = false;
function size() { const b = original.getBoundingClientRect(); zoom.style.width = b.width + 'px'; zoom.style.height = b.height + 'px'; }
function hide() { lens.classList.remove('visible'); stage.classList.remove('lens-active'); }
function move(e) {
  if (!enabled || suspended || !fine.matches || e.pointerType === 'touch' || e.target.closest('.keyboard-control')) { hide(); return; }
  const r = original.getBoundingClientRect(), radius = LENS_SIZE / 2, glassRadius = radius - GLASS_INSET - 1;
  lens.style.transform = `translate3d(${e.clientX-radius}px,${e.clientY-radius}px,0)`;
  zoom.style.transform = `translate3d(${glassRadius-(e.clientX-r.left)*ZOOM}px,${glassRadius-(e.clientY-r.top)*ZOOM}px,0) scale(${ZOOM})`;
  lens.classList.add('visible'); stage.classList.add('lens-active');
}
size();
if (typeof ResizeObserver !== 'undefined') new ResizeObserver(size).observe(original);
window.addEventListener('resize', () => { size(); hide(); });
stage.addEventListener('pointermove', move);
stage.addEventListener('pointerleave', () => { hide(); suspended = false; });
stage.addEventListener('pointercancel', hide);
window.addEventListener('blur', hide);
window.addEventListener('scroll', hide, {passive:true});
stage.addEventListener('focusin', hide);
window.addEventListener('keydown', e => { if(e.key === 'Escape') { suspended = true; hide(); } });
toggle.addEventListener('click', () => { enabled = !enabled; suspended = false; hide(); toggle.setAttribute('aria-pressed',String(enabled)); toggle.textContent = enabled ? 'Turn magnifier off' : 'Turn magnifier on'; });

  }
  function initCanvas() {


// Independent test: same displacement map, evaluated in a 2D canvas rather than an SVG filter.
const stage=document.querySelector('#stage'), original=document.querySelector('#original');
const lens=document.querySelector('#lens');
const distortion=lens.querySelector('.lens-distortion');
const zoomLayer=document.querySelector('#zoom');
const canvas=document.createElement('canvas');
canvas.id='optics';
zoomLayer.hidden=true;
distortion.appendChild(canvas);
lens.classList.add('canvas-optics');
const toggle=document.querySelector('#toggle-loupe');
const diameter=252, inner=236, zoom=2;
const fine=matchMedia('(hover:hover) and (pointer:fine) and (min-width:761px)');
const dpr=Math.min(2,Math.max(1,window.devicePixelRatio||1));
const N=Math.round(inner*dpr), ratio=N/inner, padding=Math.ceil(85*ratio)+2, S=N+padding*2;
canvas.width=canvas.height=N;
const out=canvas.getContext('2d',{alpha:false});
const source=document.createElement('canvas'); source.width=source.height=S;
const ctx=source.getContext('2d',{alpha:false,willReadFrequently:true});
if (!out || !ctx) throw new Error('Canvas 2D unavailable');
const output=out.createImageData(N,N);
const ix=new Int32Array(N*N*3), fx=new Float32Array(N*N*3), fy=new Float32Array(N*N*3);
const map=new Image(); let ready=false, enabled=true, suspended=false, frame=0, latest=null, scene=null, plain=false;
function fallback(err){
 if(plain)return;
 console.warn('Optical canvas unavailable; using plain 2× magnification.',err);
 plain=true;ready=true;canvas.hidden=true;zoomLayer.hidden=false;
 const copy=original.cloneNode(true);copy.removeAttribute('id');copy.setAttribute('aria-hidden','true');copy.inert=true;
 copy.querySelectorAll('a,button,[tabindex]').forEach(el=>el.tabIndex=-1);zoomLayer.appendChild(copy);
 lens.classList.remove('canvas-optics');lens.classList.add('no-distortion');
}
function buildMap(){
 const m=document.createElement('canvas'); m.width=m.height=N;
 const mc=m.getContext('2d',{willReadFrequently:true}); mc.drawImage(map,0,0,N,N);
 const pixels=mc.getImageData(0,0,N,N).data, scales=[166,160,154];
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   const i=y*N+x, dx=pixels[i*4]/255-.5,dy=pixels[i*4+1]/255-.5;
   for(let c=0;c<3;c++){
     const a=x+padding+dx*scales[c]*ratio, b=y+padding+dy*scales[c]*ratio;
     const u=Math.floor(a),v=Math.floor(b), j=i*3+c;
     ix[j]=(v*S+u)*4+c;fx[j]=a-u;fy[j]=b-v;
   }
 }
 ready=true;
}
map.onload=()=>{try{buildMap();}catch(err){fallback(err);}};map.onerror=()=>fallback('Distortion map could not load');
map.src=document.querySelector('#fisheye-filter feImage').getAttribute('href');
function measure(){
 const root=original.getBoundingClientRect(), bio=original.querySelector('.bio'), css=getComputedStyle(bio);
 // Obtain the browser's actual character positions so line wrapping matches HTML.
 const t=bio.firstChild, range=document.createRange(), glyphs=[];
 // Browser baseline probe (zero-height inline box, removed immediately).
 const probe=document.createElement('span');probe.style.cssText='display:inline-block;width:0;height:0;padding:0;margin:0;vertical-align:baseline;';
 bio.prepend(probe);const baseline=probe.getBoundingClientRect().top;probe.remove();
 let firstTop=null;
 for(let i=0;i<t.length;i++){
  range.setStart(t,i);range.setEnd(t,i+1);const b=range.getBoundingClientRect();
  if(firstTop===null)firstTop=b.top;
  if(b.width>0)glyphs.push({text:t.data[i],x:b.left-root.left,y:baseline-root.top+b.top-firstTop});
 }
 // Render the original navigation's actual glyph positions into Safari's optical scene.
 // Font, size, weight and tracking are the same as the desktop biography.
 for(const link of original.querySelectorAll('.navigation a')) {
  const t=link.firstChild;
  if(!t || t.nodeType!==Node.TEXT_NODE)continue;
  const probe=document.createElement('span');
  probe.style.cssText='display:inline-block;width:0;height:0;padding:0;margin:0;vertical-align:baseline;';
  link.prepend(probe);const baseline=probe.getBoundingClientRect().top;probe.remove();
  let firstTop=null;
  for(let i=0;i<t.length;i++){
   range.setStart(t,i);range.setEnd(t,i+1);const b=range.getBoundingClientRect();
   if(firstTop===null)firstTop=b.top;
   if(b.width>0)glyphs.push({text:t.data[i],x:b.left-root.left,y:baseline-root.top+b.top-firstTop});
  }
 }
 const images=[...original.querySelectorAll('.artwork img')].map(img=>{
   const b=img.getBoundingClientRect(), w=img.naturalWidth,h=img.naturalHeight;
   if(!w||!h)return null;const s=Math.min(b.width/w,b.height/h), dw=w*s,dh=h*s;
   return {img,x:b.left-root.left+(b.width-dw)/2,y:b.top-root.top+(b.height-dh)/2,w:dw,h:dh};
 }).filter(Boolean);
 scene={root, glyphs, images, font:`${css.fontStyle} ${css.fontWeight} ${css.fontSize} ${css.fontFamily}`,color:css.color};
}
function render(x,y){
 if(plain){
  const r=original.getBoundingClientRect(), g=inner/2;
  zoomLayer.style.width=r.width+'px';zoomLayer.style.height=r.height+'px';
  zoomLayer.style.transform=`translate3d(${g-(x-r.left)*zoom}px,${g-(y-r.top)*zoom}px,0) scale(${zoom})`;
  lens.style.transform=`translate3d(${x-diameter/2}px,${y-diameter/2}px,0)`;
  lens.classList.add('visible');stage.classList.add('lens-active');return;
 }
 if(!scene)measure();const {root,glyphs,images,font,color}=scene;
 const px=x-root.left,py=y-root.top,k=ratio*zoom;
 ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#fff';ctx.fillRect(0,0,S,S);
 ctx.setTransform(k,0,0,k,S/2-px*k,S/2-py*k);
 const half=S/(2*k);
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 for(const a of images)if(a.x+a.w>=px-half&&a.x<=px+half&&a.y+a.h>=py-half&&a.y<=py+half)ctx.drawImage(a.img,a.x,a.y,a.w,a.h);
 ctx.font=font;ctx.textBaseline='alphabetic';ctx.fillStyle=color;
 for(const g of glyphs)if(g.x>=px-half-15&&g.x<=px+half&&g.y>=py-half&&g.y<=py+half+15)ctx.fillText(g.text,g.x,g.y);
 const data=ctx.getImageData(0,0,S,S).data, dst=output.data, stride=S*4;
 // Sample each RGB channel independently with bilinear interpolation. All pixels are opaque;
 // the circular clip is applied only AFTER warping, so transparent edge samples cannot create a blue seam.
 for(let i=0,j=0,p=0;i<N*N;i++,p+=4){
  for(let c=0;c<3;c++,j++){
   const b=ix[j],u=fx[j],v=fy[j];
   const a=data[b]+(data[b+4]-data[b])*u, d=data[b+stride]+(data[b+stride+4]-data[b+stride])*u;
   dst[p+c]=a+(d-a)*v;
  }dst[p+3]=255;
 }
 out.putImageData(output,0,0);
 lens.style.transform=`translate3d(${x-diameter/2}px,${y-diameter/2}px,0)`;
 lens.classList.add('visible');stage.classList.add('lens-active');
}
function hide(){latest=null;if(frame)cancelAnimationFrame(frame);frame=0;lens.classList.remove('visible');stage.classList.remove('lens-active');}
function schedule(e){
 if(!ready||!enabled||suspended||!fine.matches||e.pointerType==='touch'||e.target.closest('.keyboard-control')){hide();return;}
 latest={x:e.clientX,y:e.clientY};if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(latest){try{render(latest.x,latest.y);}catch(err){hide();fallback(err);}}});
}
function refresh(){scene=null;hide();}
window.addEventListener('resize',refresh);window.addEventListener('load',refresh);window.addEventListener('scroll',refresh,{passive:true});
if(document.fonts)document.fonts.ready.then(refresh);
if(window.ResizeObserver)new ResizeObserver(refresh).observe(original);
stage.addEventListener('pointermove',schedule);stage.addEventListener('pointerleave',()=>{hide();suspended=false;});stage.addEventListener('pointercancel',hide);window.addEventListener('blur',hide);stage.addEventListener('focusin',hide);
window.addEventListener('keydown',e=>{if(e.key==='Escape'){suspended=true;hide();}});
toggle.addEventListener('click',()=>{enabled=!enabled;suspended=false;hide();toggle.setAttribute('aria-pressed',String(enabled));toggle.textContent=enabled?'Turn magnifier off':'Turn magnifier on';});

  }
  const ua = navigator.userAgent;
  const safari = /AppleWebKit/i.test(ua) && !/Chrome|Chromium|CriOS|Edg|OPR|FxiOS|Android/i.test(ua);
  if (safari) {
    try { initCanvas(); } catch (error) {
      console.warn('Canvas initialization failed; using plain magnification.', error);
      const lens = document.getElementById('lens');
      lens.classList.remove('canvas-optics');
      lens.querySelector('#optics')?.remove();
      document.getElementById('zoom').hidden = false;
      initSvg(true);
    }
  } else { initSvg(); }
})();
