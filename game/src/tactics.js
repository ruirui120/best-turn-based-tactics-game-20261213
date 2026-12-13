import {x,y,at,around,distance,cells} from './islands.js'
import {skills} from './roster.js'

export const stride=u=>Math.max(0,u.move-(u.status.Slowed?2:0))
export const reach=(b,u,p=u.pos,action='attack')=>{
  const high=b.map[p]==='t' && !skills[action]?.item && !skills[action]?.warp
  return (skills[action]?.range??u.range)+(high?(u.relics.includes(11)?2:1):0)
}

// Dijkstra visits cheap ground first. A preview is the exact path committed on click.
export function routes(b,u) {
  const open=[u.pos], result=new Map([[u.pos,{cost:0,path:[u.pos]}]])
  const occupied=new Set(b.living.map(v=>v.pos))
  while(open.length){
    open.sort((a,c)=>result.get(c).cost-result.get(a).cost)
    const p=open.pop(), prev=result.get(p)
    for(const q of around(p)){
      if(occupied.has(q)) continue
      const cost=prev.cost+((b.map[q]==='~' && !u.relics.includes(4))?2:1)
      if(cost>stride(u) || cost>=(result.get(q)?.cost??Infinity)) continue
      result.set(q,{cost,path:[...prev.path,q]})
      open.push(q)
    }
  }
  return result
}

export function legalTarget(b,u,p,action='attack',from=u.pos) {
  const skill=skills[action], d=distance(from,p)
  if(!Number.isInteger(p) || p<0 || p>=cells.length || d>reach(b,u,from,action) || u.cd[action]) return false
  if(skill?.item ? !u.ally || !b.items[action] : action!=='attack' && !u.skills.includes(action)) return false
  if(skill?.shape==='line' && (!d || (x(from)!==x(p) && y(from)!==y(p)))) return false
  const target=b.unitAt(p)
  switch(skill?.aim){
    case 'empty':return !target
    case 'tile':return true
    case 'ally':return target?.ally===u.ally
    default:return !!target && target.ally!==u.ally
  }
}
export function footprint(b,u,p,action,from=u.pos){
  switch(skills[action]?.shape){
    case 'square':return cells.filter(q=>Math.abs(x(p)-x(q))<=1 && Math.abs(y(p)-y(q))<=1)
    case 'cross':return [p,...around(p)]
    case 'line':{
      const dirX=Math.sign(x(p)-x(from)),dirY=Math.sign(y(p)-y(from))
      if((dirX && dirY)||p===from) return []
      return Array.from({length:reach(b,u,from,action)},(_,i)=>at(x(from)+(i+1)*dirX,y(from)+(i+1)*dirY)).filter(q=>q>=0)
    }
    default:return [p]
  }
}
export function threatZone(b){
  const danger=new Set()
  for(const enemy of b.living.filter(u=>!u.ally)){
    const attacks=['attack',...enemy.skills.filter(k=>!enemy.cd[k])]
    for(const p of routes(b,enemy).keys()){
      for(const action of attacks){
        const r=reach(b,enemy,p,action)
        for(const t of cells){
          if(t===p || distance(p,t)>r) continue
          danger.add(t)
          if(skills[action]?.shape!=='point' && action!=='attack'){
            for(const q of footprint(b,enemy,t,action,p)) danger.add(q)
          }
        }
      }
    }
  }
  return danger
}

export function face(u,p) {
  const dx=x(p)-x(u.pos), dy=y(p)-y(u.pos)
  if (!dx && !dy) return
  u.vertical=Math.abs(dy)>Math.abs(dx)
  u.face=Math.sign(u.vertical?dy:dx)
}
export function forecast(b,u,v,action='attack',from=u.pos) {
  const info=skills[action], effects=[]
  const behind=(v.vertical?y(from)-y(v.pos):x(from)-x(v.pos))*v.face<0
  const terrain=b.map[v.pos]
  let hit=95, damage=u.power+(info?.bonus||0)
  function change(reason,n,accuracy=false){
    effects.push(reason+' '+(n<0?'−':'+')+Math.abs(n)+(accuracy?'%':''))
    if(accuracy) hit+=n
    else damage+=n
  }
  if(b.map[from]==='t') change('High ground',1)
  if(behind) change('Flank',u.relics.includes(8)?5:2)
  if(u.status.Inspired) change('Inspired',2)
  if(terrain==='c') change('Cover',-2)
  if(terrain==='r') change('Reeds',-25,true)
  if(v.status.Shielded) change('Shield',-3)
  if(v.status.Veiled) change('Smoke',-40,true)
  if(u.relics.includes(3)) change('Lens',10,true)
  if(behind) hit+=5
  damage=Math.max(1,damage)
  hit=Math.min(100,Math.max(10,hit))
  const kill=damage>=v.hp
  let counter=0
  if(!kill && !behind && !info && v.kind!=='decoy' && distance(from,v.pos)<=reach(b,v)){
    counter=Math.max(1,Math.ceil(v.power/2)-(b.map[from]==='c'?2:0)-(u.status.Shielded?3:0))
  }
  return {hit,damage,kill,counter,behind,effects}
}

// Prefer safe, short approaches that can stop on a tower or flank.
export function approach(b,u,target,moves) {
  if(legalTarget(b,u,target.pos)) return u.pos
  let best, rating=-Infinity
  for(const [p,step] of moves){
    if(!legalTarget(b,u,target.pos,'attack',p)) continue
    const f=forecast(b,u,target,'attack',p)
    const score=f.damage-f.counter-step.cost*.5-(b.map[p]==='x'?8:0)
    if(score>rating){best=p;rating=score}
  }
  return best
}
