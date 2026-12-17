/* Induction Card — glass-ceramic induction hob watched by an energy meter on its line (power, energy,
 * optional current and voltage) for Home Assistant. The meter only measures: the card switches nothing.
 * Levels: off, simmer, medium, high, boost. Cooking sessions survive short 0 W gaps (grace time).
 * Styles: futuristic, industrial, sport, retro. */
const IHC_VERSION = "1.0.0";
(()=>{ if(!document.getElementById('hac-font-2')){ const l=document.createElement('link'); l.id='hac-font-2'; l.rel='stylesheet'; l.href='https://fonts.googleapis.com/css2?family=Orbitron:wght@500;700;900&family=Rajdhani:wght@500;700&family=Righteous&display=swap'; document.head.appendChild(l); } })();

const IHC_T = {
  it:{l:['Spento','Mantenimento','Medio','Alto','Boost'],wait:'In pausa',done:'Finito!',un:'Non disponibile',cook:'In cottura',
    el:'tempo',dur:'durata',since:'dalle',endIn:'fine tra',lastC:'ultima cottura',none:'nessuna cottura',
    ses:'Sessione',last:'Ultima',today:'Oggi',peak:'Picco',at:'alle',yest:'ieri'},
  en:{l:['Off','Simmer','Medium','High','Boost'],wait:'Paused',done:'Done!',un:'Unavailable',cook:'Cooking',
    el:'elapsed',dur:'total',since:'since',endIn:'ends in',lastC:'last cooking',none:'no cooking yet',
    ses:'Session',last:'Last',today:'Today',peak:'Peak',at:'at',yest:'yesterday'}
};

/* Family look (same values as shutter-card / oven-card) + retro. lc = colour per level 0..4 */
const IHC_S = {
  futuristic:{txt:'#dff8ff',mute:'#7fa6c0',font:'Orbitron,"Segoe UI",Roboto,sans-serif',num:'Orbitron,ui-monospace,Menlo,monospace',
    bg:'radial-gradient(120% 90% at 0% 0%,#00E5FF22 0%,transparent 55%),linear-gradient(160deg,#060d1f,#0a1530 60%,#050a18)',
    deco:'background:repeating-linear-gradient(0deg,#ffffff06 0 1px,transparent 1px 18px),repeating-linear-gradient(90deg,#ffffff06 0 1px,transparent 1px 18px)',
    border:'1px solid #00E5FF66',radius:'18px',lc:['#6f8aa3','#00E5FF','#7FB2FF','#C77DFF','#FF4D9D'],wt:'#9fc6d8',dn:'#5CFFB0',
    tile:'background:#00E5FF0d;border:1px solid #00E5FF33;border-radius:10px',val:'color:#eafcff',
    tm:'color:#00E5FF;text-shadow:0 0 14px #00E5FF88',ph:'text-shadow:0 0 10px var(--lc)'},
  industrial:{txt:'#f3e7c4',mute:'#b3a88c',font:'"Arial Black","Arial Bold",Arial,sans-serif',num:'"Courier New",Courier,monospace',
    bg:'linear-gradient(160deg,#4a4d52,#2c2e32 60%,#1f2023)',
    deco:'background:radial-gradient(circle at 14px 14px,#9a9ea6 0 3px,#3a3c40 3.5px 4.5px,transparent 5px),radial-gradient(circle at calc(100% - 14px) 14px,#9a9ea6 0 3px,#3a3c40 3.5px 4.5px,transparent 5px),radial-gradient(circle at 14px calc(100% - 14px),#9a9ea6 0 3px,#3a3c40 3.5px 4.5px,transparent 5px),radial-gradient(circle at calc(100% - 14px) calc(100% - 14px),#9a9ea6 0 3px,#3a3c40 3.5px 4.5px,transparent 5px),repeating-linear-gradient(90deg,#ffffff05 0 2px,transparent 2px 6px)',
    border:'3px solid #6b6e74',radius:'10px',lc:['#8d8778','#E0A800','#FF9A1F','#FF5A1F','#ff2b2b'],wt:'#d9c68a',dn:'#9BD35A',
    tile:'background:#1b1c1f;border:2px solid #0d0d0e;border-radius:4px;box-shadow:inset 0 1px 0 #ffffff12',val:'color:#E0A800',
    tm:'color:#E0A800',ph:''},
  sport:{txt:'#ffffff',mute:'#9a9a9a',font:'Rajdhani,"Segoe UI",Roboto,sans-serif',num:'Orbitron,ui-monospace,Menlo,monospace',
    bg:'linear-gradient(135deg,#151515,#0a0a0a)',
    deco:'background:repeating-linear-gradient(45deg,#ffffff07 0 4px,transparent 4px 8px),repeating-linear-gradient(-45deg,#00000040 0 4px,transparent 4px 8px),linear-gradient(180deg,transparent 0 calc(100% - 16px),#FF2A2A calc(100% - 16px) calc(100% - 12px),transparent calc(100% - 12px) calc(100% - 8px),#FF6A00 calc(100% - 8px) calc(100% - 5px),transparent calc(100% - 5px))',
    border:'1px solid #FF2A2A88',radius:'14px',lc:['#7a7a7a','#FFB000','#FF6A00','#FF2A2A','#FF2A2A'],wt:'#cfcfcf',dn:'#FFB000',
    tile:'background:linear-gradient(135deg,#ffffff12,#ffffff04);border-left:3px solid #FF2A2A;border-radius:3px;transform:skewX(-8deg)',val:'color:#fff;font-style:italic',
    tm:'color:#fff;font-style:italic;text-shadow:0 0 12px #FF2A2A',ph:'font-style:italic;text-shadow:0 0 10px var(--lc)'},
  retro:{txt:'#3d2b1f',mute:'#7a6450',font:'Righteous,"Trebuchet MS",sans-serif',num:'Righteous,"Trebuchet MS",sans-serif',
    bg:'linear-gradient(165deg,#f3e9d2,#e6d9bb)',
    deco:'background:linear-gradient(180deg,#fbfcfd 0,#c9ccd1 2px,#9ea3ab 4px,#e4e6ea 6px,transparent 6px),radial-gradient(120% 80% at 100% 0%,#ffffff66,transparent 60%)',
    border:'2px solid #c9ccd1',radius:'22px',lc:['#8a7560','#1f8577','#b07d12','#d05a3e','#b3261e'],wt:'#7a6450',dn:'#1f8577',
    tile:'background:#fffaf0;border:1.5px solid #d9c9a3;border-radius:14px;box-shadow:inset 0 -2px 0 #efe3c8',val:'color:#3d2b1f',
    tm:'color:#3d2b1f',ph:''}
};

const p2=n=>String(n).padStart(2,'0');
const f1=n=>+n.toFixed(1);
const ihEsc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ihP=(x,y,r,a)=>{ const d=a*Math.PI/180; return [f1(x+r*Math.sin(d)),f1(y-r*Math.cos(d))]; };
const ihArc=(x,y,r,a0,a1)=>{ if(a1-a0<.3) return ''; const p=ihP(x,y,r,a0),q=ihP(x,y,r,a1); return `M${p[0]} ${p[1]}A${r} ${r} 0 ${a1-a0>180?1:0} 1 ${q[0]} ${q[1]}`; };
const ihTk=(x,y,r1,r2,a0,a1,n)=>{ let d=''; for(let i=0;i<=n;i++){ const a=n?a0+(a1-a0)*i/n:a0,p=ihP(x,y,r1,a),q=ihP(x,y,r2,a); d+=`M${p[0]} ${p[1]}L${q[0]} ${q[1]}`; } return d; };
/* Archimedean coil made of half-circle arcs (small path, no polyline) */
const ihSp=(x,y,a,r1,n)=>{ n*=2; const d=2*(r1-a)/n; let s=`M${f1(x+a)} ${y}`; for(let k=0;k<n;k++){ const r=a+k*d/2; s+=`A${f1(r)} ${f1(r)} 0 0 0 ${f1(k%2?x+r+d/2:x-r)} ${y}`; } return s; };
const ihC=(x,y,r,a)=>`<circle cx="${x}" cy="${y}" r="${f1(r)}" ${a||''}/>`;

