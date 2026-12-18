'use strict';
// Lecciones de montaje: escena WebGL independiente, estados y acciones reutilizables.
// No modifica la cámara, la selección ni el modelo del explorador principal.
(function cpuMountLesson(){
  const profile={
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
  const registry={[profile.id]:profile};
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
          <button type="button" id="mountLift">Levantar palanca</button><button type="button" id="mountRotate">Girar CPU 90°</button>
          <button type="button" id="mountInsert">Insertar CPU</button><button type="button" id="mountLock">Bloquear palanca</button>
          <button type="button" id="mountCheck">Comprobar</button><button type="button" id="mountPracticeReset">Reiniciar</button>
        </div>
        <p id="mountStatus"></p>
        <p id="mountFeedback" role="status" aria-live="polite"></p>
      </div>
      <p class="mount-caption">Modelo didáctico 3D. La distribución de orificios y pines es esquemática, no un pinout. Comprueba la compatibilidad CPU y BIOS antes de un montaje real. <a href="https://download1.gigabyte.com/Files/Manual/mb_manual_ga-780t-d3l_v.3.1_e.pdf#page=14" target="_blank" rel="noopener noreferrer">Manual, págs. 13–14</a>.</p>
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
  const targets=[
    fresh(),{lever:HALF,yaw:-HALF,tilt:0,height:3.85},{lever:HALF,yaw:0,tilt:0,height:3.05},
    {lever:HALF,yaw:0,tilt:0,height:.64},{lever:0,yaw:0,tilt:0,height:.64},{lever:0,yaw:0,tilt:0,height:.64}
  ];
  let mode='guided',step=0,pose=fresh(),state={opened:false,angle:3,inserted:false,locked:false,verified:false};
  let active=false,playing=false,timer=0,animation=0,busy=false,renderer=null,drag=null;
  let az=.85,el=.52,dist=16.5;
  const {socketMesh,cpuMesh,leverMesh}=CpuMountGeometry;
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
    // Trasladar las mallas reales de la GA780 al origen del socket. El PCB y
    // componentes cercanos conservan su ubicación original, sin alterar main.
    const cx=(.558-.5)*19-.045*.292*19,cz=(.258-.5)*30.5;
    const source=ga780MountContext;
    if(source){
      context.a=Array.from(source);context.count=context.a.length/11;
      for(let i=0;i<context.a.length;i+=11){context.a[i]-=cx;context.a[i+2]-=cz}
    }else context.box(0,0,0,19,.30,30.5,[.025,.105,.20]);
    const r={gl,program,loc,context:context.buffer(gl),socket:socketMesh().buffer(gl),cpu:cpuMesh().buffer(gl),lever:leverMesh().buffer(gl)};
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
    const target=[0,1.6,0],eye=[dist*Math.sin(az)*Math.cos(el),target[1]+dist*Math.sin(el),dist*Math.cos(az)*Math.cos(el)];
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
    item(renderer.lever,[-2.65,.64,2.58],[0,0],pose.lever);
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
      for(const k of Object.keys(to))pose[k]=from[k]+(to[k]-from[k])*e;
      draw();
      if(u<1)animation=requestAnimationFrame(frame);else{busy=false;animation=0;updateButtons();done()}
    }
    animation=requestAnimationFrame(frame);
  }
  function updateButtons(){
    get('mountPrev').disabled=step===0||busy;
    get('mountNext').disabled=step===5||busy;
    progress.querySelectorAll('button').forEach((el,i)=>{el.disabled=mode==='practice'||busy;el.setAttribute('aria-current',i===step?'step':'false');el.classList.toggle('done',i<step)});
    for(const id of ['mountLift','mountRotate','mountInsert','mountLock','mountCheck'])get(id).disabled=busy;
  }
  function showStep(n){
    step=n;section.dataset.step=String(n+1);body.dataset.step=String(n+1);
    get('mountCounter').textContent='Paso '+(n+1)+' de 6';
    get('mountStepTitle').textContent=profile.steps[n][0];get('mountInstruction').textContent=profile.steps[n][1];
    updateButtons();
  }
  function sequence(n,automatic=false){
    if(mode!=='guided')return;
    if(!automatic)stop();
    showStep(clampv(n,0,5));
    // La esquina polarizada queda al fondo en la vista inicial. Acercarla
    // en el paso de orientación sin sobrescribir una cámara personalizada.
    if(step===2&&az===.85&&el===.52){az=-2.35;el=.42}
    else if(step!==2&&az===-2.35&&el===.42){az=.85;el=.52}
    // Ir a pasos no adyacentes mediante estados físicamente válidos.
    // Retroceder o saltar reinicia primero; nunca interpola una CPU a través de un socket cerrado.
    if(Math.abs(step-lastGuided)>1||step<lastGuided){cancel();pose={...targets[step]};draw();updateButtons();if(automatic&&playing)schedule()}
    else animate(targets[step],()=>{if(automatic&&playing)schedule()});
    lastGuided=step;
  }
  let lastGuided=0;
  function schedule(){
    clearTimeout(timer);
    if(step===5){stop();return}
    timer=setTimeout(()=>{if(playing&&active)sequence(step+1,true)},2200);
  }
  function feedback(text,kind='info'){const f=get('mountFeedback');f.textContent=text;f.dataset.kind=kind}
  function practiceStatus(){
    get('mountStatus').textContent=(state.opened?'Palanca abierta':'Palanca '+(state.locked?'bloqueada':'cerrada'))+' · '+(state.angle===0?'triángulos alineados':'triángulos sin alinear')+' · '+(state.inserted?'CPU asentada':'CPU fuera del socket');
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
  function perform(action){
    if(busy||mode!=='practice')return;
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
    state={opened:false,angle:3,inserted:false,locked:false,verified:false};pose=fresh(mode==='practice');lastGuided=0;
    body.dataset.mode=mode;get('mountGuided').setAttribute('aria-pressed',mode==='guided');get('mountPractice').setAttribute('aria-pressed',mode==='practice');
    get('mountDemoControls').hidden=mode!=='guided';get('mountPracticeControls').hidden=mode!=='practice';
    showStep(0);practiceStatus();feedback('Completa el montaje con los botones, en el orden correcto.');draw();
  }
  for(let i=0;i<6;i++){const btn=document.createElement('button');btn.type='button';btn.textContent=i+1;btn.title=profile.steps[i][0];btn.setAttribute('aria-label','Paso '+(i+1)+': '+profile.steps[i][0]);btn.onclick=()=>sequence(i);progress.append(btn)}
  get('mountGuided').onclick=()=>reset('guided');get('mountPractice').onclick=()=>reset('practice');
  get('mountNext').onclick=()=>sequence(step+1);get('mountPrev').onclick=()=>sequence(step-1);
  get('mountReset').onclick=()=>reset();get('mountPracticeReset').onclick=()=>reset();
  get('mountPlay').onclick=()=>{
    if(playing){stop();return}
    if(step===5)reset();
    playing=true;get('mountPlay').textContent='Pausar';schedule();
  };
  for(const [id,action] of [['mountLift','lift'],['mountRotate','rotate'],['mountInsert','insert'],['mountLock','lock'],['mountCheck','check']])get(id).onclick=()=>perform(action);
  const changeCamera=(a,e,d=dist)=>{az=a;el=clampv(e,.10,1.55);dist=clampv(d,9,38);draw()};
  get('mountTop').onclick=()=>changeCamera(0,1.55);get('mountSide').onclick=()=>changeCamera(0,.15);
  get('mountViewReset').onclick=()=>changeCamera(.85,.52,16.5);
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
    if(!active){
      active=true;az=.85;el=.52;dist=16.5;
      try{renderer=renderer||createRenderer()}catch(e){console.warn('Montaje 3D no disponible:',e)}
      if(!renderer){get('mountSceneNote').textContent='WebGL no disponible. Puedes consultar los pasos del montaje.';canvas.hidden=true;get('mountExpand').disabled=true}
      reset('guided');requestAnimationFrame(draw);
    }
  }
  const oldRender=renderDetail;renderDetail=function(){oldRender();refresh()};
  new MutationObserver(refresh).observe(document.body,{attributes:true,attributeFilter:['class']});
  refresh();
})();
