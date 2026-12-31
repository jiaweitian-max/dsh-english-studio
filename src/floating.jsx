import css from './floating.css';
import {DEFAULT_FLOAT_SIZE,fitFloatSize,loadFloatSize,resizeFloatFromCorner,saveFloatSize} from './floating-size.js';

const phaseLabels = {
  permission: '在本机准备麦克风',
  connecting: '正在连接千问',
  live: '实时对话中',
  paused: '已暂停',
  stopping: '正在结束',
  idle: '语音连接已关闭。',
};

const paths = {
  headphones: 'M3 13v-1a9 9 0 0 1 18 0v1M3 13a2 2 0 0 1 2-2h1a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zm13 0a2 2 0 0 1 2-2h1a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2z',
  mic: 'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zm-4 6v1a7 7 0 0 0 14 0v-1m-7 8v3m-3 0h6',
  mute: 'm3 3 18 18M9 9v3a3 3 0 0 0 5.3 2M9 5a3 3 0 0 1 6 0v5M5 11v1a7 7 0 0 0 12 5m2-5v-1m-7 8v3m-3 0h6',
  pause: 'M9 5v14m6-14v14',
  play: 'm8 5 11 7-11 7z',
  stop: 'M7 7h10v10H7z',
  minimize: 'M5 12h14',
  maximize: 'M7 4H4v3m13-3h3v3M7 20H4v-3m13 3h3v-3',
  back: 'M7 17 17 7M8 7h9v9',
  close: 'm6 6 12 12M18 6 6 18',
  resize: 'M4 15 15 4M4 9l5-5M4 4h.01',
};