/* The four cooking zones, in the order they light up: front-left (large), rear-right, front-right, rear-left (small).
   One meter on the whole hob cannot tell which zone is on: the number of lit zones and their glow only picture the
   overall level (1 zone = simmer ... 4 zones = boost). */
const IHC_Z=[[66,110,33],[176,50,29],[176,115,26],[66,45,24]];

/* One hob per style, seen from above. o = {L level 0..4, n digit 0..10 (10 = P), dg display text, R zones with residual heat, col level colour} */
const IHC_D = {
  futuristic(o){
    let z='',sg='',dt='';
    IHC_Z.forEach(([x,y,r],i)=>{
      const tk=ihTk(x,y,r+3,r+7,0,270,3);
      if(i<o.L) z+=`<g class="zo">${ihC(x,y,r+9,'fill="url(#zg)" class="zf"')}${ihC(x,y,r,`class="rp" stroke="${o.col}"`)}${ihC(x,y,r,`class="rp r2" stroke="${o.col}"`)}</g>`
        +ihC(x,y,r,`fill="none" stroke="${o.col}" stroke-width="2" class="gl"`)+ihC(x,y,r*.68,`fill="none" stroke="${o.col}" stroke-width="1.3" stroke-dasharray="4 3" class="spin"`)
        +ihC(x,y,r*.36,'fill="none" stroke="#C77DFF" stroke-width="1.5" class="vg"')+`<path d="${tk}" stroke="${o.col}" stroke-width="1.6" class="gl"/>`;
      else z+=ihC(x,y,r,'fill="none" stroke="#1d4166" stroke-width="1.4"')+ihC(x,y,r*.68,'fill="none" stroke="#143050" stroke-dasharray="4 3"')+ihC(x,y,r*.36,'fill="none" stroke="#143050"')
        +`<path d="${tk}" stroke="#1d4166" stroke-width="1.4"/>`+(i<o.R?`<text x="${x}" y="${y+6}" class="hh">H</text>`:'');
    });
    const ns=Math.round(o.n*8/10);
    for(let i=0;i<8;i++){ const c=i<3?'#00E5FF':i<6?'#C77DFF':'#FF4D9D'; sg+=`<rect x="114" y="${128-i*11}" width="12" height="7" rx="2" fill="${i<ns?c:'#0d2340'}"${i<ns?` style="filter:drop-shadow(0 0 3px ${c})"`:''}/>`; }
    const on=o.L>0,tx=46+Math.max(0,Math.min(9,o.n)-1)*17.5;
    for(let i=0;i<9;i++) dt+=ihC(46+i*17.5,164,i<o.n?3:2.4,`fill="${i<o.n?o.col:'#1d4166'}"`);
    return `<svg viewBox="0 0 240 184" class="hob"><defs><linearGradient id="bd" x2="0" y2="1"><stop offset="0" stop-color="#0e2148"/><stop offset="1" stop-color="#040a18"/></linearGradient><radialGradient id="zg"><stop offset=".45" stop-color="${o.col}" stop-opacity=".5"/><stop offset=".8" stop-color="${o.col}" stop-opacity=".16"/><stop offset="1" stop-color="${o.col}" stop-opacity="0"/></radialGradient><pattern id="gr" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M12 0H0V12" fill="none" stroke="#00E5FF" stroke-opacity=".07"/></pattern></defs>
<rect x="6" y="6" width="228" height="172" rx="16" fill="url(#bd)" stroke="#00E5FF" stroke-width="1.5" class="ng"/><rect x="6" y="6" width="228" height="172" rx="16" fill="url(#gr)"/>
<path d="M14 32V22a8 8 0 0 1 8-8h10M208 14h10a8 8 0 0 1 8 8v10" fill="none" stroke="#C77DFF" stroke-width="2" class="vg"/>
<path d="M160 6h34L86 150H52Z" fill="#fff" opacity=".035"/>
${z}<rect x="110" y="44" width="20" height="96" rx="5" fill="#030814" stroke="#00E5FF" stroke-opacity=".3"/>${sg}
<path d="M14 150H226" stroke="#00E5FF" stroke-opacity=".3"/>
<path d="M26 158.5v5M22.4 160.4a5.2 5.2 0 1 0 7.2 0" fill="none" stroke="${on?'#00E5FF':'#1d4166'}" stroke-width="1.8" stroke-linecap="round"${on?' class="gl"':''}/>
<path d="M42 164H190" stroke="#0d2340" stroke-width="3" stroke-linecap="round"/>${o.n>0&&o.n<=10?`<path d="M42 164H${f1(tx)}" stroke="${o.col}" stroke-width="3" stroke-linecap="round" class="gl"/>`:''}${dt}
<rect x="200" y="154" width="24" height="20" rx="4" fill="#030814" stroke="#00E5FF" stroke-opacity=".45"/><text x="212" y="169" class="dg" fill="${on?o.col:o.R?'#C77DFF':'#1d4166'}">${o.dg}</text></svg>`;
  },
  industrial(o){
    let z='',lp='';
    IHC_Z.forEach(([x,y,r],i)=>{
      const sp=ihSp(x,y,r*.16,r*.9,r>28?4:3),on=i<o.L;
      z+=ihC(x,y,r+2.5,'fill="none" stroke="url(#bs)" stroke-width="1.3" stroke-dasharray="2 2.6" opacity=".75"');
      z+=on?`<g class="zo">${ihC(x,y,r+5,'fill="url(#cg)" class="zf"')}</g><path d="${sp}" fill="none" stroke="#ff7a2a" stroke-width="2.4" class="hot"/>${ihC(x,y,2.2,'fill="#ffd08a"')}`
        :`<path d="${sp}" fill="none" stroke="#3a2b1e" stroke-width="2.4"/>`+(i<o.R?`<text x="${x}" y="${y+6}" class="hh">H</text>`:'');
    });
    for(let i=0;i<4;i++){ const c=IHC_S.industrial.lc[i+1]; lp+=`<rect x="114" y="${104-i*22}" width="14" height="15" rx="2" fill="${i<o.L?c:'#2a2116'}" stroke="#000"${i<o.L?` style="filter:drop-shadow(0 0 4px ${c})"`:''}/>`; }
    const lamp=(x,i)=>{ const on=i<o.L; return ihC(x,163,7,'fill="url(#bs)" stroke="#1a1a1a"')+ihC(x,163,4.6,`fill="${on?'#ff3b1a':'#4a1410'}"${on?' class="lmp"':''}`)+ihC(x-1.5,161.5,1.3,'fill="#fff" opacity=".45"'); };
    return `<svg viewBox="0 0 240 184" class="hob"><defs><linearGradient id="bd" x2="1"><stop offset="0" stop-color="#55595f"/><stop offset=".5" stop-color="#7b7f86"/><stop offset="1" stop-color="#45484d"/></linearGradient><pattern id="br" width="6" height="3" patternUnits="userSpaceOnUse"><path d="M0 1h6" stroke="#fff" stroke-opacity=".07"/></pattern><linearGradient id="bs" x2="0" y2="1"><stop offset="0" stop-color="#f0d27a"/><stop offset="1" stop-color="#a87a22"/></linearGradient><radialGradient id="cg"><stop offset="0" stop-color="#ffb070" stop-opacity=".55"/><stop offset=".65" stop-color="#ff5a1f" stop-opacity=".35"/><stop offset="1" stop-color="#ff3d00" stop-opacity="0"/></radialGradient></defs>
<rect x="3" y="3" width="234" height="178" rx="6" fill="url(#bd)" stroke="#1c1d20" stroke-width="2.5"/><rect x="3" y="3" width="234" height="178" rx="6" fill="url(#br)"/>
${[[10,10],[230,10],[10,174],[230,174],[120,8]].map(([x,y])=>ihC(x,y,2.6,'fill="#c4c8ce" stroke="#2a2b2e"')).join('')}
<rect x="14" y="14" width="212" height="135" rx="4" fill="#0d0e10" stroke="#000" stroke-width="2"/><rect x="15.5" y="15.5" width="209" height="132" rx="3" fill="none" stroke="#ffffff12"/>
<path d="M150 15h30L104 148H74Z" fill="#fff" opacity=".03"/>
${z}<rect x="108" y="34" width="26" height="92" rx="3" fill="#151515" stroke="url(#bs)" stroke-width="1.5"/>${lp}
${lamp(26,3)}${lamp(50,0)}${lamp(190,1)}${lamp(214,2)}
<rect x="78" y="153" width="84" height="21" rx="2" fill="url(#bs)" stroke="#1a1a1a"/>${ihC(85,163.5,2,'fill="#7a5a1a"')}${ihC(155,163.5,2,'fill="#7a5a1a"')}
<path d="M90 163.5h14M136 163.5h14" stroke="#4a3608" stroke-width="1.2"/>
<rect x="108" y="155.5" width="24" height="16" rx="1.5" fill="#0d0805" stroke="#000"/><text x="120" y="168" class="dg">${o.dg}</text></svg>`;
  },
  sport(o){
    let z='',ld='';
    IHC_Z.forEach(([x,y,r],i)=>{
      const on=i<o.L,L=x<120;
      let h='';for(let k=0;k<12;k++){ const p=ihP(x,y,r*.75,k*30+15); h+=ihC(p[0],p[1],r*.055,'fill="#090909"'); }
      let b='';for(let k=0;k<5;k++){ const p=ihP(x,y,r*.3,k*72); b+=ihC(p[0],p[1],1.5,'fill="#8a8a8a"'); }
      z+=(on?`<g class="zo">${ihC(x,y,r+7,'fill="url(#hg)" class="zf"')}</g>`:'')
        +`<g${on?' class="spin"':''}>${ihC(x,y,r,`fill="${on?'url(#dg)':'#1f1f1f'}" stroke="${on?'#FF6A00':'#3a3a3a'}" stroke-width="1.2"`)}${h}${ihC(x,y,r*.46,'fill="#141414" stroke="#444"')}${b}${ihC(x,y,r*.12,'fill="#2a2a2a"')}</g>`
        +`<path d="${ihArc(x,y,r+1,L?218:38,L?322:142)}" fill="none" stroke="${on?'#FF2A2A':'#8f1a1a'}" stroke-width="${f1(r*.3)}" stroke-linecap="round"/><path d="${ihArc(x,y,r+1,L?236:56,L?304:124)}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1"/>`
        +(!on&&i<o.R?`<text x="${x}" y="${y+6}" class="hh">H</text>`:'');
    });
    for(let i=0;i<10;i++){ const c=i<4?'#FFB000':i<7?'#FF6A00':'#FF2A2A',on=i<o.n; ld+=ihC(48+i*16,163,4.6,`fill="${on?c:'#262626'}" stroke="${on?'#000':'#383838'}"${on?` class="led${o.n>=10?' bk':''}" style="--c:${c}"`:''}`); }
    const fl=`<g transform="skewX(-12) translate(34 0)"><rect x="40" y="156" width="152" height="14" fill="#f2f2f2"/><path d="${Array.from({length:19},(_,i)=>`M${40+i*8} ${i%2?163:156}h8v7h-8z`).join('')}" fill="#111"/></g>`;
    return `<svg viewBox="0 0 240 184" class="hob"><defs><pattern id="cf" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#121212"/><path d="M0 0h3v3H0zM3 3h3v3H3z" fill="#202020"/></pattern><linearGradient id="gs" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".13"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient><radialGradient id="dg"><stop offset=".46" stop-color="#3a1a0a"/><stop offset=".62" stop-color="#b8360c"/><stop offset=".82" stop-color="#FF6A00"/><stop offset=".95" stop-color="#FFB000"/><stop offset="1" stop-color="#ff7a1a"/></radialGradient><radialGradient id="hg"><stop offset=".7" stop-color="#FF2A2A" stop-opacity=".55"/><stop offset="1" stop-color="#FF2A2A" stop-opacity="0"/></radialGradient></defs>
<rect x="6" y="6" width="228" height="172" rx="14" fill="url(#cf)" stroke="#FF2A2A" stroke-opacity=".75" stroke-width="1.5"/><rect x="6" y="6" width="228" height="172" rx="14" fill="url(#gs)"/>
<path d="M108 7h9v142h-9z" fill="#FF2A2A" opacity=".9"/><path d="M123 7h9v142h-9z" fill="#FF6A00" opacity=".9"/>
${z}<path d="M14 150H226" stroke="#333"/>
${o.ph==='done'?fl:ld}
<path d="M22 157h12l-3 12H19z" fill="${o.L?'#FF2A2A':'#262626'}"/><path d="M204 156h22l-3 14h-22z" fill="#050505" stroke="${o.L?'#FF2A2A':'#333'}"/><text x="213" y="167.5" class="dg">${o.dg}</text>
<path d="M18 173h120l-2 3H16z" fill="#FF2A2A"/><path d="M142 173h82l-2 3h-82z" fill="#FF6A00"/></svg>`;
  },
  retro(o){
    let z='',kn='';
    IHC_Z.forEach(([x,y,r],i)=>{
      const sp=ihSp(x,y,r*.2,r*.84,3),on=i<o.L;
      z+=ihC(x,y,r+4,'fill="url(#cr)"')+ihC(x,y,r+1.6,'fill="#e3d7bc"');
      z+=on?`<g class="zo">${ihC(x,y,r+2,'fill="url(#cl)" class="zf"')}</g><path d="${sp}" fill="none" stroke="#e76f51" stroke-width="3" stroke-linecap="round" class="hr"/><path d="${sp}" fill="none" stroke="#ffc3a0" stroke-width=".8" opacity=".8"/>`
        :`<path d="${sp}" fill="none" stroke="#5a4636" stroke-width="3" stroke-linecap="round"/><path d="${sp}" fill="none" stroke="#9a8670" stroke-width=".7"/>`+(i<o.R?ihC(x,y,9.5,'fill="#fffaf0" stroke="#e76f51" stroke-width="1.6"')+`<text x="${x}" y="${y+5}" class="hh">H</text>`:'');
    });
    /* knob x, zone index, dot of the little burner map */
    [[30,3,-3,-3],[72,0,-3,3],[168,1,3,-3],[210,2,3,3]].forEach(([x,i,dx,dy])=>{
      const on=i<o.L,a=on?30+24*Math.min(10,Math.max(1,o.n)):0,ix=x<120?x+16:x-16;
      kn+=ihC(x,165,10.5,'fill="url(#bk)" stroke="#2b1a10" stroke-width=".8"')+`<path d="M${x} 165v-8.5" stroke="#f3e9d2" stroke-width="2.2" stroke-linecap="round" transform="rotate(${a} ${x} 165)"/>`+ihC(x,165,3.4,'fill="url(#cr)"');
      [[-3,-3],[-3,3],[3,-3],[3,3]].forEach(([u,v])=>{ const me=u===dx&&v===dy; kn+=ihC(ix+u,165+v,me?1.8:1.2,`fill="${me?(on?'#e76f51':'#2a9d8f'):'#c9b994'}"`); });
    });
    const on=o.L>0;
    return `<svg viewBox="0 0 240 184" class="hob"><defs><linearGradient id="en" x2="0" y2="1"><stop offset="0" stop-color="#fdf7e8"/><stop offset="1" stop-color="#e4d5b2"/></linearGradient><linearGradient id="cr" x2="0" y2="1"><stop offset="0" stop-color="#fbfcfd"/><stop offset=".45" stop-color="#c9ccd1"/><stop offset=".55" stop-color="#9ea3ab"/><stop offset="1" stop-color="#e9ebee"/></linearGradient><radialGradient id="bk" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#8a5a3a"/><stop offset="1" stop-color="#2b1a10"/></radialGradient><radialGradient id="cl"><stop offset="0" stop-color="#ffd9b0" stop-opacity=".9"/><stop offset=".7" stop-color="#e76f51" stop-opacity=".45"/><stop offset="1" stop-color="#e76f51" stop-opacity="0"/></radialGradient><radialGradient id="tq" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#5cc4b7"/><stop offset="1" stop-color="#1b6b61"/></radialGradient></defs>
<rect x="6" y="6" width="228" height="172" rx="20" fill="url(#en)" stroke="url(#cr)" stroke-width="4"/><path d="M30 11.5h180" stroke="#fff" stroke-opacity=".85" stroke-width="2" stroke-linecap="round"/>
${z}<ellipse cx="121" cy="80" rx="13" ry="25" fill="url(#cr)"/><ellipse cx="121" cy="80" rx="10.5" ry="22.5" fill="url(#tq)"/>
<path d="M121 63l1.6 5.4 5.4 1.6-5.4 1.6-1.6 5.4-1.6-5.4-5.4-1.6 5.4-1.6zM121 85l1.1 3.6 3.6 1.1-3.6 1.1-1.1 3.6-1.1-3.6-3.6-1.1 3.6-1.1z" fill="#f3e9d2"/>${ihC(121,99,1.6,'fill="#f3e9d2"')}
<rect x="6" y="147" width="228" height="5" fill="url(#cr)"/>
${kn}${ihC(120,165,7,'fill="url(#cr)"')}${ihC(120,165,4.6,`fill="${on?'#ff9f43':'#b9a585'}"${on?' class="pil"':''}`)}${ihC(118.4,163.4,1.4,'fill="#fff" opacity=".7"')}</svg>`;
  }
};

