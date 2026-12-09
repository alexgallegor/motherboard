'use strict';
(function precisionPreview(){
  'use strict';
  const base=document.getElementById('detailArt');
  if(!base)return;
  const wrap=document.createElement('section');
  wrap.className='precision-panel';wrap.hidden=true;
  wrap.innerHTML='<header><b>DETALLE CONSTRUCTIVO 3D</b><button type="button" id="precisionZoom">Ampliar</button></header><div class="precision-image" id="precisionImage" role="img"></div><p id="precisionNote"></p>';
  base.insertAdjacentElement('afterend',wrap);
  const dialog=document.createElement('dialog');dialog.className='precision-modal';
  dialog.innerHTML='<header><strong id="precisionTitle">Detalle de componente</strong><button type="button" id="precisionClose">Cerrar ×</button></header><div id="precisionLarge"></div><p>Modelo explicativo. No representa dimensiones CAD ni asignación eléctrica de pines.</p>';
  document.body.appendChild(dialog);
  const head='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 390" role="img" aria-label="Detalle constructivo del componente"><defs><linearGradient id="metal" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#f8e3b1"/><stop offset=".50" stop-color="#bda066"/><stop offset="1" stop-color="#584834"/></linearGradient><linearGradient id="shell" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#677b8b"/><stop offset=".5" stop-color="#364451"/><stop offset="1" stop-color="#161e2b"/></linearGradient></defs><rect width="900" height="390" rx="15" fill="#101c29"/>';
  function ramGraphic(){
    const profile=dimmSocketProfile();
    const n=activeBoard==='ga780'?2:4;
    const body=activeBoard==='ga780'?'#207eae':activeBoard==='asus'?'#343e49':'#242d39';
    const rim=activeBoard==='ga780'?'#4a9bcc':'#566577';
    const clip=profile.clip==='ivory'?'#e1e9e3':profile.clip==='graphite'?'#687889':'#4b596a';
    let out=head;
    const start=-.446,end=.446,key=profile.key,gap=.015;
    const L=key-gap-start,R=end-(key+gap);
    const count=profile.contactsPerSide;
    const leftCount=Math.round(count*L/(L+R));
    for(let k=0;k<n;k++){
      const y=n===2?108+k*118:36+k*88;
      out+=`<rect x="122" y="${y-3}" width="654" height="51" rx="8" fill="${body}" stroke="${rim}" stroke-width="2"/>`;
      out+=`<rect x="146" y="${y+10}" width="606" height="26" rx="2" fill="#060d15" stroke="#1b2635"/>`;
      out+=`<path d="M146 ${y+10}H752 M146 ${y+36}H752" stroke="${rim}" stroke-width="4" opacity=".8"/>`;
      for(let j=0;j<count;j++){
        const isLeft=j<leftCount;
        const frac=isLeft?(j+.5)/leftCount:(j-leftCount+.5)/(count-leftCount);
        const t=isLeft?start+frac*L:key+gap+frac*R;
        const x=449+t*661;
        out+=`<rect x="${x.toFixed(2)}" y="${y+13}" width="1.7" height="7.5" rx=".4" fill="url(#metal)"/>`;
        out+=`<rect x="${x.toFixed(2)}" y="${y+27}" width="1.7" height="7.5" rx=".4" fill="url(#metal)"/>`;
      }
      const keyX=449+profile.key*661;
      out+=`<rect x="${(keyX-8).toFixed(1)}" y="${y+8}" width="16" height="30" rx="2" fill="${body}" stroke="${rim}" stroke-width=".7"/>`;
      for(const [x,side] of [[85,-1],[779,1]]){
        out+=`<rect x="${x}" y="${y-7}" width="35" height="55" rx="6" fill="${body}" stroke="${rim}" stroke-width="2"/>`;
        out+=`<rect x="${x+6}" y="${y-17}" width="24" height="24" rx="4" fill="${clip}" stroke="#c3d6e0" stroke-width="1.5"/>`;
        out+=`<path d="M${x+8} ${y+13}h20v10h-20z" fill="#101d2a" stroke="${rim}" stroke-width="1"/>`;
        out+=`<circle cx="${x+17}" cy="${y+29}" r="3.3" fill="#81909c"/>`;
      }
    }
    out+=`<text x="450" y="376" fill="#bad5ea" font-size="17" text-anchor="middle" font-family="sans-serif">DDR${profile.generation} · ${profile.pins} contactos · muesca y clips de retención</text></svg>`;
    return out;
  }
  function powerGraphic(id){
    const count=id==='atx'?24:(activeBoard==='ga780'?4:8),cols=count===24?12:(count===8?4:2);
    const pitch=count===24?49:78,side=count===24?42:66,w=cols*pitch+28;
    const x0=(900-w)/2,y0=124;
    let out=head+`<rect x="${x0-20}" y="${y0-26}" width="${w+40}" height="${2*pitch+56}" rx="15" fill="url(#shell)" stroke="#97abba" stroke-width="4"/><path d="M${x0+w*.36} ${y0-26}v-19h${w*.28}v19" fill="#3c4b5c" stroke="#b3c5d0" stroke-width="4"/>`;
    for(let j=0;j<2;j++)for(let i=0;i<cols;i++){
      const x=x0+15+i*pitch,y=y0+12+j*pitch;
      const keyed=(i+j)%3===0;
      const p=keyed?`M${x+8} ${y}h${side-16}l8 8v${side-16}l-8 8h-${side-16}l-8-8v-${side-16}z`:`M${x+3} ${y}h${side-6}v${side}h-${side-6}z`;
      out+=`<path d="${p}" fill="#07101b" stroke="#a1b0bd" stroke-width="5"/><rect x="${x+side*.37}" y="${y+side*.32}" width="${side*.26}" height="${side*.32}" rx="2" fill="url(#metal)"/>`;
    }
    out+=`<text x="450" y="340" font-size="22" text-anchor="middle" fill="#c6d9e8" font-family="sans-serif">${count} cavidades hembra · ${cols} × 2 contactos</text><text x="450" y="372" font-size="16" text-anchor="middle" fill="#8db2cd" font-family="sans-serif">Paredes de guía, contactos internos y pestaña de cierre</text></svg>`;
    return out;
  }
  function refresh(){
    const c=selected,ok=c&&['ram','atx','atx12'].includes(c.id);
    wrap.hidden=!ok;if(!ok)return;
    const isRam=c.id==='ram',svg=isRam?ramGraphic():powerGraphic(c.id);
    document.getElementById('precisionImage').innerHTML=svg;
    document.getElementById('precisionImage').setAttribute('aria-label',isRam?'Zócalos de memoria RAM con contactos metálicos y pestañas':'Conector de alimentación con cavidades hembra');
    document.getElementById('precisionNote').textContent=isRam?'Detalle de contactos, muesca y pestañas; modelo esquemático.':'Conector ATX/EPS: cavidades y cierre; no utilizar como diagrama de cableado.';
    wrap.dataset.svg=svg;
  }
  document.getElementById('precisionZoom').onclick=()=>{
    document.getElementById('precisionLarge').innerHTML=wrap.dataset.svg||'';
    document.getElementById('precisionTitle').textContent=selected?selected.name:'Detalle';
    dialog.showModal();
  };
  document.getElementById('precisionClose').onclick=()=>dialog.close();
  dialog.addEventListener('keydown',e=>{if(e.key==='Escape')e.stopPropagation()});
  const oldRender=renderDetail;
  renderDetail=function(){oldRender();refresh()};
  refresh();
})();
