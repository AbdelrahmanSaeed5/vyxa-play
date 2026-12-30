import React,{useState,useEffect,useMemo,useRef} from "react";
import {motion,useReducedMotion} from "framer-motion";
import {ArrowLeft,ScanLine,Lock,Unlock,Code2,Play,Download,Upload,Columns2,RotateCcw,Lightbulb,Check,Trophy,RefreshCw} from "lucide-react";
import {Popup,Compare,Counter,Tutor,Loading} from "./Interactive";
import {load,loadSource} from "./pixels";
import {initPython,secretPrepare,secretPlane,secretReconstruct,secretQuality,secretInspect,secretValidate,secretHint} from "./pythonEngine";
import {levels,lessons} from "./lessons";
const ID=12;
const missionNames=["Find the symbol","Decode the transmission","Reconstruct the evidence"];
const objectives=[
  "A single bit plane has been replaced with a hidden symbol. Scan the layers, read the symbol, then submit it together with the selected plane.",
  "A four-letter transmission is hidden in a low-order bit plane. Reveal it from the evidence and enter the code.",
  "You have room for only four bit planes. Keep the most significant information and reconstruct the photo at 16 possible gray levels."
];
const bits=[7,6,5,4,3,2,1,0];
function EvidenceFrame({data,title,onPoint}:any){
  const ref=useRef(null);
  useEffect(()=>{ref.current?.getContext("2d").putImageData(new ImageData(data,256,256),0,0)},[data]);
  const inspect=e=>{
    const r=e.currentTarget.getBoundingClientRect();
    onPoint?.(Math.max(0,Math.min(255,Math.floor((e.clientX-r.left)*256/r.width))),Math.max(0,Math.min(255,Math.floor((e.clientY-r.top)*256/r.height))));
  }
  return <div className="frame"><small>{title}</small><canvas ref={ref} width={256} height={256} aria-label={title} onClick={inspect} style={onPoint?{cursor:"crosshair"}:{}}/></div>
}
function exportImage(data,name){
  const canvas=document.createElement("canvas");canvas.width=canvas.height=256;
  canvas.getContext("2d").putImageData(new ImageData(data,256,256),0,0);
  const link=document.createElement("a");link.href=canvas.toDataURL();link.download=name+".png";link.click();
}
export default function SecretSignal({stats,save}){
  const quiet=useReducedMotion();
  const [level,L]=useState(stats.last?.[0]===ID?Math.min(2,stats.last[1]):0);
  const [caseId,C]=useState(0),[image,A]=useState(null),[ready,R]=useState(false),[loadError,E]=useState(""),[attempt,Q]=useState(0),[bit,B]=useState(7),[scanned,S]=useState([7]),[mask,K]=useState(15),[answer,F]=useState(""),[feedback,M]=useState(""),[kind,J]=useState(""),[hint,H]=useState(0),[win,W]=useState(0),[tutorial,T]=useState(false),[compare,V]=useState(false),[pixel,P]=useState(null);
  useEffect(()=>{
    let live=true;E("");
    Promise.all([loadSource(),initPython()]).then(([a])=>{if(live){A(a);R(true)}}).catch(()=>live&&E("Unable to start Python or load the evidence. Check your connection and retry."));
    return ()=>{live=false}
  },[attempt]);
  const source=useMemo(()=>ready&&image&&secretPrepare(image,level,caseId),[ready,image,level,caseId]);
  const result=useMemo(()=>source&&(level===2?secretReconstruct(source,mask):secretPlane(source,bit)),[source,level,mask,bit]);
  const quality=useMemo(()=>source&&level===2?secretQuality(source,mask):null,[source,level,mask]);
  const hintText=hint?secretHint(level,caseId,hint):"";
  function reset(next=level,newCase=caseId){L(next);C(newCase);B(7);S([7]);K(15);F("");M("");J("");H(0);W(0);V(false);P(null)}
  function changeLevel(next){reset(next);save({...stats,last:[ID,next]}).catch(()=>{})}
  function scan(k){B(k);S(old=>old.includes(k)?old:[...old,k]);M("");J("")}
  function toggle(k){K(old=>old^(1<<k));M("");J("")}
  async function upload(e){
    const file=e.target.files[0];e.target.value="";if(!file)return;
    if(file.size>20000000)return E("Choose an image under 20 MB.");
    const url=URL.createObjectURL(file);
    try{A(await load(url));reset();E("")}catch{E("Cannot decode this image. Try PNG or JPEG.")}finally{URL.revokeObjectURL(url)}
  }
  function check(){
    const [valid,message]=secretValidate(level,caseId,bit,answer,mask);
    M(message);J(valid?"success":"error");
    if(!valid)return;
    const key=ID+"-"+level,score=100+50*level-10*hint;
    save({...stats,last:[ID,level],scores:{...stats.scores,[key]:Math.max(stats.scores?.[key]||0,score)}}).catch(()=>{});
    W(score);
  }
  if(!result)return <main className="lab"><a href="#dashboard"><ArrowLeft size={16}/> Dashboard</a>{loadError?<section className="panel"><p role="alert">{loadError}</p><button onClick={()=>Q(attempt+1)}>Retry</button></section>:<Loading text="Preparing hidden evidence in Python"/>}</main>;
  return <main className="lab secret-lab">
    <a href="#dashboard"><ArrowLeft size={16}/> Dashboard</a>
    <div className="gamehead"><div><small className="pythonTag"><Code2 size={15}/> PYTHON · NUMPY</small><h2>Secret Signal</h2><p className="secret-subtitle">Digital forensics · Bit-plane investigation</p></div><div className="row"><button className="lessonbtn" onClick={()=>T(true)}><Play size={14} fill="currentColor"/> Video guide · 12s</button><a className="btn secondary" href="/python/secret_signal.py" download><Download size={15}/> Python source</a></div></div>
    <div className="row secret-levels">{levels.map((l,i)=><button key={l} className={i===level?"active":""} onClick={()=>changeLevel(i)}>{stats.scores?.[ID+"-"+i]?"✓ ":""}{l}</button>)}</div>
    <details><summary>How to play · Bit-plane slicing &amp; quantization</summary><p>{lessons[ID][1]} {lessons[ID][2]}</p><p>Each evidence case is generated by Python, which replaces only one bit plane. Each hint costs 10 XP. The code and image never leave this browser.</p><a href="/python/vyxa-python.zip" download>Download all Python files and study guide</a></details>
    <motion.div key={level+"-"+caseId} initial={quiet?false:{opacity:.6,y:8}} animate={{opacity:1,y:0}} className="work">
      <section className="panel evidence-panel">
        <div className="evidence-header"><div><small>CASE {String(level+1).padStart(2,"0")}{caseId===0?"A":"B"}</small><h3>{level===2?"Reconstruction workspace":"Evidence scanner"}</h3></div><span className="signal-chip"><ScanLine size={15}/> {level===2?"REBUILD":"SCAN MODE"}</span></div>
        <div className="row">
          <label className="btn secondary"><Upload size={16}/> Upload image<input type="file" accept="image/*" onChange={upload}/></label>
          <button aria-pressed={compare} onClick={()=>V(!compare)}><Columns2 size={16}/> {compare?"Side by side":"Compare & zoom"}</button>
          <button aria-label="Download extracted image" onClick={()=>exportImage(result,level===2?"reconstructed-evidence":"bit-plane-"+bit)}><Download size={16}/> Export</button>
        </div>
        {loadError&&<p role="alert">{loadError}</p>}
        {compare?<Compare a={source} b={result} left="Evidence" right={level===2?"Reconstructed":"Bit plane "+bit}/>:<div className="frames"><EvidenceFrame data={source} title="Original evidence · click to inspect" onPoint={(x,y)=>P({x,y,values:secretInspect(source,x,y)})}/><EvidenceFrame data={result} title={level===2?"Reconstructed evidence":"Extracted · Bit "+bit}/></div>}
        <div className="pixel-readout"><div><small>PIXEL INSPECTOR</small><p>{pixel?"("+pixel.x+", "+pixel.y+") · intensity "+pixel.values[0]:"Click any pixel on the evidence image."}</p></div><div className="pixel-bits">{bits.map((b,i)=><span key={b} className={level===2?(mask&(1<<b)?"selected":""):b===bit?"selected":""}><small>{b}</small><strong>{pixel?pixel.values[1][i]:"–"}</strong></span>)}</div></div>
        {level<2?<div className="scan-status"><span>{scanned.length}/8 planes inspected</span><progress max={8} value={scanned.length}/><small>Switch planes below to reveal the embedded signal.</small></div>:<div className="secret-metrics"><div><small>Retained bits</small><strong>{quality[0]}/4</strong></div><div><small>Possible levels</small><strong>{quality[1]}</strong></div><div><small>MSE</small><strong>{quality[3].toFixed(1)}</strong></div><div><small>PSNR</small><strong>{quality[4]===99?"∞":quality[4].toFixed(1)+" dB"}</strong></div></div>}
      </section>
      <aside className="panel secret-control">
        <div className="signal-chip"><Lock size={15}/> MISSION {level+1} / 3</div>
        <h3>{missionNames[level]}</h3><p>{objectives[level]}</p>
        <p className="secret-weight-label">SELECT {level===2?"BIT PLANES":"A BIT PLANE"} · 2<sup>k</sup> WEIGHT</p>
        <div className="bit-grid">{bits.map(b=>{let selected=level===2?!!(mask&(1<<b)):bit===b;return <button key={b} aria-label={"Bit "+b} aria-pressed={selected} className={selected?"bit selected":"bit"} onClick={()=>level===2?toggle(b):scan(b)}><small>{b===7?"MSB":b===0?"LSB":"BIT "+b}</small><strong>{b}</strong><span>{2**b}</span>{level<2&&scanned.includes(b)&&<i aria-hidden="true"/>}</button>})}</div>
        <div className="bit-legend"><span>Highest significance</span><span>Lowest significance</span></div>
        {level<2?<label className="secret-answer">{level===0?"Recovered symbol":"Recovered four-letter code"}<input value={answer} maxLength={level===0?1:4} placeholder={level===0?"Enter symbol":"Enter code"} autoComplete="off" spellCheck={false} onChange={e=>{F(e.target.value.toUpperCase());M("");J("")}} onKeyDown={e=>{if(e.key==="Enter")check()}}/></label>:<div className="secret-budget"><span>{quality[0]===4?"✓ Four-bit budget met":quality[0]>4?"Too many bits":"Select four planes"}</span><p>{quality[2]} levels present · lower MSE means less reconstruction error.</p></div>}
        {feedback&&<div className={"secret-feedback "+kind} role="status">{feedback}</div>}
        <div className="row actions"><button onClick={()=>reset()}><RotateCcw size={15}/> Retry</button>{level<2&&<button onClick={()=>reset(level,1-caseId)}><RefreshCw size={15}/> New case</button>}<button onClick={()=>H(Math.min(3,hint+1))}><Lightbulb size={16}/> Hint {hint}/3</button></div>
        {hintText&&<p className="secret-hint">{hintText}</p>}
        <button className="primary" onClick={check}><Unlock size={18}/> {level===2?"Verify reconstruction":"Submit decrypted signal"}</button>
        <small className="secret-xp">REWARD · {100+level*50-hint*10} XP</small>
      </aside>
    </motion.div>
    {tutorial&&<Tutor id={ID} from={level} close={()=>T(false)}/>}
    {win>0&&<Popup title="Mission complete" close={()=>W(0)}><div className="reward"><motion.div initial={quiet?false:{scale:.5,rotate:-20}} animate={{scale:1,rotate:0}}><Trophy size={52}/></motion.div><small>SECRET SIGNAL · {levels[level]}</small><h2><Counter value={win}/> XP</h2><p>{level===2?"Evidence restored · Badge earned":"Signal decrypted · Badge earned"}</p></div><p>{feedback}</p><div className="row"><button onClick={()=>reset()}>Replay</button>{level<2?<button className="primary" onClick={()=>changeLevel(level+1)}>Next mission</button>:<a className="btn primary" href="#dashboard">Dashboard</a>}</div></Popup>}
  </main>
}
