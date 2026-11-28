{
const $=id=>document.getElementById(id);
const cv=$('cv'),ctx=cv.getContext('2d');
const EMOJI="'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji'";
const ids=['textA','wrapOn','wrapW','text','font','weight','custom','size','lh','ls','color','align','strokeOn','strokeC','strokeW','shadowOn','tShOn','tShC','tShA','tShB','tShY','pillOn','pillC','pillA','pad','rad','ratio','bgMode','guides','fname'];
let pos={x:.5,y:.45},still=null,dragging=null,downloads=null;

try{const s=JSON.parse(localStorage.getItem('hg-title')||'null');if(s){ids.forEach(k=>{if(k in s.v){const el=$(k);el.type==='checkbox'?el.checked=s.v[k]:el.value=s.v[k]}});if(s.pos)pos=s.pos}}catch(e){}
const remember=()=>{try{const v={};ids.forEach(k=>{const el=$(k);v[k]=el.type==='checkbox'?el.checked:el.value});localStorage.setItem('hg-title',JSON.stringify({v,pos}))}catch(e){}};

const dims=()=>$('ratio').value.split('x').map(Number);
const family=()=>$('font').value==='__custom'?($('custom').value.trim()||'sans-serif'):$('font').value;
const fontStr=()=>`${$('weight').value} ${+$('size').value}px "${family()}", ${EMOJI}, sans-serif`;

function layout(c){
  c.font=fontStr();
  try{c.letterSpacing=(+$('ls').value)+'px'}catch(e){}
  const maxW=dims()[0]*(+$('wrapW').value/100);
  const lines=[];
  $('text').value.split('\n').forEach(par=>{
    if(!$('wrapOn').checked){lines.push(par);return}
    const words=par.split(/ +/);let cur='';
    words.forEach(wd=>{
      const t=cur?cur+' '+wd:wd;
      if(cur&&c.measureText(t).width>maxW){lines.push(cur);cur=wd}else cur=t;
    });
    lines.push(cur);
  });
  const size=+$('size').value,lh=size*+$('lh').value;
  const widths=lines.map(l=>c.measureText(l).width);
  const w=Math.max(0,...widths),h=lh*lines.length;
  return {lines,widths,w,h,lh,size};
}

function drawTitle(c,W,H){
  const L=layout(c),pad=+$('pad').value,al=$('align').value;
  const cx=pos.x*W,cy=pos.y*H;
  const bx=cx-L.w/2,by=cy-L.h/2;
  if($('pillOn').checked&&$('text').value.trim()){
    c.save();c.globalAlpha=+$('pillA').value/100;c.fillStyle=$('pillC').value;
    if($('shadowOn').checked){c.shadowColor='rgba(0,0,0,.25)';c.shadowBlur=24;c.shadowOffsetY=6}
    c.beginPath();c.roundRect(bx-pad,by-pad*.8,L.w+pad*2,L.h+pad*1.6,+$('rad').value);c.fill();c.restore();
  }
  // text goes on its own layer so its opacity is independent of the pill and the outline doesn't show through the fill
  const lay=document.createElement('canvas');lay.width=W;lay.height=H;
  const t=lay.getContext('2d');t.font=c.font;try{t.letterSpacing=c.letterSpacing}catch(e){}
  t.textBaseline='middle';t.textAlign=al;
  const tx=al==='center'?cx:al==='left'?bx:bx+L.w;
  L.lines.forEach((ln,i)=>{
    const y=by+L.lh*i+L.lh/2;
    t.save();
    if($('tShOn').checked){const h=$('tShC').value,a=+$('tShA').value/100;t.shadowColor=`rgba(${parseInt(h.slice(1,3),16)},${parseInt(h.slice(3,5),16)},${parseInt(h.slice(5,7),16)},${a})`;t.shadowBlur=+$('tShB').value;t.shadowOffsetY=+$('tShY').value}
    if($('strokeOn').checked){t.lineJoin='round';t.lineWidth=+$('strokeW').value*2;t.strokeStyle=$('strokeC').value;t.strokeText(ln,tx,y);t.shadowColor='transparent'}
    t.fillStyle=$('color').value;t.fillText(ln,tx,y);t.restore();
  });
  c.save();c.globalAlpha=+$('textA').value/100;c.drawImage(lay,0,0);c.restore();
  return {x:bx-pad,y:by-pad,w:L.w+pad*2,h:L.h+pad*2};
}

function render(){
  const [W,H]=dims();
  $('frame').style.setProperty('--ar',`${W}/${H}`);
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  ctx.clearRect(0,0,W,H);
  const m=$('bgMode').value;
  if(m==='dark'){ctx.fillStyle='#202320';ctx.fillRect(0,0,W,H)}
  if(m==='img'&&still){const sw=still.videoWidth||still.width,sh=still.videoHeight||still.height;
    if(sw&&sh){const s=Math.max(W/sw,H/sh),iw=sw*s,ih=sh*s;ctx.drawImage(still,(W-iw)/2,(H-ih)/2,iw,ih)}}
  if($('guides').checked&&H/W>1.5){
    // Meta 9:16 guidance: top 14%, bottom 35%, sides 6%; right widened to 120px for the button column
    const T=Math.round(H*.14),B=Math.round(H*.35),Lm=Math.round(W*.06),R=120;
    ctx.save();ctx.fillStyle='rgba(220,40,60,.12)';
    ctx.fillRect(0,0,W,T);ctx.fillRect(0,H-B,W,B);ctx.fillRect(0,T,Lm,H-T-B);ctx.fillRect(W-R,T,R,H-T-B);
    ctx.setLineDash([14,10]);ctx.strokeStyle='rgba(220,40,60,.6)';ctx.lineWidth=3;ctx.strokeRect(Lm,T,W-Lm-R,H-T-B);
    ctx.setLineDash([]);ctx.strokeStyle='rgba(40,120,220,.45)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(W/2,0);ctx.lineTo(W/2,H);ctx.stroke();
    ctx.restore();
  }
  drawTitle(ctx,W,H);
  $('textAVal').textContent=$('textA').value+'%';
  $('pillAVal').textContent=$('pillA').value+'%';
  $('wrapVal').textContent=$('wrapW').value+'%';
  $('wrapLbl').hidden=!$('wrapOn').checked;
  $('customWrap').hidden=$('font').value!=='__custom';
  $('strokeSub').hidden=!$('strokeOn').checked;
  $('tShSub').hidden=!$('tShOn').checked;
  $('tShAVal').textContent=$('tShA').value+'%';
  $('pillSub').hidden=!$('pillOn').checked;
  syncSeg();
}

const rerender=()=>{remember();document.fonts.load(fontStr(),$('text').value||'A').then(render,render)};
ids.forEach(k=>$(k).addEventListener('input',rerender));
document.fonts.ready.then(rerender);

$('bgMode').addEventListener('change',()=>{if($('bgMode').value==='img'&&!still)$('still').click()});
$('pick').addEventListener('click',()=>$('still').click());
let raf=0;
const loop=()=>{render();raf=(still&&still.tagName==='VIDEO'&&!still.paused)?requestAnimationFrame(loop):0};
function loadMedia(f){
  if(!f)return;
  if(still&&still.tagName==='VIDEO'){still.pause();URL.revokeObjectURL(still.src)}
  const url=URL.createObjectURL(f);
  if(f.type.startsWith('video/')){
    const v=document.createElement('video');v.muted=true;v.loop=true;v.playsInline=true;v.src=url;
    v.addEventListener('loadeddata',()=>{still=v;$('bgMode').value='img';$('play').hidden=false;$('play').textContent='Pause clip';v.play().then(()=>{if(!raf)loop()},()=>render());render()});
    v.addEventListener('error',()=>say('This browser can’t play that clip. Try an MP4 (H.264), or load a still instead.'));
  }else{
    const im=new Image();im.onload=()=>{still=im;$('bgMode').value='img';$('play').hidden=true;render()};im.src=url;
  }
}
$('still').addEventListener('change',e=>loadMedia(e.target.files[0]));
$('play').addEventListener('click',()=>{if(!still||still.tagName!=='VIDEO')return;
  if(still.paused){still.play().then(()=>{if(!raf)loop()});$('play').textContent='Pause clip'}else{still.pause();$('play').textContent='Play clip'}});
const fr=$('stage');
fr.addEventListener('dragover',e=>{e.preventDefault()});
fr.addEventListener('drop',e=>{e.preventDefault();loadMedia(e.dataTransfer.files[0])});

const pt=e=>{const r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height}};
cv.addEventListener('pointerdown',e=>{const p=pt(e);dragging={dx:pos.x-p.x,dy:pos.y-p.y};cv.setPointerCapture(e.pointerId);cv.classList.add('drag')});
cv.addEventListener('pointermove',e=>{if(!dragging)return;const p=pt(e);pos={x:Math.min(1,Math.max(0,p.x+dragging.dx)),y:Math.min(1,Math.max(0,p.y+dragging.dy))};render()});
const end=()=>{dragging=null;cv.classList.remove('drag');remember()};
cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
cv.addEventListener('keydown',e=>{const s=e.shiftKey?.05:.01,k={ArrowUp:[0,-s],ArrowDown:[0,s],ArrowLeft:[-s,0],ArrowRight:[s,0]}[e.key];if(k){e.preventDefault();pos={x:pos.x+k[0],y:pos.y+k[1]};render()}});
cv.tabIndex=0;

