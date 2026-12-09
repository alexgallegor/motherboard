'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),read=rel=>fs.readFileSync(path.join(root,rel),'utf8');
const html=read('index.html');
const scripts=[...html.matchAll(/<script\s+src=["']([^"']+)["']/g)].map(m=>m[1]);
assert(scripts.length>=15,'Faltan archivos de la aplicación');
for(const f of scripts){
  assert(/^[a-zA-Z0-9_./-]+\.js$/.test(f)&&!f.includes('..'),'Dependencia externa o inválida: '+f);
  new vm.Script(read(f),{filename:f});
}
const options=[...html.matchAll(/<option\s+value="([^"]+)"/g)].map(m=>m[1]);
for(const id of ['ga780','b760','msi','b850','asus','aorus'])assert(options.includes(id),'Falta placa '+id);
for(const id of ['quizPanel','quizModeBtn','basicStart','advancedStart','quizResults','detailArt','rearView']){
  assert(html.includes('id="'+id+'"'),'Falta control '+id);
}
assert(scripts.includes('enhancements.js')&&scripts.includes('dual.js')&&scripts.includes('precision.js'),'Faltan módulos críticos');
console.log('Sintaxis correcta de '+scripts.length+' scripts, seis placas y controles de evaluación.');

// La geometría física de DIMM debe conservar los perfiles DDR3, DDR4 y DDR5
// y dos láminas elásticas por contacto en el canal, en vez de puntos dorados planos.
const model=read('app.js');
assert(model.includes('function dimmSocketProfile('),'Sin perfil DIMM por placa');
assert(model.includes('contactsPerSide:'),'No se validan las filas de contactos');
assert(model.includes('pins:240') && model.includes('pins:288'),'Falta el número de contactos DDR3/DDR4/DDR5');
assert(model.includes('mesh.face(') && model.includes('const spring='),'Contactos DIMM sin relieve inclinado');
assert(model.includes("if(orientation!=='z')"),'No se mantiene la geometría PCIe');
const preview=read('precision.js');
assert(preview.includes('dimmSocketProfile()'),'El detalle ampliado no usa el perfil real');


// Modelos físicos de sockets CPU: PGA AM3+/AM4 y LGA Intel/AMD.
const cpu=read('cpu_socket.js');
assert(cpu.includes('function cpuSocket('),'Falta motor común de sockets CPU');
assert(cpu.includes("type==='am3'") && cpu.includes("type==='am4'"),'Faltan sockets PGA');
assert(cpu.includes("type==='am5'") && cpu.includes("type==='lga1700'")===false,'Perfiles LGA incorrectos');
assert(cpu.includes('mesh.face('),'Falta geometría de contactos del socket');
const map={
  'app.js':"cpuSocket('am3'",
  'board2.js':"cpuSocket('lga1700'",
  'msi.js':"cpuSocket('am4'",
  'b850.js':"cpuSocket('am5'",
  'asus.js':"cpuSocketAsusAM4(",
  'aorus.js':"cpuSocket('am4'"
};
for(const [file,call] of Object.entries(map)) assert(read(file).includes(call),'No se usa socket nuevo en '+file);
assert(read('precision.js').includes('socketGraphic()'),'Falta ficha ampliada de CPU');

const io3d=read('io3d.js');
for(const call of ['function rearIOGeometry','function frontPanelPins3D','function sataPortLabels3D','function renderSataPortLabels3D'])assert(io3d.includes(call),'Falta '+call);
for(const board of ['ga780','b760','msi','b850','asus','aorus'])assert(io3d.includes(board+':'),'Sin perfil trasero de '+board);
assert(!read('index.html').includes('id="rearBtn"'),'El botón trasero sigue visible');
assert(read('index.html').includes('src="io3d.js"'),'No carga la geometría 3D');
assert(read('app.js').includes('rearIOGeometry();frontPanelPins3D();'),'La escena inicial no incorpora el panel 3D');
assert(read('dual.js').includes('rearIOGeometry();frontPanelPins3D();'),'Cambio de placa sin panel trasero');

// Sin preguntas compuestas: cada objetivo básico corresponde a UN id de componente.
const source=read('enhancements.js');
const match=source.match(/const BASIC_BY_BOARD\s*=\s*(\{[\s\S]*?\n\s*\});/);
assert(match,'No existe el banco básico');
const pools=new Function(match[0]+';return BASIC_BY_BOARD;')();
for(const board of ['ga780','b760','msi','b850','asus','aorus']){
  assert(Array.isArray(pools[board])&&pools[board].length>=5,'Banco insuficiente: '+board);
  assert(new Set(pools[board]).size===pools[board].length,'Preguntas repetidas: '+board);
  assert(pools[board].every(id=>typeof id==='string'),'Una pregunta incluye varios tipos de componente: '+board);
}
assert(source.includes('function returnToResults()')&&source.includes('reviewAnswer(a,i)'),'No existe retorno al resumen');

assert(cpu.includes('function cpuSocketAsusAM4('),'Falta perfil de socket ASUS');
assert(cpu.includes('Ventana central') || cpu.includes('Abertura central'),'No se modela la abertura central ASUS');
assert(read('precision.js').includes("if(activeBoard==='asus')return asusSocketGraphic();"),'La ficha ASUS utiliza ilustración genérica');


// Puertos SATA de datos: canal hueco, guía asimétrica L y exactamente siete contactos.
const sata3d=read('sata3d.js');
assert(scripts.includes('sata3d.js'),'No se carga el modelador SATA 3D');
assert(sata3d.includes('function sataDataPort3D('),'Falta la función de geometría SATA');
assert(sata3d.includes("status.pinContacts+=7"),'No se representan siete contactos por puerto');
assert(sata3d.includes("if(orientation==='up')"),'Falta la disposición SATA superior de la GA-780T-D3L');
assert(sata3d.includes("orientation==='bottom'"),'Falta la abertura hacia el borde inferior de ASUS');
for(const [path,count] of [['app.js',6],['board2.js',4],['msi.js',6],['b850.js',4],['asus.js',4],['aorus.js',4]]){
  assert(read(path).includes('sataDataPort3D('),'Falta el puerto SATA 3D en '+path);
}
assert(model.includes('resetSata3D();'),'No se reinicia la cuenta de SATA al cambiar de placa');
