import {distance} from './islands.js'
import {routes,legalTarget,forecast,footprint} from './tactics.js'

// Score every legal attack from every stopping point, including splash victims.
// A wounded unit will trade a risky melee attack for a retreat into cover.
export function enemyPlan(b){
  const u=b.active, options=['attack',...u.skills.filter(k=>!u.cd[k])]
  const targets=b.living.filter(v=>v.ally)
  const weak=u.hp<=u.max*.31, defend=b.island.objective==='defend'
  let best={value:-Infinity}
  const consider=(pos,action,target,value)=>{
    if(value>best.value) best={pos,action,target,value}
  }
  for(const [p,{cost}] of routes(b,u)){
    const dist=Math.min(...targets.map(v=>distance(p,v.pos)))
    const cell=b.map[p]
    let value=(cell==='c'?3:cell==='r'?2:cell==='t'?2:cell==='x'?-9:cell==='s'?4:0)-.15*cost
    if(defend) value+=p===b.shrine?120:-distance(p,b.shrine)*2
    if(weak) value+=dist*3
    consider(p,'wait',p,value-dist*(weak?0:3))
    for(const v of targets) for(const action of options){
      if(!legalTarget(b,u,v.pos,action,p)) continue
      const area=footprint(b,u,v.pos,action,p)
      const f=forecast(b,u,v,action,p)
      let score=value+12+f.damage+6*(1-v.hp/v.max)-f.counter+(f.kill?10:0)
      if(action!=='attack') score+=3
      if(v.kind==='decoy') score+=22
      score+=6*(targets.filter(t=>area.includes(t.pos)).length-1)
      if(weak && dist<=1) score-=14
      consider(p,action,v.pos,score)
    }
  }
  return best
}
