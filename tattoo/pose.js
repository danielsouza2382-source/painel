// Esqueleto, poses e caminhada. Cada osso guarda a rotação global em relação ao corpo de braços abertos.
const Pose={nome:'relaxado',
async load(){const r=await fetch('pose.json');if(!r.ok)throw Error('pose '+r.status);const j=await r.json(),B=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));this.j=j;this.g=Object.fromEntries(j.nome.map((n,i)=>[n,i]));
  // pesos da malha original -> malha subdividida
  const{n,m,ne,N,f,eA}=Corpo,K=j.nome.length,W=new Float32Array(N*K),I=B(j.i),w=B(j.w);for(let i=0;i<n;i++)for(let k=0;k<4;k++)W[i*K+I[i*4+k]]+=w[i*4+k];
  const mix=(o,L)=>{for(const q of L)for(let k=0;k<K;k++)W[o*K+k]+=W[q*K+k]/L.length};
  for(let e=0;e<ne;e++)mix(n+e,[eA[e*2],eA[e*2+1]]);for(let q=0;q<m;q++)mix(n+ne+q,[f[q*4],f[q*4+1],f[q*4+2],f[q*4+3]]);
  this.si=new Uint8Array(N*4);this.sw=new Float32Array(N*4);for(let i=0;i<N;i++){let s=0;for(let c=0;c<4;c++){let b=0,v=-1;for(let k=0;k<K;k++)if(W[i*K+k]>v){v=W[i*K+k];b=k}this.si[i*4+c]=b;this.sw[i*4+c]=Math.max(0,v);s+=Math.max(0,v);W[i*K+b]=-1}for(let c=0;c<4;c++)this.sw[i*4+c]/=s}},
monta(T,sc){const j=this.j,s=Corpo.s,b=Corpo.b;this.J=j.j.map(([r,o])=>{const v=new T.Vector3();for(const i of r)v.add(new T.Vector3(b[i*3],b[i*3+1],b[i*3+2]));return v.divideScalar(r.length).add(new T.Vector3(...o).multiplyScalar(s))});
  if(!this.os){this.T=T;this.os=j.nome.map(()=>new T.Bone());j.pai.forEach((p,i)=>p<0?sc.add(this.os[i]):this.os[p].add(this.os[i]));this.sk=new T.Skeleton(this.os,this.os.map(()=>new T.Matrix4()));this.Q=this.os.map(()=>new T.Quaternion());this.de=this.os.map(()=>new T.Quaternion())}
  j.pai.forEach((p,i)=>{this.os[i].position.copy(this.J[i]);if(p>=0)this.os[i].position.sub(this.J[p]);this.sk.boneInverses[i].makeTranslation(-this.J[i].x,-this.J[i].y,-this.J[i].z)});this.y0=this.J[0].y;this.aplica(0,1)},