/* Power gauge per style. Returns [svg, geometry for the live needle/arc, append unit to the readout] */
const IHC_G = {
  futuristic(c,b,lb){
    const x=80,y=60,r=48,a0=-125,a1=125,A=f=>a0+(a1-a0)*f,L=IHC_S.futuristic.lc;
    const bd=b.map(([f0,f2],i)=>`<path d="${ihArc(x,y,58,A(f0)+1,A(f2)-1)}" stroke="${L[i+1]}" stroke-width="2.5" fill="none" opacity=".85"/>`).join('');
    const e0=ihP(x,y,r,a0),e1=ihP(x,y,r,a1);
    return [`<svg viewBox="0 0 160 112" class="gg"><defs><linearGradient id="gq" gradientUnits="userSpaceOnUse" x1="32" y1="0" x2="128" y2="0"><stop offset="0" stop-color="#00E5FF"/><stop offset=".55" stop-color="#C77DFF"/><stop offset="1" stop-color="#FF4D9D"/></linearGradient></defs>
<path d="${ihArc(x,y,r,a0,a1)}" stroke="#0d2340" stroke-width="10" fill="none" stroke-linecap="round"/>${bd}
<path id="va" d="${ihArc(x,y,r,a0,a1)}" pathLength="100" stroke="url(#gq)" stroke-width="10" fill="none" stroke-linecap="round" class="ng" style="stroke-dasharray:0 100"/>
<path d="${ihTk(x,y,35,38.5,a0,a1,10)}" stroke="#00E5FF" stroke-opacity=".35"/>
<text id="gv" x="80" y="67" class="gv">—</text><text x="80" y="81" class="gu">W</text>
<text x="${e0[0]}" y="104" class="gl0">0</text><text x="${e1[0]}" y="104" class="gl0">${lb}</text></svg>`,{x,y,a0,a1,arc:1},0];
  },
  industrial(c,b,lb,tl){
    const x=80,y=94,a0=-48,a1=48,A=f=>a0+(a1-a0)*f;
    return [`<svg viewBox="0 0 160 112" class="gg"><defs><linearGradient id="bs2" x2="0" y2="1"><stop offset="0" stop-color="#f0d27a"/><stop offset="1" stop-color="#a87a22"/></linearGradient><clipPath id="fc"><rect x="14" y="12" width="132" height="74" rx="3"/></clipPath></defs>
<rect x="2" y="2" width="156" height="108" rx="7" fill="#1d1e21" stroke="#000" stroke-width="1.5"/><rect x="4" y="4" width="152" height="104" rx="6" fill="none" stroke="#ffffff14"/>
${[[9,9],[151,9],[9,103],[151,103]].map(([u,v])=>ihC(u,v,3.2,'fill="url(#bs2)" stroke="#000" stroke-width=".6"')+`<path d="M${u-2} ${v}h4" stroke="#5a4310" transform="rotate(35 ${u} ${v})"/>`).join('')}
<rect x="14" y="12" width="132" height="74" rx="3" fill="#efe8d4" stroke="#5a4a1e"/>
<path d="${ihArc(x,y,51,A(b[2][0]),A(b[2][1]))}" stroke="#E0A800" stroke-width="4" fill="none"/><path d="${ihArc(x,y,51,A(b[3][0]),A(1))}" stroke="#c0161c" stroke-width="4" fill="none"/>
<path d="${ihArc(x,y,58,a0,a1)}" stroke="#2b2b2b" fill="none"/><path d="${tl.mi.map(f=>ihTk(x,y,55,58,A(f),A(f),0)).join('')}" stroke="#2b2b2b"/><path d="${tl.ma.map(([f])=>ihTk(x,y,53,58,A(f),A(f),0)).join('')}" stroke="#2b2b2b" stroke-width="1.6"/>
${tl.ma.map(([f,t])=>{ const p=ihP(x,y,66,A(f)); return `<text x="${p[0]}" y="${p[1]+3}" class="gt">${t}</text>`; }).join('')}
<text x="80" y="64" class="gk">kW</text>
<g clip-path="url(#fc)"><g id="nd" style="transform-origin:80px 94px;transform:rotate(${a0}deg)"><path d="M80 100V31" stroke="#1a1a1a" stroke-width="1.6"/><path d="M80 30l-1.8 7h3.6z" fill="#c0161c"/></g></g>
<path d="M67 86a13 13 0 0 1 26 0z" fill="#2b2b2b" stroke="#000"/>${ihC(80,84,2.2,'fill="url(#bs2)"')}
<rect x="44" y="90" width="72" height="17" rx="2" fill="#0d0805" stroke="#000"/><text id="gv" x="80" y="102.5" class="gv">—</text></svg>`,{x,y,a0,a1},1];
  },
  sport(c,b,lb,tl){
    const x=80,y=58,a0=-130,a1=130,A=f=>a0+(a1-a0)*f;
    return [`<svg viewBox="0 0 160 112" class="gg"><defs><radialGradient id="tf"><stop offset="0" stop-color="#242424"/><stop offset="1" stop-color="#050505"/></radialGradient><linearGradient id="tr" x2="1" y2="1"><stop offset="0" stop-color="#FF2A2A"/><stop offset="1" stop-color="#FF6A00"/></linearGradient></defs>
${ihC(x,y,52,'fill="url(#tf)" stroke="url(#tr)" stroke-width="3"')}${ihC(x,y,47,'fill="none" stroke="#ffffff10"')}
<path d="${ihArc(x,y,44,A(b[2][0]),A(b[2][1]))}" stroke="#FF6A00" stroke-width="3" fill="none"/><path d="${ihArc(x,y,44,A(b[3][0]),A(1))}" stroke="#FF2A2A" stroke-width="5" fill="none"/>
<path d="${tl.mi.map(f=>ihTk(x,y,38,42,A(f),A(f),0)).join('')}" stroke="#bbb"/><path d="${tl.ma.map(([f])=>ihTk(x,y,34,42,A(f),A(f),0)).join('')}" stroke="#fff" stroke-width="1.8"/>
${tl.ma.map(([f,t])=>{ const p=ihP(x,y,26,A(f)); return `<text x="${p[0]}" y="${p[1]+3}" class="gt">${t}</text>`; }).join('')}
<text x="80" y="46" class="gk">kW</text>
<g id="nd" style="transform-origin:80px 58px;transform:rotate(${a0}deg)"><path d="M78.6 63L80 16l1.4 47z" fill="#FF6A00" class="nl"/></g>${ihC(x,y,6,'fill="#111" stroke="#FF2A2A" stroke-width="1.5"')}
<path d="M56 84h52l-4 14H52z" fill="#000" stroke="#3a3a3a"/><text id="gv" x="80" y="95" class="gv">—</text></svg>`,{x,y,a0,a1},1];
  },
  retro(c,b,lb,tl){
    const x=80,y=57,a0=-125,a1=125,A=f=>a0+(a1-a0)*f,K=['#2a9d8f','#e9c46a','#e76f51','#c0392b'];
    return [`<svg viewBox="0 0 160 112" class="gg"><defs><linearGradient id="cr2" x2="0" y2="1"><stop offset="0" stop-color="#fbfcfd"/><stop offset=".45" stop-color="#c9ccd1"/><stop offset=".55" stop-color="#9ea3ab"/><stop offset="1" stop-color="#e9ebee"/></linearGradient></defs>
${ihC(x,y,53,'fill="url(#cr2)" stroke="#8e939b" stroke-width=".8"')}${ihC(x,y,47,'fill="#fffaf0" stroke="#d9c9a3"')}
${b.map(([f0,f2],i)=>`<path d="${ihArc(x,y,40,A(i?f0:0),A(i<3?f2:1))}" stroke="${K[i]}" stroke-width="5" fill="none"/>`).join('')}
<path d="${tl.mi.map(f=>ihTk(x,y,33,35.5,A(f),A(f),0)).join('')}" stroke="#3d2b1f" stroke-width=".8"/><path d="${tl.ma.map(([f])=>ihTk(x,y,31,35.5,A(f),A(f),0)).join('')}" stroke="#3d2b1f" stroke-width="1.4"/>
${tl.ma.map(([f,t])=>{ const p=ihP(x,y,24,A(f)); return `<text x="${p[0]}" y="${p[1]+3}" class="gt">${t}</text>`; }).join('')}
<text x="80" y="78" class="gk">WATT</text>
<g id="nd" style="transform-origin:80px 57px;transform:rotate(${a0}deg)"><path d="M80 63V21" stroke="#e76f51" stroke-width="1.9" stroke-linecap="round"/></g>${ihC(x,y,4.4,'fill="#3d2b1f"')}${ihC(x,y,1.7,'fill="url(#cr2)"')}
<text id="gv" x="80" y="93" class="gv">—</text></svg>`,{x,y,a0,a1},1];
  }
};

