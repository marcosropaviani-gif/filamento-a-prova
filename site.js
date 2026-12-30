{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const raiz=document.documentElement,TX=JSON.parse($('#tx').textContent),calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---------- letreiro que se imprime ---------- */
const cv=$('#cena'),g=cv.getContext('2d'),hud=$('#hud'),botoes=$$('.cores button');
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{const A=hex(a),B=hex(b);return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
// filamento, mesa, texto na mesa, texto no filamento, aba do rolo
const CORES=[['#f4f3ee','#1d46c8','#ffffff','#101113','#17191c'],['#ff6a13','#0d3a42','#ffffff','#101113','#e9ebec'],['#ffc81a','#24282e','#ffffff','#101113','#e9ebec'],['#e2332c','#e3e5e8','#15171a','#ffffff','#17191c'],['#1b1d20','#ffd12b','#15171a','#ffffff','#f1f0ea'],['#ff86b4','#4b102d','#ffffff','#101113','#f1f0ea']];
let L=null,W=0,H=0,D=1,s=null,velho=null,novo=null,sombra=null,cor=0,feito=1,raf=0,ant=0,giro=0,dentro=true;

const camada=(w,h)=>{const k=document.createElement('canvas');k.width=Math.max(1,w);k.height=Math.max(1,h);return k};
const tinta=(c,w,h)=>{const k=camada(w,h),x=k.getContext('2d');x.drawImage(L,0,0,w,h);x.globalCompositeOperation='source-in';x.fillStyle=c;x.fillRect(0,0,w,h);return k};
function molda(c){
  const w=Math.round(s.w*D),h=Math.round(s.h*D),p=Math.round(s.p*D),k=camada(w+p,h+p),x=k.getContext('2d'),lado=tinta(mix(mix(c,'#000000',.5),mix(CORES[cor][1],'#000000',.35),.42),w,h);
  for(let i=p;i>0;i--)x.drawImage(lado,i,p-i);
  x.drawImage(tinta(c,w,h),0,p);x.globalCompositeOperation='source-atop';
  const a=s.a*D,e=Math.max(1,D*.9);
  for(let y=k.height,i=0;y>-a;y-=a,i++){const r=Math.abs(Math.sin(i*12.9898)*43758.5453)%1;x.fillStyle=`rgba(0,0,0,${.1+r*.09})`;x.fillRect(0,y-e,k.width,e);x.fillStyle=`rgba(255,255,255,${.12+r*.16})`;x.fillRect(0,y-a,k.width,e)}
  return k;
}
function mede(){
  const r=cv.getBoundingClientRect();if(!r.width||!L)return;
  W=r.width;H=r.height;D=Math.min(devicePixelRatio||1,2);cv.width=Math.round(W*D);cv.height=Math.round(H*D);
  const curto=W<760,m=Math.max(W*.05,18,(W-1240)/2),pr=L.height/L.width,p=curto?6:16;
  let w=curto?W-2*m-p:Math.min(W*.62,900);w=Math.min(w,(H-(curto?84:112)-p)/pr);
  s={w,h:w*pr,p,a:curto?2.5:4,x:curto?m-4:m-12,n:curto?17:23,k:curto?.62:1,curto,m};s.T=s.h+p;s.lw=w+p;s.y=H-s.T;
  novo=molda(CORES[cor][0]);velho=null;sombra=tinta(CORES[cor][2],Math.round(s.w*D),Math.round(s.h*D));
}
const peca=(k,x,y,w,h)=>{if(w>.5&&h>.5)g.drawImage(k,x*D,y*D,w*D,h*D,s.x+x,s.y+y,w,h)};
function rolo(){
  const R=s.curto?37:Math.min(104,H*.24),x=s.curto?W-s.m-R:W-s.m-R-8,y=R+(s.curto?6:14),c=CORES[cor];
  if(!s.curto){g.fillStyle=mix(c[1],'#000000',.42);g.fillRect(x-9,y,18,H-y);g.fillRect(x-46,H-12,92,12)}
  g.save();g.translate(x,y);g.rotate(giro);
  g.fillStyle=c[0];g.beginPath();g.arc(0,0,R*.86,0,7);g.fill();g.strokeStyle='rgba(0,0,0,.17)';g.lineWidth=1.2;
  for(let q=.5;q<.85;q+=.05){g.beginPath();g.arc(0,0,R*q,0,7);g.stroke()}
  g.fillStyle=c[4];g.beginPath();g.arc(0,0,R,0,7);
  for(let i=0;i<6;i++){const a=i*Math.PI/3+.17,b=a+.71;g.moveTo(Math.cos(a)*R*.82,Math.sin(a)*R*.82);g.arc(0,0,R*.82,a,b);g.arc(0,0,R*.5,b,a,true);g.closePath()}
  g.moveTo(R*.2,0);g.arc(0,0,R*.2,0,7);g.fill('evenodd');g.restore();
  return {x,y,R};
}
function cabeca(x,y,gira){
  const c=CORES[cor],k=s.k,t=y-112*k;
  g.fillStyle=mix(c[1],'#000000',.3);g.fillRect(0,y-80*k,W,5*k);g.fillRect(0,y-52*k,W,5*k);const r=rolo();
  g.strokeStyle=c[0];g.lineWidth=s.curto?2.2:3.4;g.lineCap='round';g.beginPath();const ex=r.x-r.R*.5,ey=r.y-r.R*.7;
  g.moveTo(ex,ey);g.bezierCurveTo(ex-(ex-x)*.42,Math.max(3,ey-26*k),x,Math.min(t-34*k,ey+10),x,t+6*k);g.stroke();
  g.save();g.translate(x,y);g.scale(k,k);
  g.fillStyle='#d3a441';g.beginPath();g.moveTo(-3,0);g.lineTo(3,0);g.lineTo(10,-11);g.lineTo(-10,-11);g.fill();g.fillStyle='#9c7628';g.beginPath();g.moveTo(1,0);g.lineTo(3,0);g.lineTo(10,-11);g.lineTo(3,-11);g.fill();
  g.fillStyle='#7d858e';g.fillRect(-21,-25,42,14);g.fillStyle='#5d646c';g.fillRect(9,-25,12,14);
  g.fillStyle='#dfe2e5';g.beginPath();g.roundRect?g.roundRect(-33,-108,66,84,7):g.rect(-33,-108,66,84);g.fill();g.fillStyle='#b7bdc4';g.fillRect(19,-101,14,77);g.fillStyle='#aab1b8';g.fillRect(-12,-114,24,8);
  g.fillStyle='#2a2e33';g.beginPath();g.arc(-5,-66,21,0,7);g.fill();g.translate(-5,-66);g.rotate(gira);g.fillStyle='#8f979f';for(let i=0;i<5;i++){g.rotate(Math.PI*.4);g.beginPath();g.ellipse(0,-11,4.4,8.4,.5,0,7);g.fill()}g.fillStyle='#dfe2e5';g.beginPath();g.arc(0,0,4,0,7);g.fill();g.restore();
}
function quadro(){
  if(!s)return;g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);
  const n=s.n,q=Math.min(feito,1),pronta=q>=1,v=Math.min(q*n,n-1e-6),i=Math.floor(v),f=v-i,e=.5-.5*Math.cos(Math.PI*f),px=i%2?1-e:e;
  const deg=h=>Math.min(s.T,Math.ceil(h/s.a)*s.a),hA=pronta?s.T:deg(i/n*s.T),hB=deg((i+1)/n*s.T),cx=px*s.lw;
  if(!pronta){if(velho)peca(velho,0,0,s.lw,s.T);else{g.globalAlpha=.13;g.drawImage(sombra,s.x,s.y+s.p,s.w,s.h);g.globalAlpha=1}}
  peca(novo,0,s.T-hA,s.lw,hA);
  if(!pronta){if(i%2)peca(novo,cx,s.T-hB,s.lw-cx,hB-hA);else peca(novo,0,s.T-hB,cx,hB-hA)}
  const sobe=Math.min(1,Math.max(0,(feito-1)*9)),fim=(n-1)%2?0:s.lw,park=s.curto?s.lw*.5:s.lw*.86;
  const x=pronta?fim+(park-fim)*sobe:cx,y=s.y+s.T-(pronta?s.T:hB)-(pronta?6*sobe:0);
  cabeca(s.x+x,y,giro*9);
}
function passo(t){
  raf=0;const dt=Math.min(.05,(t-ant)/1000||0);ant=t;if(!s)return;
  if(dentro&&!document.hidden){feito+=dt/(s.curto?4.6:6.6);if(feito<1)giro-=dt*1.5;quadro();conta()}
  if(feito<1.12)raf=requestAnimationFrame(passo);else velho=null;
}
function conta(){
  const N=Math.round(s.T/s.a),c=Math.min(N,Math.max(1,Math.ceil(feito*N)));
  const t=feito>=1?TX.pronto:TX.imp.replace('#c',TX.cores[cor]).replace('#a',c).replace('#n',N);if(hud.textContent!==t)hud.textContent=t;
}
const anda=()=>{if(!raf){ant=performance.now();raf=requestAnimationFrame(passo)}};
function troca(i){
  velho=novo;cor=i;const c=CORES[i];['--fil','--mesa','--tx','--txf','--aba'].forEach((v,k)=>raiz.style.setProperty(v,c[k]));
  $('meta[name=theme-color]').content=c[1];botoes.forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
  if(!s)return;novo=molda(c[0]);feito=calmo?1.2:0;quadro();conta();if(!calmo)anda();
}
botoes.forEach((b,i)=>b.onclick=()=>troca(i));
const im=new Image();im.onload=()=>{L=im;mede();feito=calmo?1.2:0;quadro();conta();if(!calmo)anda()};im.src=cv.dataset.l;
let larg=innerWidth;addEventListener('resize',()=>{if(innerWidth===larg)return;larg=innerWidth;mede();quadro()});
new IntersectionObserver(e=>{dentro=e[0].isIntersecting;if(dentro&&feito<1.12&&L&&!calmo)anda()}).observe(cv);

/* textura da mesa PEI */
{const k=camada(150,150),x=k.getContext('2d');for(let i=0;i<2100;i++){x.fillStyle=i%2?'rgba(255,255,255,.07)':'rgba(0,0,0,.075)';x.fillRect(Math.random()*150,Math.random()*150,1.3,1.3)}raiz.style.setProperty('--grao',`url(${k.toDataURL()})`)}

/* ---------- leque das quatro provas ---------- */
const prs=$$('.pr'),abre=i=>prs.forEach((p,k)=>{p.classList.toggle('on',k===i);$('button',p).setAttribute('aria-expanded',k===i)});
prs.forEach((p,i)=>{$('button',p).onclick=()=>abre(i);p.onpointerenter=e=>{if(e.pointerType==='mouse'&&innerWidth>=760)abre(i)}});

/* ---------- ficha ---------- */
const rot=$('#rot'),abas=$$('.abas button');
abas.forEach((b,i)=>b.onclick=()=>{rot.dataset.f=i;abas.forEach((x,k)=>x.setAttribute('aria-pressed',k===i))});
const cop=$('#copia'),rotulo=cop.textContent;let volta=0;
cop.onclick=async()=>{
  const t=TX.ficha[+rot.dataset.f];let ok=true;
  try{await navigator.clipboard.writeText(t)}catch{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.append(a);a.select();ok=document.execCommand('copy');a.remove()}
  cop.textContent=ok?TX.copiado:TX.nao;clearTimeout(volta);volta=setTimeout(()=>cop.textContent=rotulo,2400);
};

/* ---------- foto e projeto ---------- */
$$('.foto button').forEach(b=>b.onclick=()=>{const v=b.parentNode.classList.toggle('pj');b.textContent=v?TX.foto:TX.proj;b.setAttribute('aria-pressed',v)});

/* ---------- como vai ser cada video ---------- */
const telas=$$('.q'),caps=$$('.caps li'),tr=$$('.trilha button'),leg=$('#leg'),toca=$('#toca'),DUR=5200;
let cap=0,t0=0,anda2=!calmo,noAr=false,ult2=0;
const pinta=()=>tr.forEach((b,i)=>b.style.setProperty('--p',i<cap?1:i>cap?0:anda2?Math.min(1,t0/DUR):1));
function vai(i){cap=(i+5)%5;t0=0;telas.forEach((q,k)=>q.classList.toggle('on',k===cap));caps.forEach((c,k)=>{c.classList.toggle('on',k===cap);const b=$('button',c);k===cap?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current')});leg.textContent=$('button',caps[cap]).textContent;pinta()}
const liga=v=>{anda2=v;toca.classList.toggle('pare',!v);toca.setAttribute('aria-label',v?TX.pausa:TX.toca);if(v){ult2=performance.now();roda()}else pinta()};
let r2=0;function roda(){if(r2||!anda2||!noAr)return;r2=requestAnimationFrame(t=>{r2=0;t0+=Math.min(80,t-ult2);ult2=t;if(t0>=DUR)vai(cap+1);else pinta();roda()})}
toca.onclick=()=>liga(!anda2);tr.forEach((b,i)=>b.onclick=()=>vai(i));caps.forEach((c,i)=>$('button',c).onclick=()=>vai(i));
new IntersectionObserver(e=>{noAr=e[0].isIntersecting;ult2=performance.now();roda()},{threshold:.35}).observe($('.tela'));
vai(0);liga(anda2);
}
