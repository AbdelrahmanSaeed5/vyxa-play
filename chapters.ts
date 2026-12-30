import {targets,tasks,lessons,controls} from "./lessons";
export const chapterData=targets.map((levels,id)=>levels.map((settings,j)=>[
  ["Technique","Experiment","Challenge"][j],settings,
  settings.map((x,k)=>typeof x==="boolean"?(x?controls[id][k][0]:""): String(x)).filter(Boolean).join(" · "),
  tasks[id][j]+" "+lessons[id][2]
]));
