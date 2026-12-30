// Corpo: subdivide a malha, aplica medidas e "embrulha" os desenhos na pele.
const Corpo={
async load(prog){
  const r=await fetch('corpo.json');if(!r.ok)throw Error('corpo '+r.status);
  let txt='';
  if(r.body){const rd=r.body.getReader(),td=new TextDecoder();let n=0;for(;;){const{done,value}=await rd.read();if(done)break;n+=value.length;txt+=td.decode(value,{stream:true});prog(n)}txt+=td.decode()}else txt=await r.text();
  const j=JSON.parse(txt),B=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
  this.j=j;this.base=B(j.pos,Int16Array);this.mo=j.morph.map(m=>B(m,Int16Array));this.reg0=B(j.reg,Uint8Array);
  this.topo(B(j.f,Uint16Array),B(j.ft,Uint16Array),B(j.uv,Uint16Array));
},
topo(f,ft,uv){
  const n=this.j.n,m=f.length/4,E=new Map(),eA=[],eF=[],fe=new Int32Array(m*4);
  for(let q=0;q<m;q++)for(let k=0;k<4;k++){const a=f[q*4+k],b=f[q*4+(k+1)%4],key=a<b?a*65536+b:b*65536+a;let e=E.get(key);if(e===undefined){e=eA.length/2;E.set(key,e);eA.push(a,b);eF.push(q,-1)}else eF[e*2+1]=q;fe[q*4+k]=e}
  const ne=eA.length/2,N=n+ne+m;Object.assign(this,{n,m,ne,N,f,fe,eA:Int32Array.from(eA),eF:Int32Array.from(eF)});
  // vertices de desenho separados nas costuras da textura
  const key=new Map(),rp=[],ru=[],tri=[],pt=[],U=1/65535;
  const rv=(p,id,u,v)=>{const k=p*1e6+id;let i=key.get(k);if(i===undefined){i=rp.length;key.set(k,i);rp.push(p);ru.push(u,v)}return i};
  const ueM=new Map();let ueN=uv.length/2;
  for(let q=0;q<m;q++){const c=[0,1,2,3].map(k=>{const t=ft[q*4+k];return[uv[t*2]*U,uv[t*2+1]*U,t]}),F=n+ne+q;
    const cu=(c[0][0]+c[1][0]+c[2][0]+c[3][0])/4,cv=(c[0][1]+c[1][1]+c[2][1]+c[3][1])/4,V=[],W=[];
    for(let k=0;k<4;k++){const a=c[k],b=c[(k+1)%4],kk=Math.min(a[2],b[2])*65536+Math.max(a[2],b[2]);let id=ueM.get(kk);if(id===undefined){id=ueN++;ueM.set(kk,id)}
      V.push(rv(f[q*4+k],a[2],a[0],a[1]));W.push(rv(n+fe[q*4+k],id,(a[0]+b[0])/2,(a[1]+b[1])/2))}
    const fv=rv(F,500000+q,cu,cv);
    for(let k=0;k<4;k++){const a=V[k],b=W[k],d=W[(k+3)%4];tri.push(a,b,fv,a,fv,d)}}
  this.rp=Int32Array.from(rp);this.uv=Float32Array.from(ru);this.tri=Uint32Array.from(tri);this.pt=this.tri.map(i=>this.rp[i]);
  // vizinhos (com diagonais) e regiao
  const cnt=new Int32Array(N+1),pt_=this.pt,ed=new Set();
  const add=(a,b)=>{ed.add(a<b?a*N+b:b*N+a)};
  for(let i=0;i<pt_.length;i+=6){const a=pt_[i],b=pt_[i+1],c=pt_[i+2],d=pt_[i+5];add(a,b);add(b,c);add(c,d);add(d,a);add(a,c);add(b,d)}
  for(const k of ed){cnt[Math.floor(k/N)+1]++;cnt[k%N+1]++}for(let i=0;i<N;i++)cnt[i+1]+=cnt[i];
  const nb=new Int32Array(cnt[N]),o=cnt.slice();for(const k of ed){const a=Math.floor(k/N),b=k%N;nb[o[a]++]=b;nb[o[b]++]=a}
  this.ni=cnt;this.nb=nb;this.reg=new Uint8Array(N);
  this.reg.set(this.reg0);for(let e=0;e<ne;e++)this.reg[n+e]=this.reg0[eA[e*2]];for(let q=0;q<m;q++)this.reg[n+ne+q]=this.reg0[f[q*4]];
},
shape(cm,mus,pes){
  const{n,m,ne,N,f,fe,eA,eF,base,mo}=this,w=[Math.max(0,mus),Math.max(0,-mus),Math.max(0,pes),Math.max(0,-pes)],b=new Float32Array(n*3);
  let lo=9;for(let i=0;i<n*3;i++){let x=base[i];for(let k=0;k<4;k++)if(w[k])x+=w[k]*mo[k][i];b[i]=x/this.j.q;if(i%3==1&&b[i]<lo)lo=b[i]}
  let hi=0;for(let i=1;i<n*3;i+=3){b[i]-=lo;hi=Math.max(hi,b[i])}
  const s=cm/100/hi;this.s=s;for(let i=0;i<n*3;i++)b[i]*=s;this.b=b;
  const P=new Float32Array(N*3),cF=n+ne;
  for(let q=0;q<m;q++)for(let c=0;c<3;c++)P[(cF+q)*3+c]=(b[f[q*4]*3+c]+b[f[q*4+1]*3+c]+b[f[q*4+2]*3+c]+b[f[q*4+3]*3+c])/4;
  const v=new Float32Array(n),Q=new Float32Array(n*3),R=new Float32Array(n*3),bs=new Float32Array(n*3),bc=new Uint8Array(n);
  for(let q=0;q<m;q++)for(let k=0;k<4;k++){const i=f[q*4+k];v[i]++;for(let c=0;c<3;c++)Q[i*3+c]+=P[(cF+q)*3+c]}
  for(let e=0;e<ne;e++){const a=eA[e*2],d=eA[e*2+1],q=eF[e*2+1];for(let c=0;c<3;c++){const x=b[a*3+c],y=b[d*3+c],md=(x+y)/2;
    P[(n+e)*3+c]=q<0?md:(x+y+P[(cF+eF[e*2])*3+c]+P[(cF+q)*3+c])/4;
    R[a*3+c]+=md;R[d*3+c]+=md;if(q<0){bs[a*3+c]+=y;bs[d*3+c]+=x}}if(q<0){bc[a]++;bc[d]++}}
  for(let i=0;i<n;i++)for(let c=0;c<3;c++){const k=v[i],x=b[i*3+c];P[i*3+c]=bc[i]?(bc[i]==2?.75*x+.125*bs[i*3+c]:x):(Q[i*3+c]/k+2*R[i*3+c]/k+(k-3)*x)/k}
  this.P=P;this.Nr=this.normals(P,this.pt);return this;
},
normals(P,T){const R=new Float32Array(P.length);for(let i=0;i<T.length;i+=3){const a=T[i]*3,b=T[i+1]*3,c=T[i+2]*3,x=P[b]-P[a],y=P[b+1]-P[a+1],z=P[b+2]-P[a+2],u=P[c]-P[a],v=P[c+1]-P[a+1],w=P[c+2]-P[a+2],X=y*w-z*v,Y=z*u-x*w,Z=x*v-y*u;for(const k of[a,b,c]){R[k]+=X;R[k+1]+=Y;R[k+2]+=Z}}
  for(let i=0;i<R.length;i+=3){const l=Math.hypot(R[i],R[i+1],R[i+2])||1;R[i]/=l;R[i+1]/=l;R[i+2]/=l}return R},
split(A){const o=new Float32Array(this.rp.length*3);for(let i=0;i<this.rp.length;i++){const p=this.rp[i]*3;o[i*3]=A[p];o[i*3+1]=A[p+1];o[i*3+2]=A[p+2]}return o},
// Cueca slim: casca fina e alisada sobre o quadril; o recorte é feito por cobre()
cueca(){
  const{P,Nr,pt,N,ni,nb}=this,H=this.H=P.reduce((a,x,i)=>i%3==1&&x>a?x:a,0),inn=new Uint8Array(N);
  let yc=9;for(let i=0;i<N;i++){const y=P[i*3+1]/H,x=Math.abs(P[i*3]);if(x<.006*H&&y>.4&&y<.56&&y<yc)yc=y;inn[i]=y>.42&&y<.61&&x<.15*H&&!/Mão|Ante/.test(this.j.regs[this.reg[i]])?1:0}this.yc=yc;
  const T=[];for(let i=0;i<pt.length;i+=3)if(inn[pt[i]]&&inn[pt[i+1]]&&inn[pt[i+2]])T.push(pt[i],pt[i+1],pt[i+2]);
  let S=new Float32Array(P.length);for(let i=0;i<P.length;i++)S[i]=P[i]+Nr[i]*.0026;
  for(let it=0;it<7;it++){const Z=S.slice();for(let i=0;i<N;i++){if(!inn[i])continue;let x=0,y=0,z=0,c=0;for(let k=ni[i];k<ni[i+1];k++){const q=nb[k];x+=S[q*3];y+=S[q*3+1];z+=S[q*3+2];c++}const o=i*3;x/=c;y/=c;z/=c;
    const d=(x-P[o])*Nr[o]+(y-P[o+1])*Nr[o+1]+(z-P[o+2])*Nr[o+2],g=Math.max(0,.0018-d);Z[o]=x+Nr[o]*g;Z[o+1]=y+Nr[o+1]*g;Z[o+2]=z+Nr[o+2]*g}S=Z}
  return{P:S,T:Uint32Array.from(T),H};
},
// o ponto (no corpo de braços abertos) está debaixo da cueca? mesma conta do shader em app.js
cobre(x,y,z){const H=this.H,s=(v,a,b)=>{v=Math.min(1,Math.max(0,(v-a)/(b-a)));return v*v*(3-2*v)};x=Math.abs(x)/H;y/=H;z/=H;const k=s(z,-.02,.02),top=.583-.011*k,u=Math.min(1,Math.max(0,(x-.012)/.08)),l0=this.yc+.003,h=.553,lo=l0-.0075*(1-s(x,.014,.027));return y<top&&y>lo+(h-l0)*((1-k)*Math.pow(u,2.1)+k*Math.pow(u,.85))},
// Mapa exponencial: caminha pela pele a partir do ponto e devolve o desenho embrulhado
wrap(tr,bu,bv,w,h,rot,flip){
  const{P,Nr,pt,N,ni,nb}=this,[i0,i1,i2]=[pt[tr*3],pt[tr*3+1],pt[tr*3+2]],bw=1-bu-bv,L=A=>[0,1,2].map(c=>A[i0*3+c]*bw+A[i1*3+c]*bu+A[i2*3+c]*bv);
  const p=L(P);let nn=L(Nr);const l=Math.hypot(...nn);nn=nn.map(x=>x/l);
  let up=Math.abs(nn[1])>.93?[0,0,nn[1]>0?-1:1]:[0,1,0];let d=up[0]*nn[0]+up[1]*nn[1]+up[2]*nn[2];up=up.map((x,i)=>x-d*nn[i]);const ul=Math.hypot(...up);up=up.map(x=>x/ul);
  const ri=[up[1]*nn[2]-up[2]*nn[1],up[2]*nn[0]-up[0]*nn[2],up[0]*nn[1]-up[1]*nn[0]];
  const D=this._D||(this._D=new Float32Array(N)),X=this._X||(this._X=new Float32Array(N)),Y=this._Y||(this._Y=new Float32Array(N)),A=this._A||(this._A=new Float32Array(N*3)),st=this._S||(this._S=new Uint8Array(N));
  D.fill(1e9);st.fill(0);const Rm=Math.hypot(w,h)/2+.03,hp=[];
  const push=(k,v)=>{let i=hp.length;hp.push([k,v]);while(i){const q=(i-1)>>1;if(hp[q][0]<=k)break;hp[i]=hp[q];i=q}hp[i]=[k,v]},pop=()=>{const t=hp[0],e=hp.pop();if(hp.length){let i=0;for(;;){let c=2*i+1;if(c>=hp.length)break;if(c+1<hp.length&&hp[c+1][0]<hp[c][0])c++;if(hp[c][0]>=e[0])break;hp[i]=hp[c];i=c}hp[i]=e}return t};
  // transporta o eixo "direita" (a) da normal n para a normal m
  const tp=(ax,ay,az,o)=>{const x=Nr[o],y=Nr[o+1],z=Nr[o+2],k=ax*x+ay*y+az*z;ax-=k*x;ay-=k*y;az-=k*z;const q=Math.hypot(ax,ay,az)||1;return[ax/q,ay/q,az/q]};
  const step=(ox,oy,oz,nx,ny,nz,ax,ay,az,q)=>{let x=P[q*3]-ox,y=P[q*3+1]-oy,z=P[q*3+2]-oz;const len=Math.hypot(x,y,z),k=x*nx+y*ny+z*nz;x-=k*nx;y-=k*ny;z-=k*nz;const t=len/(Math.hypot(x,y,z)||1),bx=ny*az-nz*ay,by=nz*ax-nx*az,bz=nx*ay-ny*ax;return[(x*ax+y*ay+z*az)*t,(x*bx+y*by+z*bz)*t,len]};
  for(const q of[i0,i1,i2]){const[s,t,len]=step(...p,...nn,...ri,q);X[q]=s;Y[q]=t;const a=tp(...ri,q*3);A.set(a,q*3);D[q]=len;push(len,q)}
  const seed=new Set([i0,i1,i2]),got=[];
  while(hp.length){const[dq,q]=pop();if(st[q]||dq>D[q]+1e-6)continue;if(dq>Rm)break;
    if(!seed.has(q)){let sx=0,sy=0,sw=0,a0=0,a1=0,a2=0;for(let k=ni[q];k<ni[q+1];k++){const r=nb[k];if(!st[r])continue;const o=r*3,[s,t,len]=step(P[o],P[o+1],P[o+2],Nr[o],Nr[o+1],Nr[o+2],A[o],A[o+1],A[o+2],q),g=1/(len+1e-6)/(1+Math.max(0,(D[r]+len-dq))*400);sx+=(X[r]+s)*g;sy+=(Y[r]+t)*g;a0+=A[o]*g;a1+=A[o+1]*g;a2+=A[o+2]*g;sw+=g}
      X[q]=sx/sw;Y[q]=sy/sw;A.set(tp(a0,a1,a2,q*3),q*3)}
    st[q]=1;got.push(q);
    for(let k=ni[q];k<ni[q+1];k++){const r=nb[k];if(st[r])continue;const nd=dq+Math.hypot(P[r*3]-P[q*3],P[r*3+1]-P[q*3+1],P[r*3+2]-P[q*3+2]);if(nd<D[r]){D[r]=nd;push(nd,r)}}}
  // rx: uv do desenho
  const c=Math.cos(rot),s=Math.sin(rot),id=new Map(),ids=[],pos=[],nor=[],uv=[],ix=[],tl=[],uq=q=>{const x=X[q]*c+Y[q]*s,y=-X[q]*s+Y[q]*c;return[(flip?-x:x)/w+.5,y/h+.5]};
  const vt=q=>{let i=id.get(q);if(i===undefined){i=id.size;id.set(q,i);ids.push(q);pos.push(P[q*3],P[q*3+1],P[q*3+2]);nor.push(Nr[q*3],Nr[q*3+1],Nr[q*3+2]);uv.push(...uq(q))}return i};
  for(let i=0;i<pt.length;i+=3){const a=pt[i],b=pt[i+1],e=pt[i+2];if(!(st[a]&&st[b]&&st[e]))continue;
    let bad=0;for(const[g,k]of[[a,b],[b,e],[e,a]]){const l3=Math.hypot(P[g*3]-P[k*3],P[g*3+1]-P[k*3+1],P[g*3+2]-P[k*3+2]);if(Math.hypot(X[g]-X[k],Y[g]-Y[k])>l3*2.2+.002)bad=1}if(bad)continue;
    const ua=uq(a),ub=uq(b),uc=uq(e);if(Math.min(ua[0],ub[0],uc[0])>1||Math.max(ua[0],ub[0],uc[0])<0||Math.min(ua[1],ub[1],uc[1])>1||Math.max(ua[1],ub[1],uc[1])<0)continue;
    ix.push(vt(a),vt(b),vt(e));tl.push(i/3)}
  return{pos,nor,uv,ix,tl,ids};
}};
