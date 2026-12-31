'use strict';
const test=require('node:test');const assert=require('node:assert/strict');
const path=require('node:path');const fs=require('node:fs');const vm=require('node:vm');
const base=path.join(__dirname,'..');const manifest=require('../package.json');
test('packed UI has the correct DSH module id, is lazy, and imports React from the host',()=>{
  let lazy;const filename=path.join(base,manifest.exports['./client']);
  new vm.Script(fs.readFileSync(filename,'utf8'),{filename}).runInNewContext({window:{__ModuleLoader__:{load(mod){assert.equal(lazy,undefined);lazy=mod;}}}});
  assert.equal(lazy.id,manifest.name);assert.equal(typeof lazy.factory,'function');
  // No React or DOM simulation; validate only the evaluated registration envelope.
  assert.match(String(lazy.factory),/require\(['"]react['"]\)/);
});
test('shipped assets, offline data, and localized metadata are present',()=>{
  for(const f of [manifest.exports['.'],manifest.dsh.bundle.patch,manifest.icon,'data/ecdict-mini.json.gz','data/LICENSE-ECDICT'])assert.ok(fs.statSync(path.join(base,f)).size>0,f);
  assert.ok(fs.statSync(path.join(base,manifest.icon)).size<256*1024);
  for(const locale of ['en','zh']){const resource=require(path.join(base,'locale',locale+'.json'));assert.ok(resource.meta.title);assert.ok(resource.meta.description);}
});
