// Guarda tudo no aparelho e junta com o repositório privado de dados (o mesmo do Meu painel).
// Cada tatuagem, desenho e medida é um item com data; vale a alteração mais recente.
const Guarda=(()=>{
const LS='provador-tattoo-gh-v1',GHK='tattoo-github-v1',PG=['painel-github-v1','cinemateca-github-v1','biblioteca-github-v1','meu2027-github-v1'],FILE='tattoo/dados.json',IMG='tattoo/desenhos/';
let S={v:1,items:{},del:{}},GH={repo:'',token:''},ui={},busy=false,again=false,tm=null,last=0;
try{const o=JSON.parse(localStorage.getItem(LS)||'null');if(o&&o.items)S={v:1,items:o.items,del:o.del||{}}}catch{}
try{const own=localStorage.getItem(GHK);if(own!=='null')for(const k of[GHK,...PG]){const g=JSON.parse(localStorage.getItem(k)||'null');if(g&&g.token&&g.repo){GH={repo:g.repo,token:g.token};break}}}catch{}
const persist=()=>{try{localStorage.setItem(LS,JSON.stringify(S))}catch{ui.msg?.('Este aparelho está sem espaço para guardar.',4000)}};
// imagens dos desenhos enviados: IndexedDB no aparelho
const idb=new Promise(r=>{try{const q=indexedDB.open('provador-tattoo',1);q.onupgradeneeded=()=>q.result.createObjectStore('img');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch{r(null)}});
const mem={};
const imgGet=async id=>{if(mem[id])return mem[id];const d=await idb;if(!d)return null;return new Promise(r=>{const q=d.transaction('img').objectStore('img').get(id);q.onsuccess=()=>{if(q.result)mem[id]=q.result;r(q.result||null)};q.onerror=()=>r(null)})};
const imgPut=async(id,v)=>{mem[id]=v;const d=await idb;if(!d)return false;return new Promise(r=>{const t=d.transaction('img','readwrite');v?t.objectStore('img').put(v,id):t.objectStore('img').delete(id);t.oncomplete=()=>r(true);t.onerror=t.onabort=()=>r(false)})};
const b64e=s=>{const b=new TextEncoder().encode(s);let x='';for(let i=0;i<b.length;i+=0x8000)x+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return btoa(x)};
const b64d=s=>new TextDecoder().decode(Uint8Array.from(atob(String(s).replace(/\s/g,'')),c=>c.charCodeAt(0)));
async function api(p,o={}){try{return await fetch('https://api.github.com/repos/'+GH.repo+p,{method:o.method||'GET',body:o.body,cache:'no-store',headers:{Accept:o.raw?'application/vnd.github.raw+json':'application/vnd.github+json',Authorization:'Bearer '+GH.token,...(o.body?{'Content-Type':'application/json'}:{})}})}catch{throw Object.assign(new Error('net'),{net:true})}}
const fail=r=>Object.assign(new Error('http '+r.status),{status:r.status});
async function readJ(){const r=await api('/contents/'+FILE);if(r.status===404)return{data:null};if(!r.ok)throw fail(r);const j=await r.json();if(j.encoding==='base64'&&j.content)return{data:JSON.parse(b64d(j.content)),sha:j.sha};const q=await api('/contents/'+FILE,{raw:1});if(!q.ok)throw fail(q);return{data:await q.json(),sha:j.sha}}
const stable=o=>o&&typeof o==='object'?Array.isArray(o)?'['+o.map(stable).join()+']':'{'+Object.keys(o).sort().map(k=>JSON.stringify(k)+':'+stable(o[k])).join()+'}':JSON.stringify(o)??'null';
const norm=d=>({v:1,items:d?.items&&typeof d.items==='object'?d.items:{},del:d?.del&&typeof d.del==='object'?d.del:{}});
function merge(a,b){const it={},dl={...a.del};for(const k in b.del)dl[k]=Math.max(dl[k]||0,b.del[k]);for(const s of[a.items,b.items])for(const k in s)if(!it[k]||(s[k].up||0)>(it[k].up||0))it[k]=s[k];const old=Date.now()-200*864e5;for(const k in dl){if(it[k]){if((it[k].up||0)<=dl[k])delete it[k];else delete dl[k]}if(dl[k]<old)delete dl[k]}return{v:1,items:it,del:dl}}
const blob64=s=>s.slice(s.indexOf(',')+1);
async function imagens(){let novo=false;for(const k in S.items){if(!k.startsWith('designs/'))continue;const id=k.slice(8),v=S.items[k].v;if(!/^[a-z0-9]+$/i.test(id))continue;const tem=await imgGet(id);
  if(!tem){const r=await api('/contents/'+IMG+id+'.png',{raw:1});if(r.ok){const b=new Blob([await r.arrayBuffer()],{type:'image/png'});await imgPut(id,await new Promise(z=>{const f=new FileReader();f.onload=()=>z(f.result);f.readAsDataURL(b)}));novo=true}else if(r.status!==404)throw fail(r)}
  else if(!v.na){const r=await api('/contents/'+IMG+id+'.png',{method:'PUT',body:JSON.stringify({message:'Provador de tattoos: desenho',content:blob64(tem)})});if(!r.ok&&r.status!==422)throw fail(r);if(S.items[k])S.items[k]={v:{...S.items[k].v,na:1},up:Math.max(Date.now(),(S.items[k].up||0)+1)}}}return novo}
async function sync(){if(!GH.token){ui.st?.('Salvo só neste aparelho.',false);return}if(busy){again=true;return}busy=true;ui.st?.('Sincronizando…',true);
  try{let nv=await imagens(),ok=false;for(let i=0;i<4&&!ok;i++){const{data,sha}=await readJ(),rem=norm(data),was=stable(S.items),m=merge(S,rem),snap=stable(m);S=m;persist();
      if(was!==stable(S.items)){nv=true}
      if(snap!==stable(rem)){const p=await api('/contents/'+FILE,{method:'PUT',body:JSON.stringify({message:'Provador de tattoos: atualização',content:b64e(JSON.stringify(m)),...(sha?{sha}:{})})});if(p.status===409||p.status===422){await new Promise(z=>setTimeout(z,400+Math.random()*600));continue}if(!p.ok)throw fail(p)}
      if(stable(S)!==snap)again=true;ok=true}
    if(!ok)throw fail({status:409});if(nv){await imagens();if(ui.novo)await ui.novo()}last=Date.now();ui.st?.('Sincronizado com todos os seus aparelhos.',true)}
  catch(e){ui.st?.(e.net?'Sem internet. Envio quando voltar.':e.status===401?'O GitHub recusou o token. Toque em Conexão e cole um novo.':e.status===403||e.status===404?'O token não tem acesso de escrita ao painel-dados. Confira em Conexão.':'Não consegui sincronizar. Tento de novo daqui a pouco.',true)}
  busy=false;if(again){again=false;setTimeout(sync,500)}}
const agenda=()=>{clearTimeout(tm);tm=setTimeout(sync,1500)};
return{
 set(k,v){const up=Math.max(Date.now(),(S.items[k]?.up||0)+1);if(v===null){if(!S.items[k])return;delete S.items[k];S.del[k]=up}else{const old=S.items[k]?.v;if(old&&stable(old)===stable(v))return;S.items[k]={v,up};delete S.del[k]}persist();agenda()},
 imgPut,
 async tudo(){const o={tat:[],des:[],ver:[],body:S.items['config/corpo']?.v,pose:S.items['config/pose']?.v};for(const k in S.items){const v=S.items[k].v;if(k.startsWith('tattoos/'))o.tat.push({...v});else if(k.startsWith('versoes/'))o.ver.push(JSON.parse(JSON.stringify(v)));else if(k.startsWith('designs/')){const src=await imgGet(k.slice(8));if(src)o.des.push({...v,src})}}o.ver.sort((a,b)=>(a.em||0)-(b.em||0));o.tat.sort((a,b)=>(a.ord||0)-(b.ord||0));o.des.sort((a,b)=>(a.em||0)-(b.em||0));return o},
 liga(h){ui=h;sync();ui.av?.();addEventListener('online',sync);document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(tm);sync()}else if(Date.now()-last>5000)sync()});setInterval(()=>{if(!document.hidden&&GH.token&&Date.now()-last>28000)sync()},15000)},
 // corpo pessoal: só existe no repositório privado; fica guardado no aparelho para abrir sem internet
 async avatar(){const a=await imgGet('_avatar');return a&&a.j?a:null},
 async avatarNovo(){if(!GH.token)return null;const r=await api('/contents/tattoo/avatar');if(r.status===404)return null;if(!r.ok)throw fail(r);const l=await r.json(),f=n=>l.find(x=>x.name===n);if(!f('avatar.json')||!f('pele.jpg'))return null;const sha=f('avatar.json').sha+f('pele.jpg').sha,c=await imgGet('_avatar');if(c&&c.sha===sha)return null;
  const[a,b]=await Promise.all(['avatar.json','pele.jpg'].map(n=>api('/contents/tattoo/avatar/'+n,{raw:1})));if(!a.ok)throw fail(a);if(!b.ok)throw fail(b);const bl=new Blob([await b.arrayBuffer()],{type:'image/jpeg'}),v={sha,j:await a.json(),pele:await new Promise(z=>{const q=new FileReader();q.onload=()=>z(q.result);q.readAsDataURL(bl)})};await imgPut('_avatar',v);return v},
 get repo(){return GH.repo},get ligado(){return!!GH.token},
 async conecta(repo,token){repo=repo.trim().replace(/^https?:\/\/github\.com\//i,'').replace(/\.git$|\/+$/g,'');token=token.trim();if(!/^[\w.-]+\/[\w.-]+$/.test(repo))throw Error('Escreva o repositório no formato usuario/painel-dados.');if(!token)throw Error('Cole o token do GitHub.');const prev=GH;GH={repo,token};
  try{let r;try{r=await api('')}catch{throw Error('Sem internet agora. Tente de novo quando estiver conectado.')}if(r.status===401)throw Error('O GitHub recusou esse token. Confira se copiou ele inteiro.');if(!r.ok)throw Error('Não encontrei '+repo+' com esse token.');const j=await r.json();if(!j.private)throw Error('Esse repositório é público e exporia seus dados. Use o privado.');if(j.permissions?.push===false)throw Error('O token só pode ler. Dê a ele Contents: Read and write.');try{localStorage.setItem(GHK,JSON.stringify(GH))}catch{}}catch(e){GH=prev;throw e}sync();ui.av?.()},
 desliga(){GH={repo:'',token:''};imgPut('_avatar',null);try{localStorage.setItem(GHK,'null')}catch{}sync()}
}})();
