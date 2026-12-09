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