function formatTime(elapsed) {
  const seconds = Math.max(0, Math.floor(Number(elapsed) || 0));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export function makeFloating(React, t) {
  const {useId, useLayoutEffect, useEffect, useRef, useState} = React;
  function Icon({name, size = 15}) {
    return <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>;
  }
  function Button({icon, children, ...props}) {
    return <button type="button" {...props}><Icon name={icon}/>{children}</button>;
  }

  const preferCompact = () => Boolean(globalThis.window?.matchMedia?.('(max-width: 600px), (pointer: coarse)')?.matches);

  return function Floating({phase, inputMode = 'voice', muted, messages = [], elapsed, responding, onMute, onPause, onResume, onEnd, onReturn, error, notice, onRetry, onDismiss}) {
    const [minimized, setMinimized] = useState(preferCompact);
    const [size,setSize]=useState(loadFloatSize);
    const [resizing,setResizing]=useState(false);
    const panel=useRef(null), drag=useRef(null), sizeRef=useRef(size);
    const follow = useRef(true);
    const log = useRef(null);
    const titleId = useId();
    const captionsId = useId();
    const resizeHelpId=useId();
    const live = phase === 'live';
    const paused = phase === 'paused';
    const finishing = phase === 'stopping';
    const pending = phase === 'permission' || phase === 'connecting';
    const errorText = typeof error === 'string' ? error : (error?.text || error?.message || '');
    const compact = minimized && !errorText && !onRetry;
    const textOnly = inputMode === 'text';
    const micOpen = live && !textOnly && !muted;
    const status = t(phaseLabels[phase] || phaseLabels.idle);
    // Bound the floating transcript without discarding anything from the call history.
    const visible = messages.filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.text === 'string' && m.text.trim()).slice(-24);
    useLayoutEffect(() => {
      if (!compact && follow.current && log.current) log.current.scrollTop = log.current.scrollHeight;
    }, [compact, messages]);
    useEffect(()=>{
      const el=log.current;
      if(!el||compact||typeof ResizeObserver!=='function')return;
      const observer=new ResizeObserver(()=>{if(follow.current)el.scrollTop=el.scrollHeight;});
      observer.observe(el);return()=>observer.disconnect();
    },[compact]);

    function measure(){
      const node=panel.current;if(!node)return;
      const rect=node.getBoundingClientRect(),viewport=node.ownerDocument.documentElement;
      const maxWidth=node.computedStyleMap?.().get('max-width'),maxHeight=node.computedStyleMap?.().get('max-height');
      const px=(value,fallback)=>{try{return value?.to('px').value??fallback;}catch{return fallback;}};
      return {width:rect.width,height:rect.height,available:{width:px(maxWidth,viewport.clientWidth-20),height:px(maxHeight,viewport.clientHeight-46)}};
    }
    function applySize(next,persist=false){
      sizeRef.current=next;setSize(next);if(persist)saveFloatSize(next);
    }
    function beginResize(e){
      if(e.button!==0||e.isPrimary===false||drag.current)return;
      const bounds=measure();if(!bounds)return;
      e.currentTarget.setPointerCapture(e.pointerId);e.currentTarget.focus({preventScroll:true});
      drag.current={pointer:e.pointerId,x:e.clientX,y:e.clientY,bounds,moved:false};setResizing(true);
    }
    function moveResize(e){
      const start=drag.current;if(!start||start.pointer!==e.pointerId)return;
      const dx=e.clientX-start.x,dy=e.clientY-start.y;if(!dx&&!dy&&!start.moved)return;
      start.moved=true;applySize(resizeFloatFromCorner(start.bounds,dx,dy,start.bounds.available));
    }
    function finishResize(e){
      const start=drag.current;if(!start||start.pointer!==e.pointerId)return;
      if(e.type==='pointerup')moveResize(e);
      drag.current=null;setResizing(false);if(start.moved)saveFloatSize(sizeRef.current);
    }
    function resizeKeys(e){
      const step=e.shiftKey?48:16;
      const delta={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[e.key];
      if(!delta||e.altKey||e.metaKey||e.ctrlKey||drag.current)return;
      const bounds=measure();if(!bounds)return;
      e.preventDefault();applySize(resizeFloatFromCorner(bounds,...delta,bounds.available),true);
    }

    return <section ref={panel} data-dsh-adapt="off" className={'es-float'+(compact?' es-float-compact':'')+(resizing?' es-float-resizing':'')} aria-labelledby={titleId} style={{'--es-float-width':`${size.width}px`,'--es-float-height':`${size.height}px`}}>
      <style>{css}</style>
      {!compact&&<>
        <span id={resizeHelpId} className="es-float-sr">{t('拖动左上角或按方向键调整宽高，按回车恢复默认尺寸。')}</span>
        <Button className="es-float-resize" icon="resize" title={t('拖动调整大小')} aria-label={t('调整悬浮窗大小')} aria-describedby={resizeHelpId} onPointerDown={beginResize} onPointerMove={moveResize} onPointerUp={finishResize} onPointerCancel={finishResize} onLostPointerCapture={finishResize} onKeyDown={resizeKeys} onClick={e=>{if(e.detail===0)applySize(DEFAULT_FLOAT_SIZE,true);}}/>
      </>}
      <header className="es-float-header">
        <span className="es-float-mark"><Icon name="headphones" size={18}/></span>
        <div className="es-float-title">
          <h2 id={titleId}>{t('实时语音练习')}</h2>
          <div className="es-float-state">
            <span className={'es-float-state-dot'+(micOpen?' es-float-mic-on':paused?' es-float-paused':'')} aria-hidden="true"/>
            <span role="status">{status}{live && ` · ${t(textOnly?'无麦模式':micOpen?'麦克风开启':'麦克风已静音')}`}</span>
            {(live || paused || finishing) && <span className="es-float-time">{formatTime(elapsed)}</span>}
          </div>
        </div>
        <Button className="es-float-icon es-float-return" icon="back" title={t('回到英语工作台')} aria-label={t('回到英语工作台')} onClick={onReturn}/>
        {!errorText&&!onRetry&&<Button className="es-float-icon" icon={compact?'maximize':'minimize'} title={t(compact?'展开字幕':'收起字幕')} aria-label={t(compact?'展开字幕':'收起字幕')} aria-expanded={!compact} aria-controls={captionsId} onClick={()=>{if(compact)follow.current=true;setMinimized(!compact);}}/>}
        {phase==='idle'&&errorText&&!onRetry&&<Button className="es-float-icon" icon="close" title={t('关闭')} aria-label={t('关闭')} onClick={onDismiss}/>}
      </header>
      {errorText && <p className="es-float-error" role="alert">{errorText}</p>}
      {!errorText&&notice&&<p className="es-float-speaking" role="status">{notice}</p>}
      <div id={captionsId} className="es-float-captions" hidden={compact} ref={log} role="region" aria-label={t('实时字幕')} tabIndex={0} onScroll={e=>{const box=e.currentTarget;follow.current=box.scrollHeight-box.scrollTop-box.clientHeight<36;}}>
        {!visible.length?<p className="es-float-empty">{t(live?'正在等待第一句…':phase==='idle'?'没有字幕':phaseLabels[phase]||'没有字幕')}</p>:visible.map((m,i)=>{
          const self=m.role==='user';
          return <div className={'es-float-caption'+(self?' es-float-caption-self':'')} key={m.id??i}>
            <span className="es-float-speaker">{t(self?'你':'对话伙伴')}{m.final===false&&` · ${t('转写中')}`}</span>
            <p>{m.text}</p>
          </div>;
        })}
      </div>
      {!compact && live && responding && <p className="es-float-speaking">{t('正在接收回复')}</p>}
      <footer className="es-float-actions" aria-label={t('通话控制')}>
        {live && !textOnly && <Button icon={muted?'mute':'mic'} aria-pressed={muted} onClick={onMute}>{t(muted?'开启麦克风':'静音')}</Button>}
        {(live||paused) && <Button icon={paused?'play':'pause'} onClick={paused?onResume:onPause}>{t(paused?'继续练习':'暂停')}</Button>}
        {onRetry && <Button icon="back" onClick={onRetry}>{t('重试保存字幕')}</Button>}
        {(live||paused||pending||finishing) && <Button className="es-float-end" icon="stop" onClick={onEnd} disabled={finishing}>{t(finishing?'正在结束':pending?'取消连接':'结束并保存')}</Button>}
      </footer>
    </section>;
  };
}
