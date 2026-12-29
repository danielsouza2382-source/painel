// Aplica o corpo pessoal (forma, pele e cabelo) sobre o corpo neutro.
// Os arquivos do avatar NAO ficam nesta pasta publica: vêm do repositório privado de dados.
const Avatar={
 aplica(j){const B=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
  const d=B(j.d,Int16Array),q=Corpo.j.q;Corpo.base0=Corpo.base0||Corpo.base;const n=new Float32Array(Corpo.base0);if(d.length!=n.length)throw Error('avatar');for(let i=0;i<n.length;i++)n[i]+=d[i]/j.q*q;Corpo.base=n;
  this.eye=j.eye;this.hair=B(j.hair,Float32Array);this.cap=B(j.cap,Uint32Array);this.on=true},
 tira(){if(Corpo.base0)Corpo.base=Corpo.base0;this.on=false},
 // cachos: hélices finas instanciadas sobre o couro cabeludo
 cachos(T,H){const g=new T.BufferGeometry(),pos=[],nor=[],ix=[],S=3;
  for(let f=0;f<3;f++){const NS=17,b0=pos.length/3;for(let i=0;i<=NS;i++){const t=i/NS,a=t*Math.PI*2*2.1+f*.5,r=(.8+.25*Math.sin(t*3))*(1-.13*f),c=[Math.cos(a)*r,t*(1-.08*f)+f*.03,Math.sin(a)*r],w=.13*(1-.6*t*t*t);
    for(let k=0;k<S;k++){const e=k/S*Math.PI*2,x=Math.cos(e),y=Math.sin(e),nx=Math.cos(a)*x,nz=Math.sin(a)*x;pos.push(c[0]+nx*w,c[1]+y*w*.3,c[2]+nz*w);nor.push(nx,y,nz)}}
   for(let i=0;i<NS;i++)for(let k=0;k<S;k++){const a=b0+i*S+k,b=b0+i*S+(k+1)%S;ix.push(a,a+S,b,b,a+S,b+S)}}
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setIndex(ix);
  const h=this.hair,n=h.length/10,m=new T.InstancedMesh(g,new T.MeshStandardMaterial({color:0xffffff,roughness:.42,metalness:0}),n),M=new T.Matrix4(),p=new T.Vector3(),d=new T.Vector3(),u=new T.Vector3(0,1,0),q=new T.Quaternion(),q2=new T.Quaternion(),s=new T.Vector3(),c=new T.Color();
  for(let i=0;i<n;i++){const o=i*10;p.set(h[o],h[o+1],h[o+2]).multiplyScalar(H);d.set(h[o+3],h[o+4],h[o+5]);q.setFromUnitVectors(u,d).multiply(q2.setFromAxisAngle(u,h[o+8]));s.set(h[o+7]*H,h[o+6]*H,h[o+7]*H);m.setMatrixAt(i,M.compose(p,q,s));m.setColorAt(i,c.setRGB(.017,.0115,.0085).multiplyScalar(h[o+9]))}
  m.castShadow=m.receiveShadow=true;m.frustumCulled=false;return m},
 calota(T){const P=Corpo.P,N=Corpo.Nr,pt=Corpo.pt,id=new Map(),pos=[],nor=[],ix=[];for(const t of this.cap)for(let k=0;k<3;k++){const v=pt[t*3+k];let i=id.get(v);if(i===undefined){i=id.size;id.set(v,i);const h=.006+.003*Math.sin(v*12.9);for(let c=0;c<3;c++){pos.push(P[v*3+c]+N[v*3+c]*h);nor.push(N[v*3+c])}}ix.push(i)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setIndex(ix);const m=new T.Mesh(g,new T.MeshStandardMaterial({color:new T.Color(.011,.008,.006),roughness:1}));m.receiveShadow=true;return m}
};
