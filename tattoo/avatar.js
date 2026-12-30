// Aplica o corpo pessoal (forma, pele e cabelo) sobre o corpo neutro.
// Os arquivos do avatar NAO ficam nesta pasta publica: vêm do repositório privado de dados.
const Avatar={
 aplica(j){const B=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
  const d=B(j.d,Int16Array),q=Corpo.j.q;Corpo.base0=Corpo.base0||Corpo.base;const n=new Float32Array(Corpo.base0);if(d.length!=n.length)throw Error('avatar');for(let i=0;i<n.length;i++)n[i]+=d[i]/j.q*q;Corpo.base=n;
  this.eye=j.eye;this.hair=B(j.hair,Float32Array);this.cap=B(j.cap,Uint32Array);this.capv=j.capv?B(j.capv,Int8Array):null;this.on=true},
 tira(){if(Corpo.base0)Corpo.base=Corpo.base0;this.on=false},
 // fios pintados numa faixa; cada cacho é uma fita enrolada com essa textura
 fios(T){if(this.tx)return this.tx;const c=document.createElement('canvas');c.width=128;c.height=512;const x=c.getContext('2d');let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;x.lineCap='round';
  for(let i=0;i<150;i++){const a=6+r()*116,f=.35+.65*r(),l=60+r()*120,v=30+r()*200;x.strokeStyle=`rgb(${v},${v},${v})`;x.lineWidth=1.1+r()*2.6;x.beginPath();x.moveTo(a,r()*25);x.bezierCurveTo(a+r()*14-7,170,a+r()*18-9,340,64+(a-64)*(.35+r()*.6),300+f*205);x.stroke()}
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return this.tx=t},
 cachos(T,H,aba){const g=new T.BufferGeometry(),pos=[],nor=[],uv=[],ix=[];
  for(let f=0;f<2;f++){const NS=30,b0=pos.length/3,vo=2.15;for(let i=0;i<=NS;i++){const t=i/NS,a=t*Math.PI*2*vo+f*2.6,r=(f?.72:1)*(.72+.35*Math.sin(t*2.6)),cx=Math.cos(a),cz=Math.sin(a),w=.5*(1-.4*t*t)/vo*.62;
    for(const e of[-1,1]){pos.push(cx*r*(1+e*.06),t+e*w*.5,cz*r*(1+e*.06));nor.push(cx*.8,.3*e,cz*.8);uv.push((e+1)/2,1-t)}}
   for(let i=0;i<NS;i++){const a=b0+i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
  const h=aba?this.sob(H,aba):this.hair,n=h.length/10,mt=new T.MeshStandardMaterial({color:0xffffff,map:this.fios(T),alphaTest:.42,side:T.DoubleSide,roughness:.55,metalness:0,envMapIntensity:.65}),m=new T.InstancedMesh(g,mt,n),M=new T.Matrix4(),p=new T.Vector3(),d=new T.Vector3(),u=new T.Vector3(0,1,0),q=new T.Quaternion(),q2=new T.Quaternion(),s=new T.Vector3(),c=new T.Color();
  mt.alphaToCoverage=true;for(let i=0;i<n;i++){const o=i*10;p.set(h[o],h[o+1],h[o+2]).multiplyScalar(H);d.set(h[o+3],h[o+4],h[o+5]);q.setFromUnitVectors(u,d).multiply(q2.setFromAxisAngle(u,h[o+8]));s.set(h[o+7]*H,h[o+6]*H,h[o+7]*H);m.setMatrixAt(i,M.compose(p,q,s));m.setColorAt(i,c.setRGB(.1,.066,.046).multiplyScalar(h[o+9]))}
  m.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:this.fios(T),alphaTest:.42});m.castShadow=m.receiveShadow=true;m.frustumCulled=false;return m},
 // com boné, some o cabelo de cima e ficam só os lados e a nuca
 sob(H,aba){const h=this.hair,o=[];for(let i=0;i<h.length;i+=10){const d=aba(h[i]*H,h[i+2]*H)-h[i+1]*H;if(d<.006)continue;const q=Array.from(h.subarray(i,i+10));if(d<.03){q[6]*=.55+d*15;q[4]-=.5}o.push(...q)}return Float32Array.from(o)},
 // boné: copa moldada na cabeça, costuras, botão e aba curva
 bone(T,cor,H,olho){const P=Corpo.P,k=H/1.72,NF=96,NK=18,V=[],cb=Corpo.j.regs.map(r=>/Cabe/.test(r));let z0=9,z1=-9,top=0;
  for(let i=0;i<Corpo.N;i++){if(!cb[Corpo.reg[i]])continue;const x=P[i*3],y=P[i*3+1],z=P[i*3+2];if(y<olho-.03*k)continue;top=Math.max(top,y);if(y>olho+.035*k){z0=Math.min(z0,z);z1=Math.max(z1,z)}V.push([x,y,z])}
  const cz=(z0+z1)/2,ang=(x,z)=>Math.atan2(x,z-cz),yr=a=>{const c=Math.cos(a);return olho+k*(c>0?.032+.017*c:.032+.02*c)},aba=(x,z)=>yr(ang(x,z)),W=V.map(([x,y,z])=>[Math.atan2(x,z-cz),y,Math.hypot(x,z-cz)]);top+=.019*k;
  const ai=i=>-Math.PI+i/NF*2*Math.PI,ys=(i,j)=>{const y=yr(ai(i));return y+(top-y)*Math.sin(j/NK*Math.PI/2)**.92},S=[],G=[];
  for(let i=0;i<NF;i++){const a=ai(i),L=W.filter(w=>Math.abs(Math.atan2(Math.sin(w[0]-a),Math.cos(w[0]-a)))<.11);S.push([]);for(let j=0;j<=NK;j++){const y=ys(i,j);let m=0;for(const w of L)if(Math.abs(w[1]-y)<.011*k)m=Math.max(m,w[2]);S[i].push(m)}}
  for(let i=0;i<NF;i++){const r0=(S[i][0]||.09)+.0095*k;G.push(S[i].map((m,j)=>Math.max(j==NK?0:r0*Math.cos(j/NK*Math.PI/2)**.6,j>NK-3?0:m+.009*k)))}
  for(let t=0;t<5;t++)for(let j=0;j<NK;j++){const C=G.map(g=>g[j]);for(let i=0;i<NF;i++)G[i][j]=(C[(i+NF-2)%NF]+2*C[(i+NF-1)%NF]+3*C[i]+2*C[(i+1)%NF]+C[(i+2)%NF])/9}
  const g=new T.Group(),tx=this.pano||(this.pano=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#ddd';x.fillRect(0,0,512,512);for(let i=0;i<1024;i+=4){x.strokeStyle=i%8?'#0000001c':'#ffffff30';x.lineWidth=2;x.beginPath();x.moveTo(i,0);x.lineTo(i-512,512);x.stroke()}
    x.fillStyle='#0009';x.fillRect(0,0,3,512);x.fillRect(509,0,3,512);x.setLineDash([9,6]);x.strokeStyle='#fff8';x.lineWidth=2.5;for(const q of[14,498]){x.beginPath();x.moveTo(q,0);x.lineTo(q,512);x.stroke()}x.beginPath();x.moveTo(0,478);x.lineTo(512,478);x.stroke();x.setLineDash([]);x.fillStyle='#000b';x.beginPath();x.arc(256,205,7,0,7);x.fill();x.strokeStyle='#fff7';x.lineWidth=4;x.beginPath();x.arc(256,205,11,0,7);x.stroke();
    const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.anisotropy=8;return t})()),c=new T.Color(cor).convertSRGBToLinear(),mt=new T.MeshStandardMaterial({color:c,map:tx,bumpMap:tx,bumpScale:.0012,roughness:.92,side:T.DoubleSide,envMapIntensity:.7}),ml=new T.MeshStandardMaterial({color:c,roughness:.92,side:T.DoubleSide,envMapIntensity:.7}),
   faz=(pos,uv,ix,m)=>{const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(pos,3));if(uv)b.setAttribute('uv',new T.Float32BufferAttribute(uv,2));b.setIndex(ix);b.computeVertexNormals();const o=new T.Mesh(b,m);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;g.add(o);return b};
  let pos=[],uv=[],ix=[];for(let i=0;i<=NF;i++)for(let j=0;j<=NK;j++){const a=ai(i),r=G[i%NF][j];pos.push(Math.sin(a)*r,ys(i%NF,j),cz+Math.cos(a)*r);uv.push(i/NF*6,j/NK);if(i<NF&&j<NK){const q=i*(NK+1)+j,w=q+NK+1;ix.push(q,w,q+1,w,w+1,q+1)}}
  const b=faz(pos,uv,ix,mt),nn=b.attributes.normal;for(let j=0;j<=NK;j++){const q=NF*(NK+1)+j,v=new T.Vector3(nn.getX(j)+nn.getX(q),nn.getY(j)+nn.getY(q),nn.getZ(j)+nn.getZ(q)).normalize();nn.setXYZ(j,v.x,v.y,v.z);nn.setXYZ(q,v.x,v.y,v.z)}
  for(let i=0;i<=NF;i++)nn.setXYZ(i*(NK+1)+NK,0,1,0);
  // aba
  const A=1.12,NS=36,NT=10,rf=a=>{const u=(a+Math.PI)/(2*Math.PI)*NF,i=Math.floor(u),t=u-i;return G[(i+NF)%NF][0]*(1-t)+G[(i+1)%NF][0]*t},cam=[[],[]];pos=[];ix=[];
  for(const L of[0,1])for(let i=0;i<=NS;i++)for(let j=0;j<=NT;j++){const e=i/NS*2-1,a=e*A,t=j/NT,r=rf(a)-.003*k,x=Math.sin(a)*r,z=cz+Math.cos(a)*r,l=.071*k*Math.pow(Math.max(0,1-Math.abs(e)**2.6),.55)*t,X=x*(1+.05*t),y=yr(a)+.002*k-l*.2-(X/(.09*k))**2*.017*k*Math.min(1,l/(.03*k))-(L?.0034*k:0)*(j==NT?.6:1);pos.push(X,y,z+l)}
  const o1=(NS+1)*(NT+1);for(const L of[0,1])for(let i=0;i<NS;i++)for(let j=0;j<NT;j++){const q=L*o1+i*(NT+1)+j,w=q+NT+1;L?ix.push(q,q+1,w,w,q+1,w+1):ix.push(q,w,q+1,w,w+1,q+1)}for(let i=0;i<NS;i++){const q=i*(NT+1)+NT,w=q+NT+1;ix.push(q,w,q+o1,w,w+o1,q+o1)}faz(pos,null,ix,ml);
  const bt=new T.Mesh(new T.SphereGeometry(.0075*k,16,10),ml);bt.scale.y=.5;bt.position.set(0,top+.001,cz);g.add(bt);g.aba=aba;return g},
 calota(T){const P=Corpo.P,N=Corpo.Nr,pt=Corpo.pt,id=new Map(),pos=[],nor=[],ix=[];for(const t of this.cap)for(let k=0;k<3;k++){const v=pt[t*3+k];let i=id.get(v);if(i===undefined){i=id.size;id.set(v,i);const h=.004+.002*Math.sin(v*12.9);for(let c=0;c<3;c++){pos.push(P[v*3+c]+N[v*3+c]*h);nor.push(N[v*3+c])}}ix.push(i)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setIndex(ix);const mt=new T.MeshStandardMaterial({color:new T.Color(.012,.009,.007),roughness:1,envMapIntensity:.2}),m=new T.Mesh(g,mt);
  // a borda do corte termina em fios finos, e não no recorte dos triângulos
  if(this.capv&&this.capv.length==id.size){g.setAttribute('borda',new T.BufferAttribute(Float32Array.from(this.capv,v=>v/8),1));mt.onBeforeCompile=h=>{h.vertexShader='attribute float borda;varying float vB;varying vec3 vO;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvB=borda;vO=position;');
    h.fragmentShader='varying float vB;varying vec3 vO;\nfloat rz(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n'+h.fragmentShader.replace('#include <map_fragment>','float ga=atan(vO.x,vO.z-.03)*170.+vO.y*260.;float fi=mix(rz(vec2(floor(ga),floor(vO.y*130.))),rz(vec2(floor(ga*2.3+7.),floor(vO.y*170.+3.))),.5);if(vB<mix(-.3,6.5,fi))discard;')};mt.customProgramCacheKey=()=>'calota'}
  m.receiveShadow=true;m.frustumCulled=false;return m}
};
