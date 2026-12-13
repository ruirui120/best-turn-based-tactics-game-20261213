import {heroes,relics,enlist,rollSeed} from './roster.js'
import {route,skirmish} from './islands.js'

export function startJourney(seed,difficulty=1,solo=false) {
  return {seed,difficulty,solo,leg:0,level:solo?3:1,relics:[],wounds:{},score:0,choices:[]}
}
export const destination=c=>c.solo?skirmish(c.seed):route[c.leg]
export function squadFor(c) {
  return heroes.map((kind,i)=>{
    const unit=enlist(kind,destination(c).squad[i],c.level,c)
    unit.hp=Math.max(1,unit.max-(c.wounds[kind]||0))
    return unit
  })
}
export function grade(b) {
  const lost=b.units.filter(u=>u.ally && u.kind!=='decoy' && u.hp<=0).length
  const rounds=b.round, damage=b.damage
  const score=Math.max(0, Math.floor(((b.result==='win'?1000:0)+damage*4+Math.max(0,12-rounds)*50-200*lost)*(0.8+b.campaign.difficulty*.2)))
  const rank=b.result!=='win'?'Torn wing':lost===0 && rounds<=6?'Sunwing':lost<=1?'Sky keeper':'Salt walker'
  return {score,lost,rounds,damage,rank}
}
export function advanceJourney(c,b) {
  c.leg++
  c.score+=grade(b).score
  c.level++
  for (const u of b.units.filter(u=>heroes.includes(u.kind))){
    // Carry wounds rather than raw HP, so gaining max HP also heals.
    c.wounds[u.kind]=Math.max(0,u.max-u.hp-Math.ceil(u.max*.55))
  }
  const random=rollSeed(c.seed+'relic'+c.leg)
  const pool=relics.map((_,i)=>i).filter(i=>!c.relics.includes(i))
  c.choices=Array.from({length:3},()=>pool.splice(Math.floor(random()*pool.length),1)[0])
}
const slot='paper-cranes:route:v1'
export function checkpoint(c) {
  try {
    if (!c) localStorage.removeItem(slot)
    else if (!c.solo) localStorage.setItem(slot,JSON.stringify(c))
  } catch {} // A private browser can play the entire journey in memory.
}
export function resume() {
  try { return JSON.parse(localStorage.getItem(slot)) } catch { return null }
}
