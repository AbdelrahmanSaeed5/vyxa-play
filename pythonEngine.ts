export const pythonFiles: Record<number,string> = {12:"secret_signal",1:"color_lab",3:"histogram_hacker",7:"morphology_rescue",5:"filter_rescue",6:"edge_hunter",8:"image_resurrection"};
const files=["common",...Object.values(pythonFiles),"runtime"];
const CDN="https://cdn.jsdelivr.net/pyodide/v0.27.7/full/";
let python:any, pending:Promise<any>|null=null, funcs:any={};
export function initPython(){
  if(python) return Promise.resolve(python);
  if(pending) return pending;
  pending=(async()=>{
    const {loadPyodide}=await import(/* @vite-ignore */ CDN+"pyodide.mjs");
    const runtime=await loadPyodide({indexURL:CDN});
    await runtime.loadPackage("numpy");
    await Promise.all(files.map(async file=>{
      const res=await fetch("/python/"+file+".py?v=secret-signal-2",{cache:"no-store"});
      if(!res.ok)throw new Error("Python module unavailable: "+file);
      runtime.FS.writeFile("/"+file+".py",await res.text());
    }));
    runtime.runPython("import sys; sys.path.insert(0, '/'); import runtime");
    for(const name of ["prepare","process","metrics","histogram","secret_prepare","secret_plane","secret_reconstruct","secret_quality","secret_inspect","secret_validate","secret_hint"])funcs[name]=runtime.runPython("runtime."+name);
    python=runtime; return runtime;
  })().catch(e=>{console.error("Python startup failed",e);pending=null;throw e;});
  return pending;
}
function call(name:string,args:any[]){
  if(!python)throw new Error("Python runtime not ready");
  const converted=args.map(a=>ArrayBuffer.isView(a)?python.toPy(new Uint8Array(a.buffer,a.byteOffset,a.byteLength)):Array.isArray(a)?python.toPy(a):a);
  try{
    const output=funcs[name](...converted);
    try{return output.toJs ? output.toJs() : output;}finally{output.destroy?.()}
  }finally{converted.forEach(a=>a?.destroy?.())}
}
export const prepareSource=(id,a,level=0)=>new Uint8ClampedArray(call("prepare",[id,a,level]));
export const processGame=(id,a,p)=>new Uint8ClampedArray(call("process",[id,a,p]));
export const metrics=(a,b)=>call("metrics",[a,b]);
export const histogram=(a)=>call("histogram",[a]);

export const secretPrepare=(a,level,caseId)=>new Uint8ClampedArray(call("secret_prepare",[a,level,caseId]));
export const secretPlane=(a,bit)=>new Uint8ClampedArray(call("secret_plane",[a,bit]));
export const secretReconstruct=(a,mask)=>new Uint8ClampedArray(call("secret_reconstruct",[a,mask]));
export const secretQuality=(a,mask)=>call("secret_quality",[a,mask]);
export const secretInspect=(a,x,y)=>call("secret_inspect",[a,x,y]);
export const secretValidate=(level,caseId,bit,answer,mask)=>call("secret_validate",[level,caseId,bit,answer,mask]);
export const secretHint=(level,caseId,n)=>call("secret_hint",[level,caseId,n]);