function exportBlob(){
  const [W,H]=dims(),o=document.createElement('canvas');o.width=W;o.height=H;
  drawTitle(o.getContext('2d'),W,H);
  return new Promise(r=>o.toBlob(r,'image/png'));
}
const say=t=>{$('msg').textContent=t};
const name=()=>($('fname').value.trim().replace(/[^\w\- ]+/g,'')||'title')+'.png';

$('save').addEventListener('click',async()=>{
  const blob=await exportBlob();
  if(downloads){
    try{await downloads.save({filename:name(),data:blob});say('Saved '+name());return}
    catch(e){try{await downloads.save({filename:name(),data:new Uint8Array(await blob.arrayBuffer())});say('Saved '+name());return}catch(e2){say('Save was declined or blocked. Try Copy image instead.');return}}
  }
  try{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name();document.body.appendChild(a);a.click();a.remove();say('Downloaded '+name())}
  catch(e){say('This view blocks downloads. Use Copy image, or open the page in its own tab.')}
});
$('copy').addEventListener('click',async()=>{
  try{const blob=await exportBlob();await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);say('Copied a transparent PNG to the clipboard.')}
  catch(e){say('Clipboard image copy was refused here. Use Export PNG.')}
});

(async()=>{try{if(window.claude&&claude.use)downloads=await claude.use('downloads')}catch(e){downloads=null}})();

