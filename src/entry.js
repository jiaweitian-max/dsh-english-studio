import {makeStudio} from './ui.jsx';
export function plugin(React) {
  return {
    inject: ['slots','locale','remote','typert','layout'],
    apply(ctx) {
      const name='english-studio';
      ctx.effect(()=>ctx.locale.register(name,{en:{title:'English Studio'},zh:{title:'英语工作台'}}));
      const label=()=>ctx.locale.bind(name)('title');
      const {Page,Overlay}=makeStudio(React,ctx,name);
      const Icon=({size=18})=>React.createElement('svg',{width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.6,strokeLinecap:'round',strokeLinejoin:'round','aria-hidden':true},React.createElement('path',{d:'M5 3.5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-7.5L6 21v-3.5H5a2 2 0 0 1-2-2v-10a2 2 0 0 1 2-2Z M7 9v3m3-5v7m3-5.8v4.5m3-3.8v3.2'}));
      ctx.slots.inject('main',()=>ctx.slots.register({name:'main',key:name},Page));
      ctx.slots.inject('shell.overlay',()=>ctx.slots.register({name:'shell.overlay',id:name,order:25},Overlay));
      ctx.slots.inject('sidebar.panellist',()=>ctx.slots.register({name:'sidebar.panellist',id:name,label,order:25},Icon));
    }
  };
}
