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
  function asusSocketGraphic(){
    let s=head;
    // Placa base estilizada en planta; solo el zócalo de la ASUS.
    s+='<rect x="139" y="12" width="627" height="350" rx="14" fill="#121a25" stroke="#334655" stroke-width="3"/>';
    for(const [bx,by] of [[197,36],[638,36],[197,323],[638,323]]){
      s+=`<circle cx="${bx}" cy="${by}" r="13" fill="#161c27" stroke="#283847" stroke-width="4"/>`;
    }
    // Carcasa AM4 oscura y marco superior perforado.
    s+='<rect x="254" y="65" width="391" height="251" rx="5" fill="#0c121a" stroke="#485667" stroke-width="9"/>';
    s+='<rect x="278" y="82" width="345" height="220" rx="2" fill="#272f3a" stroke="#7b858b" stroke-width="2"/>';
    // Matriz de orificios PGA. La ventana central deja libre el área del encapsulado.
    for(let i=0;i<35;i++)for(let j=0;j<23;j++){
      if(i>14&&i<21&&j>8&&j<15)continue;
      const x=288+i*9.52,y=91+j*8.98;
      s+=`<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="3.7" height="4.3" rx=".7" fill="#0c141c" stroke="#495663" stroke-width=".45"/>`;
    }
    // Ventana rectangular central y pequeños contactos visibles en su interior.
    s+='<rect x="416" y="155" width="71" height="73" rx="2" fill="#111922" stroke="#707d85" stroke-width="2"/>';
    s+='<rect x="425" y="164" width="53" height="54" rx="1" fill="#423c30"/>';
    for(let i=0;i<5;i++)for(let j=0;j<5;j++){
      s+=`<rect x="${431+i*10}" y="${170+j*10}" width="5" height="5" fill="${(i+j)%2?'#b4a078':'#e0c58b'}"/>`;
    }
    // Palanca de cierre ZIF gris metálica situada a la derecha.
    s+='<rect x="626" y="96" width="13" height="194" rx="5" fill="#82919d"/>';
    s+='<rect x="644" y="90" width="14" height="206" rx="6" fill="#adb9c2"/>';
    s+='<rect x="640" y="82" width="33" height="13" rx="5" fill="#d0dbe0"/>';
    // Sujetadores negros independientes, dos tornillos cada uno.
    for(const y of [26,311]){
      s+=`<rect x="195" y="${y}" width="508" height="37" rx="10" fill="#0d131c" stroke="#455365" stroke-width="3"/>`;
      s+=`<rect x="351" y="${y+12}" width="200" height="12" rx="5" fill="#1e2b37"/>`;
      for(const x of [231,668]){
        s+=`<circle cx="${x}" cy="${y+18}" r="14" fill="#a2afb8" stroke="#2b3846" stroke-width="2"/>`;
        s+=`<circle cx="${x}" cy="${y+18}" r="6" fill="#263544"/>`;
      }
    }
    s+='<text x="452" y="379" text-anchor="middle" fill="#d4e5ef" font-size="18" font-family="sans-serif">ASUS PRIME B550M-A/CSM · AM4 PGA / ZIF · abrazaderas negras</text></svg>';
    return s;
  }
  function socketGraphic(){
    if(activeBoard==='asus')return asusSocketGraphic();
    const kind=activeBoard==='ga780'?'AM3+':activeBoard==='b760'?'LGA1700':activeBoard==='b850'?'AM5':'AM4';
    const pga=kind==='AM3+'||kind==='AM4';
    let svg=head+'<rect x="203" y="24" width="495" height="330" rx="14" fill="#263443" stroke="#718494" stroke-width="7"/>';
    svg+=pga?'<rect x="250" y="51" width="400" height="278" rx="9" fill="#aab1ae" stroke="#d4d9d4" stroke-width="5"/>':'<rect x="251" y="50" width="398" height="279" rx="8" fill="#182532" stroke="#a8b8c2" stroke-width="6"/>';
    if(pga){
      for(let i=0;i<29;i++)for(let j=0;j<20;j++){
        const x=276+i*12.2,y=76+j*11.9;
        svg+='<rect x="'+x+'" y="'+y+'" width="5.8" height="5.8" rx="1" fill="#27373b" stroke="#76858a" stroke-width=".55"/>';
      }
      for(const y of [28,323])svg+='<rect x="234" y="'+y+'" width="432" height="22" rx="5" fill="#343f4c" stroke="#8e9ba5" stroke-width="2"/>';
      svg+='<rect x="659" y="70" width="13" height="242" rx="5" fill="#cad4da"/><rect x="648" y="70" width="34" height="17" rx="5" fill="#d9e3e7"/>';
    }else{
      for(let i=0;i<31;i++)for(let j=0;j<22;j++){
        const x=273+i*11.4,y=75+j*11;
        svg+='<path d="M'+x+' '+y+'l3 0l2 5h-3z" fill="'+((i+j)%8?'#a18c64':'#e0c58c')+'"/>';
      }
      for(const x of [234,633])svg+='<rect x="'+x+'" y="43" width="30" height="296" rx="5" fill="url(#shell)" stroke="#d3dce3" stroke-width="3"/>';
      for(const y of [36,317])svg+='<rect x="240" y="'+y+'" width="413" height="25" rx="5" fill="url(#shell)" stroke="#d3dce3" stroke-width="3"/>';
      svg+='<rect x="670" y="82" width="13" height="223" rx="5" fill="#b9c9d4"/><rect x="662" y="296" width="29" height="13" rx="4" fill="#d3e2e8"/>';
    }
    svg+='<text x="450" y="373" text-anchor="middle" fill="#c0dcea" font-size="21" font-family="sans-serif">'+kind+' · '+(pga?'PGA / ZIF, orificios y palanca':'LGA, contactos internos y marco metálico')+'</text></svg>';
    return svg;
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
    const c=selected,ok=c&&['cpu','ram','atx','atx12'].includes(c.id);
    wrap.hidden=!ok||(activeBoard==='ga780'&&c.id==='cpu');if(wrap.hidden)return;
    const isCpu=c.id==='cpu',isRam=c.id==='ram',svg=isCpu?socketGraphic():(isRam?ramGraphic():powerGraphic(c.id));
    document.getElementById('precisionImage').innerHTML=svg;
    document.getElementById('precisionImage').setAttribute('aria-label',isCpu?'Socket de CPU con retención y contactos':(isRam?'Zócalos de memoria RAM con contactos metálicos y pestañas':'Conector de alimentación con cavidades hembra'));
    document.getElementById('precisionNote').textContent=isCpu?'Vista explicativa del socket y su sujeción. Los contactos son ilustrativos, no constituyen un pinout.':(isRam?'Detalle de contactos, muesca y pestañas; modelo esquemático.':'Conector ATX/EPS: cavidades y cierre; no utilizar como diagrama de cableado.');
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
