/** 만화 쪽 캐릭터 시안 (멈춘 그림). STORE_ART=작업폴더 node scripts/store/soft/toon.mjs → 작업폴더/toon/ham.{svg,png} */
import { chromium } from '../promo-rec.mjs'; import fs from 'fs';
const D=process.env.STORE_ART;
const INK='#6d4231', EYE='#3a2119';
let sd=11;const rnd=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296};
// 머리(볼이 통통) + 몸. 오른쪽 반을 그리고 뒤집는다 (가운데 x=0)
const head='M0 256 C158 250 268 312 308 410 C326 454 342 504 340 562 C336 668 200 714 0 714';
const mir=(d)=>d; 
const H=`<g id="hh"><path d="${head}"/></g>`;
const whole=(d,close=true)=>{ // 반쪽 path의 좌표를 읽어 좌우를 이어 붙인다
  const n=d.match(/-?\d+(\.\d+)?/g).map(Number),p=[];for(let i=0;i<n.length;i+=2)p.push([n[i],n[i+1]]);
  let a=`M${540+p[0][0]} ${p[0][1]}`;for(let i=1;i<p.length;i+=3)a+=`C${p.slice(i,i+3).map(q=>`${540+q[0]} ${q[1]}`).join(' ')}`;
  const r=p.slice().reverse();for(let i=1;i<r.length;i+=3)a+=`C${r.slice(i,i+3).map(q=>`${540-q[0]} ${q[1]}`).join(' ')}`;return a+'Z'};
