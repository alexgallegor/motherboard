'use strict';
/* Ampliación didáctica: vista de E/S, enfoque selectivo, encuadre completo y prueba de localización.
   Mantiene el motor WebGL original y no necesita bibliotecas externas. */
(() => {
  const byId = id => document.getElementById(id);
  const stage = byId('stage');
  const focus = byId('focusCanvas');
  const focusCtx = focus.getContext('2d', {alpha:true});
  const quiz = {mode:'explore', difficulty:'basic', questions:[], answers:[], index:0, candidates:[], alternative:0};
  let rearOpen = false;
  let rearLabelsVisible = false;
  // Desplazamiento paralelo al plano de la placa, según la orientación de la cámara.
  function panBoard(dx,dy){
    if(rearOpen)return;
    const az=camera.tarAz,step=clamp(camera.tarDist*.055,.8,3.8);
    const right=[Math.cos(az),-Math.sin(az)];
    const up=[-Math.sin(az),-Math.cos(az)];
    camera.tarTarget[0]=clamp(camera.tarTarget[0]-(right[0]*dx+up[0]*dy)*step,-BOARD_W*.8,BOARD_W*.8);
    camera.tarTarget[2]=clamp(camera.tarTarget[2]-(right[1]*dx+up[1]*dy)*step,-BOARD_D*.8,BOARD_D*.8);
  }
  for(const [id,dx,dy] of [['panUp',0,1],['panLeft',-1,0],['panRight',1,0],['panDown',0,-1]]){
    byId(id).addEventListener('click',()=>panBoard(dx,dy));
  }
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.repeat&&e.key===' '||byId('helpDialog').open)return;
    if(['INPUT','SELECT','TEXTAREA'].includes(e.target?.tagName)||e.target?.isContentEditable)return;
    const direction={w:[0,1],a:[-1,0],s:[0,-1],d:[1,0]}[e.key.toLowerCase()];
    if(direction){e.preventDefault();panBoard(...direction)}
  });
  const ADVANCED_GA780=['cpu','north','south','ram','pcie16','pci','atx','atx12','ide','sata','fpanel','usbhead','bios','battery','cmos','audio'];
  const BASIC_BY_BOARD={
    ga780:['cpu','north','south','ram','pcie16','pcie1','pci','sata','ide','usbrear','usbhead','atx','atx12','fan','fpanel','bios'],
    b760:['cpu','chipset','ram','pcie16','pcie1','sata','m2cpu','m2south','usbrear','usbfront','usbtypec','usbhead','atx','atx12','fan','sysfan','fpanel','bios'],
    msi:['cpu','chipset','ram','pcie16','pcie3','pcie1','sata','m2_1','m2_2','usbrear','usbtypec','usb3front','usb2front','atx','atx12','cpufan','sysfan','fpanel'],
    b850:['cpu','chipset','ram','pcie16','pcie4','sata','m2a','m2b','usbrear','usbcfront','usb3front','usb2front','atx','atx12','cpufan','sysfan','fpanel','bios'],
    asus:['cpu','chipset','ram','pcie16','pcie1a','pcie1b','sata','m2_1','m2_2','usbrear','usb32front','usb2front','atx','atx12','cpufan','chafan','fpanel'],
    aorus:['cpu','chipset','ram','pcie16','pcie2','pcie1','sata','m2a','m2b','usbrear','usbcfront','usb3front','usb2front','atx','atx12','cpufan','sysfan','fpanel','battery']
  };
  // Etiquetas singulares incluso cuando el catálogo representa varios zócalos de un mismo tipo.
  const QUIZ_LABELS={
    ga780:{north:'AMD 760G (PUENTE NORTE)',south:'AMD SB710 (PUENTE SUR)',ram:'un zócalo DDR3',pcie1:'una ranura PCI Express x1',pci:'una ranura PCI',sata:'un puerto SATA',usbrear:'un puerto USB trasero',usbhead:'una cabecera USB interna',atx:'el conector ATX de 24 pines',atx12:'el conector CPU de 4 pines',fan:'un conector de ventilador',bios:'un chip DualBIOS'},
    b760:{ram:'un zócalo DDR4',pcie1:'una ranura PCI Express x1',m2cpu:'la ranura M.2 M2A_CPU',m2south:'una ranura M.2 del chipset',sata:'un puerto SATA',usbrear:'un puerto USB trasero',usbhead:'una cabecera USB interna',atx:'el conector ATX de 24 pines',atx12:'el conector CPU de 8 pines',fan:'un conector de ventilador CPU',sysfan:'un conector de ventilador de caja',vrm:'la etapa VRM de alimentación CPU'},
    msi:{ram:'un zócalo DDR4',pcie1:'una ranura PCI Express x1',sata:'un puerto SATA',usbrear:'un puerto USB trasero',usb2front:'una cabecera USB 2.0 frontal',atx:'el conector ATX_PWR1 de 24 pines',atx12:'el conector CPU_PWR1 de 8 pines',cpufan:'un conector para ventilador CPU',sysfan:'un conector para ventilador de caja',fpanel:'un conector del panel frontal',vrm:'la etapa VRM de alimentación CPU'},
    b850:{ram:'un zócalo DDR5',sata:'un puerto SATA',usbrear:'un puerto USB trasero',usb2front:'una cabecera USB 2.0 frontal',atx:'el conector ATX de 24 pines',atx12:'el conector CPU de 8 pines',cpufan:'un conector para ventilador CPU',sysfan:'un conector de ventilador de caja',vrm:'la etapa VRM de alimentación CPU'},
    asus:{ram:'un zócalo DDR4',sata:'un puerto SATA',usbrear:'un puerto USB trasero',usb2front:'una cabecera USB 2.0 frontal',atx:'el conector EATXPWR de 24 pines',atx12:'el conector EATX12V de 8 pines',cpufan:'un conector para ventilador CPU',chafan:'un conector de ventilador de caja',vrm:'la etapa VRM de alimentación CPU'},
    aorus:{ram:'un zócalo DDR4',sata:'un puerto SATA',usbrear:'un puerto USB trasero',usb2front:'una cabecera USB 2.0 frontal',atx:'el conector ATX de 24 pines',atx12:'el conector CPU de 8 pines',cpufan:'un conector para ventilador CPU',sysfan:'un conector de ventilador de caja'}
  };
  // El avanzado tampoco pregunta por grupos con varios tipos de conector incompatibles.
  const ADVANCED_EXCLUDED={msi:['audio','rgb'],b850:['rgb','debug','reset'],asus:['video','rgb']};
  function questionLabel(id){
    const c=COMPONENTS.find(c=>c.id===id);
    if(!c)throw new Error('Componente no disponible: '+id);
    return QUIZ_LABELS[activeBoard]?.[id]||c.name;
  }

  // Selección geométrica mediante polígonos proyectados. Proporciona alternativas cuando se solapan
  // las proyecciones (más preciso que escoger siempre el primer volumen intersectado).
  function segmentDistance(px,py,ax,ay,bx,by){
    const dx=bx-ax,dy=by-ay,den=dx*dx+dy*dy;
    const t=den?Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/den)):0;
    return Math.hypot(px-(ax+t*dx),py-(ay+t*dy));
  }
  function pointInsidePolygon(px,py,poly){
    let inside=false;
    for(let i=0,j=poly.length-1;i<poly.length;j=i++){
      let a=poly[i],b=poly[j];
      if((a.y>py)!==(b.y>py)&&px<(b.x-a.x)*(py-a.y)/(b.y-a.y)+a.x)inside=!inside;
    }
    return inside;
  }
  function polygonDist(px,py,poly){
    if(!poly || poly.some(p=>!p))return Infinity;
    if(pointInsidePolygon(px,py,poly))return 0;
    let m=Infinity;
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length];
      m=Math.min(m,segmentDistance(px,py,a.x,a.y,b.x,b.y));
    }
    return m;
  }
  function screenPolygon(c){
    if(c.quizOutline)return c.quizOutline.map(project);
    const b=c.b,y=Math.max(BASE_Y+.18,c.a[2]*.70);
    return [[b[0],b[2]],[b[1],b[2]],[b[1],b[3]],[b[0],b[3]]]
      .map(([u,v])=>project([toX(u),y,toZ(v)]));
  }
  // Footprints follow the GA-780 model coordinates, not the reference photo.
  function quizPieces(c){
    const footprints={
      ram:[[.850,.267,.035,.470],[.911,.267,.035,.470]],
      pci:[.899,.962].map(v=>[.432,v,.478,.026]),
      pcie1:[.567,.704,.769,.837].map(v=>[.282,v,.145,.022]),
      sata:[.750,.860].flatMap(u=>[.865,.895,.924].map(v=>[u,v,.089,.023])),
      usbhead:[.482,.651].map(u=>[u,.987,.0741,.0216]),
      fan:[[.194,.476,4],[.789,.025,3],[.976,.981,3],[.969,.584,3]]
        .map(([u,v,n])=>[u,v,(n+.7)*.011,.0255]),
      bios:[[.403,.785,.033,.026],[.406,.829,.033,.026]]
    };
    if(c.id==='usbrear'){
      const x=toX(-.002)-.80;
      return [.037,.328,.405].flatMap(v=>[.40,.80].map(h=>{
        const y=BASE_Y+h,z0=toZ(v-.0275),z1=toZ(v+.0275);
        return {...c,b:[-.085,.001,v-.0275,v+.0275],a:[-.043,v,y],
          quizOutline:[[x,y-.135,z0],[x,y+.135,z0],[x,y+.135,z1],[x,y-.135,z1]]};
      })).map((piece,index)=>({...piece,quizPiece:index}));
    }
    return footprints[c.id]?.map(([u,v,w,d],index)=>({
      ...c,b:[u-w/2,u+w/2,v-d/2,v+d/2],a:[u,v,c.a[2]],quizPiece:index
    }))||[c];
  }
  function nearestByScreen(e,individual=false){
    const r=glState.canvas.getBoundingClientRect();
    const x=e.clientX-r.left, y=e.clientY-r.top;
    const board=[[0,0],[1,0],[1,1],[0,1]].map(([u,v])=>project([toX(u),BASE_Y,toZ(v)]));
    if(polygonDist(x,y,board)>38)return [];
    const ranked=[];
    const components=individual?COMPONENTS.flatMap(quizPieces):COMPONENTS;
    for(const c of components){
      const poly=screenPolygon(c);
      if(poly.some(p=>!p))continue;
      const outside=polygonDist(x,y,poly);
      const center=c.quizOutline
        ?{x:poly.reduce((sum,p)=>sum+p.x,0)/4,y:poly.reduce((sum,p)=>sum+p.y,0)/4}
        :project([toX(c.a[0]),Math.max(BASE_Y+.18,c.a[2]*.70),toZ(c.a[1])]);
      if(!center)continue;
      const centerDist=Math.hypot(x-center.x,y-center.y);
      const area=Math.abs(poly.reduce((s,p,i)=>{const q=poly[(i+1)%poly.length];return s+p.x*q.y-q.x*p.y},0))/2;
      const score=outside*1.6 + centerDist*.10 + Math.sqrt(area)*.024;
      ranked.push({comp:c,score,outside});
    }
    ranked.sort((a,b)=>a.score-b.score);
    if(!ranked.length || ranked[0].score>102)return [];
    const best=ranked[0].score;
    const seen=new Set();
    let close=ranked.filter(d=>{
      if(d.score>best+32 || d.outside>ranked[0].outside+23 || seen.has(d.comp.id))return false;
      seen.add(d.comp.id);return true;
    }).slice(0,4);
    if(!close.length)close=[ranked[0]];
    return close.map(d=>d.comp);
  }
  // La exploración general también se beneficia de una elección más precisa.
  pick = function(e){return nearestByScreen(e)[0] || null};


  // Visor contextual: usa la fotografía ORIGINAL del perfil, nunca la textura
  // limpia de WebGL ni un recorte. No altera cámara, geometría o selección.
  const detailArt=byId('detailArt'),lensButton=byId('lensToggle');
  const dialog=byId('contextLensDialog'),view=byId('contextLensView');
  const imageNode=byId('contextLensPhoto'),shade=byId('contextLensShade');
  const holes=byId('contextLensHoles'),outlines=byId('contextLensOutlines');
  const highlightButton=byId('contextLensHighlight'),zoomLabel=byId('contextLensZoomLabel');
  const NS='http://www.w3.org/2000/svg';
  let photo=null,photoSource='',photoRequest=0,detailComponent=null;
  let lensState=null,drag=null,highlight=true,lensRAF=0,lensAspect=1;
  const photos=new Map();
  function photoShapes(c,board){
    const b=c.b.map(x=>clamp(x,0,1));
    const [x0,x1,y0,y1]=b,w=x1-x0,h=y1-y0;
    const rect=(x,y,width,height)=>({type:'rect',x,y,w:width,h:height});
    const split=(count,axis,gap=.20)=>Array.from({length:count},(_,i)=>{
      const step=(axis==='x'?w:h)/count,inset=step*gap/2;
      return axis==='x'?rect(x0+i*step+inset,y0,step-2*inset,h):rect(x0,y0+i*step+inset,w,step-2*inset);
    });
    if(c.id==='battery')return [{type:'ellipse',x:x0,y:y0,w,h}];
    if(c.id==='ram')return split(board==='ga780'?2:4,'x',.23);
    if(c.id==='sata'){
      if(board==='ga780'){
        return Array.from({length:6},(_,i)=>rect(x0+(i%2)*w/2+w*.035,y0+Math.floor(i/2)*h/3+h*.025,w*.43,h*.28));
      }
      if(board==='asus')return split(4,'x',.18);
      // En los conectores acodados superpuestos verticalmente solo se
      // delimita la huella visible desde arriba, no se inventan bocas ocultas.
      return split(board==='msi'?3:2,'y',.14);
    }
    if(c.id==='pci'&&board==='ga780')return split(2,'y',.49);
    if(c.id==='pcie1'&&board==='ga780')return [.543,.704,.770,.827].map(y=>rect(.208,y-.012,.15,.024));
    if(c.id==='pcie1'&&board==='msi')return [.712,.925].map(y=>rect(x0,y-.014,w,.028));
    if(c.id==='pcie1'&&board==='b760')return split(2,'y',.55);
    if(c.id==='usbhead'&&board==='ga780')return [rect(.39,.966,.095,.034),rect(.57,.966,.095,.034)];
    if(c.id==='usb2front')return split(2,'x',.24);
    return [rect(x0,y0,w,h)];
  }
  function svgShape(s,W,H,attrs){
    const node=document.createElementNS(NS,s.type);
    const dimensions=s.type==='ellipse'?
      {cx:(s.x+s.w/2)*W,cy:(s.y+s.h/2)*H,rx:s.w*W/2,ry:s.h*H/2}:
      {x:s.x*W,y:s.y*H,width:s.w*W,height:s.h*H,rx:Math.min(5,s.w*W/8,s.h*H/8)};
    for(const [k,v] of Object.entries({...dimensions,...attrs}))node.setAttribute(k,v);
    return node;
  }
  function loadPhoto(source){
    if(photos.has(source))return photos.get(source);
    const promise=new Promise((resolve,reject)=>{
      const im=new Image();
      im.onload=()=>resolve(im);im.onerror=()=>reject(Error('No se puede cargar la fotografía de la placa'));
      im.src=source;
    });
    photos.set(source,promise);
    promise.catch(()=>photos.delete(source));
    return promise;
  }
  function closeContextLens(){if(dialog.open)dialog.close()}
  function paintPreview(im){
    detailArt.style.backgroundImage='url("'+im.src+'")';
    detailArt.style.backgroundSize='contain';
    detailArt.style.backgroundRepeat='no-repeat';
    detailArt.style.backgroundPosition='center';
    detailArt.querySelector('svg').style.display='none';
    detailArt.querySelector('.art-badge').textContent='PLACA COMPLETA · FOTO REAL';
  }
  cropComponent=function(c){
    const req=++photoRequest,source=BOARD_TEXTURE_DATA,board=activeBoard;
    detailComponent=c;photo=null;photoSource='';
    lensButton.disabled=true;
    detailArt.style.backgroundImage='';
    detailArt.querySelector('svg').style.display='';
    detailArt.querySelector('.art-badge').textContent='CARGANDO FOTO';
    closeContextLens();
    loadPhoto(source).then(im=>{
      if(req!==photoRequest||source!==BOARD_TEXTURE_DATA||board!==activeBoard||selected!==c)return;
      photo=im;photoSource=source;paintPreview(im);
      lensButton.disabled=document.body.classList.contains('quiz-mode');
    }).catch(()=>{
      if(req===photoRequest)detailArt.querySelector('.art-badge').textContent='FOTO NO DISPONIBLE';
    });
  };
  const originalResetArt=resetArt;
  resetArt=function(){
    ++photoRequest;photo=null;photoSource='';detailComponent=null;
    closeContextLens();lensButton.disabled=true;originalResetArt();
    detailArt.style.backgroundRepeat='';detailArt.querySelector('.art-badge').textContent='MODELO INTERACTIVO';
  };
  function aspect(){
    return lensAspect;
  }
  function baseSpan(){
    const {W,H}=lensState,a=aspect();
    return Math.max(W/a,H)*1.10;
  }
  function focused(){
    const s=lensState,a=aspect(),pad=Math.min(s.W,s.H)*.045;
    // Todo el PCB cabe incluso con el componente exactamente en el centro.
    s.cx=s.fx;s.cy=s.fy;
    s.span=2*Math.max((Math.max(s.cx,s.W-s.cx)+pad)/a,Math.max(s.cy,s.H-s.cy)+pad);
    s.mode='focus';drawLens();
  }
  function whole(){
    const s=lensState;
    s.cx=s.W/2;s.cy=s.H/2;s.span=baseSpan();s.mode='whole';drawLens();
  }
  function drawLens(){
    if(!lensState||!dialog.open)return;
    if(lensRAF)return;
    lensRAF=requestAnimationFrame(()=>{lensRAF=0;paintLensFrame()});
  }
  function paintLensFrame(){
    if(!lensState||!dialog.open)return;
    const s=lensState,a=aspect(),width=s.span*a;
    view.setAttribute('viewBox',[s.cx-width/2,s.cy-s.span/2,width,s.span].join(' '));
    view.dataset.mode=s.mode;
    zoomLabel.textContent=Math.round(100*baseSpan()/s.span)+' %';
    shade.style.display=highlight?'':'none';
    outlines.style.display=highlight?'':'none';
    highlightButton.setAttribute('aria-pressed',String(highlight));
    highlightButton.textContent=highlight?'Ocultar resaltado':'Mostrar resaltado';
  }
  function openContextLens(){
    if(!photo||!detailComponent||photoSource!==BOARD_TEXTURE_DATA||selected!==detailComponent||document.body.classList.contains('quiz-mode'))return;
    if(dialog.open)return;
    const c=detailComponent,W=photo.naturalWidth,H=photo.naturalHeight,board=activeBoard;
    const shapes=photoShapes(c,board);
    if(!W||!H||!shapes.length)return;
    const x0=Math.min(...shapes.map(s=>s.x)),x1=Math.max(...shapes.map(s=>s.x+s.w));
    const y0=Math.min(...shapes.map(s=>s.y)),y1=Math.max(...shapes.map(s=>s.y+s.h));
    lensState={W,H,fx:(x0+x1)*W/2,fy:(y0+y1)*H/2,cx:W/2,cy:H/2,span:H,mode:'focus'};
    highlight=true;drag=null;
    dialog.dataset.board=board;dialog.dataset.component=c.id;
    byId('contextLensTitle').textContent=c.name;
    byId('contextLensBoard').textContent=byId('boardTitle').textContent;
    byId('contextLensNote').textContent=board==='ga780'?
      'Fotografía de referencia rev. 4.0; la ficha corresponde a rev. 3.1. Contornos orientativos.':
      'Fotografía de referencia. Los contornos indican las huellas visibles y son orientativos.';
    imageNode.setAttribute('href',photoSource);
    for(const node of [imageNode,shade,byId('contextLensMaskBase')]){
      node.setAttribute('width',W);node.setAttribute('height',H);
    }
    const mask=byId('contextLensMask');
    mask.setAttribute('x',0);mask.setAttribute('y',0);mask.setAttribute('width',W);mask.setAttribute('height',H);
    holes.replaceChildren(...shapes.map(s=>svgShape(s,W,H,{fill:'black'})));
    outlines.replaceChildren(...shapes.map(s=>svgShape(s,W,H,{fill:'none',stroke:'#ffca69','stroke-width':2.5,'vector-effect':'non-scaling-stroke'})));
    dialog.showModal();const r=view.getBoundingClientRect();lensAspect=Math.max(.25,r.width/Math.max(1,r.height));lensButton.setAttribute('aria-pressed','true');focused();
    cancelAnimationFrame(lensRAF);lensRAF=0;paintLensFrame();
    byId('contextLensClose').focus();
  }
  function zoomBy(factor,px=.5,py=.5){
    if(!lensState)return;
    const s=lensState,a=aspect(),old=s.span;
    const next=clamp(old*factor,baseSpan()/8,baseSpan()*3);
    s.cx=clamp(s.cx+(px-.5)*(old-next)*a,-s.W*.2,s.W*1.2);
    s.cy=clamp(s.cy+(py-.5)*(old-next),-s.H*.2,s.H*1.2);
    s.span=next;s.mode='manual';drawLens();
  }
  lensButton.addEventListener('click',e=>{e.stopPropagation();openContextLens()});
  byId('contextLensClose').onclick=closeContextLens;
  byId('contextLensFocus').onclick=()=>{if(lensState)focused()};
  byId('contextLensWhole').onclick=()=>{if(lensState)whole()};
  byId('contextLensPlus').onclick=()=>zoomBy(.8);
  byId('contextLensMinus').onclick=()=>zoomBy(1.25);
  highlightButton.onclick=()=>{highlight=!highlight;drawLens()};
  dialog.addEventListener('close',()=>{
    if(dialog.open)return; // No limpiar una reapertura antes del evento close pendiente.
    cancelAnimationFrame(lensRAF);lensRAF=0;
    lensButton.setAttribute('aria-pressed','false');lensState=null;drag=null;
    imageNode.removeAttribute('href');holes.replaceChildren();outlines.replaceChildren();
    view.classList.remove('dragging');
  });
  view.addEventListener('wheel',e=>{
    if(!lensState)return;e.preventDefault();
    const r=view.getBoundingClientRect();
    zoomBy(Math.exp(clamp(e.deltaY,-200,200)*.003),clamp((e.clientX-r.left)/r.width,0,1),clamp((e.clientY-r.top)/r.height,0,1));
  },{passive:false});
  view.addEventListener('pointerdown',e=>{
    if(!lensState||e.button!==0||drag)return;
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,cx:lensState.cx,cy:lensState.cy};
    view.setPointerCapture(e.pointerId);view.classList.add('dragging');e.preventDefault();
  });
  view.addEventListener('pointermove',e=>{
    if(!lensState||!drag||e.pointerId!==drag.id)return;
    const s=lensState,r=view.getBoundingClientRect(),unit=s.span/Math.max(1,r.height);
    s.cx=clamp(drag.cx-(e.clientX-drag.x)*unit,-s.W*.2,s.W*1.2);
    s.cy=clamp(drag.cy-(e.clientY-drag.y)*unit,-s.H*.2,s.H*1.2);
    s.mode='manual';drawLens();
  });
  const endDrag=e=>{if(drag?.id===e.pointerId){drag=null;view.classList.remove('dragging')}};
  for(const name of ['pointerup','pointercancel','lostpointercapture'])view.addEventListener(name,endDrag);
  dialog.addEventListener('keydown',e=>{
    // Impide que R, Escape o flechas modifiquen la escena principal.
    e.stopPropagation();
    if(e.key==='Escape'){e.preventDefault();closeContextLens();return}
    if(!lensState||e.target.tagName==='BUTTON'&&['Enter',' '].includes(e.key))return;
    if(e.key==='+'||e.key==='='){e.preventDefault();zoomBy(.8)}
    if(e.key==='-'){e.preventDefault();zoomBy(1.25)}
    if(e.key==='Home'){e.preventDefault();whole()}
    const dirs={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
    if(dirs[e.key]){
      e.preventDefault();const s=lensState,[x,y]=dirs[e.key];
      s.cx=clamp(s.cx+x*s.span*.08,-s.W*.2,s.W*1.2);
      s.cy=clamp(s.cy+y*s.span*.08,-s.H*.2,s.H*1.2);s.mode='manual';drawLens();
    }
  });
  new ResizeObserver(entries=>{
    if(!lensState||!dialog.open)return;
    const r=entries[0].contentRect;if(r.width&&r.height)lensAspect=Math.max(.25,r.width/r.height);
    if(lensState.mode==='focus')focused();else if(lensState.mode==='whole')whole();else drawLens();
  }).observe(view);

  // Al acercar, mira de forma algo más cenital y calcula la distancia en función de la superficie completa.
  focusOn = function(c){
    const b=c.b,w=(b[1]-b[0])*BOARD_W,d=(b[3]-b[2])*BOARD_D;
    const viewport=Math.max(.85,glState.canvasW/Math.max(glState.canvasH,1));
    const fov=2*Math.tan(.74/2);
    const minDist=Math.max(d/(fov*.72),w/(fov*viewport*.72));
    camera.tarTarget=[toX(c.a[0]),c.a[2]*.27,toZ(c.a[1])];
    camera.tarDist=clamp(Math.max(10.5,minDist*1.32),10.5,53);
    camera.tarEl=Math.max(camera.tarEl,1.04);
    camera.tarAz=camera.tarAz*.55 + .18*.45;
  };

  // El fondo se difumina SOLO cuando hay un componente seleccionado. Encima se copia el
  // render exacto sin desenfoque, enmascarado mediante una elipse que abarca toda la pieza.
  const originalDraw=draw;
  draw = function(){
    originalDraw();
    const showing=!!selected && !rearOpen;
    stage.classList.toggle('has-focus',showing);
    if(!showing || !glState.canvasW || !glState.canvasH)return;
    const src=glState.canvas;
    if(focus.width!==src.width || focus.height!==src.height){focus.width=src.width;focus.height=src.height}
    focusCtx.clearRect(0,0,focus.width,focus.height);
    try{focusCtx.drawImage(src,0,0,focus.width,focus.height)}catch(err){return}
    const poly=screenPolygon(selected);
    if(poly.some(p=>!p))return;
    const xs=poly.map(p=>p.x),ys=poly.map(p=>p.y);
    const cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2;
    const rx=Math.max(33,(Math.max(...xs)-Math.min(...xs))*.69+22);
    const ry=Math.max(30,(Math.max(...ys)-Math.min(...ys))*.71+22);
    const mask=`radial-gradient(ellipse ${rx}px ${ry}px at ${cx}px ${cy}px, #000 72%, transparent 100%)`;
    focus.style.maskImage=mask;focus.style.webkitMaskImage=mask;
  };
  const originalRenderTags=renderTags;
  renderTags = function(){
    if(quiz.mode!=='explore' || rearOpen){for(let t of tagMap.values())t.hidden=true;return}
    originalRenderTags();
    if(selected){for(let [id,t] of tagMap)t.hidden = id!==selected.id}
  };

  // Barra de exploración del panel trasero. Los nombres son optativos, apagados por defecto.
  const REAR_INFO={
    usb:['Conectores USB 2.0/1.1','6 puertos traseros USB para periféricos. Dos cabeceras internas permiten otros cuatro puertos.'],
    ps2:['Puerto PS/2','Puerto combinado para teclado o ratón PS/2.'],
    lpt:['Puerto paralelo LPT','Conexión paralela clásica, utilizada principalmente por impresoras antiguas.'],
    com:['Puerto serie COM','Conector serie para equipos y periféricos heredados.'],
    spdif:['Salida S/PDIF coaxial','Interfaz digital de audio para conectar dispositivos de sonido compatibles.'],
    lan:['Conector RJ-45','Puerto de red Gigabit Ethernet (10/100/1000 Mbit/s).'],
    analog:['Conectores analógicos de audio','Tres conectores para entrada de línea, salida de línea y micrófono.']
  };
  function rearVisible(show){
    if(show && !rearOpen){selected=null;hovered=null;byId('hoverTip').hidden=true;renderLibrary();renderDetail()}
    rearOpen=show;byId('rearView').hidden=!show;stage.classList.toggle('is-rear',show);
    byId('rearBtn')?.classList.toggle('active',show);
    byId('rearBtn')?.setAttribute('aria-pressed',String(show));
    byId('viewLabel').textContent=show?'PANEL TRASERO':(byId('topBtn').classList.contains('active')?'VISTA SUPERIOR':byId('sideBtn').classList.contains('active')?'VISTA LATERAL':'PERSPECTIVA');
    if(!show){byId('rearView').querySelectorAll('.rear-port.selected').forEach(g=>g.classList.remove('selected'))}
  }
  // Vista trasera en 3D: retirado el botón de pantalla separada.
  byId('rearCloseBtn').onclick=()=>rearVisible(false);
  byId('rearLabelsBtn').onclick=()=>{
    rearLabelsVisible=!rearLabelsVisible;byId('rearLabels').hidden=!rearLabelsVisible;
    if(byId('b760RearLabels'))byId('b760RearLabels').hidden=!rearLabelsVisible;
    if(byId('msiRearLabels'))byId('msiRearLabels').hidden=!rearLabelsVisible;
    if(byId('b850RearLabels'))byId('b850RearLabels').hidden=!rearLabelsVisible;
    if(byId('asusRearLabels'))byId('asusRearLabels').hidden=!rearLabelsVisible;
    if(byId('aorusRearLabels'))byId('aorusRearLabels').hidden=!rearLabelsVisible;
    byId('rearSvg').classList.toggle('with-labels',rearLabelsVisible);
    byId('rearLabelsBtn').textContent=rearLabelsVisible?'Ocultar nombres':'Mostrar nombres';
    byId('rearLabelsBtn').setAttribute('aria-pressed',String(rearLabelsVisible));
  };
  function inspectRearPort(key,el){
    if(quiz.mode!=='explore')return;
    byId('rearView').querySelectorAll('.rear-port.selected').forEach(g=>g.classList.remove('selected'));
    el.classList.add('selected');
    const [title,desc]=(activeBoard==='aorus'?AORUS_REAR_INFO:(activeBoard==='asus'?ASUS_REAR_INFO:(activeBoard==='b850'?B850_REAR_INFO:(activeBoard==='msi'?MSI_REAR_INFO:(activeBoard==='b760'?B760_REAR_INFO:REAR_INFO)))))[key]||['Conector',''];
    const info=byId('rearPortInfo');
    info.querySelector('strong').textContent=title;
    info.querySelector('span:last-child').textContent=desc;
  }
  window.inspectRearPort=inspectRearPort;
  byId('rearSvg').querySelectorAll('.rear-port').forEach(el=>{
    el.addEventListener('click',()=>inspectRearPort(el.dataset.rear,el));
    el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();inspectRearPort(el.dataset.rear,el)}});
  });
  for(const id of ['isometricBtn','topBtn','sideBtn','resetBtn']){
    const btn=byId(id),old=btn.onclick;
    btn.onclick=e=>{if(rearOpen)rearVisible(false);if(old)old(e)};
  }

  // Dos niveles: básico por familias (varias respuestas correctas posibles) y avanzado
  // por un componente concreto. Ambos conservan 5 preguntas, 1 intento y corrección final.
  const pickQuestion=()=>quiz.questions[quiz.index];
  const shuffle=(a)=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
  const isCorrect=a=>a.question.valid.includes(a.answer);
  const displayResultName=id=>COMPONENTS.find(c=>c.id===id)?.name||id;
  const quizElements=['quizQuestion','quizQuestionNumber','quizProgressText','quizAnsweredText','quizProgressBar','quizCandidate','quizAlternateBtn','quizAcceptBtn','quizResults','quizLevelIndicator'];
  function enterQuizSetup(){
    rearVisible(false);
    quiz.mode='setup';quiz.questions=[];quiz.answers=[];quiz.index=0;quiz.candidates=[];
    selected=null;hovered=null;byId('hoverTip').hidden=true;
    byId('quizPanel').hidden=false;byId('quizAside').hidden=false;
    document.body.classList.add('quiz-mode');
    byId('exploreModeBtn').classList.remove('active');byId('exploreModeBtn').setAttribute('aria-pressed','false');
    byId('quizModeBtn').classList.add('active');byId('quizModeBtn').setAttribute('aria-pressed','true');
    byId('quizSetup').hidden=false;
    ['quizQuestion','quizQuestionNumber','quizCandidate','quizAlternateBtn','quizAcceptBtn','quizResults','quizLevelIndicator'].forEach(id=>byId(id).hidden=true);
    byId('quizProgressText').parentNode.hidden=true;
    byId('quizProgressBar').parentNode.hidden=true;
    byId('quizLeaveBtn').textContent='Volver al explorador';
    byId('quizPanel').scrollTop=0;setView('top');camera.tarDist=59;camera.tarTarget=[0,0,0];
  }
  function startQuiz(difficulty=quiz.difficulty){
    quiz.difficulty=difficulty;quiz.mode='active';
    const ids=difficulty==='basic'
      ?BASIC_BY_BOARD[activeBoard]
      :(activeBoard==='aorus'?AORUS_ADVANCED_POOL:(activeBoard==='asus'?ASUS_ADVANCED_POOL:(activeBoard==='b850'?B850_ADVANCED_POOL:(activeBoard==='msi'?MSI_ADVANCED_POOL:(activeBoard==='b760'?B760_ADVANCED_POOL:ADVANCED_GA780)))));
    const candidates=ids.filter(id=>COMPONENTS.some(c=>c.id===id)&&
      !(difficulty==='advanced'&&(ADVANCED_EXCLUDED[activeBoard]||[]).includes(id)))
      .map(id=>({prompt:'Localiza: '+questionLabel(id),valid:[id],canonical:id}));
    if(candidates.length<5)throw new Error('Banco insuficiente: '+activeBoard);
    quiz.questions=shuffle(candidates).slice(0,5);quiz.answers=[];quiz.index=0;quiz.candidates=[];quiz.alternative=0;
    selected=null;hovered=null;byId('hoverTip').hidden=true;
    byId('quizSetup').hidden=true;
    ['quizQuestion','quizQuestionNumber','quizCandidate','quizAcceptBtn','quizLevelIndicator'].forEach(id=>byId(id).hidden=false);
    byId('quizProgressText').parentNode.hidden=false;
    byId('quizProgressBar').parentNode.hidden=false;
    byId('quizResults').hidden=true;
    byId('quizLevelIndicator').textContent=difficulty==='basic'?'NIVEL 1 · BÁSICO':'NIVEL 2 · AVANZADO';
    byId('quizLeaveBtn').textContent='Salir al explorador';
    setView('top');camera.tarDist=59;camera.tarTarget=[0,0,0];renderQuestion();
  }
  function renderQuestion(){
    if(quiz.mode!=='active')return;
    const q=pickQuestion();
    byId('quizProgressText').textContent=`Pregunta ${quiz.index+1} de 5`;
    byId('quizAnsweredText').textContent=`${quiz.answers.length}/5 respondidas`;
    byId('quizProgressBar').style.width=`${quiz.answers.length*20}%`;
    byId('quizQuestionNumber').textContent=`${String(quiz.index+1).padStart(2,'0')} / 05`;
    byId('quizQuestion').textContent=q.prompt;
    byId('quizCandidateText').textContent='Pulsa sobre la placa para marcar el componente.';
    byId('quizCandidate').classList.remove('ready');
    byId('quizAcceptBtn').disabled=true;
    byId('quizAcceptBtn').textContent=quiz.index===4?'Aceptar y ver resultados':'Aceptar selección y continuar';
    byId('quizAlternateBtn').hidden=true;
  }
  function markCandidate(candidates){
    quiz.candidates=candidates;quiz.alternative=0;
    selected=candidates.length?candidates[0]:null;
    byId('quizCandidate').classList.toggle('ready',!!selected);
    byId('quizAcceptBtn').disabled=!selected;updateCandidateUI();
  }
  function updateCandidateUI(){
    if(!selected){byId('quizCandidateText').textContent='Pulsa sobre la placa para marcar el componente.';byId('quizAlternateBtn').hidden=true;return}
    const n=quiz.candidates.length;
    byId('quizCandidateText').textContent=n>1?`Zona marcada · opción ${quiz.alternative+1} de ${n} próximas`:'Zona marcada · comprueba el resaltado';
    byId('quizAlternateBtn').hidden=n<2;
    byId('quizAlternateBtn').textContent=`↻ Otro elemento próximo (${quiz.alternative+1}/${n})`;
  }
  function acceptAnswer(){
    if(quiz.mode!=='active'||!selected)return;
    quiz.answers.push({question:quiz.questions[quiz.index],answer:selected.id,piece:selected.quizPiece});
    quiz.index++;selected=null;hovered=null;quiz.candidates=[];
    if(quiz.index>=5){finishQuiz();return}renderQuestion();
  }
  // Revisión reversible: conserva las cinco respuestas y la nota.
  const reviewBar=document.createElement('div');
  reviewBar.id='quizReviewBanner';reviewBar.className='quiz-review-banner';reviewBar.hidden=true;
  reviewBar.innerHTML='<strong id="quizReviewLabel"></strong><div><button id="quizReviewMine" type="button">Mi respuesta</button><button id="quizReviewCorrect" type="button">Ubicación correcta</button><button id="quizReviewBack" type="button">Volver al resumen</button></div>';
  stage.appendChild(reviewBar);
  let reviewScrollTop=0,reviewedAnswer=null;
  function showReviewLocation(id,piece){
    const c=COMPONENTS.find(x=>x.id===id);
    if(!c)return;
    selected=activeBoard==='ga780'?(quizPieces(c)[piece??0]||c):c;
    hovered=null;renderLibrary();renderDetail();focusOn(selected);
    if(selected.quizOutline){camera.tarAz=-Math.PI/2;camera.tarEl=.35}
  }
  function reviewAnswer(a,index){
    if(quiz.mode!=='finished')return;
    reviewedAnswer=a;reviewScrollTop=byId('quizPanel').scrollTop;
    quiz.mode='review';document.body.classList.remove('quiz-mode');
    document.body.classList.add('quiz-review-mode');
    byId('quizPanel').hidden=true;byId('quizAside').hidden=true;
    byId('quizReviewLabel').textContent='Revisión de la pregunta '+(index+1)+' de 5';
    reviewBar.hidden=false;
    byId('quizReviewMine').setAttribute('aria-pressed','false');
    byId('quizReviewCorrect').setAttribute('aria-pressed','true');
    showReviewLocation(a.question.canonical);
  }
  function returnToResults(){
    if(quiz.mode!=='review')return;
    quiz.mode='finished';reviewedAnswer=null;reviewBar.hidden=true;
    document.body.classList.remove('quiz-review-mode');
    document.body.classList.add('quiz-mode');
    byId('quizPanel').hidden=false;byId('quizAside').hidden=false;
    selected=null;hovered=null;home();
    byId('quizPanel').scrollTop=reviewScrollTop;
  }
  byId('quizReviewMine').onclick=()=>{
    if(!reviewedAnswer)return;
    showReviewLocation(reviewedAnswer.answer,reviewedAnswer.piece);
    byId('quizReviewMine').setAttribute('aria-pressed','true');
    byId('quizReviewCorrect').setAttribute('aria-pressed','false');
  };
  byId('quizReviewCorrect').onclick=()=>{
    if(!reviewedAnswer)return;
    showReviewLocation(reviewedAnswer.question.canonical);
    byId('quizReviewMine').setAttribute('aria-pressed','false');
    byId('quizReviewCorrect').setAttribute('aria-pressed','true');
  };
  byId('quizReviewBack').onclick=returnToResults;
  function finishQuiz(){
    quiz.mode='finished';
    const correct=quiz.answers.filter(isCorrect).length;
    byId('quizProgressBar').style.width='100%';
    byId('quizProgressText').textContent='Prueba terminada';
    byId('quizAnsweredText').textContent='5/5 respondidas';
    ['quizQuestion','quizQuestionNumber','quizCandidate','quizAlternateBtn','quizAcceptBtn'].forEach(id=>byId(id).hidden=true);
    const result=byId('quizResults');result.hidden=false;result.replaceChildren();
    const score=document.createElement('div');score.className='result-score';score.innerHTML=`<span>${correct}<small> / 5</small></span><strong>${correct*2}<small> / 10 puntos</small></strong>`;
    const lead=document.createElement('p');lead.className='result-lead';lead.textContent=`Nivel ${quiz.difficulty==='basic'?'básico':'avanzado'} · ${correct} ${correct===1?'acierto':'aciertos'} de 5. Revisa las localizaciones fallidas antes de repetir.`;
    const heading=document.createElement('h3');heading.textContent='Resumen de respuestas';
    result.append(score,lead,heading);
    quiz.answers.forEach((a,i)=>{
      const good=isCorrect(a),row=document.createElement('div');row.className='result-row '+(good?'ok':'wrong');
      const top=document.createElement('div');top.className='result-row-top';
      const mark=document.createElement('span');mark.textContent=good?'✓':'✕';
      const question=document.createElement('strong');question.textContent=`${i+1}. ${a.question.prompt.replace('Localiza: ','')}`;
      top.append(mark,question);row.append(top);
      const detail=document.createElement('p');detail.textContent=good?`Correcto. Identificaste: ${displayResultName(a.answer)}.`:`Seleccionaste: ${displayResultName(a.answer)}. Ubicación válida: ${a.question.valid.map(displayResultName).join(' o ')}.`;
      row.append(detail);
      const review=document.createElement('button');review.type='button';review.textContent=good?'Revisar ubicación':'Revisar error en la placa';
      review.addEventListener('click',()=>reviewAnswer(a,i));
      row.append(review);result.append(row);
    });
    const repeat=document.createElement('button');repeat.className='quiz-repeat';repeat.textContent='Repetir este nivel con otras preguntas';
    repeat.onclick=()=>startQuiz(quiz.difficulty);result.append(repeat);
    const levels=document.createElement('button');levels.className='quiz-leave';levels.textContent='Cambiar de nivel';
    levels.onclick=enterQuizSetup;result.append(levels);
    byId('quizLeaveBtn').textContent='Volver al explorador';
    byId('quizPanel').scrollTop=0;
  }
  function leaveQuiz(force=false){
    if(quiz.mode==='active'&&!force&&!window.confirm('¿Salir de la prueba? Se perderán las respuestas aún no calificadas.'))return;
    quiz.mode='explore';quiz.questions=[];quiz.candidates=[];quiz.answers=[];selected=null;hovered=null;reviewedAnswer=null;reviewBar.hidden=true;
    document.body.classList.remove('quiz-mode','quiz-review-mode');byId('quizPanel').hidden=true;byId('quizAside').hidden=true;
    byId('quizModeBtn').classList.remove('active');byId('quizModeBtn').setAttribute('aria-pressed','false');
    byId('exploreModeBtn').classList.add('active');byId('exploreModeBtn').setAttribute('aria-pressed','true');
    renderLibrary();renderDetail();home();
  }
  window.leaveQuizForSwitch=()=>leaveQuiz(true);
  byId('basicStart').onclick=()=>startQuiz('basic');
  byId('advancedStart').onclick=()=>startQuiz('advanced');
  byId('quizModeBtn').onclick=()=>{if(quiz.mode==='review')returnToResults();else if(quiz.mode==='explore'||quiz.mode==='finished')enterQuizSetup()};
  byId('exploreModeBtn').onclick=()=>{if(quiz.mode!=='explore')leaveQuiz()};
  byId('quizLeaveBtn').onclick=()=>leaveQuiz();
  byId('quizAcceptBtn').onclick=acceptAnswer;
  byId('quizAlternateBtn').onclick=()=>{
    if(quiz.candidates.length<2)return;
    quiz.alternative=(quiz.alternative+1)%quiz.candidates.length;
    selected=quiz.candidates[quiz.alternative];updateCandidateUI();
  };
  const canvas=byId('canvas3d');
  canvas.addEventListener('pointerup',e=>{
    if(quiz.mode!=='active')return;
    const moving=!!pointerDown?.moved;
    if(!moving)markCandidate(nearestByScreen(e,activeBoard==='ga780'));
    pointerDown=null;e.stopImmediatePropagation();
  },true);
  canvas.addEventListener('dblclick',e=>{if(quiz.mode!=='explore'){e.stopImmediatePropagation();e.preventDefault()}},true);
  canvas.addEventListener('pointermove',()=>{
    if(quiz.mode!=='explore'){byId('hoverTip').hidden=true;hovered=null}
  });
  window.addEventListener('keydown',e=>{
    if(quiz.mode!=='explore' && (['ArrowLeft','ArrowRight','1','2','3','Escape'].includes(e.key))){
      e.stopImmediatePropagation();if(e.key==='Escape'&&quiz.mode==='active')markCandidate([]);
    }
    if(rearOpen && e.key==='Escape')rearVisible(false);
  },true);
  // Mantiene sin etiquetas la vista de la prueba incluso si se pulsaron antes.
  const originalChoose=choose;
  choose=function(id,focusCamera=true){if(quiz.mode!=='explore')return;originalChoose(id,focusCamera)};
  const originalStep=stepSelected;
  stepSelected=function(n){if(quiz.mode==='explore')originalStep(n)};

})();
