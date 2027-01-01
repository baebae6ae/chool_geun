/** 말랑 햄스터 시안. STORE_ART=작업폴더 node scripts/store/soft/run.mjs still 1,2,3 | frames → 작업폴더/soft/{s,f} */
import { chromium } from '../promo-rec.mjs'; import fs from 'fs';
const D=process.env.STORE_ART; const J=new URL('./ham.js',import.meta.url); const [mode,arg]=process.argv.slice(2);
const b=await chromium.launch(); const t0=Date.now();
const mk=async()=>{const p=await b.newPage({viewport:{width:1080,height:1080}});p.on('pageerror',e=>console.log('ERR',e.message));await p.setContent('<style>body{margin:0}</style><canvas width=1080 height=1080></canvas>');const f=fs.readFileSync(`${D}/fonts/Jua.ttf`).toString('base64');await p.evaluate(async(f)=>{const q=new FontFace('Jua',`url(data:font/ttf;base64,${f})`);await q.load();document.fonts.add(q)},f);await p.addScriptTag({content:fs.readFileSync(J,'utf8')});return p};
const shot=async(p,t,f)=>{const u=await p.evaluate(t=>{draw(t);return document.querySelector('canvas').toDataURL('image/jpeg',.94)},t);fs.writeFileSync(f,Buffer.from(u.split(',')[1],'base64'))};
if(mode==='still'){const p=await mk();let i=0;fs.rmSync(`${D}/soft/s`,{recursive:true,force:true});fs.mkdirSync(`${D}/soft/s`);for(const t of arg.split(',').map(Number))await shot(p,t,`${D}/soft/s/${String(i++).padStart(2,'0')}.jpg`)}
else{fs.rmSync(`${D}/soft/f`,{recursive:true,force:true});fs.mkdirSync(`${D}/soft/f`);const ps=await Promise.all([0,1,2,3].map(mk));const N=Math.round(await ps[0].evaluate(()=>END)*30);await Promise.all(ps.map(async(p,w)=>{for(let i=Math.floor(w*N/4);i<Math.floor((w+1)*N/4);i++)await shot(p,i/30,`${D}/soft/f/${String(i).padStart(4,'0')}.jpg`)}))}
console.log(Date.now()-t0,'ms');await b.close();
