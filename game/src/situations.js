// Mid-turn positions use normal battle rules and accept input immediately.
import {startJourney} from './campaign.js'
import {Battle} from './battle.js'
import {at} from './islands.js'
import {prepareTurn} from './board.js'

export function situation(name,seed) {
  const campaign=startJourney(seed)
  const boss=name==='boss', cast=name==='ability'
  campaign.leg=boss?5:cast?3:2
  campaign.level=campaign.leg+1
  campaign.relics=[0,5,9,2,4].slice(0,campaign.leg)
  campaign.score=campaign.leg*1690
  campaign.wounds={salt:6,kite:2,brine:4}
  if(name==='campaign') return {campaign}
  const b=new Battle(campaign)
  b.round=boss?5:cast?4:3
  const layout=boss?[
    [5,2,20],[4,3,11],[3,5,22],[1,3,17],[4,6,30],
    [8,3,32],[7,5,21],[6,1,18],[6,4,16],[3,2,12],[6,6,16]
  ]:cast?[
    [5,2,20],[2,2,10],[4,4,17],[2,5,22],[5,6,26],
    [9,6,24],[6,3,14],[7,4,11],[8,2,16],[7,2,9],[9,4,19]
  ]:[
    [3,4,23],[2,2,18],[1,5,19],[1,3,20],[4,6,29],
    [7,3,9],[8,1,13],[9,4,23],[8,6,17],[9,2,16],[6,5,12]
  ]
  b.units.forEach((u,i)=>{
    const [a,r,hp]=layout[i]
    u.pos=at(a,r)
    u.hp=Math.min(u.max,hp)
    u.status={}
  })
  b.active=b.units[cast?2:boss?1:0]
  const start=b.order(), i=start.indexOf(b.active)
  b.queue=start.slice(i+1)
  b.log=[]
  b.damage=boss?132:cast?94:51
  if(boss){
    b.enrage(b.units[5])
    b.active.status.Inspired=2
    b.message('Yuna restored 10 HP to Sora','heart','green')
    b.message('Round 5 begins','sun')
  }else if(cast){
    b.units[2].status={Shielded:2,Inspired:1}
    b.units[2].cd.fire=1
    b.units[6].status.Slowed=1
    b.units[0].status.Slowed=1
    b.message('Oro used Shield Fold','shield','blue')
    b.message('Reed Stalker slowed by Anchor Line','hook','blue')
    b.message('Salt Hound bit Tavi for 6','paw','red')
  }else{
    b.active.status.Inspired=1
    b.units[5].face=1
    b.units[0].cd.dash=1
    b.message('Yuna used Reed Chorus','leaf','green')
    b.message('Tavi hit Glass Scorpion for 9','bow','blue')
    b.message('Round 3 begins','sun')
  }
  b.events=[]
  const ui=prepareTurn(b,cast)
  ui.cursor=boss?at(8,3):at(7,3)
  if(boss) Object.assign(ui,{mode:'attack',action:'attack'})
  if(cast) Object.assign(ui,{mode:'skills',action:'splash'})
  return {campaign,b,ui}
}
