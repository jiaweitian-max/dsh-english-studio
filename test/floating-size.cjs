'use strict';
const test=require('node:test'),assert=require('node:assert/strict');

test('the upper-left handle grows toward the upper left and shrinks toward the lower right',async()=>{
  const {resizeFloatFromCorner}=await import('../src/floating-size.js');
  const base={width:360,height:320};
  assert.deepEqual(resizeFloatFromCorner(base,-100,-60,{width:800,height:600}),{width:460,height:380});
  assert.deepEqual(resizeFloatFromCorner(base,40,60,{width:800,height:600}),{width:320,height:260});
  assert.deepEqual(resizeFloatFromCorner(base,-100,0,{width:800,height:600}),{width:460,height:320});
});

test('resize cannot exceed the viewport or force the minimum beyond a tiny window',async()=>{
  const {fitFloatSize}=await import('../src/floating-size.js');
  assert.deepEqual(fitFloatSize({width:3000,height:3100},{width:760.5,height:499}),{width:760,height:499});
  assert.deepEqual(fitFloatSize({width:1,height:1},{width:180,height:120}),{width:180,height:120});
  assert.deepEqual(fitFloatSize({width:200,height:100}),{width:240,height:200});
});

test('only dimensions are persisted and invalid or unavailable storage falls back safely',async()=>{
  const {saveFloatSize,loadFloatSize,DEFAULT_FLOAT_SIZE}=await import('../src/floating-size.js');
  let text;const storage={getItem:()=>text,setItem:(_key,value)=>{text=value;}};
  saveFloatSize({width:520,height:410,transcript:'private'},storage);
  assert.deepEqual(JSON.parse(text),{width:520,height:410});
  assert.deepEqual(loadFloatSize(storage),{width:520,height:410});
  text='{broken';assert.deepEqual(loadFloatSize(storage),DEFAULT_FLOAT_SIZE);
  const blocked={getItem(){throw Error('blocked');},setItem(){throw Error('blocked');}};
  assert.deepEqual(loadFloatSize(blocked),DEFAULT_FLOAT_SIZE);assert.doesNotThrow(()=>saveFloatSize(DEFAULT_FLOAT_SIZE,blocked));
});
