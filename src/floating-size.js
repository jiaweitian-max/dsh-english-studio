const KEY='dsh.english-studio.float-size.v1';
export const DEFAULT_FLOAT_SIZE=Object.freeze({width:380,height:320});
export const MIN_FLOAT_SIZE=Object.freeze({width:240,height:200});
export const MAX_FLOAT_SIZE=Object.freeze({width:900,height:900});

export function fitFloatSize(size,available=MAX_FLOAT_SIZE){
  function fit(axis){
    const max=Math.max(1,Math.min(MAX_FLOAT_SIZE[axis],Number.isFinite(available?.[axis])?Math.floor(available[axis]):MAX_FLOAT_SIZE[axis]));
    const min=Math.min(MIN_FLOAT_SIZE[axis],max);
    return Math.min(max,Math.max(min,Math.round(Number.isFinite(size?.[axis])?size[axis]:DEFAULT_FLOAT_SIZE[axis])));
  }
  return {width:fit('width'),height:fit('height')};
}

export function resizeFloatFromCorner(size,dx,dy,available){
  return fitFloatSize({width:size.width-dx,height:size.height-dy},available);
}

export function loadFloatSize(storage){
  try{return fitFloatSize(JSON.parse((storage??globalThis.localStorage)?.getItem(KEY)||'null'));}
  catch{return {...DEFAULT_FLOAT_SIZE};}
}

export function saveFloatSize(size,storage){
  try{(storage??globalThis.localStorage)?.setItem(KEY,JSON.stringify(fitFloatSize(size)));}catch{}
}
