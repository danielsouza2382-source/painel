// Aplica o corpo pessoal (forma, pele e cabelo) sobre o corpo neutro.
// Os arquivos do avatar NAO ficam nesta pasta publica: vêm do repositório privado de dados.
const Avatar={
 aplica(j){const B=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
  const d=B(j.d,Int16Array),q=Corpo.j.q;Corpo.base0=Corpo.base0||Corpo.base;const n=new Float32Array(Corpo.base0);if(d.length!=n.length)throw Error('avatar');for(let i=0;i<n.length;i++)n[i]+=d[i]/j.q*q;Corpo.base=n;
  this.eye=j.eye;this.hair=B(j.hair,Float32Array);this.cap=B(j.cap,Uint32Array);this.on=true},
 tira(){if(Corpo.base0)Corpo.base=Corpo.base0;this.on=false},
 // fios pintados numa faixa; cada cacho é uma fita enrolada com essa textura
 fios(T){if(this.tx)return this.tx;const c=document.createElement('canvas');c.width=128;c.height=512;const x=c.getContext('2d');let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;x.lineCap='round';
  for(let i=0;i<150;i++){const a=6+r()*116,f=.35+.65*r(),l=60+r()*120,v=30+r()*200;x.strokeStyle=`rgb(${v},${v},${v})`;x.lineWidth=1.1+r()*2.6;x.beginPath();x.moveTo(a,r()*25);x.bezierCurveTo(a+r()*14-7,170,a+r()*18-9,340,64+(a-64)*(.35+r()*.6),300+f*205);x.stroke()}
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return this.tx=t},
 cachos(T,H){const g=new T.BufferGeometry(),pos=[],nor=[],uv=[],ix=[];
  for(let f=0;f<2;f++){const NS=30,b0=pos.length/3,vo=2.15;for(let i=0;i<=NS;i++){const t=i/NS,a=t*Math.PI*2*vo+f*2.6,r=(f?.72:1)*(.72+.35*Math.sin(t*2.6)),cx=Math.cos(a),cz=Math.sin(a),w=.5*(1-.4*t*t)/vo*.62;
    for(const e of[-1,1]){pos.push(cx*r*(1+e*.06),t+e*w*.5,cz*r*(1+e*.06));nor.push(cx*.8,.3*e,cz*.8);uv.push((e+1)/2,1-t)}}
   for(let i=0;i<NS;i++){const a=b0+i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}}
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
  const h=this.hair,n=h.length/10,mt=new T.MeshStandardMaterial({color:0xffffff,map:this.fios(T),alphaTest:.42,side:T.DoubleSide,roughness:.55,metalness:0,envMapIntensity:.65}),m=new T.InstancedMesh(g,mt,n),M=new T.Matrix4(),p=new T.Vector3(),d=new T.Vector3(),u=new T.Vector3(0,1,0),q=new T.Quaternion(),q2=new T.Quaternion(),s=new T.Vector3(),c=new T.Color();
  mt.alphaToCoverage=true;for(let i=0;i<n;i++){const o=i*10;p.set(h[o],h[o+1],h[o+2]).multiplyScalar(H);d.set(h[o+3],h[o+4],h[o+5]);q.setFromUnitVectors(u,d).multiply(q2.setFromAxisAngle(u,h[o+8]));s.set(h[o+7]*H,h[o+6]*H,h[o+7]*H);m.setMatrixAt(i,M.compose(p,q,s));m.setColorAt(i,c.setRGB(.1,.066,.046).multiplyScalar(h[o+9]))}
  m.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:this.fios(T),alphaTest:.42});m.castShadow=m.receiveShadow=true;m.frustumCulled=false;return m},
 calota(T){const P=Corpo.P,N=Corpo.Nr,pt=Corpo.pt,id=new Map(),pos=[],nor=[],ix=[];for(const t of this.cap)for(let k=0;k<3;k++){const v=pt[t*3+k];let i=id.get(v);if(i===undefined){i=id.size;id.set(v,i);const h=.004+.002*Math.sin(v*12.9);for(let c=0;c<3;c++){pos.push(P[v*3+c]+N[v*3+c]*h);nor.push(N[v*3+c])}}ix.push(i)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setIndex(ix);const m=new T.Mesh(g,new T.MeshStandardMaterial({color:new T.Color(.012,.009,.007),roughness:1,envMapIntensity:.2}));m.receiveShadow=true;m.frustumCulled=false;return m}
};