class InductionCard extends HTMLElement {
  static getStubConfig(h){
    const s=(h&&h.states)||{},ks=Object.keys(s).filter(k=>k.startsWith('sensor.')&&['W','kW'].includes((s[k].attributes||{}).unit_of_measurement));
    return {entity:ks.find(k=>/induz|induct|hob|cooktop|piano/i.test(k))||ks[0]||'sensor.induction_power'};
  }
  setConfig(c){
    if(!c||!c.entity) throw new Error('entity (power sensor of the hob, in W) is required');
    const n=(v,d)=>v!=null&&v!==''&&isFinite(v)&&Number(v)>=0?Number(v):d;
    const th=[n(c.on_above,30),n(c.medium_above,800),n(c.high_above,1800),n(c.boost_above,3000)].sort((a,b)=>a-b);
    this.c=Object.assign({style:'futuristic',lang:'it'},c,{on_above:th[0],medium_above:th[1],high_above:th[2],boost_above:th[3],
      max_power:n(c.max_power,3700)||3700,grace_time:n(c.grace_time,180),hold_time:n(c.hold_time,30)});
    this._lk='induction-card:'+c.entity;
    let D=null; try{ D=JSON.parse(localStorage.getItem(this._lk)); }catch(e){}
    this._D=D&&typeof D==='object'?D:{};
    if(this._D.s&&typeof this._D.s.s!=='number') this._D.s=null;
    if(this._D.l&&typeof this._D.l.e!=='number') this._D.l=null;
    if(!this.shadowRoot){ this.attachShadow({mode:'open'}); this.shadowRoot.addEventListener('click',e=>this._click(e)); }
    this._k=null; this._rec=0; this._buf=[]; this._sig=null;
  }
  getCardSize(){ return 5; }
  getGridOptions(){ return {columns:12,rows:'auto'}; }
  connectedCallback(){ this._go(); }
  disconnectedCallback(){ clearInterval(this._iv); this._iv=null; }
  _go(){ if(!this._iv&&this.isConnected&&this._h) this._iv=setInterval(()=>{ this._adv(); this._render(); },1000); }
  set hass(h){
    this._h=h; const c=this.c; if(!c) return;
    if(c.energy&&Date.now()-(this._tf||0)>3e5){ this._tf=Date.now(); this._today(); }
    const sig=[c.entity,c.energy,c.current,c.voltage,typeof c.price==='string'?c.price:null].map(i=>i?h.states[i]:null);
    const P=this._sig; this._sig=sig;
    if(P&&this._k&&sig.every((s,i)=>s===P[i])) return;   /* nothing this card shows has changed */
    if(!P||sig[0]!==P[0]){ const w=this._w(); if(w!=null) this._buf.push([Date.now(),w]); this._adv(); }
    this._render(); this._go();
    if(!this._rec){ this._rec=1; this._recover(); }
  }