// atributos de osso para uma geometria cujos vértices são ids da malha
liga(g,ids){const n=ids.length,a=new Uint8Array(n*4),w=new Float32Array(n*4);for(let i=0;i<n;i++)for(let k=0;k<4;k++){a[i*4+k]=this.si[ids[i]*4+k];w[i*4+k]=this.sw[ids[i]*4+k]}g.setAttribute('skinIndex',new this.T.BufferAttribute(a,4));g.setAttribute('skinWeight',new this.T.BufferAttribute(w,4));return g},
LISTA:[['relaxado','Relaxado'],['caminhar','Caminhar'],['aberto','Braços abertos'],['flex','Flexionando'],['cabeca','Mãos na cabeça'],['cintura','Mãos na cintura'],['modelo','Modelo'],['frente','Braço à frente'],['alto','Braço erguido']],
// alvo: rotação global por osso
alvo(nome,t){const T=this.T,g=this.g,J=this.J,V=(...a)=>new T.Vector3(...a),Q=this.Q,E=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ')),I=new T.Quaternion();
  const P={cor:[0,0,0],lom:[0,0,0],tor:[0,0,0],cab:[0,0,0],L:{},R:{}},res=Math.sin(t*1.5)*.006;
  const baixo={a:[.22,-1,-.03],f:[.11,-1,.2],tw:.25},perna={c:[.085,-1,.02],p:[.05,-1,-.05],y:.12};
  for(const S of'LR')P[S]={...baixo,...perna};
  if(nome=='flex')for(const S of'LR')Object.assign(P[S],{a:[1,.16,.12],f:[-.42,1,.12],tw:0,tf:1.5});
  if(nome=='cabeca')for(const S of'LR')Object.assign(P[S],{a:[.85,.62,.12],f:[-1,.4,-.55],tw:0});
  if(nome=='cintura')for(const S of'LR')Object.assign(P[S],{a:[.72,-.8,-.22],f:[-.5,-.78,.2],tw:0});
  if(nome=='modelo'){Object.assign(P.L,{c:[.16,-1,.12],p:[.1,-1,-.12],y:.4});Object.assign(P.R,{a:[.72,-.8,-.22],f:[-.5,-.78,.2],tw:0});P.cor=[0,.08,-.035];P.tor=[0,-.12,.06];P.cab=[0,-.1,.02]}
  if(nome=='frente')Object.assign(P.L,{a:[.18,-.35,1],f:[-.35,.12,1],tw:-.5});
  if(nome=='alto'){Object.assign(P.L,{a:[.42,1,.05],f:[.05,1,.05],tw:0});P.tor=[0,0,.05]}
  if(nome=='caminhar'){const p=t*5.4;for(const[S,o]of[['L',0],['R',Math.PI]]){const s=Math.sin(p+o),c=Math.cos(p+o),h=.05+.38*s,k=.1+.95*Math.pow(Math.max(0,c),1.4),sh=h-k,ar=-.34*s;
      Object.assign(P[S],{c:[.045,-Math.cos(h),Math.sin(h)],p:[.0,-Math.cos(sh),Math.sin(sh)],y:.07,pe:.28*Math.max(0,s)-.62*Math.pow(Math.max(0,-s),3)-.25*Math.max(0,c),a:[.2,-Math.cos(ar),Math.sin(ar)],f:[.06,-Math.cos(ar+.32),Math.sin(ar+.32)]})}
    const s=Math.sin(p);P.cor=[.03,-.07*s,.025*Math.cos(p)];P.tor=[.02,.12*s,0];P.cab=[0,.01*s,0]}
  if(nome=='aberto'){for(const q of Q)q.copy(I);return}
  Q[g.raiz].copy(E(...P.cor));Q[g.lombar].copy(E(...P.cor.map((x,i)=>x*.5+P.tor[i]*.5)));Q[g.torax].copy(E(P.tor[0]-res,P.tor[1],P.tor[2]));Q[g.cab].copy(E(...P.cab));Q[g.pesc].copy(Q[g.torax]).slerp(Q[g.cab],.5);
  const mira=(o,filho,base,d,k)=>{const r=J[filho].clone().sub(J[o]).normalize().applyQuaternion(base),q=new T.Quaternion().setFromUnitVectors(r,d);return q.multiply(base)};
  for(const S of'LR'){const m=S=='L'?1:-1,D=a=>V(a[0]*m,a[1],a[2]).normalize(),L=P[S],o=k=>g[k+S],tx=Q[g.torax],dir=D(L.a).applyQuaternion(tx),up=mira(o('braco'),o('ante'),tx,dir);
    Q[o('clav')].copy(tx).slerp(up,L.a[1]>0?.22:.08);const f=D(L.f).applyQuaternion(tx),tw=new T.Quaternion().setFromAxisAngle(dir,(L.tw||0)*m);Q[o('braco')].copy(up);
    const fa=mira(o('ante'),o('mao'),up,f);Q[o('ante')].copy(new T.Quaternion().setFromAxisAngle(f,((L.tw||0)+(L.tf||0)*.6)*m)).multiply(fa);Q[o('mao')].copy(new T.Quaternion().setFromAxisAngle(f,((L.tw||0)*1.4+(L.tf||0))*m)).multiply(fa);
    // dedos levemente fechados
    const eixo=J[o('ded')].clone().sub(J[o('mao')]).cross(V(0,1,0)).normalize().applyQuaternion(Q[o('mao')]);Q[o('ded')].copy(new T.Quaternion().setFromAxisAngle(eixo,nome=='flex'?-1.5:-.28)).multiply(Q[o('mao')]);
    const rz=Q[g.raiz],cx=mira(o('coxa'),o('perna'),rz,D(L.c));Q[o('coxa')].copy(cx);Q[o('perna')].copy(mira(o('perna'),o('pe'),cx,D(L.p)));Q[o('pe')].copy(E(-(L.pe||0),(L.y-.2)*m,0));Q[o('dpe')].copy(E(Math.min(0,-(L.pe||0))*0,(L.y-.2)*m,0)).slerp(Q[o('pe')],(L.pe||0)<0?.25:1)}},
