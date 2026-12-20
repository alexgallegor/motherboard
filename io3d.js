'use strict';
function rearIOGeometry(){
 const shell=[.49,.55,.61],edge=[.79,.83,.85],inside=[.035,.051,.068],contact=[.75,.65,.41];
 const configs={
 ga780:[['stack',.037,'usb2',2],['ps2',.037],['dsub',.185,'lpt'],['dsub',.185,'com'],['spdif',.289,'coax'],['stack',.328,'usb2',2],['lan',.405],['stack',.405,'usb2',2],['audio',.492,3]],
 b760:[['stack',.075,'usb2',2],['stack',.17,'usb2',2],['display',.28,'dp'],['display',.28,'hdmi'],['stack',.40,'usb3',2],['display',.51,'usb2'],['display',.51,'usb3red'],['lan',.64],['audio',.84,6]],
 msi:[['button',.045],['ps2',.12],['stack',.12,'usb2',2],['display',.255,'dp'],['display',.255,'hdmi'],['stack',.39,'usb2',2],['lan',.535],['stack',.535,'usb3',2],['display',.68,'usb3'],['display',.68,'usbc'],['audio',.855,5],['spdif',.94,'optical']],
 b850:[['display',.09,'dp'],['display',.09,'hdmi'],['stack',.21,'usb2',2],['display',.21,'dp'],['stack',.345,'usb2',2],['ps2',.345],['button',.44],['display',.49,'usb3red'],['display',.49,'usbc'],['lan',.64],['stack',.64,'usb3',2],['wifi',.77],['audio',.91,3]],
 asus:[['ps2',.08],['stack',.08,'usb3',2],['dsub',.25,'vga'],['dsub',.25,'dvi'],['display',.42,'hdmi'],['stack',.545,'usb3',2],['lan',.695],['stack',.695,'usb3',2],['audio',.875,3]],
 aorus:[['stack',.065,'usb2',4],['display',.19,'dp'],['display',.19,'hdmi'],['stack',.32,'usb3',2],['button',.39],['display',.455,'usb3red'],['lan',.59],['stack',.59,'usb3',2],['display',.59,'usbc'],['wifi',.765],['audio',.90,5],['spdif',.92,'optical']]
 };
 const list=configs[activeBoard]; if(!list)throw Error('Perfil del panel trasero desconocido: '+activeBoard);
 window.io3DStatus={board:activeBoard,portGroups:list.length,frontPins:0};
 const ga=activeBoard==='ga780',px=toX(ga?-.002:0)-.78;
 // Cada puerto tiene una sola carcasa, con la boca fuera y la base sobre la placa.
 // Los cuerpos de distinto tipo de un bloque apilado tienen altura propia.
 const bodyX=w=>px+.035+w/2;
 // Las carcasas de una columna apoyan una sobre otra, en orden de altura.
 const housings=[];
 function housing(z,low,high,width,depth,material){
   if(ga)mesh.box(bodyX(depth),(low+high)/2,toZ(z),depth,high-low,width,material);
   else housings.push({z,low,high,width,depth,material});
 }
 const face=(z,y,w,h,col)=>{
   const a=toZ(z-w/2),b=toZ(z+w/2),lo=y-h/2,hi=y+h/2;
   mesh.face([px,lo,a],[px,hi,a],[px,hi,b],[px,lo,b],[-1,0,0],col);
 };
 const rim=(z,y,w,h,body=shell)=>{
   const bottom=y-(h+.12)/2;
   const low=ga&&bottom>BASE_Y&&bottom<BASE_Y+.40?BASE_Y:bottom;
   const high=y+(h+.12)/2;
   housing(z,low,high,w*BOARD_D+.11,1.48,body);
   face(z,y,w,h,edge);
   face(z,y,w*.84,h*.77,inside);
 };
 const rect=(z,y,w=.043,h=.20,color=inside)=>{
   rim(z,y,w,h);
   face(z,y,w*.72,h*.45,color);
   face(z,y+h*.06,w*.52,h*.075,contact);
   for(const t of [-1,1])face(z+t*w*.18,y-h*.09,w*.036,h*.22,edge);
 };
 const circle=(z,y,r,col)=>{
   const N=16,center=[px,y,toZ(z)],points=[];
   for(let i=0;i<N;i++){const a=i*2*Math.PI/N;points.push([px,y+Math.sin(a)*r,toZ(z)+Math.cos(a)*r]);}
   for(let i=0;i<N;i++)mesh.tri(center,points[i],points[(i+1)%N],[-1,0,0],col);
 };
 const ring=(z,y,r,outer,inner)=>{
   circle(z,y,r,outer);circle(z,y,r*.71,inner);circle(z,y,r*.38,[.12,.15,.19]);
 };
 for(const [kind,z,variant,n] of list){
   if(kind==='stack'){
     const count=n||2;
     const spacing=ga?.40:.39,center=BASE_Y+(ga?.60:count*.195);
     for(let i=0;i<count;i++){
       let y=center+(i-(count-1)/2)*spacing;
       rect(z,y,.055,.27,variant==='usb2'?[.13,.14,.16]:[.10,.34,.63]);
     }
   }else if(kind==='display'){
     const stacked=list.some(([type,pos])=>type==='stack'&&pos===z);
     let y=BASE_Y+(stacked?(variant==='usbc'?1.0:1.04):variant==='dp'?1.31:variant==='hdmi'?.70:variant==='usbc'?.58:1.04);
     // Dos bocas USB distintas en la misma columna de la B760.
     if(activeBoard==='b760'&&variant==='usb2')y=BASE_Y+.67;
     rect(z,y,variant==='usbc'?.061:.071,variant==='usbc'?.17:.21,variant==='usb3red'?[.58,.11,.14]:variant==='usb3'?[.13,.39,.69]:[.08,.12,.17]);
     if(variant==='dp'||variant==='hdmi'){
       face(z,y,.054,.107,inside);
       for(let i=0;i<5;i++)face(z+(i-2)*.007,y,.0018,.023,contact);
     }
   }else if(kind==='lan'){
     const y=BASE_Y+(ga?1.35:activeBoard==='aorus'?1.50:1.13);
     rim(z,y,.079,.52);
     face(z,y+.035,.060,.30,[.043,.056,.071]);
     for(let i=0;i<8;i++)face(z+(i-3.5)*.0065,y+.055,.003,.037,contact);
     for(const side of [-1,1])face(z+side*.029,y+.20,.009,.052,side<0?[.78,.53,.17]:[.13,.65,.28]);
   }else if(kind==='ps2'){
     const y=BASE_Y+(ga?1.48:1.24);
     housing(z,y-.45,y+.45,1.08,1.35,shell);
     ring(z,y,.42,edge,[.13,.33,.32]);
     for(let i=0;i<6;i++)ring(z+Math.cos(i*Math.PI/3)*.011,y+Math.sin(i*Math.PI/3)*.13,.030,contact,inside);
   }else if(kind==='audio'){
     const count=variant||3,rows=count>3?3:3;
     for(let i=0;i<count;i++){
       const y=BASE_Y+(ga?1.70:1.625)-(i%rows)*(ga?.67:.65);
       const zz=z+(count>3?(Math.floor(i/rows)-.5)*.066:0);
       mesh.box(bodyX(1.30),y,toZ(zz),1.30,.65,.76,shell);
       const colors=[[.20,.46,.78],[.27,.72,.37],[.79,.36,.57],[.75,.55,.22],[.26,.27,.29],[.43,.57,.72]];
       ring(zz,y,.22,edge,colors[i%colors.length]);
       circle(zz,y,.11,[.028,.034,.041]);
     }
   }else if(kind==='wifi'){
     for(const y of [BASE_Y+.60,BASE_Y+1.40]){
       housing(z,y-.31,y+.31,1,1.30,shell);
       ring(z,y,.26,[.80,.70,.42],inside);
       circle(z,y,.09,[.75,.65,.39]);
     }
   }else if(kind==='spdif'){
     const y=BASE_Y+(activeBoard==='aorus'?.32:.70);
     if(variant==='coax'){
       if(ga)mesh.box(bodyX(1.25),BASE_Y+.38,toZ(z),1.25,.76,.62,shell);
       ring(z,y,.25,edge,[.65,.47,.21]);
     }
     else {rim(z,y,.052,.36);face(z,y,.039,.24,[.11,.15,.19]);}
   }else if(kind==='dsub'){
     let y=BASE_Y+(variant==='lpt'||variant==='vga'?1.36:.59);
     const w=variant==='lpt'?.14:variant==='dvi'?.11:.11;
     rim(z,y,w,.40);
     for(let i=0;i<(variant==='lpt'?13:variant==='dvi'?12:8);i++){
       const zz=z+(i-6)*w*.05;
       if(Math.abs(zz-z)>w*.45)continue;
       for(const yoff of [-.055,.055])face(zz,y+yoff,.0035,.019,contact);
     }
     for(const s of [-1,1])ring(z+s*w*.56,y,.075,edge,inside);
   }else if(kind==='button'){
     const y=BASE_Y+.66;
     housing(z,y-.19,y+.19,.55,1,shell);
     circle(z,y,.15,[.18,.25,.29]);circle(z,y,.08,[.58,.68,.72]);
   }
 }
 const tops=new Map();
 for(const {z,low,high,width,depth,material} of housings.sort((a,b)=>a.low-b.low)){
   const floor=tops.get(z)??BASE_Y;
   if(floor>low+1e-6)throw Error('Puertos superpuestos en '+activeBoard+' / '+z);
   mesh.box(bodyX(depth),(floor+high)/2,toZ(z),depth,high-floor,width,material);
   tops.set(z,high);
 }
}
function frontPanelPins3D(){
 const spec={
 ga780:{u:.822,v:.975,n:10,missing:1},
 b760:{u:.905,v:.978,n:10,missing:1},
 msi:{u:.888,v:.984,n:10,missing:1,extra:{u:.790,v:.984,n:4}},
 b850:{u:.940,v:.934,n:10,missing:1},
 asus:{u:.646,v:.976,n:5,missing:1},
 aorus:{u:.830,v:.981,n:10,missing:1}
 }[activeBoard];
 if(!spec)throw Error("F_PANEL no localizado");
 if(window.io3DStatus)window.io3DStatus.frontPins=spec.n*2-Number(Boolean(spec.missing))+(spec.extra?spec.extra.n*2:0);
 const pitch=.0086,h=.45,dz=.0115;
 const body=[.072,.083,.105],metal=[.78,.67,.40],shine=[.95,.84,.59];
 const draw=(u,v,n,missing)=>{
   box(u,v,(n-1)*pitch+.019,.038,.16,body,BASE_Y+.03);
   for(let j=0;j<2;j++)for(let i=0;i<n;i++){
     if(j===1&&i===n-1&&missing)continue;
     const x=u+(i-(n-1)/2)*pitch,z=v+(j-.5)*dz;
     box(x,z,.0028,.0030,h,metal,BASE_Y+.18);
     box(x,z,.0035,.0037,.055,shine,BASE_Y+.62);
     box(x,z,.006,.007,.045,body,BASE_Y+.14);
   }
   for(const side of [-1,1])box(u+side*((n-1)*pitch+.022)/2,v,.005,.046,.16,body,BASE_Y+.03);
 };
 draw(spec.u,spec.v,spec.n,spec.missing);
 if(spec.extra)draw(spec.extra.u,spec.extra.v,spec.extra.n,0);
}
function sataPortLabels3D(){
 const parent=document.getElementById('stage');
 if(!parent)return;
 let holder=document.getElementById('sataEdgeLabels');
 if(!holder){holder=document.createElement('div');holder.id='sataEdgeLabels';holder.setAttribute('aria-label','Identificadores de puertos SATA laterales');parent.appendChild(holder)}
 holder.replaceChildren();
 const profiles={
 ga780:{x:[.750,.750,.750,.860,.860,.860],z:[.865,.895,.924,.865,.895,.924],prefix:'SATA2'},
 b760:{z:[.723,.764,.807,.845],prefix:'SATA3'},
 msi:{z:[.700,.741,.784,.827,.868,.911],prefix:'SATA'},
 b850:{z:[.745,.805,.85,.89],prefix:'SATA3'},
 asus:{x:[.762,.822,.882,.942],z:[.976,.976,.976,.976],prefix:'SATA6G'},
 aorus:{z:[.78,.84,.89,.94],prefix:'SATA3'}
 }[activeBoard];
 if(!profiles)return;
 for(let i=0;i<profiles.z.length;i++){
   const el=document.createElement('span');el.className='sata-edge-label';
   el.textContent=profiles.prefix+' '+(activeBoard==='ga780'?i+1:activeBoard==='msi'?i+1:i);
   el.dataset.z=profiles.z[i];
   el.dataset.x=profiles.x?profiles.x[i]:((i>=3&&activeBoard==='ga780')?.89:.96);
   holder.appendChild(el);
 }
}
function renderSataPortLabels3D(){
 const holder=document.getElementById('sataEdgeLabels');if(!holder)return;
 const hide=document.body.classList.contains('quiz-mode')||document.body.classList.contains('quiz-review-mode')||camera.dist>39;
 holder.hidden=hide;
 if(hide)return;
 for(const node of holder.children){
   const p=project([toX(Number(node.dataset.x)),BASE_Y+.91,toZ(Number(node.dataset.z))]);
   const valid=p&&p.x>15&&p.y>15&&p.x<glState.canvasW-15&&p.y<glState.canvasH-15;
   node.hidden=!valid;if(valid){node.style.left=p.x+'px';node.style.top=p.y+'px'}
 }
}
