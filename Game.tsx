import { load, loadSource } from "./pixels";
import { Popup, Compare, Counter, Tutor, Loading } from "./Interactive";
import { motion, useReducedMotion } from "framer-motion";
import { Play, Columns2, Trophy, Upload, RotateCcw, Lightbulb, ArrowLeft, Check, Download, Code2 } from "lucide-react";
import React, { useState as state, useEffect, useMemo, useRef } from "react";
import { titles,topics,lessons,initial,targets,levels,controls,tasks } from "./lessons";
import { initPython,processGame,prepareSource,pythonFiles,metrics,histogram } from "./pythonEngine";
import { chapterData } from "./chapters";
function Frame({data,title,...attrs}:any){
  const ref=useRef(null);
  useEffect(()=>{ref.current.getContext("2d").putImageData(new ImageData(data,256,256),0,0)},[data]);
  return <div className="frame"><small>{title}</small><canvas ref={ref} width="256" height="256" aria-label={title} {...attrs}/></div>
}
function Chart({data}){
  const bins=useMemo(()=>histogram(data),[data]);
  return <div className="chart" aria-label="Intensity histogram">{bins.map((n,i)=><i key={i} title={n+" pixels"} style={{height:100*Math.sqrt(n/Math.max(1,...bins))+"%"}}/>)}</div>
}
export default function Game({id,stats,save}){
  const quiet=useReducedMotion();
  const [level,L]=state(stats.last?.[0]===id?Math.min(2,stats.last[1]):0),[p,P]=state(initial[id]),[a,A]=state(null),[ready,R]=state(false),[error,E]=state(""),[retry,Q]=state(0),[view,mode]=state("pair"),[before,V]=state(false),[tutorial,show]=state(false),[hint,H]=state(0),[won,W]=state(0),[note,M]=state(""),[inspect,I]=state(""),[other,O]=state(null),[checked,SC]=state(false);
  const goal=targets[id][level],key=id+"-"+level;
  useEffect(()=>{
    let active=true;E("");
    Promise.all([loadSource(),initPython()]).then(([x])=>{if(active){A(x);R(true)}}).catch(()=>active&&E("Python engine could not start. Check your internet connection and retry."));
    return ()=>{active=false};
  },[retry]);
  function reset(l=level){L(l);P(initial[id]);H(0);W(0);M("");V(false);I("");mode("pair");O(null);SC(false)}
  async function upload(e){
    const file=e.target.files[0];if(!file)return;e.target.value="";
    if(file.size>20000000)return E("Choose an image under 20 MB.");
    const url=URL.createObjectURL(file);
    try{A(await load(url));reset();E("")}catch{E("Cannot decode this image. Try PNG or JPEG.")}finally{URL.revokeObjectURL(url)}
  }
  const source=useMemo(()=>ready&&a&&prepareSource(id,a,level),[id,a,ready,level]);
  const target=useMemo(()=>source&&processGame(id,source,goal),[source,id,level]);
  const my=useMemo(()=>source&&processGame(id,source,p),[source,id,p]);
  const example=useMemo(()=>source&&processGame(id,source,chapterData[id][0][1]),[source,id]);
  const quality=useMemo(()=>id===5&&my&&metrics(a,my),[my,a,id]);
  if(!my)return <main className="lab"><a href="#dashboard"><ArrowLeft size={16}/> Dashboard</a>{error?<div className="panel"><p role="alert">{error}</p><button onClick={()=>Q(retry+1)}>Retry Python startup</button></div>:<Loading text="Loading Python and NumPy (first visit may take a moment)"/>}</main>;
  const options=controls[id].map(c=>c[0]),wrong=goal.findIndex((g,i)=>g!==p[i]);
  let diff=0;for(let i=0;i<my.length;i++)diff+=Math.abs(my[i]-target[i]);
  const match=100*(1-diff/(255*256*256*3));
  const matches=options.filter((_,j)=>p[j]===goal[j]).length,stage=wrong<0&&!diff?2:matches>0?1:0;
  function check(){SC(true);
    // 96% similarity or above completes the mission; exact settings not required.
    if(match<96)return M("Not complete yet — reach at least 96% similarity (you are at "+match.toFixed(1)+"%). "+(wrong<0?"Compare the result again.":(typeof goal[wrong]==="number"&&!Array.isArray(controls[id][wrong][1])?(p[wrong]<goal[wrong]?"Increase ":"Decrease "):"Change ")+options[wrong]+". "+tasks[id][level]));
    const score=100+level*50-hint*10;save({...stats,last:[id,level],scores:{...stats.scores,[key]:Math.max(stats.scores?.[key]||0,score)}}).catch(()=>{});W(score)
  }
  function point(e){const r=e.currentTarget.getBoundingClientRect(),x=Math.max(0,Math.min(255,Math.floor(256*(e.clientX-r.left)/Math.max(1,r.width)))),y=Math.max(0,Math.min(255,Math.floor(256*(e.clientY-r.top)/Math.max(1,r.height)))),i=4*(y*256+x);I("("+x+", "+y+") RGB "+(before?source:my).slice(i,i+3).join(" · "))}
  function update(index,value){P(p.map((x,j)=>j===index?value:x));V(false);I("");M("");SC(false)}
  return <main className="lab">
    <a href="#dashboard"><ArrowLeft size={16}/> Dashboard</a>
    <div className="gamehead"><div><small className="pythonTag"><Code2 size={15}/> PYTHON · NUMPY</small><h2>{titles[id]}</h2></div><div className="row"><button className="lessonbtn" onClick={()=>show(true)}><Play size={14} fill="currentColor"/> Video guide · 12s</button><a className="btn secondary" href={"/python/"+pythonFiles[id]+".py"} download><Download size={15}/> Python source</a></div></div>
    {tutorial&&<Tutor id={id} from={hint?level:0} close={()=>show(false)} apply={settings=>{P(settings);V(false);I("");M("Guide settings applied.");SC(false)}}/>}
    <div className="row">{levels.map((l,i)=><button key={l} className={i===level?"active":""} onClick={()=>{reset(i);save({...stats,last:[id,i]}).catch(()=>{})}}>{stats.scores?.[id+"-"+i]?"✓ ":""}{l}</button>)}</div>
    <details><summary>How to play · {topics[id]}</summary><p>{lessons[id][1]} {lessons[id][2]}</p><div className="frames tutorial"><Frame data={source} title="Source"/><Frame data={example} title={chapterData[id][0][2]}/></div><p>Each hint costs 10 XP. Images are center-cropped to 256 × 256. All effects are computed in Python in your browser.</p><a href="/python/vyxa-python.zip" download>Download all Python files and study guide</a></details>
    <motion.div key={level} initial={quiet?false:{opacity:.45,y:10}} animate={{opacity:1,y:0}} className="work">
      <section className="panel">
        <div className="row">
          <label className="btn secondary"><Upload size={16}/> Upload image<input type="file" accept="image/*" onChange={upload}/></label>
          <button aria-pressed={view==="split"} onClick={()=>{mode(view==="split"?"pair":"split");V(false);I("")}}><Columns2 size={16}/> {view==="split"?"Side by side":"Compare & zoom"}</button>
          <button onClick={()=>{mode("pair");V(!before);I("")}}>{before?"Show result":"View original"}</button>
          <button aria-label="Download result" onClick={()=>{const c=document.createElement("canvas");c.width=c.height=256;c.getContext("2d").putImageData(new ImageData(my,256,256),0,0);const link=document.createElement("a");link.download=pythonFiles[id]+".png";link.href=c.toDataURL();link.click()}}><Download size={16}/></button>
        </div>
        {error&&<p role="alert">{error}</p>}
        {view==="split"?<Inspector source={source} my={my} target={other||target} pinned={!!other}/>:<div className="frames"><Frame data={before?source:my} title={before?"Original":"Your result"} onPointerMove={point}/><Frame data={other||target} title={other?"Saved edge map":"Target"}/></div>}
        {id===3&&<div className="frames"><Chart data={my}/><Chart data={target}/></div>}
        {quality&&<div className="row"><span>MSE {quality[0].toFixed(1)}</span><span>PSNR {quality[1].toFixed(2)} dB</span><span>Global SSIM {quality[2].toFixed(3)}</span></div>}
        {view==="pair"&&<p>{inspect||"Inspect a pixel by pointing at the image."}</p>}
        {id===6&&<button onClick={()=>O(other?null:my)}>{other?"Return to target":"Pin map for comparison"}</button>}
        {checked?<><small>Pixel similarity · {diff?Math.min(99.99,match).toFixed(2):100}%</small><progress max="100" value={match}/></>:<small>Pixel similarity · hidden until you check</small>}
      </section>
      <aside className="panel">
        <div className="miniresult"><Frame data={my} title="Result"/><Frame data={target} title="Target"/><span>{checked?(diff?Math.min(99.9,match):100).toFixed(1)+"%":"?"}</span></div>
        <small>Mission 0{level+1} / 03 · {100+level*50-hint*10} XP</small>
        <div className="stepsBar">{["Tune controls","Match target","Check result"].map((s,i)=><span key={s} className={i<=stage?"lit":""}><b>{i<stage?"✓":i+1}</b>{s}</span>)}</div>
        <h3>{lessons[id][0]}</h3><p>{tasks[id][level]} Reach at least 96% similarity to complete the mission.</p>
        {checked?<div className="meter"><motion.i animate={{width:match+"%"}} transition={{duration:quiet?0:.18}}/><span>{diff?Math.min(99.9,match).toFixed(1):100}% similar</span></div>:<div className="meter"><span>Similarity hidden — click Check result</span></div>}
        <div className="live" role="status">{stage===2?"Ready to check. Image and settings match.":matches+" / "+goal.length+" settings matched"}</div>
        {controls[id].map(([name,min,max],i)=><label className="setting" key={name}>{name}{Array.isArray(min)?<select value={p[i]} onChange={e=>update(i,min[e.target.selectedIndex])}>{min.map(x=><option key={x}>{x}</option>)}</select>:min===undefined?<input type="checkbox" checked={!!p[i]} onChange={e=>update(i,e.target.checked)}/>:<><strong>{p[i]}</strong><input type="range" min={min} max={max} value={p[i]} onChange={e=>update(i,+e.target.value)}/></>}</label>)}
        {id===7&&<div className="row"><div className="stencil" style={{gridTemplateColumns:"repeat("+p[2]+",1fr)"}}>{Array.from({length:p[2]*p[2]},(_,i)=>{const r=p[2]>>1,x=i%p[2]-r,y=Math.floor(i/p[2])-r;return <i key={i} className={p[1]==="Square"||p[1]==="Cross"&&(x===0||y===0)||p[1]==="Disk"&&x*x+y*y<=r*r?"lit":""}/>})}</div><span>{p[2]} × {p[2]} {p[1]}</span></div>}
        <div className="row actions"><button onClick={()=>reset()}><RotateCcw size={15}/> Retry</button><button onClick={()=>H(Math.min(3,hint+1))}><Lightbulb size={16}/> Hint {hint}/3</button></div>
        {hint>0&&<p>{hint===1?lessons[id][2]:hint===2&&wrong>=0?options[wrong]+" → "+goal[wrong]:goal.map((g,i)=>options[i]+" "+g).join(" · ")}</p>}
        {hint>0&&<button onClick={()=>show(true)}>Watch example</button>}
        <p role="status">{note}</p><button className="primary" onClick={check}><Check/> Check result</button>
      </aside>
    </motion.div>
    {won>0&&<Popup title="Mission complete" close={()=>W(0)}><div className="reward"><motion.div initial={quiet?false:{scale:.4,rotate:-25}} animate={{scale:1,rotate:0}}><Trophy size={52}/></motion.div><small>{titles[id]} · {levels[level]}</small><h2><Counter value={won}/> XP</h2><p>{diff?Math.min(99.9,match).toFixed(1)+"% similar":"Exact match"} · Badge earned</p></div><p>{lessons[id][1]}</p><div className="row"><button onClick={()=>reset()}>Replay</button>{level<2?<button className="primary" onClick={()=>{reset(level+1);save({...stats,last:[id,level+1]}).catch(()=>{})}}>Next mission</button>:<a className="primary btn" href="#dashboard">Dashboard</a>}</div></Popup>}
  </main>
}
function Inspector({source,my,target,pinned}){const [goal,set]=state(false);return <div className="inspector"><div className="row"><button aria-pressed={!goal} onClick={()=>set(false)}>Original</button><button aria-pressed={goal} onClick={()=>set(true)}>{pinned?"Pinned map":"Target"}</button><span>vs. your result</span></div><Compare a={goal?target:source} b={my} left={goal?(pinned?"Pinned":"Target"):"Original"} right="Result"/></div>}
