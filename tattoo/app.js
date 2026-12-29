{
const $=i=>document.getElementById(i),T=THREE,uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6),el=(t,p,...k)=>{const e=Object.assign(document.createElement(t),p||{});e.append(...k);return e};
const PADRAO=[['ramo','Ramo de flores',22],['and1','Andorinha subindo',11],['and2','Andorinha descendo',9],['sol','Sol',10],['icaro','Ícaro',19],['anjo','Anjo caindo',14],['borb','Borboleta do caos',11],['n1969','1969',9],['sil','Silence',5]].map(([k,nome,cm])=>({id:k,nome,cm,src:'t-'+k+'.png'}));
const TONS=['#f1d3bd','#e6bd9f','#d9a986','#c68f69','#a8724d','#875538','#5f3a28','#40261c'];
let des=[...PADRAO],tat=[],body={alt:175,mus:80,pes:-35,tom:'#d9a986'},sel=null,arm=null,hist=[],show=true,ready=false;
let msgT;const msg=(t,ms)=>{clearTimeout(msgT);$('msg').textContent=t;$('msg').hidden=!t;if(ms)msgT=setTimeout(()=>{$('msg').hidden=true},ms)};
// ---------- cena
let R;try{R=new T.WebGLRenderer({canvas:$('cv'),antialias:true,alpha:true,preserveDrawingBuffer:true})}catch(e){msg('Este navegador está sem suporte a 3D (WebGL). Abra no Chrome ou no Safari atualizado.');throw e}
R.setPixelRatio(Math.min(2,devicePixelRatio));R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.02;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.localClippingEnabled=true;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.05,30),ct=new T.OrbitControls(cam,$('cv'));
ct.enableDamping=true;ct.dampingFactor=.12;ct.minDistance=.3;ct.maxDistance=6;ct.maxPolarAngle=2.6;ct.zoomSpeed=1.1;
sc.add(new T.HemisphereLight(0xe8eeff,0x8a5a48,.34));
const key=new T.DirectionalLight(0xfff0e0,.98);key.position.set(-1.6,2.9,2.6);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-1,right:1,top:1.15,bottom:-1.15,near:.5,far:7});key.shadow.bias=-.0006;key.shadow.normalBias=.012;key.shadow.radius=5;
const fill=new T.DirectionalLight(0xcfe3ff,.2);fill.position.set(2.6,1.6,1.4);const rim=new T.DirectionalLight(0xffe9d6,.6);rim.position.set(.8,2.4,-3);sc.add(key,key.target,fill,rim);
let alvo=null;const DIR=new T.Vector3();
const go=(t,dir,d)=>{alvo={t:t.clone(),p:t.clone().addScaledVector(dir.clone().normalize(),d),k:0,t0:ct.target.clone(),p0:cam.position.clone()}};
const fit=()=>{const s=$('stage'),w=s.clientWidth,h=s.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();dirty=2};
let dirty=2;const ro=new ResizeObserver(fit);ro.observe($('stage'));ct.addEventListener('change',()=>{dirty=2});ct.addEventListener('start',()=>{alvo=null});
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
(function loop(){requestAnimationFrame(loop);if(alvo){alvo.k=calm?1:Math.min(1,alvo.k+.045);const e=1-(1-alvo.k)**3;
  // gira em volta do corpo em vez de atravessar
  const a=alvo.p0.clone().sub(alvo.t0),b=alvo.p.clone().sub(alvo.t),sa=new T.Spherical().setFromVector3(a),sb=new T.Spherical().setFromVector3(b);let dt=sb.theta-sa.theta;dt=Math.atan2(Math.sin(dt),Math.cos(dt));
  ct.target.lerpVectors(alvo.t0,alvo.t,e);cam.position.setFromSpherical(new T.Spherical(sa.radius+(sb.radius-sa.radius)*e,sa.phi+(sb.phi-sa.phi)*e,sa.theta+dt*e)).add(ct.target);if(alvo.k==1)alvo=null;dirty=2}
  ct.update();if(dirty>0){dirty--;R.render(sc,cam)}})();