const HEAD=whole(head);
const BODY=whole('M0 600 C108 600 164 640 186 690 C218 746 236 808 222 862 C208 908 140 926 0 926');
// 짧은 붓자국 털
const ticks=(n,x0,y0,rx,ry,col,w,l,op)=>Array.from({length:n},()=>{const a=rnd()*6.28,r=Math.sqrt(rnd()),x=x0+Math.cos(a)*r*rx,y=y0+Math.sin(a)*r*ry;const dx=(x-540)/300*l*.7,dy=l*(.55+.3*rnd());return `<path d="M${x} ${y}q${dx*.3} ${dy*.6} ${dx} ${dy}" stroke="${col}" stroke-width="${w*(.7+rnd()*.6)}" opacity="${op}"/>`}).join('');
const ear=(s)=>`<g transform="translate(${540+s*236} 316) rotate(${s*32}) scale(.8)"><path d="M0 -92 C52 -92 84 -54 82 -6 C80 44 46 76 0 76 C-46 76 -80 44 -82 -6 C-84 -54 -52 -92 0 -92Z" fill="url(#ear)" stroke="${INK}" stroke-width="11"/><path d="M0 -58 C34 -58 53 -32 52 0 C51 32 28 60 0 60 C-28 60 -51 32 -52 0 C-53 -32 -34 -58 0 -58Z" fill="#ffc6c0"/><path d="M-52 0 C-53 -32 -34 -58 0 -58 C34 -58 53 -32 52 0 C42 -24 24 -36 0 -36 C-24 -36 -42 -24 -52 0Z" fill="#f3aaa4"/></g>`;
const eye=(s)=>`<g transform="translate(${540+s*134} 526) scale(1.1)"><ellipse rx="36" ry="42" fill="${EYE}"/><clipPath id="e${s+1}"><ellipse rx="36" ry="42"/></clipPath><g clip-path="url(#e${s+1})"><ellipse cy="38" rx="30" ry="24" fill="#8f5238"/><ellipse cy="44" rx="21" ry="14" fill="#c07a55"/></g><ellipse cx="-10" cy="-16" rx="14.500" ry="16" fill="#fff"/><circle cx="14" cy="12" r="6.500" fill="#fff"/></g>`;
const brow=(s)=>`<path d="M${540+s*118} 450q${s*16} -11 ${s*33} -3" stroke="#c98a5c" stroke-width="8"/>`;
const foot=(s)=>`<g transform="translate(${540+s*98} 914) rotate(${s*-5})"><ellipse rx="60" ry="32" fill="#ffc8c0" stroke="${INK}" stroke-width="9.500"/><path d="M-14 -6v-15M12 -6v-15" stroke="${INK}" stroke-width="6.500"/></g>`;
const mark=(d,c='#dc9a62',w=8)=>`<path d="${d}" stroke="${c}" stroke-width="${w}"/>`;
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080" fill="none" stroke-linecap="round" stroke-linejoin="round">
<defs>
<radialGradient id="bg" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#fff8e9"/><stop offset="1" stop-color="#ffe3b8"/></radialGradient>
<linearGradient id="fur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd7a1"/><stop offset="1" stop-color="#fbc384"/></linearGradient>
<linearGradient id="ear" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efa868"/><stop offset="1" stop-color="#f8bf85"/></linearGradient>
<radialGradient id="coin" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff0a8"/><stop offset=".6" stop-color="#ffd557"/><stop offset="1" stop-color="#f3b431"/></radialGradient>
<filter id="b2"><feGaussianBlur stdDeviation="2.2"/></filter><filter id="b8" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="9"/></filter><filter id="b24" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="26"/></filter>
<clipPath id="cH"><path d="${HEAD}"/></clipPath><clipPath id="cB"><path d="${BODY}"/></clipPath>
</defs>
<rect width="1080" height="1080" fill="url(#bg)"/>
<ellipse cx="540" cy="942" rx="290" ry="34" fill="#d99b5c" opacity=".38"/>
${ear(-1)}${ear(1)}
<path d="${BODY}" fill="url(#fur)"/>
<g clip-path="url(#cB)"><path d="M540 690 C650 690 704 760 700 840 C696 910 640 940 540 940 C440 940 384 910 380 840 C376 760 430 690 540 690Z" fill="#fff3df" filter="url(#b2)"/><path d="M270 690H810V738Q540 796 270 738Z" fill="#dd8f52" opacity=".4" filter="url(#b8)"/><ellipse cx="784" cy="850" rx="44" ry="130" fill="#e39d62" opacity=".55" filter="url(#b8)"/></g>
<path d="${BODY}" stroke="${INK}" stroke-width="10"/>
${foot(-1)}${foot(1)}
<!-- 옷깃과 넥타이 -->
<path d="M526 742h28l9 74-23 32-23-32z" fill="#5b92e6" stroke="${INK}" stroke-width="8"/><path d="M520 704h40l-8 40h-24z" fill="#4a7fd4" stroke="${INK}" stroke-width="8"/>
<path d="M700 690 H748 V800 H740 L722 722Z" fill="#f3b679"/>
<path d="${HEAD}" fill="url(#fur)"/>
<g clip-path="url(#cH)">
<ellipse cx="440" cy="338" rx="150" ry="62" fill="#ffecce" opacity=".75" filter="url(#b24)"/>
<path d="M870 420 C880 620 800 720 560 730 H900Z" fill="#e7a267" opacity=".5" filter="url(#b24)"/>
<path d="M540 540 C568 540 580 552 604 563 C650 580 694 556 744 580 C812 614 800 724 690 740 H390 C280 724 268 614 336 580 C386 556 430 580 476 563 C500 552 512 540 540 540Z" fill="#fff7ea" filter="url(#b2)"/>
<path d="M330 690 Q540 752 750 690 V740H330Z" fill="#eec79a" opacity=".6" filter="url(#b8)"/>
${mark('M540 300v34M508 308l3 24M572 308l-3 24')}
${mark('M236 520l24 6M232 548l20 1M844 520l-24 6M848 548l-20 1')}
</g>
<path d="${HEAD}" stroke="${INK}" stroke-width="10"/>
<path d="M521 270 C517 250 504 238 488 234 C504 230 522 238 532 250 C533 232 542 219 557 213 C552 229 553 243 556 254 C566 246 578 244 590 248 C576 252 565 260 560 270" fill="#f8d09c" stroke="${INK}" stroke-width="8.500"/>
<ellipse cx="330" cy="596" rx="46" ry="26" fill="#ff9a92" opacity=".66" filter="url(#b8)"/><ellipse cx="750" cy="596" rx="46" ry="26" fill="#ff9a92" opacity=".66" filter="url(#b8)"/>
${brow(-1)}${brow(1)}${eye(-1)}${eye(1)}
<path d="M521 566 Q540 555 559 566 Q558 582 540 590 Q522 582 521 566Z" fill="#ff8f95" stroke="${INK}" stroke-width="6"/><ellipse cx="534" cy="569" rx="5.500" ry="3" fill="#fff" opacity=".9"/>
<path d="M530 618h20v9q0 6-5 6t-5-5q0 5-5 5t-5-6z" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M506 602Q510 622 525 621Q540 619 540 603Q540 619 555 621Q570 622 574 602M540 592V604" stroke="${INK}" stroke-width="7.500"/>
<!-- 옆구리에 낀 동전 -->
<g transform="translate(324 842) rotate(-12)"><circle r="82" fill="url(#coin)" stroke="${INK}" stroke-width="10"/><circle r="62" stroke="#dba026" stroke-width="5.500"/><path d="M-28 -18 L-14 32 L0 -8 L14 32 L28 -18 M-38 2H38 M-38 17H38" stroke="#b97814" stroke-width="8.500"/><path d="M-66 -8 Q-65 -24 -57 -35" stroke="#fffbe0" stroke-width="8"/></g>
<path d="M372 712 C330 718 300 738 288 766 C300 800 330 806 352 796 C384 786 414 772 424 742 C420 726 400 712 372 712Z" fill="#fcc88c"/>
<path d="M378 708 C336 716 306 736 292 762M344 800 C380 790 412 774 424 742" stroke="${INK}" stroke-width="9.500"/>
<path d="M296 754 C274 764 266 790 282 804 C302 820 334 814 346 794 C340 772 320 758 296 754Z" fill="#ffc8c0" stroke="${INK}" stroke-width="9.500"/><path d="M288 790l10 -6M304 801l8 -9" stroke="${INK}" stroke-width="6"/>
<!-- 흔드는 팔 -->
<path d="M722 722 C732 712 744 704 752 700 C756 722 788 720 806 696 L862 738 C832 800 768 822 722 810 C712 782 712 750 722 722Z" fill="#fcc88c"/><path d="M752 700 C756 722 788 720 804 698M858 742 C830 796 776 820 722 811" stroke="${INK}" stroke-width="9.500"/>
<path d="M806 712 C790 680 812 650 846 652 C882 656 898 692 880 724 C864 750 822 744 806 712Z" fill="#ffc8c0" stroke="${INK}" stroke-width="9.500"/><path d="M838 655l-2 15M862 664l-6 13" stroke="${INK}" stroke-width="6"/>
<path d="M914 650 C926 664 932 682 931 700M946 632 C962 652 970 678 968 704" stroke="#d9a06a" stroke-width="8"/>
</svg>`;
fs.writeFileSync(`${D}/toon/ham.svg`,svg);
const b=await chromium.launch();const p=await b.newPage({viewport:{width:1080,height:1080}});await p.setContent(`<style>body{margin:0}</style>${svg}`);await p.screenshot({path:`${D}/toon/ham.png`});await b.close();
