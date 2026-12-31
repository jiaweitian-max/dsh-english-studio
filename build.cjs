'use strict';
const esbuild = require('esbuild');
const result=esbuild.buildSync({entryPoints:[require('path').join(__dirname,'src/entry.js')],bundle:true,write:false,format:'cjs',platform:'browser',target:'es2022',jsx:'transform',loader:{'.css':'text'},logLevel:'warning'});
const wrapper = `window.__ModuleLoader__.load({id:'dsh-bundle-english-studio',factory(require){const React=require('react');const module={exports:{}};${result.outputFiles[0].text}\nreturn module.exports.plugin(React);}});\n`;
require('fs').writeFileSync(require('path').join(__dirname,'client.js'),wrapper);