// ---------- corpo
const tl=new T.TextureLoader(),pele=new T.MeshStandardMaterial({roughness:.56,metalness:0}),pano=new T.MeshStandardMaterial({color:0x0a0c0e,roughness:.95,side:T.DoubleSide}),cos=new T.MeshStandardMaterial({color:0x1a1f22,roughness:.9,side:T.DoubleSide});
let mBody,mPano,mCos,olhos=[],alturaM=1.75;
let peleN=null,peleA=null,cab=[];
const tom=()=>{if(Avatar.on){pele.map=peleA;pele.color.setRGB(1,1,1);pele.needsUpdate=true;dirty=2;return}pele.map=peleN;pele.needsUpdate=true;const c=new T.Color(body.tom).convertSRGBToLinear(),m=new T.Color('#d8b496').convertSRGBToLinear();pele.color.setRGB(c.r/m.r,c.g/m.g,c.b/m.b);dirty=2};
function geo(P,N,I,uv){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(new T.BufferAttribute(I instanceof Uint32Array?I:Uint32Array.from(I),1));return g}
function molda(){
  Corpo.shape(body.alt,body.mus/100,body.pes/100);alturaM=body.alt/100;const s=Corpo.s;
  const g=geo(Corpo.split(Corpo.P),Corpo.split(Corpo.Nr),Corpo.tri,Corpo.uv);
  if(!mBody){mBody=new T.Mesh(g,pele);mPano=new T.Mesh(new T.BufferGeometry(),pano);mCos=new T.Mesh(new T.BufferGeometry(),cos);for(const m of[mBody,mPano,mCos]){m.castShadow=m.receiveShadow=true;sc.add(m)}mCos.castShadow=false;
    const c=el('canvas');c.width=c.height=256;const x=c.getContext('2d'),gr=x.createRadialGradient(128,128,6,128,128,126);gr.addColorStop(0,'rgba(0,0,0,.6)');gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(0,0,256,256);const f=new T.Mesh(new T.PlaneGeometry(1.1,.9),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));f.rotation.x=-Math.PI/2;f.position.y=-.004;sc.add(f);
    const o=el('canvas');o.width=512;o.height=256;const y=o.getContext('2d');y.fillStyle='#b9aca2';y.fillRect(0,0,512,256);for(const[r,k]of[[37,'#150c08'],[33,'#3a2114'],[15,'#050303']]){y.fillStyle=k;y.beginPath();y.ellipse(128,128,r,r,0,0,7);y.fill()}const ot=new T.CanvasTexture(o);ot.encoding=T.sRGBEncoding;
    olhos=Corpo.j.eye.map(e=>{const m=new T.Mesh(new T.SphereGeometry(1,32,20),new T.MeshStandardMaterial({map:ot,roughness:.18}));m.userData=e;sc.add(m);return m})}
  mBody.geometry.dispose();mBody.geometry=g;
  olhos.forEach(m=>{const e=m.userData;const k=Avatar.on?Avatar.eye[m==olhos[0]?1:0]:[0,0,0];m.position.set((e[0]+k[0])*s,(e[1]+k[1])*s,(e[2]+k[2])*s);m.scale.setScalar(e[3]*s)});
  for(const m of cab){sc.remove(m);m.geometry.dispose();m.material.dispose()}cab=Avatar.on?[Avatar.cachos(T,alturaM),Avatar.calota(T)]:[];if(cab.length)sc.add(...cab);
  const b=Corpo.bermuda(),bn=Corpo.normals(b.P,b.T);mPano.geometry.dispose();mPano.geometry=geo(b.P,bn,b.T);
  const P2=b.P.slice();for(let i=0;i<P2.length;i++)P2[i]+=bn[i]*.0018;mCos.geometry=geo(P2,bn,b.T);
  const pl=(n,c)=>new T.Plane(new T.Vector3(0,n,0),c);pano.clippingPlanes=[pl(-1,.582*alturaM),pl(1,-.425*alturaM)];pano.clipShadows=true;cos.clippingPlanes=[pl(-1,.584*alturaM),pl(1,-.565*alturaM)];
  key.target.position.set(0,alturaM/2,0);key.position.y=alturaM/2+2;tat.forEach(desenha);dirty=2}
