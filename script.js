// ── HELPERS ───────────────────────────────────────────
const PI = Math.PI;
const R4 = v => isFinite(v) ? +(Math.round(v*10000)/10000) : (v>0?'+∞':'-∞');

// ── CANVAS BASE ───────────────────────────────────────
function setupCanvas(id, H) {
  const c = document.getElementById(id); if(!c) return null;
  const ctx = c.getContext('2d');
  const W = c.offsetWidth || 880; c.width = W; c.height = H;
  return {ctx, W, H};
}

function drawBase(ctx, W, H, xmin, xmax, ymin, ymax, pad) {
  const gW=W-pad.l-pad.r, gH=H-pad.t-pad.b;
  const toX=x=>pad.l+(x-xmin)/(xmax-xmin)*gW;
  const toY=y=>pad.t+gH-(y-ymin)/(ymax-ymin)*gH;
  ctx.clearRect(0,0,W,H);
  ctx.fillStyle='#0a1e34'; ctx.fillRect(0,0,W,H);
  // blueprint grid
  ctx.strokeStyle='rgba(15,42,72,0.9)'; ctx.lineWidth=0.7;
  for(let gx=Math.ceil(xmin);gx<=Math.floor(xmax);gx++){
    const x=toX(gx); ctx.beginPath();ctx.moveTo(x,pad.t);ctx.lineTo(x,pad.t+gH);ctx.stroke();
    if(gx!==0){ctx.fillStyle='#2c4860';ctx.font='9px JetBrains Mono,monospace';ctx.fillText(gx,x-4,pad.t+gH+12);}
  }
  for(let gy=Math.ceil(ymin);gy<=Math.floor(ymax);gy++){
    const y=toY(gy); ctx.beginPath();ctx.moveTo(pad.l,y);ctx.lineTo(pad.l+gW,y);ctx.stroke();
    if(gy!==0){ctx.fillStyle='#2c4860';ctx.font='9px JetBrains Mono,monospace';ctx.fillText(gy,2,y+3);}
  }
  if(ymin<0&&ymax>0){const y0=toY(0);ctx.strokeStyle='rgba(245,200,66,0.15)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(pad.l,y0);ctx.lineTo(pad.l+gW,y0);ctx.stroke();}
  if(xmin<0&&xmax>0){const x0=toX(0);ctx.strokeStyle='rgba(245,200,66,0.15)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x0,pad.t);ctx.lineTo(x0,pad.t+gH);ctx.stroke();}
  return {toX,toY,gW,gH};
}

function drawCurveC(ctx,pts,toX,toY,col,lw=2){
  ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.beginPath();let pen=true;
  pts.forEach(p=>{if(!p){pen=true;return;}const px=toX(p.x),py=toY(p.y);pen?ctx.moveTo(px,py):ctx.lineTo(px,py);pen=false;});
  ctx.stroke();
}

function sample(f,a,b,N,clip=30){
  const pts=[];
  for(let i=0;i<=N;i++){
    const x=a+i/N*(b-a);
    try{const y=f(x);pts.push(isFinite(y)&&Math.abs(y)<clip?{x,y}:null);}catch{pts.push(null);}
  }
  return pts;
}

// ── ED1 GRAPH ────────────────────────────────────────
function drawED1(){
  const g=setupCanvas('canvas-ed1',300);if(!g)return;
  const {ctx,W,H}=g;
  const a=+document.getElementById('ed1-a').value;
  const y0=+document.getElementById('ed1-y0').value;
  const fam=document.getElementById('ed1-fam').checked;
  document.getElementById('ed1-a-v').textContent=a.toFixed(1);

  const xmin=-2,xmax=4,pad={l:45,r:20,t:15,b:30};
  const yRange=Math.max(4,Math.abs(y0)*2.5);
  const ymin=-yRange,ymax=yRange;
  const {toX,toY}=drawBase(ctx,W,H,xmin,xmax,ymin,ymax,pad);

  // Family (multiple C values)
  if(fam){
    const Cvals=[-3,-2,-1,-0.5,0.5,1,2,3].filter(c=>c!==0);
    Cvals.forEach(C=>{
      const pts=sample(x=>C*Math.exp(a*x),xmin,xmax,W*2,yRange);
      drawCurveC(ctx,pts,toX,toY,'rgba(38,212,192,0.18)',1);
    });
  }

  // Solution through (0, y0)
  const C=y0;
  const pts=sample(x=>C*Math.exp(a*x),xmin,xmax,W*2,yRange);
  drawCurveC(ctx,pts,toX,toY,'#f5c842',2.2);

  // Particular solution y=0
  const y0line=toY(0);
  ctx.strokeStyle='rgba(240,80,96,0.4)';ctx.lineWidth=1;ctx.setLineDash([4,3]);
  ctx.beginPath();ctx.moveTo(pad.l,y0line);ctx.lineTo(pad.l+W-pad.l-pad.r,y0line);ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle='#f5c842';ctx.font='bold 10px JetBrains Mono,monospace';
  ctx.fillText(`y = ${R4(C)}·e^(${a}x)`,pad.l+4,pad.t+14);
  ctx.fillStyle='rgba(38,212,192,0.6)';
  if(fam)ctx.fillText('Famille Ce^(ax)',pad.l+4,pad.t+28);
}
window.addEventListener('resize',drawED1);
setTimeout(drawED1,100);

// ── ED2 GRAPH ────────────────────────────────────────
function drawED2(){
  const g=setupCanvas('canvas-ed2',300);if(!g)return;
  const {ctx,W,H}=g;
  const a=+document.getElementById('ed2-a').value;
  const b=+document.getElementById('ed2-b').value;
  const y0=+document.getElementById('ed2-y0').value;
  document.getElementById('ed2-a-v').textContent=a.toFixed(1);
  document.getElementById('ed2-b-v').textContent=b.toFixed(1);

  const xmin=-1,xmax=5,pad={l:45,r:20,t:15,b:30};
  const ystar= a!==0 ? -b/a : 0;
  const yRange=Math.max(5,Math.abs(y0-ystar)*2+2);
  const ymin=ystar-yRange,ymax=ystar+yRange;
  const {toX,toY}=drawBase(ctx,W,H,xmin,xmax,ymin,ymax,pad);

  // Asymptote y*
  if(a!==0){
    const yas=toY(ystar);
    ctx.strokeStyle='rgba(240,80,96,0.5)';ctx.lineWidth=1.2;ctx.setLineDash([5,3]);
    ctx.beginPath();ctx.moveTo(pad.l,yas);ctx.lineTo(W-pad.r,yas);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle='#f05060';ctx.font='10px JetBrains Mono,monospace';
    ctx.fillText(`y* = ${R4(ystar)}`,W-pad.r-60,yas-4);
  }

  // Family
  const Cvals=[-3,-2,-1,1,2,3];
  Cvals.forEach(C=>{
    const pts=sample(x=>a!==0?C*Math.exp(a*x)+ystar:b*x+C,xmin,xmax,W*2,yRange+Math.abs(ystar));
    drawCurveC(ctx,pts,toX,toY,'rgba(38,212,192,0.15)',1);
  });

  // Solution through (0, y0)
  const C=a!==0?(y0-ystar):y0;
  const pts=sample(x=>a!==0?C*Math.exp(a*x)+ystar:b*x+y0,xmin,xmax,W*2,yRange+Math.abs(ystar));
  drawCurveC(ctx,pts,toX,toY,'#f5c842',2.2);

  ctx.fillStyle='#f5c842';ctx.font='bold 10px JetBrains Mono,monospace';
  const label=a!==0?`y = ${R4(C)}·e^(${a}x) + ${R4(ystar)}`:`y = ${b}x + ${y0}`;
  ctx.fillText(label,pad.l+4,pad.t+14);
}
window.addEventListener('resize',drawED2);
setTimeout(drawED2,110);

// ── CHAMP DE VECTEURS ────────────────────────────────
function drawChamp(){
  const g=setupCanvas('canvas-champ',360);if(!g)return;
  const {ctx,W,H}=g;
  const eq=document.getElementById('cv-eq').value;
  const a=+document.getElementById('cv-a').value;
  const b=+document.getElementById('cv-b').value;
  const xmin=-4,xmax=4,ymin=-4,ymax=4;
  const pad={l:35,r:15,t:15,b:25};
  const {toX,toY,gW,gH}=drawBase(ctx,W,H,xmin,xmax,ymin,ymax,pad);

  // slope function
  const slope=(x,y)=>{
    switch(eq){
      case 'ay':  return a*y;
      case 'ayb': return a*y+b;
      case 'x':   return x;
      case 'y2':  return y*y;
      case 'xy':  return x*y;
      default:    return 0;
    }
  };

  // Draw slope field
  const nx=18,ny=14;
  const dx=(xmax-xmin)/nx, dy=(ymax-ymin)/ny;
  const segLen=Math.min(gW/nx,gH/ny)*0.42;

  for(let i=0;i<=nx;i++){
    for(let j=0;j<=ny;j++){
      const x=xmin+i*dx, y=ymax-j*dy;
      let m=slope(x,y);
      if(!isFinite(m)||Math.abs(m)>20) continue;
      const angle=Math.atan(m);
      const px=toX(x), py=toY(y);
      const dx2=Math.cos(angle)*segLen/2, dy2=Math.sin(angle)*segLen/2;
      const mag=Math.min(1,Math.abs(m)/4);
      ctx.strokeStyle=`rgba(38,212,192,${0.25+mag*0.45})`;
      ctx.lineWidth=1.1;
      ctx.beginPath();ctx.moveTo(px-dx2,py+dy2);ctx.lineTo(px+dx2,py-dy2);ctx.stroke();
      // arrowhead
      const tip={x:px+dx2,y:py-dy2};
      const perp=Math.atan2(dy2,-dx2);
      ctx.fillStyle=`rgba(38,212,192,${0.3+mag*0.4})`;
      ctx.beginPath();
      ctx.moveTo(tip.x,tip.y);
      ctx.lineTo(tip.x-4*Math.cos(perp-0.4),tip.y-4*Math.sin(perp-0.4));
      ctx.lineTo(tip.x-4*Math.cos(perp+0.4),tip.y-4*Math.sin(perp+0.4));
      ctx.fill();
    }
  }

  // Draw particular solution based on eq
  const Cvals=[-2,-1,0,1,2];
  Cvals.forEach(C=>{
    let f;
    switch(eq){
      case 'ay':  f=x=>C*Math.exp(a*x); break;
      case 'ayb': { const ys=a!==0?-b/a:0; f=x=>a!==0?C*Math.exp(a*x)+ys:b*x+C; break; }
      case 'x':   f=x=>x*x/2+C; break;
      case 'y2':
      case 'xy':  f=null; break;
    }
    if(f){
      const pts=sample(f,xmin,xmax,W*2,4);
      drawCurveC(ctx,pts,toX,toY,'rgba(245,200,66,0.55)',1.5);
    }
  });

  // Labels
  ctx.fillStyle='#f5c842';ctx.font='bold 10px JetBrains Mono,monospace';
  const eqLabel={ay:`y' = ${a}·y`,ayb:`y' = ${a}·y + ${b}`,x:`y' = x`,y2:`y' = y²`,xy:`y' = x·y`};
  ctx.fillText(eqLabel[eq]||'',pad.l+4,pad.t+14);
}
window.addEventListener('resize',drawChamp);
setTimeout(drawChamp,120);

// ── MODEL GRAPH ──────────────────────────────────────
function drawModel(){
  const g=setupCanvas('canvas-model',280);if(!g)return;
  const {ctx,W,H}=g;
  const sel=document.getElementById('mod-sel').value;
  const p=+document.getElementById('mod-param').value;
  document.getElementById('mod-pv').textContent=p.toFixed(2);

  const pad={l:50,r:20,t:15,b:30};
  let f,label,xmax2=10,ymax2=110,ymin2=0;

  switch(sel){
    case 'radio':
      f=t=>100*Math.exp(-p*t);
      label=`N(t)=100·e^(-${p}t)  λ=${p}  T₁/₂=${R4(Math.log(2)/p)}`;
      xmax2=Math.max(10,2*Math.log(2)/p*5); ymax2=110; ymin2=0; break;
    case 'refroid':
      f=t=>20+(80)*Math.exp(-p*t);
      label=`T(t)=20+80·e^(-${p}t)  k=${p}`;
      xmax2=Math.max(10,5/p); ymax2=105; ymin2=15; break;
    case 'croiss':
      f=t=>Math.exp(p*t);
      label=`y(t)=e^(${p}t)  a=${p}`;
      xmax2=Math.max(4,Math.log(50)/p); ymax2=50; ymin2=0; break;
    case 'interet':
      f=t=>1000*Math.exp(p*t);
      label=`C(t)=1000·e^(${p}t)  r=${p}`;
      xmax2=Math.max(4,Math.log(4)/p); ymax2=4500; ymin2=0; break;
  }
  const {toX,toY}=drawBase(ctx,W,H,0,xmax2,ymin2,ymax2,pad);
  const pts=sample(f,0,xmax2,W*2,ymax2*1.1);
  drawCurveC(ctx,pts,toX,toY,'#f5c842',2.4);

  // Half-life marker for radioactivity
  if(sel==='radio'){
    const T12=Math.log(2)/p;
    const xh=toX(T12),yh=toY(50);
    ctx.strokeStyle='rgba(240,80,96,0.5)';ctx.lineWidth=1;ctx.setLineDash([4,3]);
    ctx.beginPath();ctx.moveTo(xh,toY(0));ctx.lineTo(xh,yh);ctx.stroke();
    ctx.beginPath();ctx.moveTo(pad.l,yh);ctx.lineTo(xh,yh);ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle='#f05060';ctx.font='10px JetBrains Mono,monospace';
    ctx.fillText(`T₁/₂=${R4(T12)}`,xh+4,toY(0)+pad.t-5);
  }
  // Asymptote for cooling
  if(sel==='refroid'){
    const yas=toY(20);
    ctx.strokeStyle='rgba(38,212,192,0.4)';ctx.lineWidth=1;ctx.setLineDash([4,3]);
    ctx.beginPath();ctx.moveTo(pad.l,yas);ctx.lineTo(W-pad.r,yas);ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.fillStyle='#f5c842';ctx.font='bold 10px JetBrains Mono,monospace';
  ctx.fillText(label,pad.l+2,pad.t+14);
}
window.addEventListener('resize',drawModel);
setTimeout(drawModel,130);

// ── CALCULATEURS ─────────────────────────────────────
const PRIM_DATA={
  p2x3:  {F:x=>x*x+3*x, label:'F(x) = x² + 3x + C',  name:'2x+3'},
  x2:    {F:x=>x*x*x/3, label:'F(x) = x³/3 + C',      name:'x²'},
  cosx:  {F:x=>Math.sin(x),  label:'F(x) = sin(x) + C', name:'cos(x)'},
  sinx:  {F:x=>-Math.cos(x), label:'F(x) = -cos(x) + C',name:'sin(x)'},
  ex:    {F:x=>Math.exp(x),  label:'F(x) = eˣ + C',     name:'eˣ'},
  inv_x: {F:x=>x>0?Math.log(x):NaN, label:'F(x) = ln(x) + C', name:'1/x'},
  sqrt:  {F:x=>x>0?2*Math.sqrt(x):NaN, label:'F(x) = 2√x + C', name:'1/√x'},
  xn3:   {F:x=>(2*x+1)**4/8, label:'F(x) = (2x+1)⁴/8 + C', name:'(2x+1)³'},
};
function calcPrimitive(){
  const key=document.getElementById('prim-func').value;
  const x0=+document.getElementById('prim-x0').value;
  const y0=+document.getElementById('prim-y0').value;
  const d=PRIM_DATA[key];if(!d){return;}
  const el=document.getElementById('prim-res');
  try{
    const Fx0=d.F(x0);
    const C=y0-Fx0;
    const evalAt=[x0,x0+1,x0+2].map(x=>`F(${R4(x)})=${R4(d.F(x)+C)}`).join('  ');
    el.textContent=`f(x) = ${d.name}\n${d.label}\nCondition F(${x0}) = ${y0} → C = ${R4(C)}\nSolution : F(x) + C${C>=0?'+':'-'}${Math.abs(R4(C))}\n${evalAt}`;
  }catch{el.textContent='Valeur hors domaine';}
}
calcPrimitive();

const COMP_DATA={
  ueu:{
    examples:[
      {f:'2x·e^(x²)',prim:"e^(x²)",u:'x²',up:'2x'},
      {f:'cos(x)·e^(sin x)',prim:"e^(sin x)",u:'sin x',up:'cos x'},
      {f:'e^x · e^(eˣ)',prim:"e^(eˣ)",u:'eˣ',up:"eˣ"},
    ]
  },
  uou:{
    examples:[
      {f:'2x/(x²+1)',prim:"ln(x²+1)",u:'x²+1',up:'2x'},
      {f:'cos x/sin x',prim:"ln|sin x|",u:'sin x',up:'cos x'},
      {f:"e^x/(e^x+1)",prim:"ln(eˣ+1)",u:'eˣ+1',up:'eˣ'},
    ]
  },
  uun:{
    examples:[
      {f:'3x²(x³+1)⁴',prim:"(x³+1)⁵/5",u:'x³+1',up:'3x²'},
      {f:'2x(x²+1)³',prim:"(x²+1)⁴/4",u:'x²+1',up:'2x'},
      {f:'cos x·sin²x',prim:"sin³x/3",u:'sin x',up:'cos x'},
    ]
  },
  usqrt:{
    examples:[
      {f:'x/√(x²+1)',prim:"√(x²+1)",u:'x²+1',up:'2x → f = (1/2)·u′/√u'},
      {f:"e^x/√(e^x-1)",prim:"2√(eˣ-1)",u:'eˣ-1',up:"eˣ → f=u'/(2√u)"},
      {f:'cos x/√(sin x)',prim:"2√(sin x)",u:'sin x',up:'cos x'},
    ]
  },
};
function calcComp(){
  const type=document.getElementById('comp-func').value;
  const idx=+document.getElementById('comp-ex').value;
  const el=document.getElementById('comp-res');
  const d=COMP_DATA[type];if(!d)return;
  const ex=d.examples[idx%d.examples.length];
  const formNames={ueu:"u'·eᵘ → eᵘ",uou:"u'/u → ln|u|",uun:"u'·uⁿ → uⁿ⁺¹/(n+1)",usqrt:"u'/(2√u) → √u"};
  el.textContent=`Forme : ${formNames[type]}\n\nf(x) = ${ex.f}\nu = ${ex.u}   u' = ${ex.up}\nPrimitive : ${ex.prim} + C`;
}
calcComp();

function calcED1(){
  const a=+document.getElementById('c1-a').value;
  const x0=+document.getElementById('c1-x0').value;
  const y0=+document.getElementById('c1-y0').value;
  const xv=+document.getElementById('c1-x').value;
  const el=document.getElementById('c1-res');
  const C=y0*Math.exp(-a*x0);
  const yxv=C*Math.exp(a*xv);
  const T12=a<0?Math.log(2)/Math.abs(a):null;
  let res=`Équation : y' = ${a}·y   y(${x0}) = ${y0}\n`;
  res+=`Solution : y(x) = ${R4(C)}·e^(${a}x)\n`;
  res+=`y(${xv}) = ${R4(yxv)}\n`;
  if(T12!==null) res+=`Demi-vie T₁/₂ = ln2/${Math.abs(a)} ≈ ${R4(T12)}`;
  el.textContent=res;
}
calcED1();

function calcED2(){
  const a=+document.getElementById('c2-a').value;
  const b=+document.getElementById('c2-b').value;
  const x0=+document.getElementById('c2-x0').value;
  const y0=+document.getElementById('c2-y0').value;
  const xv=+document.getElementById('c2-x').value;
  const el=document.getElementById('c2-res');
  if(a===0){
    const C=y0-b*x0;
    el.textContent=`Équation : y' = ${b}  (a=0)\ny(x) = ${b}x + ${R4(C)}\ny(${xv}) = ${R4(b*xv+C)}`;
    return;
  }
  const ystar=-b/a;
  const C=(y0-ystar)*Math.exp(-a*x0);
  const yxv=C*Math.exp(a*xv)+ystar;
  let res=`Équation : y' = ${a}·y + ${b}   y(${x0}) = ${y0}\n`;
  res+=`Sol. particulière : y* = ${R4(ystar)}\n`;
  res+=`Solution : y(x) = ${R4(C)}·e^(${a}x) + ${R4(ystar)}\n`;
  res+=`y(${xv}) = ${R4(yxv)}\n`;
  res+=a<0?`Limite en +∞ : ${R4(ystar)}`:'Diverge vers +∞';
  el.textContent=res;
}
calcED2();

// ── PYODIDE ──────────────────────────────────────────
let pyodide=null,pyoLoad=false;
const origC={};
document.querySelectorAll('.py-code').forEach(ta=>{origC[ta.id]=ta.value;});
async function loadPyo(){
  if(pyodide)return true;if(pyoLoad)return false;pyoLoad=true;
  const st=document.getElementById('py-status');st.textContent='⏳ Chargement Python…';
  try{
    const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/pyodide/v0.25.1/full/pyodide.js';
    document.head.appendChild(s);await new Promise((r,j)=>{s.onload=r;s.onerror=j;});
    pyodide=await window.loadPyodide();
    st.textContent='✓ Python prêt';st.classList.add('ready');setTimeout(()=>st.classList.add('hidden'),3000);return true;
  }catch(e){st.textContent='✗ Erreur Python';return false;}
}
async function runPy(id){
  const code=document.getElementById(id+'-code').value;
  const out=document.getElementById(id+'-out');
  out.className='py-out active';out.textContent='⏳ Exécution…';out.style.color='#888';
  const ok=await loadPyo();
  if(!ok){out.className='py-out active error';out.textContent='Python non disponible.';return;}
  try{let s='';pyodide.setStdout({batched:t=>s+=t+'\n'});await pyodide.runPythonAsync(code);out.className='py-out active';out.style.color='#a6e3a1';out.textContent=s||'(aucune sortie)';}
  catch(e){out.className='py-out active error';out.textContent='⚠ '+e.message;}
}
function dlPy(id){const code=document.getElementById(id+'-code').value;const fn=document.getElementById(id+'-code').closest('.py-block').querySelector('.py-title').textContent.trim();const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([code],{type:'text/plain'}));a.download=fn;a.click();}
function rstPy(id){document.getElementById(id+'-code').value=origC[id+'-code'];const o=document.getElementById(id+'-out');o.className='py-out';o.textContent='';}

// ── QCM ──────────────────────────────────────────────
const allQ=[
  {q:"Une primitive de \\(f(x)=2e^{2x}\\) est :",
   opts:["\\(e^{2x}\\)","\\(4e^{2x}\\)","\\(2e^{2x}\\)","\\(\\frac{e^{2x}}{2}\\)"],ans:0,
   exp:"\\(u=2x\\), \\(u'=2\\) → \\(f=u'e^u\\) → primitive \\(e^u=e^{2x}\\)."},
  {q:"Les solutions de \\(y'=3y\\) sont :",
   opts:["\\(y=3e^x\\)","\\(y=Ce^{3x}\\)","\\(y=e^{3x}\\)","\\(y=3x+C\\)"],ans:1,
   exp:"\\(y'=ay\\) → \\(y=Ce^{ax}\\). Ici \\(a=3\\) → \\(y=Ce^{3x}\\), \\(C\\in\\mathbb{R}\\)."},
  {q:"La solution de \\(y'=-2y\\), \\(y(0)=5\\) est :",
   opts:["\\(y=5e^{2x}\\)","\\(y=-2e^{5x}\\)","\\(y=5e^{-2x}\\)","\\(y=e^{-2x}+5\\)"],ans:2,
   exp:"\\(y=Ce^{-2x}\\), \\(y(0)=C=5\\) → \\(y=5e^{-2x}\\)."},
  {q:"La solution particulière constante de \\(y'=-y+4\\) est :",
   opts:["\\(y^*=1\\)","\\(y^*=4\\)","\\(y^*=-4\\)","\\(y^*=0\\)"],ans:1,
   exp:"On pose \\(y'=0\\) : \\(0=-y+4\\) → \\(y^*=4=-b/a=4/1\\)."},
  {q:"La solution générale de \\(y'=-y+3\\) est :",
   opts:["\\(y=Ce^x+3\\)","\\(y=Ce^{-x}+3\\)","\\(y=3e^{-x}+C\\)","\\(y=Ce^{-x}-3\\)"],ans:1,
   exp:"Sol. particulière \\(y^*=3\\), homogène \\(Ce^{-x}\\) → \\(y=Ce^{-x}+3\\)."},
  {q:"Une primitive de \\(\\frac{2x}{x^2+1}\\) est :",
   opts:["\\(\\frac{1}{x^2+1}\\)","\\(2\\ln(x^2+1)\\)","\\(\\ln(x^2+1)\\)","\\(\\arctan x\\)"],ans:2,
   exp:"\\(u=x^2+1\\), \\(u'=2x\\) → forme \\(u'/u\\) → primitive \\(\\ln(x^2+1)\\)."},
  {q:"La demi-vie \\(T_{1/2}\\) d'un isotope de constante \\(\\lambda=0{,}1\\) est :",
   opts:["\\(10\\)","\\(\\ln 2/0{,}1\\approx 6{,}93\\)","\\(0{,}1\\)","\\(1/0{,}1=10\\)"],ans:1,
   exp:"\\(T_{1/2}=\\ln 2/\\lambda=\\ln 2/0{,}1\\approx 6{,}93\\). Ne pas confondre avec \\(1/\\lambda\\)."},
  {q:"La solution de \\(y'=2y-6\\), \\(y(0)=1\\) vaut en \\(x=1\\) :",
   opts:["\\(3-2e^2\\)","\\(e^2-2\\)","\\(3-2e\\)","\\(1\\)"],ans:0,
   exp:"\\(y^*=3\\), sol. gén. \\(y=Ce^{2x}+3\\). \\(y(0)=C+3=1\\) → \\(C=-2\\). \\(y(1)=-2e^2+3\\)."},
  {q:"Deux primitives d'une même fonction continue sur \\([a;b]\\) diffèrent :",
   opts:["D'une fonction affine","D'une constante","D'une exponentielle","Elles sont égales"],ans:1,
   exp:"Théorème fondamental : si \\(F'=G'\\) sur \\(I\\), alors \\(F-G\\) est constante sur \\(I\\)."},
  {q:"Une primitive de \\(3x^2(x^3+1)^4\\) est :",
   opts:["\\((x^3+1)^5\\)","\\(\\frac{(x^3+1)^5}{5}\\)","\\(12x(x^3+1)^3\\)","\\(x^3(x^3+1)^4\\)"],ans:1,
   exp:"\\(u=x^3+1\\), \\(u'=3x^2\\) → forme \\(u'u^4\\) → primitive \\(u^5/5=(x^3+1)^5/5\\)."},
  {q:"Le modèle \\(N'(t)=-\\lambda N\\) décrit :",
   opts:["Une croissance logistique","Une désintégration radioactive","Une croissance linéaire","Un refroidissement de Newton"],ans:1,
   exp:"\\(N'=-\\lambda N\\) avec \\(\\lambda>0\\) → décroissance exponentielle → désintégration radioactive."},
  {q:"La limite de la solution de \\(y'=-2y+6\\) quand \\(t\\to+\\infty\\) est :",
   opts:["\\(0\\)","\\(3\\)","\\(6\\)","\\(+\\infty\\)"],ans:1,
   exp:"Sol. gén. \\(y=Ce^{-2t}+3\\). Quand \\(t\\to+\\infty\\) : \\(Ce^{-2t}\\to 0\\) → \\(y\\to 3=y^*\\)."},
];

let curQ=[],answered={},cSec=0,cPaused=false,cIntv=null;
function shuf(a){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;}
function pad2(n){return String(n).padStart(2,'0');}
function newQCM(){answered={};curQ=shuf(allQ).slice(0,8);document.getElementById('qcm-r').classList.remove('active');document.getElementById('sc-v').textContent='0 / 0';resetC();startC();renderQ();}
function renderQ(){
  const c=document.getElementById('qcm-c');
  c.innerHTML=curQ.map((q,qi)=>`
    <div class="qcm-q" id="qq-${qi}">
      <div class="qcm-question">${qi+1}. ${q.q}</div>
      <div class="qcm-opts">
        ${q.opts.map((o,oi)=>`
          <div class="qcm-opt" id="opt-${qi}-${oi}" onclick="selO(${qi},${oi})">
            <span class="opt-l">${String.fromCharCode(65+oi)}</span><span>${o}</span>
          </div>`).join('')}
      </div>
      <div class="qcm-fb" id="fb-${qi}"></div>
    </div>`).join('');
  if(window.MathJax)MathJax.typeset([c]);
}
function selO(qi,oi){if(answered[qi]!==undefined)return;document.querySelectorAll(`#qq-${qi} .qcm-opt`).forEach(e=>e.classList.remove('selected'));document.getElementById(`opt-${qi}-${oi}`).classList.add('selected');answered[qi]=oi;}
function submitQCM(){
  let sc=0,tot=curQ.length;
  curQ.forEach((q,qi)=>{
    const ch=answered[qi];
    const qEl=document.getElementById(`qq-${qi}`),fb=document.getElementById(`fb-${qi}`);
    q.opts.forEach((_,oi)=>{const el=document.getElementById(`opt-${qi}-${oi}`);el.classList.add('disabled');if(oi===q.ans)el.classList.add('correct');if(ch===oi&&ch!==q.ans)el.classList.add('wrong');});
    if(ch===q.ans){sc++;qEl.classList.add('correct');fb.innerHTML=`✓ Correct ! ${q.exp}`;}
    else{qEl.classList.add('wrong');fb.innerHTML=`✗ ${ch===undefined?'Non répondu. ':''}Réponse : <strong>${q.opts[q.ans]}</strong>. ${q.exp}`;}
    fb.classList.add('active');
  });
  document.getElementById('sc-v').textContent=`${sc} / ${tot}`;
  const pct=Math.round(sc/tot*100);
  const msg=pct>=87?'Excellent — maîtrise complète des primitives et équations diff. !':pct>=62?'Bien ! Revoir quelques méthodes de résolution.':'À retravailler — relire les théorèmes et les exemples.';
  document.getElementById('r-sc').textContent=`${sc} / ${tot} — ${pct} %`;
  document.getElementById('r-msg').textContent=msg;
  document.getElementById('qcm-r').classList.add('active');
  if(window.MathJax)MathJax.typeset([document.getElementById('qcm-r'),document.getElementById('qcm-c')]);
  stopC();
}
function startC(){stopC();cPaused=false;document.getElementById('btn-c').textContent='Pause';cIntv=setInterval(()=>{if(!cPaused){cSec++;document.getElementById('c-d').textContent=`${pad2(Math.floor(cSec/60))}:${pad2(cSec%60)}`;}},1000);}
function stopC(){clearInterval(cIntv);cIntv=null;}
function resetC(){stopC();cSec=0;cPaused=false;document.getElementById('c-d').textContent='00:00';document.getElementById('btn-c').textContent='Pause';}
function toggleC(){cPaused=!cPaused;document.getElementById('btn-c').textContent=cPaused?'Reprendre':'Pause';}
newQCM();

// ── SCROLL REVEAL & NAV ──────────────────────────────
const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('visible');}),{threshold:.07});
document.querySelectorAll('section').forEach(s=>io.observe(s));
const navLinks=document.querySelectorAll('nav a');
window.addEventListener('scroll',()=>{let cur='';document.querySelectorAll('main section').forEach(s=>{if(window.scrollY>=s.offsetTop-130)cur=s.id;});navLinks.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+cur));},{passive:true});