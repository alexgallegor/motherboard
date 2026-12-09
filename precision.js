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
    const n=activeBoard==='ga780'?2:4,body=activeBoard==='ga780'?'#2478ae':'#3e4a5b',clip=activeBoard==='ga780'?'#e1e9ed':'#5c6878';
    let out=head;
    for(let k=0;k<n;k++){
      const y=n===2?121+k*102:48+k*91;
      out+=`<rect x="114" y="${y}" width="673" height="46" rx="7" fill="${body}" stroke="#8ba1b1" stroke-width="2"/><rect x="140" y="${y+12}" width="618" height="22" rx="3" fill="#040b14"/>`;
      const key=activeBoard==='ga780'?28:(activeBoard==='b850'?20:24);
      for(let j=0;j<45;j++){
        if(Math.abs(j-key)<2)continue;
        const x=151+j*13.2;
        out+=`<rect x="${x.toFixed(1)}" y="${y+12}" width="6.8" height="6" rx="1" fill="url(#metal)"/><rect x="${x.toFixed(1)}" y="${y+28}" width="6.8" height="6" rx="1" fill="url(#metal)"/>`;
      }
      out+=`<rect x="${151+key*13.2}" y="${y+11}" width="15" height="25" rx="2" fill="${body}"/>`;
      for(const x of [81,787]){
        out+=`<rect x="${x}" y="${y-5}" width="32" height="55" rx="5" fill="${clip}" stroke="#bfced5" stroke-width="2"/><path d="M${x+6} ${y+12}h20v10h-20z" fill="#111f2c"/><rect x="${x+8}" y="${y-13}" width="17" height="14" rx="3" fill="${clip}" stroke="#d7e5ea"/>`;
      }
    }
    out+='<text x="450" y="376" font-size="17" fill="#bad5ea" text-anchor="middle" font-family="sans-serif">Contactos en dos hileras · muesca central · pestañas articuladas</text></svg>';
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
