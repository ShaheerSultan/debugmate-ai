import React, {useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {PanelLeft, Search, SlidersHorizontal, Plus, MessageSquare, Sparkles, Copy, Check, ShieldCheck, Wrench, ListChecks, ChevronDown, Trash2} from 'lucide-react';
import '@fontsource/commissioner/400.css';
import '@fontsource/commissioner/500.css';
import '@fontsource/red-hat-mono/400.css';
import '@fontsource-variable/hubot-sans';
import {samples} from './samples.js';
import './style.css';

const storageKey='debugmate.recentSessions';
const languageNames={auto:'Auto-Detect',javascript:'JavaScript',python:'Python',react:'React',typescript:'TypeScript',cpp:'C++'};
function readHistory(){
  try{
    const saved=JSON.parse(localStorage.getItem(storageKey)||'[]');
    return Array.isArray(saved)?saved.filter(x=>x && typeof x.id==='string' && typeof x.trace==='string' && x.result && Array.isArray(x.result.diffLines) && Array.isArray(x.result.steps)):[];
  }catch{return [];}
}
function ageOf(time){
  const minutes=Math.max(0,Math.floor((Date.now()-time)/60000));
  return minutes<1?'now':minutes<60?`${minutes}m`:`${Math.floor(minutes/60)}h`;
}
const tone = {error:'#ff453a', warning:'#ff9f0a', success:'#30d158'};

function App(){
  const [model,setModel]=useState('Groq');
  const [history,setHistory] = useState(readHistory);
  const [session,setSession] = useState(null);
  const [trace,setTrace] = useState('');
  const [code,setCode] = useState('');
  const [sampleIndex,setSampleIndex] = useState(0);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [sidebar,setSidebar] = useState(true);
  const [editorTab,setEditorTab] = useState('trace');
  const [diagTab,setDiagTab] = useState('diff');
  const [editing,setEditing] = useState(false);
  const [context,setContext] = useState('');
  const [language,setLanguage] = useState('auto');
  const [modal,setModal] = useState('');
  const [query,setQuery] = useState('');
  const [copied,setCopied] = useState(false);
  const [notice,setNotice] = useState('');
  const record=history.find(x=>x.id===session);
  const s=record?.result;
  const saveHistory = next => {
    setHistory(next);
    try{localStorage.setItem(storageKey,JSON.stringify(next));}
    catch{setError('Could not save recent sessions to local storage.');}
  };
  const selectSession = key => {
    const next=history.find(x=>x.id===key);
    if(!next)return;
    setSession(key); setTrace(next.trace); setCode(next.code||''); setContext(next.context||''); setLanguage(next.language||'auto'); setEditorTab('trace');
    setDiagTab('diff'); setEditing(false); setModal(''); setQuery(''); setNotice(''); setError('');
  };
  const newTrace = () => {setSession(null); setTrace(''); setCode(''); setContext(''); setEditing(false); setEditorTab('trace'); setNotice(''); setError('');};
  const deleteSession = id => {
    if(!window.confirm('Delete this recent session?')) return;
    saveHistory(history.filter(item=>item.id!==id));
    if(session===id) newTrace();
  };
  const loadSample = () => {
    const sample=samples[sampleIndex];
    setSampleIndex(i=>(i+1)%samples.length);
    setSession(null); setTrace(sample.trace); setCode(sample.code); setContext(sample.context); setLanguage(sample.language);
    setEditorTab('trace'); setEditing(false); setDiagTab('diff'); setError(''); setNotice('');
  };
  const currentText=editorTab==='trace'?trace:code;
  const edit = () => setEditing(!editing);
  const updateText = value => {
    (editorTab==='trace'?setTrace:setCode)(value);
    setSession(null); setError('');
  };
  const copy = async () => {
    if(!s?.copyCode) {setNotice('No fix available for this session.');return;}
    try {await navigator.clipboard.writeText(s.copyCode);setCopied(true);setTimeout(()=>setCopied(false),1800);}
    catch {setNotice('Clipboard unavailable in this browser.');}
  };
  const analyze = async () => {
    setError('');
    if(!trace.trim()){setError('Paste your console error or stack trace first.');return;}
    setBusy(true);
    try{
      const response=await fetch('/api/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({trace,code,context,language})});
      const data=await response.json();
      if(!response.ok)throw new Error(data.error||'Analysis failed. Please try again.');
      const id=crypto.randomUUID();
      const entry={id,trace,code,context,language,createdAt:Date.now(),result:data.result,model:data.model};
      saveHistory([entry,...history].slice(0,100));
      setSession(id); setEditing(false); setDiagTab('diff');
    }catch(err){setError(err.message==='Failed to fetch'?'Could not reach the analysis server. Please try again.':err.message||'Analysis failed.');}
    finally{setBusy(false);}
  };
  useEffect(()=>{
    fetch('/api/model').then(r=>r.ok?r.json():null).then(data=>{if(data?.model)setModel(data.model);}).catch(()=>{});
    const keydown=e=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setModal('palette');setQuery('');} if(e.key==='Escape')setModal('');};
    window.addEventListener('keydown',keydown);return()=>window.removeEventListener('keydown',keydown);
  },[]);
  const openPalette=()=>{setQuery('');setModal('palette');};
  const lines=currentText.split('\n').map((text,i)=>({num:i+1,text,type:editorTab==='trace'&&i===0?'error-head':'normal'}));
  return <div className="app">
    <header className="top">
      <div className="brand-group">
        <button className="icon plain" aria-label="Toggle history sidebar" aria-expanded={sidebar} onClick={()=>setSidebar(!sidebar)}><PanelLeft size={16}/></button>
        <span className="logo" aria-hidden="true"><img src="/assets/debugmate-logo.png" width="22" height="22" alt=""/></span>
        <strong>DebugMate AI</strong>
        <button className="jump" onClick={openPalette}><Search size={14}/><span>Jump to trace or command...</span><kbd>⌘K</kbd></button>
      </div>
      <div className="controls">
        <span className="model"><i/>{model}</span>
        <label className="select"><select aria-label="Language" value={language} onChange={e=>{setLanguage(e.target.value);setNotice('Language selection updated.');}}>
          {['Auto-Detect','JavaScript','Python','React','TypeScript','C++'].map((v,i)=><option key={v} value={['auto','javascript','python','react','typescript','cpp'][i]}>{v}</option>)}
        </select><ChevronDown size={14}/></label>
        <button onClick={loadSample}>Sample Error</button>
        <button className="icon" aria-label="Workspace settings" onClick={()=>setModal('settings')}><SlidersHorizontal size={15}/></button>
      </div>
    </header>
    <div className="shell">
      {sidebar&&<aside className="sidebar">
        <div><button className="new" onClick={newTrace}><Plus size={14}/> New Trace</button>
        <div className="recent">Recent Sessions</div>
        {!history.length&&<div className="recent">No recent traces yet</div>}
        {history.map(item=><div className="session-row" key={item.id}><button className={'session '+(session===item.id?'selected':'')} onClick={()=>selectSession(item.id)}>
          <i style={{background:tone[item.result.severity==='High Severity'?'error':item.result.severity==='Medium Severity'?'warning':'success']}}/>
          <span className="session-body"><span className="session-title"><span>{item.result.headline}</span><small>{ageOf(item.createdAt)}</small></span><span className="detail">{item.result.filename} • {languageNames[item.language]||'Auto-Detect'}</span></span>
        </button><button className="icon session-delete" aria-label={'Delete session: '+item.result.headline} title="Delete session" onClick={()=>deleteSession(item.id)}><Trash2 size={14}/></button></div>)}</div>
        <div className="side-footer"><span>{history.length} traces cached</span><span>v2.4</span></div>
      </aside>}
      <main className="stage">
        <section className="editor" aria-label="IDE Editor Panel">
          <div className="editor-bar">
            <div className="tabs">{[['trace','Error Trace'],['code','Broken Code']].map(([k,label])=><button key={k} className={editorTab===k?'active':''} onClick={()=>{setEditorTab(k);setEditing(false);}}>{label}</button>)}</div>
            <div className="bar-right"><span className="pill">{languageNames[language]||'Auto-Detect'}</span><button className="text-btn" onClick={edit}>{editing?'Done':'Edit'}</button></div>
          </div>
          <div className="viewer">
            {editing||!s?<textarea aria-label={editorTab==='trace'?'Trace editor':'Code editor'} value={currentText} onChange={e=>updateText(e.target.value)} placeholder={editorTab==='trace'?'Paste your console error or stack trace...':'Paste your broken code...'}/>:
              <div className="code-lines">{lines.map((l,i)=><div key={i} className={'code-row '+l.type}><span className="number">{l.num}</span><span className="code-text">{l.text||' '}</span></div>)}</div>}
          </div>
          <div className="context"><MessageSquare size={15}/><input aria-label="Execution context" placeholder="What were you trying to do?" value={context} onChange={e=>setContext(e.target.value)}/></div>
          <div className="editor-footer"><span>Line 1 Col 1 <span className="encoding">UTF-8</span></span><button className="analyze" onClick={analyze} disabled={busy}><Sparkles size={16}/> {busy?'Analyzing…':'Analyze Error'}</button></div>
        </section>
        <section className="diagnosis" aria-label="AI Diagnosis Panel">
          <div className="diagnosis-head">
            {s&&<div className="metadata"><div className="badges"><span className={'severity '+(s.severity==='High Severity'?'error':s.severity==='Medium Severity'?'warning':'success')}>{s.severity}</span><span className="confidence">AI analysis</span></div><span className="file-ref">{s.fileRef}</span></div>}
            <h1>{s?s.headline:'Ready to analyze — paste an error or click Sample Error to test'}</h1>
          </div>
          <div className="diag-bar"><div className="seg">{[['root','Root Cause'],['diff','Diff Fix'],['steps','Steps']].map(([k,label])=><button key={k} className={diagTab===k?'active':''} onClick={()=>setDiagTab(k)}>{label}</button>)}</div>
            <button className="copy" onClick={copy}>{copied?<Check size={14}/>:<Copy size={14}/>} {copied?'Copied':'Copy Fix'}</button></div>
          <div className="diagnosis-content">
            {error&&<p className="muted" role="alert">{error}</p>}
            {!s?null:diagTab==='diff'?<div className="diff-panel"><p>{s.diffSummary}</p>
              <div className="diff-box"><div className="diff-head"><span>{s.filename}</span><span><b>-{s.diffLines.filter(l=>l.kind==='del').length}</b> <em>+{s.diffLines.filter(l=>l.kind==='add').length}</em></span></div>
              <div className="diff-lines">{s.diffLines.map((l,i)=><div key={i} className={'diff-row '+l.kind}><span className="diff-num">{l.num}</span><span className="sign">{l.kind==='add'?'+':l.kind==='del'?'-':' '}</span><span className="diff-text">{l.text}</span></div>)}</div></div>
            </div>:diagTab==='root'?<div className="detail-panel"><div className="card"><h2><Wrench size={15}/> Why It Broke</h2><p>{s.rootCause}</p></div><div className="card"><span>Failing Expression</span><code>{s.failingExpr}</code></div></div>:
              <div className="card"><h2><ListChecks size={15}/> Actionable Resolution</h2><ol>{s.steps.map(t=><li key={t}>{t}</li>)}</ol></div>}
            {s&&<aside className="tip"><ShieldCheck size={16}/><div><h2>Prevention Tip</h2><p>{s.tip}</p></div></aside>}
          </div>
        </section>
      </main>
    </div>
    {notice&&<button className="notice" onClick={()=>setNotice('')}>{notice} ×</button>}
    {modal&&<div className="overlay" onMouseDown={()=>setModal('')}><div className="dialog" role="dialog" aria-modal="true" aria-label={modal} onMouseDown={e=>e.stopPropagation()}>
      <div className="dialog-head">{modal==='palette'?<><Search size={16}/><input autoFocus placeholder="Type a command or jump to trace..." value={query} onChange={e=>setQuery(e.target.value)}/></>:<strong>{modal==='samples'?'Sample Error':'Workspace settings'}</strong>}<button className="text-btn" onClick={()=>setModal('')}>ESC</button></div>
      {modal==='settings'?<div className="dialog-items"><button onClick={()=>setSidebar(!sidebar)}>{sidebar?'Hide':'Show'} history sidebar</button><button onClick={()=>setModal('')}>Done</button></div>:
        <div className="dialog-items">{history.filter(item=>item.result.headline.toLowerCase().includes(query.toLowerCase())).map(item=><button key={item.id} onClick={()=>selectSession(item.id)}>{item.result.headline}<small>Session</small></button>)}
        {modal==='palette'&&'copy fixed code'.includes(query.toLowerCase())&&<button onClick={()=>{copy();setModal('');}}>Copy Fixed Code to Clipboard<small>Action</small></button>}</div>}
    </div></div>}
  </div>;
}
createRoot(document.getElementById('root')).render(<App/>);
