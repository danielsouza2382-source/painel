// Confere as regras das bancas em trilha/index.html. Rode da raiz do repositório: node tools/trilha-teste.mjs
// Se um edital mudar uma regra, atualize aqui o valor esperado junto com a conta, refeita à mão.
import fs from 'node:fs';import vm from 'node:vm';
const h=fs.readFileSync('trilha/index.html','utf8'),a=h.indexOf('/*EDITAIS-INICIO'),b=h.indexOf('/*EDITAIS-FIM*/');
if(a<0||b<0)throw Error('marcadores EDITAIS não encontrados');
const js=h.slice(h.lastIndexOf('<script>{')+8,h.lastIndexOf('}</script>')+1);new vm.Script(js);
const run=notas=>vm.runInNewContext(`const num=x=>+x||0,sum=a=>a.reduce((x,y)=>x+y,0),D={k:{}},C=${JSON.stringify(notas.map(g=>({g})))};${h.slice(a,b)};({score,BK,MS,BC})`);
let erros=0;const eq=(n,v,e)=>{const r=Math.round(v*100)/100;if(r!==e){erros++;console.log('ERRO',n,'deu',r,'esperado',e)}};
const caso=(nome,notas,o,esp)=>{const x=run(notas);for(const k in o)if(!x.MS.some(m=>m.R.some(r=>m.k+'.'+r[0]===k)))throw Error('linha inexistente: '+k);for(const k in esp)eq(nome+' '+k,x.score(k,o),esp[k])};
caso('vazio',[],{},{U:0,N:0,E:0,M:0,H:0,I:0,R:0});
caso('notas altas',[9.5,9.2,8],{},{U:0,N:0,E:50,M:1.5,H:.6,I:0,R:0});
caso('pesquisa',[],{'ic.a':2,'ic.b':1,'art.ic':1},{U:14,N:20,E:13.5,M:1.3,H:1.2,I:1,R:1});
caso('3 pôsteres nacionais',[],{'post.nac':3},{U:3,N:10,E:1.5,M:.5,H:.6,I:2,R:2});
caso('monitoria 3',[],{'mon.n':3},{U:4,N:5,E:9,M:1,H:.6,I:1.5,R:1.5});
const x=run([9.5]),t={};for(const m of x.MS)for(const r of m.R)t[m.k+'.'+r[0]]=r[2];
caso('tudo no teto',[9.5],t,{U:80,N:100,E:100,M:10,H:8.2,I:10,R:9.5});
const e=JSON.parse(fs.readFileSync('trilha/editais.json','utf8'));
if(!/^\d{4}-\d\d-\d\d$/.test(e.checado)||!e.bancas.length||e.novidades.some(n=>!n.d||!n.t||!n.x))throw Error('editais.json fora do formato');
console.log(erros?erros+' erro(s)':'Tudo certo');process.exit(erros?1:0);
