// Drive the public battle rules without the renderer. No state changes during
// a fight other than a player's normal walk, act, and pass of the initiative.
import assert from 'node:assert/strict'
import { Battle } from '../game/src/battle.js'
import { enemyPlan } from '../game/src/opponent.js'
import { startJourney, advanceJourney, grade } from '../game/src/campaign.js'
import { cells, distance } from '../game/src/islands.js'
import { routes, legalTarget, footprint, forecast } from '../game/src/tactics.js'
import { skills } from '../game/src/roster.js'

function wardenPlan(b) {
  const u=b.active
  const goal=b.island.objective
  const seek=goal==='seize' || goal==='boss' && !b.lit
  let best={score:-Infinity}
  function consider(pos,action,target,score){
    if (score>best.score) best={pos,action,target,score}
  }
  for (const [p,step] of routes(b,u)) {
    const near=Math.min(8,...b.enemies.map(v=>distance(p,v.pos)))
    let score= -step.cost*.1 + ({c:2,r:1,t:2,x:-6}[b.map[p]]||0)
    if (seek) score+=p===b.shrine?200:-distance(p,b.shrine)*3
    if (goal==='defend') score+=p===b.shrine?125:-distance(p,b.shrine)
    consider(p,'wait',p,score-near*2)
    for (const key of ['attack',...u.skills]) {
      if (u.cd[key] || ['fold','song','heal','decoy','dash'].includes(key)) continue
      const targets=skills[key]?.aim==='tile'?cells:b.enemies.map(v=>v.pos)
      for (const q of targets) {
        if(!legalTarget(b,u,q,key,p)) continue
        const area=footprint(b,u,q,key,p)
        const affected=b.enemies.filter(v=>area.includes(v.pos))
        if(!affected.length) continue
        let value=score
        for(const v of affected) {
          const f=forecast(b,u,v,key,p)
          value+=(f.damage+(f.kill?10:0)+4*(1-v.hp/v.max))*f.hit/100-f.counter
          if(v.kind==='queen') value+=10
        }
        consider(p,key,q,value)
      }
    }
  }
  return best
}

export function simulate(c, play=wardenPlan) {
  const b=new Battle(c)
  let turns=0
  while(!b.result && b.round<30) {
    const u=b.active
    const {pos,action,target}=u.ally?play(b):enemyPlan(b)
    if(pos!==u.pos) assert.ok(b.move(pos))
    assert.ok(b.act(action,target),u.name+' '+action+' at '+target)
    b.activate()
    b.events.length=0
    const occupants=b.living.map(u=>u.pos)
    assert.equal(new Set(occupants).size,occupants.length)
    assert.ok(b.living.every(u=>u.hp<=u.max && cells.includes(u.pos)))
    turns++
  }
  assert.ok(b.result,'Battle did not finish')
  console.log(b.island.name,b.result,turns+' turns',JSON.stringify(grade(b)))
  return b
}

const c=startJourney(process.argv[2]||'41827',Number(process.argv[3]||1))
assert.equal(simulate(c,b=>({pos:b.active.pos,action:'wait'})).result,'loss')
while(c.leg<6) {
  const b=simulate(c)
  assert.equal(b.result,'win')
  if(c.leg===5){
    assert.ok(b.lit && b.enraged && b.enemies.every(u=>u.kind!=='queen'))
    break
  }
  advanceJourney(c,b)
  assert.equal(new Set(c.choices).size,3)
  const pick=[0,8,5,3,7,1,2].find(id=>c.choices.includes(id))??c.choices[0]
  assert.ok(!c.relics.includes(pick))
  c.relics.push(pick)
  c.choices=[]
}