  /* ---- readings ---- */
  _num(id){ const s=id&&this._h.states[id],v=s?parseFloat(s.state):NaN; return isNaN(v)?null:v; }
  _u(id){ const s=id&&this._h.states[id]; return s&&s.attributes?s.attributes.unit_of_measurement:''; }
  _w(){ const v=this._num(this.c.entity); return v==null?null:Math.max(0,this._u(this.c.entity)==='kW'?v*1e3:v); }
  _E(){ const e=this.c.energy,v=this._num(e); return v!=null&&this._u(e)==='Wh'?v/1e3:v; }
  _pr(){ const p=this.c.price; if(p==null||p==='') return null; const n=Number(p); return isNaN(n)?this._num(p):n; }
  _lv(w){ const c=this.c; return w>c.boost_above?4:w>c.high_above?3:w>c.medium_above?2:w>c.on_above?1:0; }
  /* Level uses the highest reading of the last hold_time seconds: low settings pulse 0 W / a few hundred W every few seconds */
  _held(){ const now=Date.now(),hd=this.c.hold_time*1e3,w=this._w(),b=this._buf; let i=b.length; while(i>0&&now-b[i-1][0]<=hd) i--;
    if(i>1) b.splice(0,i-1); if(b.length>60) b.splice(0,b.length-60);   /* keeps the reading that was still in force when the window opened */
    let m=w||0; for(const x of b) if(x[1]>m) m=x[1]; return m; }
  /* session kWh: the energy meter when it has moved (covers time the card was closed), else the integrated power */
  _sk(S,E){ return S.kf!=null?S.kf:E!=null&&S.e0!=null&&E>S.e0&&E-S.e0<50?E-S.e0:S.k; }
  _fin(S,E){ const e=S.lo!=null?S.lo:S.lt; return e-S.s<6e4?null:{e,d:e-S.s,k:this._sk(S,E),pk:S.pk,pt:S.pt}; }