const frente=()=>go(new T.Vector3(0,alturaM*(cam.aspect<1?.79:.7),0),new T.Vector3(0,.04,1),cam.aspect<1?2.35:2.15);
// ---------- tatuagens
const tex={},vis=new Map();
function textura(d){return tex[d.id]||(tex[d.id]=new Promise((ok,no)=>{const im=new Image();im.onload=()=>{const t=new T.Texture(im);t.encoding=T.sRGBEncoding;t.anisotropy=R.capabilities.getMaxAnisotropy();t.needsUpdate=true;ok({t,r:im.naturalHeight/im.naturalWidth})};im.onerror=()=>{delete tex[d.id];no(Error('imagem'))};im.src=d.src}))}
async function desenha(a){const d=des.find(x=>x.id==a.d);if(!d||!Corpo.P)return;let q;try{q=await textura(d)}catch{return}if(!tat.includes(a))return;
  let m=vis.get(a.id);if(!m){m=new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial({transparent:true,depthWrite:false,roughness:.62,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.receiveShadow=true;sc.add(m);vis.set(a.id,m)}
  const M=Math.max(1,q.r),w=a.cm/100/M,w1=Corpo.wrap(a.tri,a.b[0],a.b[1],w,w*q.r,a.rot*Math.PI/180,a.flip);
  m.geometry.dispose();m.geometry=geo(w1.pos,w1.nor,w1.ix,w1.uv);m.material.map=q.t;m.material.opacity=a.op/100;m.material.needsUpdate=true;m.renderOrder=1+tat.indexOf(a);m.visible=show;m.userData={tl:new Map(w1.tl.map((t,i)=>[t,i])),w:w1};dirty=2}
const limpa=()=>{for(const[k,m]of vis)if(!tat.some(a=>a.id==k)){sc.remove(m);m.geometry.dispose();m.material.dispose();vis.delete(k)}};
const regiao=a=>Corpo.j.regs[Corpo.reg[Corpo.pt[a.tri*3]]];
// ---------- guardar
// ver sync.js
const limpo=o=>JSON.parse(JSON.stringify(o)),grava=(c,id,v)=>Guarda.set(c+'/'+id,v===null?null:limpo(v));
const sv=a=>grava('tattoos',a.id,{...a,ord:tat.indexOf(a)});
function memo(){hist.push(JSON.stringify(tat));if(hist.length>40)hist.shift();$('undo').disabled=false}
$('undo').onclick=()=>{if(!hist.length)return;const old=tat;tat=JSON.parse(hist.pop());for(const a of old)if(!tat.some(b=>b.id==a.id))grava('tattoos',a.id,null);limpa();tat.forEach(a=>{desenha(a);sv(a)});if(!tat.some(a=>a.id==sel))sel=null;$('undo').disabled=!hist.length;ui()};
// ---------- toque
const ray=new T.Raycaster(),mp=new T.Vector2();
function hit(e){const r=$('cv').getBoundingClientRect();mp.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(mp,cam);const h=ray.intersectObject(mBody)[0];if(!h)return null;
  const p=ray.intersectObject(mPano).find(x=>x.point.y<.584*alturaM&&x.point.y>.425*alturaM);if(p&&p.distance<h.distance)return{pano:true};
  const bc=T.Triangle.getBarycoord(h.point,...[h.face.a,h.face.b,h.face.c].map(i=>new T.Vector3().fromBufferAttribute(mBody.geometry.attributes.position,i)),new T.Vector3());return{tri:h.faceIndex,b:[bc.y,bc.z]}}
function quem(h){for(const a of[...tat].reverse()){const u=vis.get(a.id)?.userData,k=u?.tl?.get(h.tri);if(k===undefined)continue;const w=u.w,i=[0,1,2].map(c=>w.ix[k*3+c]*2),B=[1-h.b[0]-h.b[1],...h.b],x=i.reduce((s,q,c)=>s+w.uv[q]*B[c],0),y=i.reduce((s,q,c)=>s+w.uv[q+1]*B[c],0);if(x>=0&&x<=1&&y>=0&&y<=1)return a}return null}
let dw=null,drag=null,pts=0,pend=null;const cv=$('cv');
cv.addEventListener('pointerdown',e=>{pts++;if(!ready)return;if(pts>1){dw=null;if(drag){drag=null;ct.enabled=true}return}dw=[e.clientX,e.clientY];const h=hit(e);if(!h||h.pano||arm||!show)return;const a=quem(h);if(a&&a.id==sel){drag=a;drag.m=0;ct.enabled=false;cv.setPointerCapture(e.pointerId)}},true);
cv.addEventListener('pointermove',e=>{if(!drag)return;if(!drag.m){if(Math.hypot(e.clientX-dw[0],e.clientY-dw[1])<6)return;memo();drag.m=1;const o=JSON.parse(hist.pop());o.forEach(x=>delete x.m);hist.push(JSON.stringify(o))}if(pend)return;pend=requestAnimationFrame(()=>{pend=null;if(!drag)return;const h=hit(e);if(h&&!h.pano){drag.tri=h.tri;drag.b=h.b;desenha(drag)}})});
const up=e=>{pts=Math.max(0,pts-1);const mv=dw&&Math.hypot(e.clientX-dw[0],e.clientY-dw[1])>8,d=drag;drag=null;ct.enabled=true;
  if(d){const m=d.m;delete d.m;if(m){sv(d);ui()}dw=null;return}
  if(!dw||mv||e.type=='pointercancel'||!ready){dw=null;return}dw=null;const h=hit(e);if(!h)return;if(h.pano)return msg('Essa área fica coberta. Toque em outra parte da pele.',2600);
  if(arm){if(!show)$('ba').click();poe(arm,h);arm=null;msg('');aba('aju');return}
  const a=show&&quem(h);sel=a?a.id:null;if(a)aba('aju');else $('area').textContent=Corpo.j.regs[Corpo.reg[Corpo.pt[h.tri*3]]];ui(!a)};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
function poe(d,h,x){memo();const a={id:uid(),d:d.id,tri:h.tri,b:h.b,cm:d.cm||12,rot:0,op:90,flip:false,...x};tat.push(a);sel=a.id;desenha(a);sv(a);ui();return a}
function perto(x,y,z){const o=new T.Vector3(x*alturaM,y*alturaM,z*2),d=new T.Vector3(0,0,-z);ray.set(o,d);const h=ray.intersectObject(mBody)[0];if(!h)return null;return{tri:h.faceIndex,b:[1/3,1/3]}}
$('sug').onclick=()=>{if(!ready)return;const S=[['ramo',-.052,.766,24,8,true],['sol',.112,.79,9,0,false]];for(const[k,x,y,cm,rot,flip]of S){const h=perto(x,y,1);if(h)poe(PADRAO.find(d=>d.id==k),h,{cm,rot,flip})}sel=null;ui();frente();msg('Ramo no peitoral direito e sol no ombro esquerdo.',4000)};
// ---------- painel
const ABAS=[['des','Desenhos'],['aju','Ajustar'],['are','Áreas'],['cor','Corpo']];
function aba(k){for(const[a]of ABAS){$('t-'+a).hidden=a!=k;$('b-'+a).setAttribute('aria-selected',a==k)}}
$('tabs').append(...ABAS.map(([k,n])=>el('button',{id:'b-'+k,textContent:n,role:'tab',onclick:()=>aba(k)})));for(const[k]of ABAS){$('b-'+k).setAttribute('role','tab');$('t-'+k).setAttribute('role','tabpanel')}aba('des');
function grade(){$('grid').replaceChildren(...[...des].sort((a,b)=>(b.meu||0)-(a.meu||0)).map(d=>{const b=el('button',{className:arm==d?'on':'',onclick:()=>{arm=arm==d?null:d;sel=null;msg(arm?'Agora toque no corpo onde quer a tatuagem.':'');ui()}},el('img',{src:d.src,alt:''}),el('span',{textContent:d.nome}));b.setAttribute('aria-pressed',arm==d);return b}));$('deld').hidden=!(arm&&arm.meu);$('deld').textContent='Excluir desenho'}
function ui(keep){grade();const a=tat.find(x=>x.id==sel);$('none').hidden=!!tat.length;$('ctl').hidden=!a;
  $('placed').replaceChildren(...tat.map(t=>{const d=des.find(x=>x.id==t.d);return el('button',{className:t.id==sel?'on':'',onclick:()=>{sel=t.id==sel?null:t.id;ui();if(sel)olha(t)}},d?d.nome:'Desenho',el('span',{textContent:regiao(t)+', '+String(t.cm).replace('.',',')+' cm'}))}));
  if(a){for(const[i,k]of[['size','cm'],['rot','rot'],['op','op']])$(i).value=a[k];$('flip').setAttribute('aria-pressed',!!a.flip);rot(a)}
  if(!keep)$('area').textContent=a?regiao(a):'Arraste para girar'}
const rot=a=>{$('oSize').textContent=String(a.cm).replace('.',',')+' cm';$('oRot').textContent=a.rot+'°';$('oOp').textContent=a.op+'%'};
for(const[i,k]of[['size','cm'],['rot','rot'],['op','op']]){let on=false;$(i).oninput=()=>{const a=tat.find(x=>x.id==sel);if(!a)return;if(!on){memo();on=true}a[k]=+$(i).value;rot(a);desenha(a);sv(a)};$(i).onchange=()=>{on=false;ui()}}
const at=f=>()=>{const a=tat.find(x=>x.id==sel);if(a)f(a)};
$('flip').onclick=at(a=>{memo();a.flip=!a.flip;desenha(a);sv(a);ui()});$('del').onclick=at(a=>{memo();tat=tat.filter(x=>x!=a);sel=null;grava('tattoos',a.id,null);limpa();ui();dirty=2});
$('dup').onclick=at(a=>{const d=des.find(x=>x.id==a.d);if(!d)return;const{id,...r}=a;poe(d,{tri:a.tri,b:a.b},{...r});msg('Cópia criada no mesmo lugar. Arraste para mover.',3000)});
const pto=a=>{const P=Corpo.P,N=Corpo.Nr,i=Corpo.pt[a.tri*3]*3;return[new T.Vector3(P[i],P[i+1],P[i+2]),new T.Vector3(N[i],N[i+1],N[i+2])]};
const olha=a=>{const[p,n]=pto(a);n.y*=.5;go(p,n,Math.max(.6,a.cm/100*4.2)*(cam.aspect<.8?1.25:1))};$('see').onclick=at(olha);
$('ba').onclick=()=>{show=!show;$('ba').className=show?'':'on';$('ba').textContent=show?'Sem tattoo':'Com tattoo';vis.forEach(m=>{m.visible=show});dirty=2};
function areas(){const G=Corpo.j.regs.map(()=>[0,0,0,0,0,0,0]),bx=G.map(()=>[9,9,9,-9,-9,-9]);for(let i=0;i<Corpo.n;i++){const g=G[Corpo.reg[i]],P=Corpo.P,N=Corpo.Nr;for(let c=0;c<3;c++){g[c]+=P[i*3+c];g[3+c]+=N[i*3+c];const b=bx[Corpo.reg[i]],v=P[i*3+c];b[c]=Math.min(b[c],v);b[3+c]=Math.max(b[3+c],v)}g[6]++}
  const L=Corpo.j.regs.map((n,i)=>({n,i})).filter(r=>!/Quadril|Cabeça/.test(r.n)).sort((a,b)=>a.n.localeCompare(b.n,'pt'));
  $('areas').replaceChildren(...el('div',{},el('button',{textContent:'Corpo inteiro',onclick:()=>{go(new T.Vector3(0,alturaM*.5,0),new T.Vector3(0,.05,1),cam.aspect<.8?4.6:3.7);$('area').textContent='Corpo inteiro'}}),el('button',{textContent:'Costas inteiras',onclick:()=>{go(new T.Vector3(0,alturaM*.7,0),new T.Vector3(0,.05,-1),2.1);$('area').textContent='Costas'}})).children,...L.map(r=>el('button',{textContent:r.n,onclick:()=>{const g=G[r.i],q=bx[r.i],t=new T.Vector3((q[0]+q[3])/2,(q[1]+q[4])/2,(q[2]+q[5])/2),d=new T.Vector3(g[3],g[4]*.3,g[5]);const lado=t.x>0?1:-1;if(/Antebra|Ombro|Mão/.test(r.n))d.set(lado*.7,.1,.7);if(/Pesco/.test(r.n)){d.set(.3,0,1);t.set(0,alturaM*.855,.02)}go(t,d,(/Mão|Pé|Pesco/.test(r.n)?.7:1)*(cam.aspect<.8?1.25:1));$('area').textContent=r.n}})))}
// corpo
const rc=()=>{$('neu').hidden=!meuCorpo;$('neu').textContent=body.neutro?'Usar meu corpo':'Usar corpo neutro';$('pel').hidden=Avatar.on;$('semav').hidden=!!meuCorpo||Guarda.ligado;$('alt').value=body.alt;$('mus').value=body.mus;$('pes').value=body.pes;$('oAlt').textContent=(body.alt/100).toFixed(2).replace('.',',')+' m';for(const[i,o]of[['mus','oMus'],['pes','oPes']])$(o).textContent=(body[i]>0?'+':'')+body[i];
  $('sw').replaceChildren(...[...new Set([...TONS,body.tom])].map(c=>{const b=el('button',{className:c==body.tom?'on':'',onclick:()=>{body.tom=c;tom();rc();grava('config','corpo',body)}});b.style.background=c;b.setAttribute('aria-label','Tom '+c);return b}))};
let bp=null;for(const i of['alt','mus','pes'])$(i).oninput=()=>{body[i]=+$(i).value;rc();if(!bp)bp=setTimeout(()=>{bp=null;if(ready){molda();areas()}},60);grava('config','corpo',body)};
// ---------- preparar imagem
let im=null,modo='des',crop=null,cd=null;const pv=$('pv'),px=pv.getContext('2d',{willReadFrequently:true});
const abre=(f,m)=>{if(!f)return;const u=URL.createObjectURL(f),i=new Image();i.onload=()=>{URL.revokeObjectURL(u);const k=Math.min(1,1100/Math.max(i.naturalWidth,i.naturalHeight));im=el('canvas');im.width=Math.max(1,Math.round(i.naturalWidth*k));im.height=Math.max(1,Math.round(i.naturalHeight*k));im.getContext('2d').drawImage(i,0,0,im.width,im.height);modo=m;crop=null;$('cl').value=12;$('ct').value=45;$('col').checked=false;$('nm').value='';$('dt').textContent=m=='des'?'Preparar desenho':'Toque na sua pele';$('dn').textContent=m=='des'?'Arraste sobre a imagem para recortar só a parte que interessa.':'Toque em um ponto da pele bem iluminado, sem sombra.';$('dc').hidden=m!='des';$('ok').hidden=$('all').hidden=m!='des';pv.width=im.width;pv.height=im.height;mostra();$('dlg').showModal()};i.onerror=()=>msg('Não consegui abrir essa imagem. Tente JPG ou PNG.',4000);i.src=u};
function tinta(){const W=im.width,H=im.height,o=im.getContext('2d').getImageData(0,0,W,H),d=o.data,L=[];for(let x=0;x<W;x+=3)for(const y of[1,H-2]){const i=(Math.max(0,y)*W+x)*4;L.push(d[i+3]<20?255:.3*d[i]+.59*d[i+1]+.11*d[i+2])}for(let y=0;y<H;y+=3)for(const x of[1,W-2]){const i=(y*W+Math.max(0,x))*4;L.push(d[i+3]<20?255:.3*d[i]+.59*d[i+1]+.11*d[i+2])}L.sort((a,b)=>a-b);const bg=L[L.length>>1],esc=bg<90,B=esc?255-bg:bg,t=$('cl').value/100*B,g=Math.max(12,(B-t)*(1-$('ct').value/130)),cor=$('col').checked;
  for(let i=0;i<d.length;i+=4){let l=d[i+3]<20?255:.3*d[i]+.59*d[i+1]+.11*d[i+2];if(cor&&d[i+3]>19)l=Math.min(l,255-(Math.max(d[i],d[i+1],d[i+2])-Math.min(d[i],d[i+1],d[i+2]))*1.3);if(esc&&d[i+3]>19)l=255-l;const a=Math.max(0,Math.min(1,(B-t-l)/g))*(d[i+3]<20?0:1);if(!cor)d[i]=d[i+1]=d[i+2]=20;d[i+3]=a*255}return o}
function mostra(){$('oCl').textContent=$('cl').value+'%';$('oCt').textContent=$('ct').value+'%';px.clearRect(0,0,pv.width,pv.height);if(modo!='des'){px.drawImage(im,0,0);return}px.putImageData(tinta(),0,0);if(crop){const[x,y,w,h]=crop;px.save();px.fillStyle='rgba(20,33,31,.55)';px.beginPath();px.rect(0,0,pv.width,pv.height);px.rect(x,y,w,h);px.fill('evenodd');px.lineWidth=Math.max(2,pv.width/250);px.strokeStyle='#b92d1c';px.strokeRect(x,y,w,h);px.restore()}}
const pp=e=>{const r=pv.getBoundingClientRect();return[Math.max(0,Math.min(pv.width,(e.clientX-r.left)/r.width*pv.width)),Math.max(0,Math.min(pv.height,(e.clientY-r.top)/r.height*pv.height))]};
let mt=null;const mr=()=>{if(!mt)mt=requestAnimationFrame(()=>{mt=null;mostra()})};
pv.onpointerdown=e=>{const p=pp(e);if(modo=='tom'){const n=9,x=Math.max(0,Math.min(im.width-n,Math.round(p[0]-4))),y=Math.max(0,Math.min(im.height-n,Math.round(p[1]-4))),d=im.getContext('2d').getImageData(x,y,n,n).data,s=[0,0,0];for(let i=0;i<d.length;i+=4)for(let c=0;c<3;c++)s[c]+=d[i+c];body.tom='#'+s.map(v=>Math.round(v/(d.length/4)).toString(16).padStart(2,'0')).join('');tom();rc();grava('config','corpo',body);$('dlg').close();msg('Tom de pele aplicado.',2500);return}cd=p;pv.setPointerCapture(e.pointerId)};
pv.onpointermove=e=>{if(!cd)return;const p=pp(e);crop=[Math.min(p[0],cd[0]),Math.min(p[1],cd[1]),Math.abs(p[0]-cd[0]),Math.abs(p[1]-cd[1])];mr()};pv.onpointerup=pv.onpointercancel=()=>{cd=null;if(crop&&(crop[2]<15||crop[3]<15))crop=null;mr()};
for(const i of['cl','ct','col'])$(i).oninput=mr;$('all').onclick=()=>{crop=null;mostra()};$('no').onclick=()=>$('dlg').close();
$('up').onclick=()=>$('file').click();$('file').onchange=e=>{abre(e.target.files[0],'des');e.target.value=''};$('tom').onclick=()=>$('file2').click();$('file2').onchange=e=>{abre(e.target.files[0],'tom');e.target.value=''};
$('ok').onclick=async()=>{const o=tinta(),W=o.width,H=o.height,[cx,cy,cw,ch]=(crop||[0,0,W,H]).map(Math.round);let x0=W,y0=H,x1=-1,y1=-1;for(let y=cy;y<Math.min(H,cy+ch);y++)for(let x=cx;x<Math.min(W,cx+cw);x++)if(o.data[(y*W+x)*4+3]>40){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<0)return void($('dn').textContent='Não sobrou nada do desenho. Diminua "Limpar fundo".');
  const w=x1-x0+1,h=y1-y0+1,c=el('canvas');c.width=w+8;c.height=h+8;c.getContext('2d').putImageData(o,4-x0,4-y0,x0,y0,w,h);const nome=$('nm').value.trim()||'Meu desenho',d={id:uid(),nome,cm:12,meu:1,em:Date.now()};$('ok').disabled=true;
  try{const src=c.toDataURL('image/png');if(!await Guarda.imgPut(d.id,src))throw Error('sem espaço');grava('designs',d.id,d);d.src=src;
    des.push(d);arm=d;sel=null;$('dlg').close();aba('des');ui();msg('Agora toque no corpo onde quer a tatuagem.')}catch(e){$('dn').textContent='Não consegui guardar o desenho. Tente de novo.'}$('ok').disabled=false};
let cf=0;$('deld').onclick=async()=>{if(!arm?.meu)return;if(Date.now()-cf>4000){cf=Date.now();$('deld').textContent='Toque de novo para excluir';return}const d=arm;for(const a of tat.filter(x=>x.d==d.id))grava('tattoos',a.id,null);tat=tat.filter(x=>x.d!=d.id);des=des.filter(x=>x!=d);hist=[];$('undo').disabled=true;arm=null;msg('');limpa();grava('designs',d.id,null);Guarda.imgPut(d.id,null);ui();dirty=2;};
// ---------- início
const recebe=(o)=>{des=[...PADRAO,...(o.des||[]).filter(d=>d&&d.id&&typeof d.src=='string'&&/^data:image\//.test(d.src))];const nt=Corpo.pt.length/3;tat=(o.tat||[]).filter(a=>a&&Number.isInteger(a.tri)&&a.tri>=0&&a.tri<nt&&Array.isArray(a.b));if(o.body&&o.body.alt)body={...body,...o.body}};
let meuCorpo=null;
async function veste(a){meuCorpo=a||null;if(a&&body.av!=a.j.v)body={...body,...a.j.body,av:a.j.v};if(!a||body.neutro){Avatar.tira();return false}Avatar.aplica(a.j);if(!peleA||peleA.userData!=a.sha){const t=await tl.loadAsync(a.pele);t.encoding=T.sRGBEncoding;t.anisotropy=R.capabilities.getMaxAnisotropy();t.userData=a.sha;peleA=t}return true}
const troca=async a=>{await veste(a);rc();tom();molda();areas()};
const avatar=async()=>{if(!Guarda.ligado)return rc();if(!meuCorpo)msg('Buscando seu corpo no repositório privado…');try{const a=await Guarda.avatarNovo();if(a){await troca(a);grava('config','corpo',body);frente();msg('Seu corpo está pronto.',2500)}else if(!meuCorpo)msg('')}catch(e){if(!meuCorpo)msg('Não consegui baixar seu corpo agora. Tento de novo na próxima abertura.',4000)}rc()};
(async()=>{try{
  const bt=tl.loadAsync('pele.jpg');await Corpo.load(n=>msg('Carregando o corpo… '+Math.round(n/1024)+' KB'));const t=await bt;t.encoding=T.sRGBEncoding;t.anisotropy=8;peleN=t;
  try{await veste(await Guarda.avatar())}catch(e){console.warn(e)}
  recebe(await Guarda.tudo());
  rc();tom();molda();areas();frente();if(alvo){cam.position.copy(alvo.p);ct.target.copy(alvo.t);alvo=null}ready=true;ui();msg(tat.length?'':'Escolha um desenho e toque no corpo.',5000);
}catch(e){msg('Não consegui carregar o corpo 3D. Atualize a página.');console.error(e);return}
$('foto').hidden=false;$('foto').onclick=()=>{R.render(sc,cam);const c=el('canvas');c.width=cv.width;c.height=cv.height;const x=c.getContext('2d'),g=x.createRadialGradient(c.width/2,c.height*.42,0,c.width/2,c.height*.42,Math.max(c.width,c.height)*.6);g.addColorStop(0,'#4b716b');g.addColorStop(1,'#1d3a37');x.fillStyle=g;x.fillRect(0,0,c.width,c.height);x.drawImage(cv,0,0);c.toBlob(b=>{const u=URL.createObjectURL(b),a=el('a',{href:u,download:'minha-tattoo.png'});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),9000)},'image/png')};
// chegou alteração de outro aparelho: espera a pessoa soltar o dedo antes de redesenhar
let mexe=0;addEventListener('pointerdown',()=>{mexe++},true);for(const t of['pointerup','pointercancel'])addEventListener(t,()=>{mexe=0},true);
const novo=async()=>{while(mexe||$('dlg').open)await new Promise(r=>setTimeout(r,400));const o=await Guarda.tudo(),bd=JSON.stringify(body),ar=arm?.id;recebe(o);hist=[];$('undo').disabled=true;if(ar)arm=des.find(d=>d.id==ar)||null;if(!tat.some(x=>x.id==sel))sel=null;limpa();if(bd!=JSON.stringify(body)){await veste(meuCorpo);rc();tom();molda();areas()}else tat.forEach(desenha);ui(true);dirty=2};
Guarda.liga({msg,novo,av:avatar,st:t=>{$('sv').textContent=t}});
})();
$('neu').onclick=async()=>{body.neutro=!body.neutro;$('neu').disabled=true;await troca(meuCorpo);$('neu').disabled=false;grava('config','corpo',body)};
$('con').onclick=()=>{$('gE').textContent='';$('gT').value='';if(Guarda.repo)$('gR').value=Guarda.repo;$('gOff').hidden=!Guarda.ligado;$('ghd').showModal()};
$('ghf').onsubmit=async e=>{e.preventDefault();$('gGo').disabled=true;$('gE').textContent='Conferindo…';try{await Guarda.conecta($('gR').value,$('gT').value);$('gT').value='';$('ghd').close();msg('Conectado.',2500)}catch(x){$('gE').textContent=x.message}$('gGo').disabled=false};
$('gX').onclick=()=>$('ghd').close();$('gOff').onclick=()=>{Guarda.desliga();troca(null);$('ghd').close();msg('Desconectado. Tudo continua neste aparelho.',3000)};
}
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