aplica(t,k){const j=this.j;this.alvo(this.nome,t);const q=new this.T.Quaternion();j.pai.forEach((p,i)=>{q.copy(this.Q[i]);if(p>=0)q.premultiply(this.Q[p].clone().invert());this.os[i].quaternion.copy(this.de[i]).slerp(q,k)});
  const r=this.os[0];r.position.y=this.y0;r.updateMatrixWorld(true);let lo=9;const v=new this.T.Vector3();for(const S of'LR'){const p=this.os[this.g['pe'+S]],d=this.os[this.g['dpe'+S]],a=this.J[this.g['pe'+S]].y,b=this.J[this.g['dpe'+S]].y;lo=Math.min(lo,v.set(0,-a,-.045).applyMatrix4(p.matrixWorld).y,v.set(0,-b,0).applyMatrix4(d.matrixWorld).y,v.set(0,-b,.05).applyMatrix4(d.matrixWorld).y)}
  r.position.y-=lo;r.updateMatrixWorld(true);this.velha=true},
muda(n){this.os.forEach((o,i)=>this.de[i].copy(o.quaternion));this.nome=n},
// posição atual da pele (para o toque e para a câmera)
posa(){if(!this.velha&&this.PP)return this;const N=Corpo.N,P=Corpo.P,R=Corpo.Nr,A=this.PP&&this.PP.length==N*3?this.PP:new Float32Array(N*3),B=this.NN&&this.NN.length==N*3?this.NN:new Float32Array(N*3),M=this.os.map((o,i)=>o.matrixWorld.clone().multiply(this.sk.boneInverses[i]).elements),{si,sw}=this;
  for(let i=0;i<N;i++){const o=i*3,x=P[o],y=P[o+1],z=P[o+2],u=R[o],v=R[o+1],w=R[o+2];let a=0,b=0,c=0,d=0,e=0,f=0;for(let k=0;k<4;k++){const q=sw[i*4+k];if(!q)continue;const m=M[si[i*4+k]];a+=q*(m[0]*x+m[4]*y+m[8]*z+m[12]);b+=q*(m[1]*x+m[5]*y+m[9]*z+m[13]);c+=q*(m[2]*x+m[6]*y+m[10]*z+m[14]);d+=q*(m[0]*u+m[4]*v+m[8]*w);e+=q*(m[1]*u+m[5]*v+m[9]*w);f+=q*(m[2]*u+m[6]*v+m[10]*w)}A[o]=a;A[o+1]=b;A[o+2]=c;B[o]=d;B[o+1]=e;B[o+2]=f}
  this.PP=A;this.NN=B;this.velha=false;this.vez=(this.vez||0)+1;return this}
};