  /* ---- session state machine (one sample at a time; also replays history) ----
     s start, e0 energy at start, k integrated kWh, lt/lw last sample, pk/pt peak W and when, pl highest level,
     lo below on_above since (a gap), d finished at (lo + grace), kf final kWh. Sessions under 1 minute are dropped. */
  _step(D,t,w,E,rep){
    const c=this.c,on=c.on_above,g=c.grace_time*1e3; let S=D.s;
    if(S&&!S.d){
      if(S.lo!=null&&t-S.lo>=g){ const f=this._fin(S,E); if(f){ S.kf=f.k; D.l=f; S.d=S.lo+g; } else S=null; }
      else if(!rep&&t-S.lt>9e5&&w<=on){ const f=this._fin(S,E); if(f) D.l=f; S=null; }
    }
    if(S&&S.d&&(t-S.d>6e5||w>on)) S=null;
    if(!S){ if(w>on) S={s:t,e0:E,k:0,lt:t,lw:w,pk:w,pt:t,pl:this._lv(w),lo:null}; }
    else if(!S.d){
      S.k+=S.lw*Math.max(0,t-S.lt)/3.6e9; S.lt=t; S.lw=w;
      if(w>S.pk){ S.pk=w; S.pt=t; } const l=this._lv(w); if(l>(S.pl||0)) S.pl=l;
      if(w>on) S.lo=null; else if(S.lo==null) S.lo=t;
    }
    D.s=S;
  }
  _adv(){
    const h=this._h,c=this.c; if(!h||!c) return;
    const w=this._w(); if(w==null) return;
    this._step(this._D,Date.now(),w,this._E()); this._save();
  }
  _save(){
    const D=this._D,S=D.s,k=[S&&S.s,S&&S.lo,S&&S.d,S&&S.pk,D.l&&D.l.e].join(),now=Date.now();
    if(k===this._sk0&&now-(this._st||0)<15e3) return; this._sk0=k; this._st=now;
    try{ if(S||D.l) localStorage.setItem(this._lk,JSON.stringify(D)); else localStorage.removeItem(this._lk); }catch(e){}
  }
  _ph(){
    const S=this._D.s;
    if(this._w()==null) return 'un';
    if(!S) return 'off'; if(S.d) return 'done';
    return this._lv(this._held())>0?'cook':'wait';
  }
  async _today(){
    let v=null;
    try{ const r=await this._h.callWS({type:'recorder/statistic_during_period',statistic_id:this.c.energy,calendar:{period:'day'},types:['change']});
      if(r&&r.change!=null&&isFinite(r.change)) v=Math.max(0,Number(r.change)/(this._u(this.c.energy)==='Wh'?1e3:1)); }catch(e){}
    this._td=v; this._render();
  }
  /* Rebuild session and last session from the last 12 h of history: works across devices and after missed endings */
  async _recover(){
    const h=this._h,c=this.c; if(!h||typeof h.callWS!=='function') return;
    try{
      const r=await h.callWS({type:'history/history_during_period',start_time:new Date(Date.now()-432e5).toISOString(),entity_ids:[c.entity],minimal_response:true,no_attributes:true,significant_changes_only:false});
      const m=this._u(c.entity)==='kW'?1e3:1;
      const rows=((r&&r[c.entity])||[]).map(x=>[typeof x.lu==='number'?x.lu*1e3:typeof x.lc==='number'?x.lc*1e3:Date.parse(x.last_updated||x.last_changed),parseFloat(x.s!=null?x.s:x.state)*m])
        .filter(x=>!isNaN(x[0])&&!isNaN(x[1])).sort((a,b)=>a[0]-b[0]);
      if(rows.length<2) return;
      const D={s:null,l:null},L=this._D.s,now=Date.now();
      rows.forEach(([t,w])=>this._step(D,t,Math.max(0,w),null,1));
      const w=this._w(); if(w!=null) this._step(D,now,w,null,1);
      const S=D.s,E=this._E();
      if(S&&!S.d) S.e0=L&&L.e0!=null&&Math.abs(S.s-L.s)<18e4?L.e0:E!=null?E-S.k:null;
      const ol=this._D.l; if(ol&&(!D.l||ol.e>D.l.e+6e4)) D.l=ol;
      this._buf=rows.filter(x=>now-x[0]<=c.hold_time*1e3).concat(this._buf);
      this._D=D; this._sk0=null; this._save(); this._k=null; this._render();
    }catch(e){}
  }

  _click(e){
    if(e.target.closest('.art,.nm,.gw')){ const ev=new Event('hass-more-info',{bubbles:true,composed:true}); ev.detail={entityId:this.c.entity}; this.dispatchEvent(ev); }
  }

