'use strict';
/* Cambio dinámico de placa y panel posterior B760. Comparte motor, estilos y evaluación. */
(()=>{
 const get=id=>document.getElementById(id);
 const GA_COMPONENTS=[...COMPONENTS],GA_TEXTURE=BOARD_TEXTURE_DATA;
 const GA_BOARD={width:19,depth:30.5,rev:'3.1',manual:'GA-780T-D3L',name:'GA-780T-D3L'};
 const B_BOARD={width:24.4,depth:30.5,rev:'1.0',manual:'B760 GX Series, rev. 1302',name:'B760 GAMING X DDR4'};
 const M_BOARD={width:24.4,depth:30.5,rev:'MS-7C56',manual:'MSI MPG B550 GAMING PLUS, 2024/01',name:'MPG B550 GAMING PLUS'};
 const B850_BOARD={width:24.4,depth:24.4,rev:'1004 (manual)',manual:'GIGABYTE B850M GAMING X WIFI6E, rev. 1004',name:'B850M GAMING X WIFI6E',form:'mATX'};
 const ASUS_BOARD={width:24.4,depth:24.4,rev:'E16550 (manual)',manual:'ASUS PRIME B550M-A, edición E16550',name:'PRIME B550M-A/CSM',form:'mATX'};
 const AORUS_BOARD={width:24.4,depth:24.4,rev:'1.0',manual:'GIGABYTE B550M AORUS PRO AX, rev. 1101',name:'B550M AORUS PRO AX',form:'mATX'};
 let board=GA_BOARD;
 const b760SVG=`<svg id="rearB760Svg" viewBox="0 0 1150 400" role="img" aria-label="Vista frontal del panel trasero de GIGABYTE B760 GAMING X DDR4" xmlns="http://www.w3.org/2000/svg">
 <defs><linearGradient id="bMetal" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#d4dee2"/><stop offset=".45" stop-color="#6e8796"/><stop offset="1" stop-color="#b9c7d0"/></linearGradient><linearGradient id="bUsb" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#1a2938"/><stop offset="1" stop-color="#020b15"/></linearGradient></defs>
 <rect x="12" y="54" width="1123" height="286" rx="19" fill="url(#bMetal)" stroke="#e7edf0" stroke-width="3"/>
 <rect x="25" y="67" width="1096" height="261" rx="12" fill="#172535" stroke="#516b7c" stroke-width="4"/>
 <g class="rear-port" data-rear="usb" role="button" tabindex="0" aria-label="Dos puertos USB 2.0"><rect x="46" y="109" width="89" height="157" rx="7" fill="#708493" stroke="#d0d8da" stroke-width="5"/><rect x="58" y="125" width="65" height="47" rx="3" fill="url(#bUsb)"/><rect x="58" y="195" width="65" height="47" rx="3" fill="url(#bUsb)"/><path d="M66 150h49v6H66z M66 219h49v6H66z" fill="#475f70"/></g>
 <g class="rear-port" data-rear="usb" role="button" tabindex="0" aria-label="Dos puertos USB 2.0"><rect x="153" y="109" width="89" height="157" rx="7" fill="#708493" stroke="#d0d8da" stroke-width="5"/><rect x="165" y="125" width="65" height="47" rx="3" fill="url(#bUsb)"/><rect x="165" y="195" width="65" height="47" rx="3" fill="url(#bUsb)"/><path d="M173 150h49v6h-49z M173 219h49v6h-49z" fill="#475f70"/></g>
 <g class="rear-port" data-rear="dp" role="button" tabindex="0" aria-label="DisplayPort"><rect x="274" y="110" width="107" height="81" rx="7" fill="#788997" stroke="#d0d8dd" stroke-width="5"/><path d="M291 130h69l-7 43h-62z" fill="#0b1420" stroke="#77909d" stroke-width="3"/><path d="M306 148h39" stroke="#b99e6c" stroke-width="4"/></g>
 <g class="rear-port" data-rear="hdmi" role="button" tabindex="0" aria-label="HDMI"><rect x="275" y="211" width="108" height="59" rx="7" fill="#778b98" stroke="#d9e1e3" stroke-width="4"/><path d="M294 226h72l-10 27h-51z" fill="#090f18" stroke="#a9bdc9" stroke-width="3"/><path d="M315 239h27" stroke="#d7b36b" stroke-width="3"/></g>
 <g class="rear-port" data-rear="usb" role="button" tabindex="0" aria-label="USB 3.2 Gen 1"><rect x="406" y="117" width="91" height="150" rx="7" fill="#708493" stroke="#cbd9df" stroke-width="5"/><rect x="419" y="131" width="65" height="47" rx="2" fill="#1468ad"/><rect x="419" y="199" width="65" height="47" rx="2" fill="#1468ad"/><path d="M429 156h45v6h-45z M429 223h45v6h-45z" fill="#0d2d4c"/></g>
 <g class="rear-port" data-rear="usb" role="button" tabindex="0" aria-label="Puerto USB 3.2 Gen 2 rojo y USB Q-Flash"><rect x="520" y="118" width="91" height="150" rx="7" fill="#708493" stroke="#cbd9df" stroke-width="5"/><rect x="532" y="131" width="66" height="47" rx="2" fill="#a02c34"/><rect x="532" y="199" width="66" height="47" rx="2" fill="#e7eaed"/><path d="M542 156h46v6h-46z M542 222h46v6h-46z" fill="#334656"/></g>
 <g class="rear-port" data-rear="lan" role="button" tabindex="0" aria-label="RJ-45 red 2.5GbE"><rect x="642" y="104" width="116" height="165" rx="8" fill="#718693" stroke="#d9e3e7" stroke-width="5"/><path d="M661 125h75v22h13v74h-98v-74h10z" fill="#07131f" stroke="#627c8e" stroke-width="4"/><path d="M665 159v25 M676 159v25 M687 159v25 M698 159v25 M709 159v25 M720 159v25 M731 159v25" stroke="#c6a169" stroke-width="3"/><rect x="659" y="117" width="12" height="9" fill="#70d46c"/><rect x="728" y="117" width="12" height="9" fill="#e2bd5a"/></g>
 <g class="rear-port" data-rear="analog" role="button" tabindex="0" aria-label="Seis conectores de audio"><rect x="795" y="88" width="311" height="214" rx="10" fill="#6c8091" stroke="#d3e0e4" stroke-width="5"/><circle cx="847" cy="147" r="31" fill="#db9d69" stroke="#e4e5e2" stroke-width="5"/><circle cx="950" cy="147" r="31" fill="#71a2d8" stroke="#e4e5e2" stroke-width="5"/><circle cx="1053" cy="147" r="31" fill="#b9bdbf" stroke="#e4e5e2" stroke-width="5"/><circle cx="847" cy="245" r="31" fill="#4b515c" stroke="#e4e5e2" stroke-width="5"/><circle cx="950" cy="245" r="31" fill="#8bcb84" stroke="#e4e5e2" stroke-width="5"/><circle cx="1053" cy="245" r="31" fill="#df879e" stroke="#e4e5e2" stroke-width="5"/><g fill="#0e1824"><circle cx="847" cy="147" r="12"/><circle cx="950" cy="147" r="12"/><circle cx="1053" cy="147" r="12"/><circle cx="847" cy="245" r="12"/><circle cx="950" cy="245" r="12"/><circle cx="1053" cy="245" r="12"/></g></g>
 <g id="b760RearLabels" class="rear-labels" hidden><text x="94" y="92">USB 2.0</text><text x="196" y="92">USB 2.0</text><text x="328" y="93">DP</text><text x="327" y="294">HDMI</text><text x="449" y="100">USB 3.2</text><text x="564" y="100">USB / Q-FLASH</text><text x="700" y="91">RJ-45</text><text x="955" y="75">AUDIO</text></g>
 </svg>`;
 const wrap=get('rearB760Wrap');wrap.innerHTML=b760SVG;
 const bSvg=get('rearB760Svg');
 const mWrap=get('rearMSIWrap');mWrap.innerHTML=MSI_REAR_SVG;const mSvg=get('rearMSISvg');
 const b850Wrap=get('rearB850Wrap');b850Wrap.innerHTML=B850_REAR_SVG;const b850Svg=get('rearB850Svg');
 const asusWrap=get('rearASUSWrap');asusWrap.innerHTML=ASUS_REAR_SVG;const asusSvg=get('rearASUSSvg');
 const aorusWrap=get('rearAorusWrap');aorusWrap.innerHTML=AORUS_REAR_SVG;const aorusSvg=get('rearAorusSvg');
 mSvg.querySelectorAll('.rear-port').forEach(el=>{el.addEventListener('click',()=>window.inspectRearPort(el.dataset.rear,el));el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();window.inspectRearPort(el.dataset.rear,el)}})});
 bSvg.querySelectorAll('.rear-port').forEach(el=>{
   el.addEventListener('click',()=>window.inspectRearPort(el.dataset.rear,el));
   el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();window.inspectRearPort(el.dataset.rear,el)}});
 });
 b850Svg.querySelectorAll('.rear-port').forEach(el=>{
   el.addEventListener('click',()=>window.inspectRearPort(el.dataset.rear,el));
   el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();window.inspectRearPort(el.dataset.rear,el)}});
 });
 asusSvg.querySelectorAll('.rear-port').forEach(el=>{
   el.addEventListener('click',()=>window.inspectRearPort(el.dataset.rear,el));
   el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();window.inspectRearPort(el.dataset.rear,el)}});
 });
 aorusSvg.querySelectorAll('.rear-port').forEach(el=>{
   el.addEventListener('click',()=>window.inspectRearPort(el.dataset.rear,el));
   el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();window.inspectRearPort(el.dataset.rear,el)}});
 });
 function applyTexture(source){
   const textureBoard=activeBoard;glState.textureReady=false;glState.textureBoard=null;const img=new Image();img.onload=()=>{
     if(textureBoard!==activeBoard||source!==BOARD_TEXTURE_DATA)return;
     glState.img=img;
     if(glState.gl){const gl=glState.gl;gl.bindTexture(gl.TEXTURE_2D,glState.texture);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sceneTextureForBoard(img,textureBoard));glState.textureReady=true;glState.textureBoard=textureBoard}
   };img.src=source;
 }
 function rebuildMesh(){
   if(!glState.gl)return;
   const gl=glState.gl;
   if(glState.drawBuffer?.buffer)gl.deleteBuffer(glState.drawBuffer.buffer);
   if(glState.boardBuffer?.buffer)gl.deleteBuffer(glState.boardBuffer.buffer);
   mesh.a=[];mesh.count=0;buildGeometry();rearIOGeometry();frontPanelPins3D();glState.drawBuffer=mesh.buffer(gl);mesh.a=[];
   const b=new Mesh(),x=-BOARD_W/2,X=BOARD_W/2,z=-BOARD_D/2,Z=BOARD_D/2,y=BASE_Y+.01;
   b.tri([x,y,z],[x,y,Z],[X,y,Z],[0,1,0],[1,1,1],[[0,1],[0,0],[1,0]]);
   b.tri([x,y,z],[X,y,Z],[X,y,z],[0,1,0],[1,1,1],[[0,1],[1,0],[1,1]]);
   glState.boardBuffer=b.buffer(gl);
 }
 function setBoard(which){
   const toB=which==='b760',toM=which==='msi',to850=which==='b850',toA=which==='asus',toR=which==='aorus';board=toR?AORUS_BOARD:(toA?ASUS_BOARD:(to850?B850_BOARD:(toM?M_BOARD:(toB?B_BOARD:GA_BOARD))));
   activeBoard=toR?'aorus':(toA?'asus':(to850?'b850':(toM?'msi':(toB?'b760':'ga780'))));BOARD_W=board.width;BOARD_D=board.depth;FIT_DIST=(toR||toA||to850)?58:(toM?62:(toB?63:58));
   COMPONENTS=toR?AORUS_COMPONENTS:(toA?ASUS_COMPONENTS:(to850?B850_COMPONENTS:(toM?MSI_COMPONENTS:(toB?B760_COMPONENTS:GA_COMPONENTS))));
   BOARD_TEXTURE_DATA=toR?AORUS_TEXTURE_DATA:(toA?ASUS_TEXTURE_DATA:(to850?B850_TEXTURE_DATA:(toM?MSI_TEXTURE_DATA:(toB?SECOND_TEXTURE_DATA:GA_TEXTURE))));
   get('boardTitle').textContent=board.name;get('boardRev').textContent=toA?'MANUAL E16550':(to850?'MANUAL REV. 1004':'REV. '+board.rev);
   get('footModel').textContent=board.name;get('footSize').textContent=`${board.form||'ATX'} · ${board.depth.toLocaleString('es-ES')} × ${board.width.toLocaleString('es-ES')} cm`;
   get('footRev').textContent=toA?'MANUAL E16550':(to850?'MANUAL REV. 1004':'REVISIÓN '+board.rev);
   get('manualModel').textContent='Referencia: manual '+board.manual+'.';
   get('rearSvg').style.display=(toB||toM||to850||toA||toR)?'none':'';wrap.hidden=!toB;mWrap.hidden=!toM;b850Wrap.hidden=!to850;asusWrap.hidden=!toA;aorusWrap.hidden=!toR;
   get('rearPortInfo').querySelector('span:last-child').textContent='Información según el manual, páginas '+(toR?'10–11':(toA?'1-6 y 1-7':(to850?'16–17':(toM?'23':(toB?'17–18':'19')))))+'.';
   get('rearPortInfo').querySelector('strong').textContent='Seleccione un conector';
   get('rearPortInfo').querySelectorAll('.rear-port.selected').forEach(e=>e.classList.remove('selected'));
   get('rearSvg').querySelectorAll('.rear-port.selected').forEach(e=>e.classList.remove('selected'));
   bSvg.querySelectorAll('.rear-port.selected').forEach(e=>e.classList.remove('selected'));
   mSvg.querySelectorAll('.rear-port.selected').forEach(e=>e.classList.remove('selected'));
   b850Svg.querySelectorAll('.rear-port.selected').forEach(e=>e.classList.remove('selected'));
   asusSvg.querySelectorAll('.rear-port.selected').forEach(e=>e.classList.remove('selected'));
   aorusSvg.querySelectorAll('.rear-port.selected').forEach(e=>e.classList.remove('selected'));
   get('rearB760LabelsHack')?.remove();
   get('rearB760Wrap').querySelector('#b760RearLabels').hidden=get('rearLabels').hidden;
   get('rearMSIWrap').querySelector('#msiRearLabels').hidden=get('rearLabels').hidden;
   get('rearB850Wrap').querySelector('#b850RearLabels').hidden=get('rearLabels').hidden;
   get('rearASUSWrap').querySelector('#asusRearLabels').hidden=get('rearLabels').hidden;
   get('rearAorusWrap').querySelector('#aorusRearLabels').hidden=get('rearLabels').hidden;
   get('rearSvg').setAttribute('aria-label','Conectores traseros GA-780T-D3L');
   get('rearView').querySelector('.rear-footnote').textContent=toR?'GIGABYTE B550M AORUS PRO AX: panel según el manual rev. 1101, página 10. Fotografía de PCB rev. 1.0. Ilustración didáctica.':(toA?'ASUS PRIME B550M-A/CSM: distribución sin antenas Wi-Fi según el manual E16550, página 1-6. Ilustración didáctica.':(to850?'GIGABYTE B850M GAMING X WIFI6E: distribución según el manual rev. 1004, página 16. Ilustración didáctica.':(toM?'MSI MPG B550 GAMING PLUS: panel reproducido a partir del diagrama de la página 23 del manual. Vista esquemática, no fotografía CAD.':(toB?'Distribución adaptada al modelo B760 GAMING X DDR4 sin AX, según el manual técnico. Ilustración de uso didáctico.':'Vista frontal esquemática de los conectores. Distribución basada en el manual oficial; dibujo vectorial de uso didáctico, no fotografía CAD.'))));
   selected=null;hovered=null;activeFilter='Todas';searchText='';get('search').value='';
   rebuildMesh();sataPortLabels3D();applyTexture(BOARD_TEXTURE_DATA);createTags();renderFilters();renderLibrary();renderDetail();home();
   document.querySelector('.brand h1').firstChild.textContent=toA?'ASUS ':(toM?'MSI ':'GIGABYTE ');
   document.title='Laboratorio 3D · '+(toA?'ASUS ':(toM?'MSI ':'GIGABYTE '))+board.name;
 }
 const selector=get('boardSelect');selector.onchange=()=>{
   if(document.body.classList.contains('quiz-mode')||document.body.classList.contains('quiz-review-mode')){
     if(!window.confirm(document.body.classList.contains('quiz-review-mode')?'¿Cambiar de placa? Se perderá el resumen de la prueba.':'¿Cambiar de placa? Se perderá la prueba en curso.')){selector.value=activeBoard;return}
     window.leaveQuizForSwitch?.();
   }
   setBoard(selector.value);
 };
 window.currentMotherboard=()=>activeBoard;
 // Arranque en la GA-780T-D3L para mantener la misma interfaz y experiencia de versiones previas.
})();