// segmented controls stand in for the hidden selects (ratio, bgMode, align), which keep their ids so saved settings still load
function syncSeg(){document.querySelectorAll('.seg[data-for]').forEach(g=>{const v=$(g.dataset.for).value;g.querySelectorAll('input').forEach(r=>{r.checked=r.value===v})})}
document.querySelectorAll('.seg[data-for]').forEach(g=>g.addEventListener('change',e=>{const s=$(g.dataset.for);s.value=e.target.value;s.dispatchEvent(new Event('input'));s.dispatchEvent(new Event('change'))}));
syncSeg();

// align the title's visible box (pill, or text plus outline) to the frame: IG safe zone on 9:16, 6% margins otherwise
function alignTo(where){
  const [W,H]=dims(),L=layout(ctx),pill=$('pillOn').checked,pad=+$('pad').value;
  const st=$('strokeOn').checked?+$('strokeW').value:0;
  const hw=L.w/2+(pill?pad:st),hh=L.h/2+(pill?pad*.8:st);
  const tall=H/W>1.5;
  const m=tall?{l:Math.round(W*.06),r:120,t:Math.round(H*.14),b:Math.round(H*.35)}:{l:W*.06,r:W*.06,t:H*.06,b:H*.06};
  const x={left:m.l+hw,hcenter:W/2,right:W-m.r-hw}[where],y={top:m.t+hh,vcenter:H/2,bottom:H-m.b-hh}[where];
  pos={x:x!==undefined?x/W:pos.x,y:y!==undefined?y/H:pos.y};render();remember();
}
document.querySelectorAll('[data-align]').forEach(b=>b.addEventListener('click',()=>alignTo(b.dataset.align)));
}