  /* ---- view ---- */
  _render(){
    const h=this._h,c=this.c; if(!h||!c) return;
    const T=this.T=IHC_T[c.lang]||IHC_T.it,ph=this._ph(),D=this._D,S=D.s,st=IHC_S[c.style]?c.style:'futuristic';
    const hw=ph==='cook'?this._held():0,L=ph==='cook'?Math.max(1,this._lv(hw)):0;
    const n=ph!=='cook'?0:L>=4?10:Math.max(1,Math.min(9,Math.ceil(hw/c.boost_above*9)));
    const dg=ph==='cook'?(n>=10?'P':String(n)):ph==='wait'||ph==='done'?'H':ph==='un'?'-':'0';
    const R=(ph==='wait'||ph==='done')&&S?Math.max(1,Math.min(4,S.pl||1)):0;
    const es=h.states[c.entity],nm0=(es&&es.attributes&&es.attributes.friendly_name)||c.entity;
    const name=c.name||String(nm0).replace(/\s+(potenza|power)$/i,'')||nm0;
    const t2=ph==='cook'||ph==='wait'||ph==='done'?'s':D.l?'l':'',t3=c.energy&&this._td!=null?1:0;
    const k=[st,c.lang,name,ph,L,n,R,t2,t3,!!(c.current||c.voltage)].join('|');
    if(k!==this._k){ this._k=k; this._paint(st,ph,L,n,dg,R,name,t2,t3); }
    this._live(ph);
  }
  _paint(st,ph,L,n,dg,R,name,t2,t3){
    const c=this.c,T=this.T,S=IHC_S[st],cook=ph==='cook',RT=st==='retro',en=c.lang==='en';
    const lc=cook?S.lc[L]:ph==='wait'?S.wt:ph==='done'?S.dn:S.lc[0];
    const svg=IHC_D[st]({L,n,dg,R,ph,col:S.lc[L]||S.lc[1]});
    /* gauge scale: level bands and kW labels */
    const mx=c.max_power,fr=v=>Math.max(0,Math.min(1,v/mx)),b=[[fr(c.on_above),fr(c.medium_above)],[fr(c.medium_above),fr(c.high_above)],[fr(c.high_above),fr(c.boost_above)],[fr(c.boost_above),1]];
    const kmx=mx/1e3,step=kmx<=2?.5:kmx<=5?1:kmx<=10?2:5,fm=v=>Number.isInteger(v)?String(v):(en?v.toFixed(1):v.toFixed(1).replace('.',','));
    const tl={ma:[],mi:[]}; for(let v=0;v<=kmx+1e-9;v+=step){ tl.ma.push([fr(v*1e3),fm(v)]); if(v+step/2<=kmx) tl.mi.push(fr((v+step/2)*1e3)); }
    const [gs,geo,gu]=IHC_G[st](c,b,fm(+kmx.toFixed(1))+' kW',tl); this._geo=geo; this._gu=gu;
    const sp=['3.2s','3.2s','2.5s','1.8s','1.1s'][L];
    const sh=RT?`0 10px 24px #3d2b1f45,0 2px 5px #3d2b1f26,inset 0 1px 0 #fff${cook?`,0 0 0 1px ${lc}88`:''}`:`0 0 ${cook?24:14}px ${lc}${cook?'66':'2a'}`;
    const tile=(l,i)=>`<div class="tl"><em>${l}</em><b id="${i}"></b><small id="${i}2"></small></div>`;
    const G={futuristic:`.gv{font:900 21px Orbitron,ui-monospace,monospace;fill:#eafcff;text-anchor:middle;filter:drop-shadow(0 0 2px #00E5FF)}.ux .gv{opacity:.55;filter:none}.gu{font:700 9px Orbitron,monospace;fill:#7fa6c0;text-anchor:middle;letter-spacing:2px}.gl0{font:500 8px Orbitron,monospace;fill:#7fa6c0;text-anchor:middle}`,
      industrial:`.gv{font:700 13px "Courier New",monospace;fill:#ffb000;text-anchor:middle;filter:drop-shadow(0 0 2px #ffb000)}.gt{font:700 9px "Courier New",monospace;fill:#2b2b2b;text-anchor:middle}.gk{font:900 9px "Arial Black",Arial,sans-serif;fill:#5a4a1e;text-anchor:middle;letter-spacing:1px}`,
      sport:`.gv{font:italic 700 11.5px Orbitron,monospace;fill:#fff;text-anchor:middle}.gt{font:italic 700 8.5px Orbitron,monospace;fill:#fff;text-anchor:middle}.gk{font:700 7px Orbitron,monospace;fill:#888;text-anchor:middle;letter-spacing:1px}.nl{filter:drop-shadow(0 0 3px #FF6A00)}`,
      retro:`.gv{font:15px Righteous,"Trebuchet MS",sans-serif;fill:#3d2b1f;text-anchor:middle}.gt{font:8.5px Righteous,"Trebuchet MS",sans-serif;fill:#3d2b1f;text-anchor:middle}.gk{font:7px Righteous,"Trebuchet MS",sans-serif;fill:#8a7560;text-anchor:middle;letter-spacing:2px}`}[st];
    /* keep card-mod (it appends <card-mod> to the shadow root; innerHTML would wipe it) */
    const _cm=[...this.shadowRoot.children].filter(n=>n.localName==='card-mod');
    this.shadowRoot.innerHTML=`<style>
:host{display:block}
ha-card{display:block;position:relative;overflow:hidden;padding:14px 14px ${st==='sport'?24:st==='industrial'?18:16}px;color:${S.txt};font-family:${S.font};background:${S.bg};border:${S.border};border-radius:${S.radius};box-shadow:${sh};container-type:inline-size;--lc:${lc};--sp:${sp}}
ha-card::before{content:'';position:absolute;inset:0;${S.deco};pointer-events:none}
${st==='futuristic'?'ha-card::after{content:"";position:absolute;left:0;right:0;height:40%;top:-40%;background:linear-gradient(180deg,transparent,#00E5FF12,transparent);animation:ihscan 5s linear infinite;pointer-events:none}':''}
.hz{${st==='industrial'&&cook?'position:absolute;left:0;right:0;bottom:0;height:7px;background:repeating-linear-gradient(-45deg,#E0A800 0 10px,#111 10px 20px);background-size:28px 7px;animation:ihhz 1s linear infinite':'display:none'}}
.row{display:flex;gap:14px;align-items:center;position:relative;z-index:1}
.art{flex:0 0 46%;max-width:300px;cursor:pointer;-webkit-tap-highlight-color:transparent}
.art svg{width:100%;height:auto;display:block}
.info{flex:1;min-width:0;display:flex;flex-direction:column;gap:8px}
.top{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:21px}
.nm{font-size:${RT?15:12}px;letter-spacing:${RT?.3:2}px;text-transform:${RT?'none':'uppercase'};opacity:${RT?1:.8};font-weight:700;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tc i{display:inline-block;width:7px;height:7px;margin:0 6px 1px 0;border-radius:50%;background:var(--lc);box-shadow:0 0 8px var(--lc);animation:ihb 1.2s ease-in-out infinite}
.cook .tc{opacity:1;color:var(--lc)}
.ph{font-size:${st==='sport'?24:RT?22:18}px;line-height:1.1;font-weight:700;text-transform:${RT?'none':'uppercase'};letter-spacing:${RT?.5:1}px;color:var(--lc);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;${cook||ph==='done'?S.ph:''}}
.ph.dn{animation:ihpop 1.4s ease-in-out infinite;transform-origin:0 50%}
.mid{display:flex;align-items:center;gap:10px}
.gw{flex:0 0 47%;max-width:170px;cursor:pointer;-webkit-tap-highlight-color:transparent}
.gg{width:100%;height:auto;display:block${RT?';filter:drop-shadow(0 2px 3px #3d2b1f40)':''}}
.tmw{flex:1;min-width:0}
.tm{font:${st==='industrial'?700:RT?400:900} 30px/1 ${S.num};${S.tm};font-variant-numeric:tabular-nums;white-space:nowrap}
.tm.lg{font-size:24px}
.ux .tm{opacity:.45}
.tc{font-size:10px;letter-spacing:1px;text-transform:uppercase;opacity:.75;margin-top:6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tc2{font:${RT?400:700} 12.5px/1.3 ${st==='futuristic'?'Rajdhani,"Segoe UI",sans-serif':S.font};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:${S.mute}}
.ln{margin-top:6px;font:700 12px ${S.num};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:${S.mute}}
.tiles{display:grid;grid-template-columns:repeat(${t3?3:2},minmax(0,1fr));gap:6px}
.tl{padding:6px 8px;min-width:0;${S.tile}}
.tl>*{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis${st==='sport'?';transform:skewX(8deg)':''}}
.tl em{font-style:normal;font-size:9.5px;letter-spacing:1px;text-transform:uppercase;opacity:.7}
.tl b{font:${RT?400:700} ${st==='futuristic'||st==='sport'?14:15}px/1.3 ${S.num};${S.val}}
.tl b i{font-size:${st==='industrial'?10:9.5}px;font-style:normal;margin-left:2px;opacity:.75${st==='futuristic'||st==='sport'?';font-family:Rajdhani,"Segoe UI",sans-serif;font-size:11px;font-weight:700':''}}
.tl small{font-size:10.5px;opacity:.8;min-height:13px}
.hob{transition:filter .4s}
.hob.unx{filter:${RT?'saturate(.3) brightness(.92)':'grayscale(.8) brightness(.6)'}}
.zo{transition:opacity .5s}
.z0 .zo{opacity:.3}
.zf{animation:ihbr var(--sp) ease-in-out infinite}
.rp{fill:none;stroke-width:1.4;transform-box:fill-box;transform-origin:center;animation:ihrp var(--sp) ease-out infinite}
.r2{animation-delay:calc(var(--sp) / -2)}
.spin{transform-box:fill-box;transform-origin:center;animation:ihsp calc(var(--sp) * 3) linear infinite}
.ng{filter:drop-shadow(0 0 3px #00E5FF)}.vg{filter:drop-shadow(0 0 2px #C77DFF)}.gl{filter:drop-shadow(0 0 3px var(--lc))}
.hot{filter:drop-shadow(0 0 3px #ff5a1f);animation:ihfl var(--sp) ease-in-out infinite}
.hr{animation:ihrr var(--sp) ease-in-out infinite}
.lmp{filter:drop-shadow(0 0 5px #ff3b1a)}
.led{filter:drop-shadow(0 0 3px var(--c))}.bk{animation:ihb .6s steps(2) infinite}
.pil{filter:drop-shadow(0 0 5px #ff9f43);animation:ihb 1.6s ease-in-out infinite}
.hh{font:700 ${RT?13:15}px ${S.num};text-anchor:middle;fill:${{futuristic:'#C77DFF',industrial:'#ff7a2a',sport:'#FF6A00',retro:'#e76f51'}[st]};opacity:.9;animation:ihh 2.4s ease-in-out infinite}
.dg{font:${st==='retro'?'400 13px Righteous,sans-serif':st==='industrial'?'700 14px "Courier New",monospace':st==='sport'?'italic 700 11px Orbitron,monospace':'700 13px Orbitron,monospace'};text-anchor:middle${st==='industrial'?';fill:#ffb000':st==='sport'?';fill:#fff':''}}
#nd{transition:transform .9s cubic-bezier(.3,1.35,.5,1)}
#va{transition:stroke-dasharray .9s ease,opacity .4s}
${G}
@keyframes ihbr{50%{opacity:.55}}
@keyframes ihrp{0%{transform:scale(.45);opacity:.9}100%{transform:scale(1.32);opacity:0}}
@keyframes ihsp{to{transform:rotate(360deg)}}
@keyframes ihfl{50%{stroke:#c43d12}}
@keyframes ihrr{50%{stroke:#c0392b}}
@keyframes ihb{50%{opacity:.35}}
@keyframes ihh{50%{opacity:.55}}
@keyframes ihscan{to{top:110%}}
@keyframes ihhz{to{background-position:28px 0}}
@keyframes ihpop{50%{transform:scale(1.07)}}
@container (max-width:470px){.row{flex-direction:column;align-items:stretch}.art{flex:none;width:84%;max-width:320px;margin:0 auto}.gw{flex-basis:44%}}
@container (max-width:340px){.tl{padding:5px 6px}.tl b{font-size:13px}.tl small{font-size:9.5px}.tm{font-size:26px}.tm.lg{font-size:20px}}
@media (prefers-reduced-motion:reduce){ha-card *,ha-card::after{animation:none!important;transition:none!important}}
</style><ha-card class="${st} ${ph}"><span class="hz"></span>
<div class="row"><div class="art">${svg}</div><div class="info">
<div class="top"><div class="nm">${ihEsc(name)}</div></div>
<div class="ph${ph==='done'?' dn':''}">${cook?T.l[L]:ph==='wait'?T.wait:ph==='done'?T.done:ph==='un'?T.un:T.l[0]}</div>
<div class="mid${ph==='off'||ph==='un'?' ux':''}"><div class="gw">${gs}</div><div class="tmw"><div class="tm" id="tm"></div><div class="tc" id="tc"></div><div class="tc2" id="tc2"></div>${c.current||c.voltage?'<div class="ln" id="ln"></div>':''}</div></div>
<div class="tiles">${tile(t2==='l'?T.last:T.ses,'vs')}${t3?tile(T.today,'vt'):''}${tile(T.peak,'vp')}</div>
</div></div></ha-card>`;
    _cm.forEach(n=>this.shadowRoot.appendChild(n));
    const hb=this.shadowRoot.querySelector('.hob'); if(hb&&ph==='un') hb.classList.add('unx');
  }
  /* Values that change every second or with every reading: updated in place, no re-render */
  _live(ph){
    const r=this.shadowRoot,q=i=>r.getElementById(i),c=this.c,T=this.T,D=this._D,S=D.s,now=Date.now(),E=this._E(),pr=this._pr(),w=this._w(),en=c.lang==='en';
    const set=(i,v)=>{ const e=q(i); if(e&&e.innerHTML!==v) e.innerHTML=v; };
    const dec=(x,d)=>{ const s=x.toFixed(d); return en?s:s.replace('.',','); };
    const kw=x=>x==null?'—':dec(x,x<10?2:1)+'<i>kWh</i>';
    const eu=x=>pr==null||x==null?'':en?'€'+x.toFixed(2):x.toFixed(2).replace('.',',')+' €';
    const hm=t=>{ const d=new Date(t); return p2(d.getHours())+':'+p2(d.getMinutes()); };
    const day=t=>{ const d=new Date(t),a=new Date(now); a.setHours(0,0,0,0); return t>=a.getTime()?T.at+' '+hm(t):t>=a.getTime()-864e5?T.yest+' '+hm(t):p2(d.getDate())+'/'+p2(d.getMonth()+1)+' '+hm(t); };
    const du=ms=>{ const t=Math.max(0,Math.floor(ms/1e3)),H=Math.floor(t/3600),M=Math.floor(t/60)%60,s=t%60; return H?H+':'+p2(M)+':'+p2(s):M+':'+p2(s); };
    const mi=ms=>{ const m=Math.max(1,Math.round(ms/6e4)); return m<60?m+' min':Math.floor(m/60)+'h'+p2(m%60); };
    const W=x=>Math.round(x)+'<i>W</i>';
    const l=D.l,run=(ph==='cook'||ph==='wait')&&S,dn=ph==='done'&&S&&l;
    let tm='--:--',a='',b='';
    if(run){ tm=du(now-S.s); a=ph==='cook'?'<i></i>'+T.cook:T.el; b=ph==='wait'?T.endIn+' '+du(c.grace_time*1e3-(now-(S.lo!=null?S.lo:now))):T.since+' '+hm(S.s); }
    else if(dn){ tm=du(l.d); a=T.dur; b=hm(S.s)+' – '+hm(l.e); }
    else if(l&&ph==='off'){ tm=du(l.d); a=T.lastC; b=day(l.e); }
    else if(ph==='off'){ a=T.none; }
    set('tm',tm); set('tc',a); set('tc2',b);
    const te=q('tm'); if(te) te.classList.toggle('lg',tm.length>5);
    /* tiles */
    if(run){ const k=this._sk(S,E); set('vs',kw(k)); set('vs2',eu(k*pr)||T.since+' '+hm(S.s)); set('vp',W(S.pk)); set('vp2',T.at+' '+hm(S.pt)); }
    else if(l&&(dn||ph==='off'||ph==='un')){ set('vs',kw(l.k)); set('vs2',eu(l.k*pr)||mi(l.d)); set('vp',l.pk!=null?W(l.pk):'—'); set('vp2',l.pt?T.at+' '+hm(l.pt):''); }
    else { set('vs','—'); set('vs2',''); set('vp','—'); set('vp2',''); }
    if(c.energy&&this._td!=null){ set('vt',kw(this._td)); set('vt2',eu(this._td*pr)); }
    /* current and voltage, if configured */
    if(c.current||c.voltage){ const A=this._num(c.current),V=this._num(c.voltage),p=[];
      if(c.current) p.push(A==null?'— A':dec(this._u(c.current)==='mA'?A/1e3:A,1)+' A'); if(c.voltage) p.push(V==null?'— V':Math.round(V)+' V'); set('ln',p.join(' · ')); }
    /* gauge: instantaneous power (the needle follows the pulses at low settings) */
    const g=this._geo,f=w==null?0:Math.max(0,Math.min(1,w/c.max_power)),gv=q('gv');
    if(gv){ const t=w==null?'—':Math.round(w)+(this._gu?' W':''); if(gv.textContent!==t) gv.textContent=t; }
    if(g){ const an=(g.a0+(g.a1-g.a0)*f).toFixed(1)+'deg',nd=q('nd'),va=q('va');
      if(nd&&nd.style.transform!=='rotate('+an+')') nd.style.transform='rotate('+an+')';
      if(va){ va.style.strokeDasharray=(f*100).toFixed(1)+' 100'; va.style.opacity=f>.004?1:0; } }
    const hb=r.querySelector('.hob'); if(hb) hb.classList.toggle('z0',ph==='cook'&&(w==null||w<=c.on_above));
  }
}

if(!customElements.get('induction-card')) customElements.define('induction-card',InductionCard);
window.customCards=window.customCards||[];
if(!window.customCards.find(x=>x.type==='induction-card')) window.customCards.push({type:'induction-card',name:'Induction Card',description:'Induction hob on an energy meter: power level (simmer to boost), cooking session with timer, session and daily kWh and cost. Styles: futuristic, industrial, sport, retro.',preview:true});
console.info(`%c INDUCTION-CARD %c v${IHC_VERSION} `,'color:#1a0d05;background:#FF6A2A;font-weight:700','color:#FF6A2A;background:#1a0d05');
