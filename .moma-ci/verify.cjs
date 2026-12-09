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
