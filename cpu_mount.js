'use strict';
// Lecciones de montaje: escena WebGL independiente, estados y acciones reutilizables.
// No modifica la cámara, la selección ni el modelo del explorador principal.
(function cpuMountLesson(){
  const original={socket:'AM3+',chip:'AMD FX',manual:'https://download1.gigabyte.com/Files/Manual/mb_manual_ga-780t-d3l_v.3.1_e.pdf#page=14',
    id:'ga780',model:'GIGABYTE GA-780T-D3L · AM3+',
    steps:[
      ['Identificar socket y procesador','Los pines pertenecen al procesador PGA. Localiza el triángulo dorado y los orificios del socket. Trabaja con el equipo apagado y desconectado.'],
      ['Abrir la palanca ZIF','Libera la palanca del gancho y elévala por completo. Así se desbloquean los contactos del zócalo.'],
      ['Orientar el procesador','Gira el procesador hasta que su triángulo coincida con la marca del socket. Sujétalo por los bordes, sin tocar los pines.'],
      ['Insertar sin presión','Baja el procesador verticalmente. Los pines deben entrar por su propio peso, sin empujar ni balancear el encapsulado.'],
      ['Bloquear la palanca','Con el procesador completamente asentado, sujétalo suavemente y baja la palanca hasta engancharla.'],
      ['Comprobar el montaje','El encapsulado está horizontal, sin separación visible y con la palanca bloqueada. Antes de encender, instala pasta térmica y disipador.']
    ]
  };
  const lgaSteps=[
    ['Identificar los contactos','Desconecta el equipo. Comprueba la compatibilidad de CPU y BIOS. Los contactos elásticos están en el socket. Deja la cubierta colocada.'],
    ['Liberar la palanca','Presiona ligeramente hacia abajo, separa el extremo del gancho y levanta la palanca por completo.'],
    ['Abrir el marco','Sujeta la pestaña del marco metálico y levántalo con la cubierta. No toques los contactos del zócalo.'],
    ['Alinear el procesador','Sujeta el encapsulado por los bordes. Haz coincidir los triángulos del pin 1 y las muescas laterales con las guías.'],
    ['Depositar la CPU','Baja en vertical sin deslizar ni presionar. Comprueba que las cuatro esquinas quedan a la misma altura.'],
    ['Cerrar el marco','Abate la placa metálica sobre los bordes del procesador. Si la CPU se desplaza, vuelve a abrir el marco y comprueba las guías.'],
    ['Bloquear y guardar la cubierta','Baja la palanca y encájala bajo el gancho. La cubierta se libera al cerrar el conjunto. Guárdala para proteger un socket sin CPU.'],
    ['Comprobar el montaje','Revisa la posición del marco, el enganche y la retirada de la cubierta. Instala la solución térmica antes de encender.']
  ];
  const gigabyte='https://download.gigabyte.com/FileList/Manual/';
  const am4=(id,model,manual)=>({id,model,manual,socket:'AM4',chip:'AMD Ryzen',steps:original.steps});
  const lga=(id,model,socket,chip,manual)=>({id,model,manual,socket,chip,lga:true,steps:lgaSteps});
  const registry={
    ga780:original,
    msi:am4('msi','MSI MPG B550 GAMING PLUS','https://download.msi.com/archive/mnu_exe/mb/MPGB550GAMINGPLUS_EN.pdf#page=27'),
    asus:am4('asus','ASUS PRIME B550M-A/CSM','https://dlcdnets.asus.com/pub/ASUS/mb/SocketAM4/PRIME_B550M-A/E16550_PRIME_B550M-A_UM_WEB.pdf#page=16'),
    aorus:am4('aorus','GIGABYTE B550M AORUS PRO AX',gigabyte+'mb_b550m-aorus-pro-ax_e.pdf'),
    b760:lga('b760','GIGABYTE B760 GAMING X DDR4','LGA1700','Intel Core',gigabyte+'mb_manual_b760-gx-series_1302_e.pdf#page=13'),
    b850:lga('b850','GIGABYTE B850M GAMING X WIFI6E','AM5','AMD Ryzen',gigabyte+'mb_manual_b850m-gx-wf6e-ds3h_1003_e.pdf#page=12')
  };
  let profile=original,last=5;
  const section=document.createElement('section');
  section.className='precision-panel mount-panel';section.id='cpuMount';section.hidden=true;
  section.innerHTML=`
    <header><b>DETALLE CONSTRUCTIVO 3D</b><button type="button" id="mountExpand">Ampliar</button></header>
    <div id="mountBody">
      <div class="mount-heading"><strong>Montaje del procesador AM3+</strong><span>GA-780T-D3L · AMD FX (PGA / ZIF)</span></div>
      <div class="mount-modes" role="group" aria-label="Modo de montaje">
        <button type="button" id="mountGuided" aria-pressed="true">Demostración</button><button type="button" id="mountPractice" aria-pressed="false">Práctica</button>
      </div>
      <div class="mount-scene">
        <canvas id="mountCanvas" tabindex="0" aria-label="Socket AM3+ y procesador en 3D. Arrastra para girar, rueda para acercar, flechas y más o menos para mover la cámara."></canvas>
        <div class="mount-scene-note" id="mountSceneNote">Arrastra para girar · rueda para zoom</div>
      </div>
      <div class="mount-view-buttons" role="group" aria-label="Controles de cámara">
        <button type="button" id="mountTop">Superior</button><button type="button" id="mountSide">Lateral</button><button type="button" id="mountViewReset">Perspectiva</button><button type="button" id="mountZoomOut" aria-label="Alejar">−</button><button type="button" id="mountZoomIn" aria-label="Acercar">+</button>
      </div>
      <div class="mount-progress" role="group" aria-label="Pasos del montaje"></div>
      <div class="mount-instructions"><span id="mountCounter"></span><h3 id="mountStepTitle"></h3><p id="mountInstruction"></p></div>
      <div id="mountDemoControls" class="mount-actions">
        <button type="button" id="mountPrev">Anterior</button><button type="button" id="mountNext">Siguiente</button>
        <button type="button" id="mountPlay">Reproducir</button><button type="button" id="mountReset">Reiniciar</button>
      </div>
      <div id="mountPracticeControls" hidden>
        <div class="mount-actions">
          <button type="button" id="mountLift">Levantar palanca</button><button type="button" id="mountOpen" hidden>Abrir marco</button><button type="button" id="mountRotate">Girar CPU 90°</button>
          <button type="button" id="mountInsert">Insertar CPU</button><button type="button" id="mountShut" hidden>Cerrar marco</button><button type="button" id="mountLock">Bloquear palanca</button>
          <button type="button" id="mountCheck">Comprobar</button><button type="button" id="mountPracticeReset">Reiniciar</button>
        </div>
        <p id="mountStatus"></p>
        <p id="mountFeedback" role="status" aria-live="polite"></p>
      </div>
      <p class="mount-caption">Geometría y contactos esquemáticos. Comprueba la compatibilidad de CPU y BIOS. <a target="_blank" rel="noopener noreferrer">Manual de la placa</a></p>
    </div>`;
  $('detailManual').insertAdjacentElement('afterend',section);
  const dialog=document.createElement('dialog');dialog.id='mountDialog';dialog.className='mount-dialog';
  dialog.innerHTML='<header><strong>Montaje del procesador · AM3+</strong><button type="button" id="mountClose">Cerrar ×</button></header>';
  document.body.appendChild(dialog);
  const body=$('mountBody'),canvas=$('mountCanvas'),progress=section.querySelector('.mount-progress');
  const get=id=>document.getElementById(id);
  const clampv=(x,min,max)=>Math.max(min,Math.min(max,x));
  const PI=Math.PI,HALF=PI/2;
  const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const fresh=(practice=false)=>({lever:0,yaw:-HALF,tilt:practice?0:PI/3,height:3.85});
  const pgaTargets=[
    fresh(),{lever:HALF,yaw:-HALF,tilt:0,height:3.85},{lever:HALF,yaw:0,tilt:0,height:3.05},
    {lever:HALF,yaw:0,tilt:0,height:.64},{lever:0,yaw:0,tilt:0,height:.64},{lever:0,yaw:0,tilt:0,height:.64}
  ];
  // La CPU entra en la escena una vez abierto el marco.
  const phases=[
    [0,0,-HALF,9,0],[1.84,0,-HALF,9,0],[1.84,-1.82,-HALF,4.1,0],
    [1.84,-1.82,0,3.55,0],[1.84,-1.82,0,.64,0],[1.84,0,0,.64,0],
    [0,0,0,.64,1],[0,0,0,.64,1]
  ].map(([lever,plate,yaw,height,eject])=>({lever,plate,yaw,height,eject,tilt:0}));
  let targets=pgaTargets;
  let mode='guided',step=0,pose=fresh(),state={opened:false,angle:3,inserted:false,locked:false,verified:false};
  let active=false,playing=false,timer=0,animation=0,busy=false,renderer=null,drag=null;
  let az=.85,el=.52,dist=16.5;

  const vs=`attribute vec3 aP;attribute vec3 aN;attribute vec3 aC;uniform mat4 uV,uP;uniform vec3 uOffset;uniform vec2 uRotation;uniform float uLever;varying vec3 c,n,p;
    vec3 rotate(vec3 a){float x=uRotation.x,y=uRotation.y;vec3 q=vec3(a.x,cos(x)*a.y-sin(x)*a.z,sin(x)*a.y+cos(x)*a.z);q=vec3(cos(y)*q.x+sin(y)*q.z,q.y,-sin(y)*q.x+cos(y)*q.z);float t=uLever;return vec3(cos(t)*q.x-sin(t)*q.y,sin(t)*q.x+cos(t)*q.y,q.z);}
    void main(){p=rotate(aP)+uOffset;n=rotate(aN);c=aC;gl_Position=uP*uV*vec4(p,1.);}`;
  const fs=`precision mediump float;varying vec3 c,n,p;uniform vec3 uEye;void main(){vec3 normal=normalize(n),l=normalize(vec3(-.5,.9,.45));float light=.52+.44*max(dot(normal,l),0.);float spec=pow(max(dot(reflect(-l,normal),normalize(uEye-p)),0.),30.);gl_FragColor=vec4(c*light+vec3(.11)*spec,1.);}`;
  function createRenderer(){
    const gl=canvas.getContext('webgl',{antialias:true,alpha:false,depth:true,preserveDrawingBuffer:true});
    if(!gl) return null;
    const program=makeProgram(gl,vs,fs),loc={};
    for(const key of ['aP','aN','aC'])loc[key]=gl.getAttribLocation(program,key);
    for(const key of ['uV','uP','uOffset','uRotation','uLever','uEye'])loc[key]=gl.getUniformLocation(program,key);
    const context=new Mesh();
    const region=profile===original?{cx:(.558-.5)*19-.045*.292*19,cz:(.258-.5)*30.5,data:ga780MountContext}:boardMountContext;
    if(!region?.data||(region.id&&region.id!==profile.id))throw Error('Falta el entorno de la placa');
    context.a=Array.from(region.data);context.count=context.a.length/11;
    for(let i=0;i<context.a.length;i+=11){context.a[i]-=region.cx;context.a[i+2]-=region.cz}
    const r={gl,program,loc,context:context.buffer(gl),id:profile.id};
    if(profile.lga){
      const parts=makeLga(profile.id==='b760');
      for(const key of ['socket','cpu','lever','plate','cap'])r[key]=parts[key].buffer(gl);
      r.hinge=parts.hinge;r.arm=parts.arm;
    }else{
      const parts=profile===original?CpuMountGeometry:makePga(true,profile.id==='asus');
      r.socket=parts.socketMesh().buffer(gl);r.cpu=parts.cpuMesh().buffer(gl);r.lever=parts.leverMesh().buffer(gl);
    }
    gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(.043,.079,.12,1);
    return r;
  }
  function draw(){
    if(!active||!renderer)return;
    const {gl,program,loc}=renderer,r=canvas.getBoundingClientRect();
    if(r.width<1||r.height<1)return;
    const dpr=Math.min(devicePixelRatio||1,2),w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(program);
    const target=[0,profile.lga?(step>=4?1.95:2.55):1.6,0],eye=[dist*Math.sin(az)*Math.cos(el),target[1]+dist*Math.sin(el),dist*Math.cos(az)*Math.cos(el)];
    const forward=norm(target.map((v,i)=>v-eye[i])),right=norm(cross(forward,[0,1,0])),up=cross(right,forward);
    gl.uniformMatrix4fv(loc.uV,false,viewMatrix({eye,forward,right,up}));
    gl.uniformMatrix4fv(loc.uP,false,mPerspective(.72,w/h,.15,100));gl.uniform3fv(loc.uEye,eye);
    const item=(buffer,offset=[0,0,0],rotation=[0,0],lever=0)=>{
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer.buffer);
      for(const [key,n,off] of [['aP',3,0],['aN',3,12],['aC',3,24]]){gl.enableVertexAttribArray(loc[key]);gl.vertexAttribPointer(loc[key],n,gl.FLOAT,false,44,off)}
      gl.uniform3fv(loc.uOffset,offset);gl.uniform2fv(loc.uRotation,rotation);gl.uniform1f(loc.uLever,lever);
      gl.drawArrays(gl.TRIANGLES,0,buffer.count);
    };
    item(renderer.context);item(renderer.socket);
    if(profile.lga){
      const {hinge,arm}=renderer;
      const lift=Math.min(1,pose.lever*6);
      item(renderer.lever,[arm+.28*lift,1.09,hinge],[pose.lever,0]);
      item(renderer.plate,[0,.8,-hinge],[pose.plate,0]);
      if(pose.eject<1)item(renderer.cap,[-4*pose.eject**2,.80+2.6*pose.eject,-hinge],[pose.plate,0]);
      if(pose.height>=8.99){canvas.dataset.rendered='true';return}
    }else item(renderer.lever,[-2.65,.64,2.58],[0,0],pose.lever);
    item(renderer.cpu,[0,pose.height,0],[pose.tilt,pose.yaw]);
    canvas.dataset.rendered='true';
  }
  function stop(){clearTimeout(timer);timer=0;playing=false;get('mountPlay').textContent='Reproducir'}
  function cancel(){cancelAnimationFrame(animation);animation=0;busy=false}
  function animate(to,done=()=>{}){
    cancel();
    // Respeta la preferencia de movimiento reducido sin depender de un frame
    // de GPU antes de devolver el control al alumno.
    if(reduceMotion.matches){pose={...to};draw();updateButtons();done();return}
    const from={...pose},started=performance.now(),duration=850;
    busy=true;updateButtons();
    function frame(t){
      if(!active){cancel();return}
      const u=duration?clampv((t-started)/duration,0,1):1,e=u*u*(3-2*u);
      for(const k of Object.keys(to)){
        let fraction=e;
        if(profile.lga&&k==='height'&&from.height===9&&to.plate<0)fraction=clampv((e-.67)/.33,0,1);
        if(k==='eject')fraction=clampv((e-.5)/.5,0,1);
        pose[k]=from[k]+(to[k]-from[k])*fraction;
      }
      draw();
      if(u<1)animation=requestAnimationFrame(frame);else{busy=false;animation=0;updateButtons();done()}
    }
    animation=requestAnimationFrame(frame);
  }
  function updateButtons(){
    get('mountPlay').disabled=busy&&!playing;
    get('mountPrev').disabled=step===0||busy;
    get('mountNext').disabled=step===last||busy;
    progress.querySelectorAll('button').forEach((el,i)=>{el.disabled=mode==='practice'||busy;el.setAttribute('aria-current',i===step?'step':'false');el.classList.toggle('done',i<step)});
    for(const id of ['mountLift','mountOpen','mountShut','mountRotate','mountInsert','mountLock','mountCheck'])get(id).disabled=busy;
  }
  function showStep(n){
    // La misma vista de alineación en guía y práctica. Respetar el zoom y giro manuales.
    if(profile.lga&&az===-.58&&el===.52){
      if(n>=6&&dist===19){dist=15}
      if(n<6&&dist===15){dist=19}
    }
    if(!profile.lga&&n===2&&az===.85&&el===.52&&dist===16.5){az=-2.35;el=.62;dist=14.5}
    else if(!profile.lga&&n!==2&&az===-2.35&&el===.62&&dist===14.5){az=.85;el=.52;dist=16.5}
    step=n;section.dataset.step=String(n+1);body.dataset.step=String(n+1);
    get('mountCounter').textContent='Paso '+(n+1)+' de '+(last+1);
    get('mountStepTitle').textContent=profile.steps[n][0];get('mountInstruction').textContent=profile.steps[n][1];
    updateButtons();
  }
  function sequence(n,automatic=false){
    if(mode!=='guided')return;
    if(!automatic)stop();
    showStep(clampv(n,0,last));
    // Ir a pasos no adyacentes mediante estados físicamente válidos.
    // Retroceder o saltar reinicia primero; nunca interpola una CPU a través de un socket cerrado.
    if(Math.abs(step-lastGuided)>1||step<lastGuided){cancel();pose={...targets[step]};draw();updateButtons();if(automatic&&playing)schedule()}
    else animate(targets[step],()=>{if(automatic&&playing)schedule()});
    lastGuided=step;
  }
  let lastGuided=0;
  function schedule(){
    clearTimeout(timer);
    if(step===last){stop();return}
    timer=setTimeout(()=>{if(playing&&active)sequence(step+1,true)},2200);
  }
  function feedback(text,kind='info'){const f=get('mountFeedback');f.textContent=text;f.dataset.kind=kind}
  function practiceStatus(){
    get('mountStatus').textContent=(state.opened?'Palanca abierta':'Palanca '+(state.locked?'bloqueada':'cerrada'))+' · '+(state.angle===0?'triángulos alineados':'triángulos sin alinear')+' · '+(state.inserted?'CPU asentada':'CPU fuera del socket');
    if(profile.lga)get('mountStatus').textContent+=' · Marco '+(state.frame?'abierto':'cerrado')+(state.locked?' · Cubierta liberada':'');
    body.dataset.practiceState=JSON.stringify(state);
  }
  function updatePractice(n,text,to,kind='success'){
    showStep(n);practiceStatus();feedback(text,kind);if(to)animate(to);else draw();
  }
  function rejectedInsertion(message){
    feedback(message,'error');
    const start={...pose};
    animate({...pose,height:Math.max(2.4,pose.height-1)},()=>animate(start));
  }
  function performLga(action){
    const fail=text=>feedback(text,'error');
    const move=(n,text,extra={})=>updatePractice(n,text,{...phases[n],yaw:pose.yaw,...extra});
    if(action==='check'){
      if(!state.locked)return fail('Montaje incompleto. Comprueba el asiento, el marco y la palanca.');
      state.verified=true;
      return move(7,'Montaje correcto. Guarda la cubierta e instala la solución térmica.');
    }
    if(state.locked)return fail('Palanca bloqueada. Pulsa Comprobar o reinicia la práctica.');
    if(action==='lift'){
      if(state.opened)return fail('La palanca ya está levantada.');
      state.opened=true;return move(1,'Palanca libre. Abre el marco por la pestaña.');
    }
    if(!state.opened)return fail('Levanta la palanca antes de abrir el marco.');
    if(action==='open'){
      if(state.frame||state.inserted)return fail('El marco ya se abrió. Continúa el montaje.');
      state.frame=true;return move(2,'Marco abierto. Localiza el triángulo y las dos parejas de muescas.');
    }
    if(action==='lock'){
      if(!state.inserted||state.frame)return fail('Antes de bloquear, asienta la CPU y cierra el marco.');
      state.opened=false;state.locked=true;
      return move(6,'Palanca bloqueada. Guarda la cubierta que se ha soltado y comprueba el montaje.');
    }
    if(!state.frame)return fail(state.inserted?'El marco está cerrado. Bloquea la palanca.':'Abre el marco antes de manipular la CPU.');
    if(action==='rotate'){
      if(state.inserted)return fail('No gires una CPU asentada. Se dañarían los contactos.');
      state.angle=(state.angle+1)%4;
      const ok=state.angle===0;
      return updatePractice(ok?3:2,ok?'Marcas y muescas alineadas.':'Las guías aún no coinciden.',
        {...pose,yaw:pose.yaw+HALF,height:ok?3.55:4.1},ok?'success':'info');
    }
    if(action==='insert'){
      if(state.inserted)return fail('La CPU ya está asentada.');
      if(state.angle!==0)return fail('Orientación incorrecta. Alinea el triángulo y las muescas sin forzar.');
      state.inserted=true;return move(4,'CPU asentada. Cierra el marco.',{yaw:pose.yaw});
    }
    if(action==='shut'){
      if(!state.inserted)return fail('Inserta primero la CPU. No cierres el marco sobre el socket vacío durante la práctica.');
      state.frame=false;return move(5,'Marco cerrado. Engancha la palanca.',{yaw:pose.yaw});
    }
  }
  function perform(action){
    if(busy||mode!=='practice')return;
    if(profile.lga)return performLga(action);
    if(action==='lift'){
      if(state.locked)return feedback('Montaje bloqueado. Reinicia para practicar de nuevo.','error');
      if(state.opened)return feedback('La palanca ya está abierta.');
      state.opened=true;return updatePractice(2,'Palanca elevada. Orienta el procesador.',{...pose,lever:HALF});
    }
    if(action==='rotate'){
      if(state.inserted)return feedback('No gires una CPU asentada: podrías doblar los pines.','error');
      state.angle=(state.angle+1)%4;const aligned=state.angle===0;
      return updatePractice(state.opened?2:1,aligned?'Las marcas coinciden.':'Los triángulos aún no coinciden.',{...pose,yaw:pose.yaw+HALF},aligned?'success':'info');
    }
    if(action==='insert'){
      if(state.inserted)return feedback('El procesador ya está asentado.');
      if(!state.opened)return rejectedInsertion('No se puede insertar con el ZIF cerrado. Levanta la palanca primero.');
      if(state.angle!==0)return rejectedInsertion('Orientación incorrecta: los pines no encajan. Gira la CPU; nunca la fuerces.');
      state.inserted=true;return updatePractice(3,'CPU asentada sin presión. Baja la palanca y engánchala.',{...pose,height:.64});
    }
    if(action==='lock'){
      if(!state.inserted)return feedback('Antes de bloquear, inserta el procesador correctamente.','error');
      if(state.locked)return feedback('La palanca ya está bloqueada.');
      state.opened=false;state.locked=true;return updatePractice(4,'Palanca bloqueada. Revisa el montaje.',{...pose,lever:0});
    }
    if(!state.inserted||!state.locked)return feedback('Montaje incompleto: coloca la CPU y bloquea la palanca.','error');
    state.verified=true;updatePractice(5,'Montaje correcto. Aplica pasta térmica e instala el disipador antes de encender.',null);
  }
  function reset(newMode=mode){
    stop();cancel();mode=newMode;
    state={opened:false,angle:3,inserted:false,locked:false,verified:false};pose=profile.lga?{...phases[0]}:fresh(mode==='practice');lastGuided=0;
    body.dataset.mode=mode;get('mountGuided').setAttribute('aria-pressed',mode==='guided');get('mountPractice').setAttribute('aria-pressed',mode==='practice');
    get('mountDemoControls').hidden=mode!=='guided';get('mountPracticeControls').hidden=mode!=='practice';
    showStep(0);practiceStatus();feedback('Completa el montaje con los botones, en el orden correcto.');draw();
  }
  function configure(next){
    profile=next;last=profile.steps.length-1;targets=profile.lga?phases:pgaTargets;
    const label='Montaje del procesador · '+profile.socket;
    body.querySelector('.mount-heading strong').textContent=label;
    body.querySelector('.mount-heading span').textContent=profile.model+' · '+profile.chip+(profile.lga?' (LGA)':' (PGA / ZIF)');
    dialog.querySelector('header strong').textContent=label;
    canvas.setAttribute('aria-label',label+'. Arrastra para girar o usa las flechas y los signos más y menos.');
    body.querySelector('.mount-caption a').href=profile.manual;
    body.dataset.socket=profile.socket;
    get('mountOpen').hidden=get('mountShut').hidden=!profile.lga;
    progress.replaceChildren();
    progress.style.gridTemplateColumns='repeat('+(last+1)+',minmax(0,1fr))';
    for(let i=0;i<=last;i++){const btn=document.createElement('button');btn.type='button';btn.textContent=i+1;btn.title=profile.steps[i][0];btn.setAttribute('aria-label','Paso '+(i+1)+': '+profile.steps[i][0]);btn.onclick=()=>sequence(i);progress.append(btn)}
  }
  get('mountGuided').onclick=()=>reset('guided');get('mountPractice').onclick=()=>reset('practice');
  get('mountNext').onclick=()=>sequence(step+1);get('mountPrev').onclick=()=>sequence(step-1);
  get('mountReset').onclick=()=>reset();get('mountPracticeReset').onclick=()=>reset();
  get('mountPlay').onclick=()=>{
    if(playing){stop();return}
    if(busy)return;
    if(step===last)reset();
    playing=true;get('mountPlay').textContent='Pausar';schedule();
  };
  for(const [id,action] of [['mountLift','lift'],['mountOpen','open'],['mountShut','shut'],['mountRotate','rotate'],['mountInsert','insert'],['mountLock','lock'],['mountCheck','check']])get(id).onclick=()=>perform(action);
  const changeCamera=(a,e,d=dist)=>{az=a;el=clampv(e,.10,1.55);dist=clampv(d,9,38);draw()};
  get('mountTop').onclick=()=>changeCamera(0,1.55);get('mountSide').onclick=()=>changeCamera(0,.15);
  get('mountViewReset').onclick=()=>changeCamera(profile.lga?-.58:.85,.52,profile.lga?19:16.5);
  get('mountZoomIn').onclick=()=>changeCamera(az,el,dist*.85);get('mountZoomOut').onclick=()=>changeCamera(az,el,dist*1.17);
  canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener('pointermove',e=>{if(!drag)return;changeCamera(az-(e.clientX-drag.x)*.012,el+(e.clientY-drag.y)*.012);drag={x:e.clientX,y:e.clientY}});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,()=>drag=null);
  canvas.addEventListener('wheel',e=>{e.preventDefault();changeCamera(az,el,dist*Math.exp(e.deltaY*.001))},{passive:false});
  canvas.addEventListener('keydown',e=>{
    const actions={ArrowLeft:()=>changeCamera(az-.18,el),ArrowRight:()=>changeCamera(az+.18,el),ArrowUp:()=>changeCamera(az,el+.15),ArrowDown:()=>changeCamera(az,el-.15),'+':()=>changeCamera(az,el,dist*.85),'-':()=>changeCamera(az,el,dist*1.17)};
    if(actions[e.key]){e.preventDefault();actions[e.key]()}
  });
  // Los atajos del explorador no deben interferir con esta escena.
  for(const target of [section,dialog])target.addEventListener('keydown',e=>e.stopPropagation());
  get('mountExpand').onclick=()=>{dialog.append(body);dialog.showModal();requestAnimationFrame(draw)};
  get('mountClose').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{section.append(body);requestAnimationFrame(draw)});
  new ResizeObserver(draw).observe(canvas);
  function refresh(){
    const show=!!registry[activeBoard]&&selected?.id==='cpu'&&!document.body.classList.contains('quiz-mode');
    section.hidden=!show;
    if(!show){active=false;stop();cancel();if(dialog.open)dialog.close();return}
    if(!active||profile!==registry[activeBoard]){
      stop();cancel();
      if(renderer&&renderer.id!==activeBoard){
        for(const key of ['context','socket','cpu','lever','plate','cap'])if(renderer[key])renderer.gl.deleteBuffer(renderer[key].buffer);
        renderer.gl.deleteProgram(renderer.program);renderer=null;
      }
      configure(registry[activeBoard]);
      active=true;az=profile.lga?-.58:.85;el=.52;dist=profile.lga?19:16.5;
      delete canvas.dataset.rendered;
      canvas.hidden=false;get('mountExpand').disabled=false;
      get('mountSceneNote').textContent='Arrastra para girar · rueda para zoom';
      try{renderer=renderer||createRenderer()}catch(e){console.warn('Montaje 3D no disponible:',e)}
      if(!renderer){get('mountSceneNote').textContent='WebGL no disponible. Puedes consultar los pasos del montaje.';canvas.hidden=true;get('mountExpand').disabled=true}
      reset('guided');requestAnimationFrame(draw);
    }
  }
  const oldRender=renderDetail;renderDetail=function(){oldRender();refresh()};
  new MutationObserver(refresh).observe(document.body,{attributes:true,attributeFilter:['class']});
  refresh();
})();
