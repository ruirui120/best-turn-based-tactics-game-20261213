import {enlist,rollSeed,skills} from './roster.js'
import {destination,squadFor} from './campaign.js'
import {at,cells,distance,x,y} from './islands.js'
import {face,forecast,footprint,legalTarget,routes} from './tactics.js'

const bySpeed=(a,b)=>b.speed-a.speed || a.id-b.id

export class Battle {
  constructor(campaign){
    this.campaign=campaign
    this.island=destination(campaign)
    this.map=this.island.map
    this.shrine=this.map.indexOf('s')
    this.rng=rollSeed(campaign.seed+'fight'+campaign.leg)
    this.units=squadFor(campaign).map((u,id)=>({...u,id}))
    for(const [kind,p] of this.island.enemies) this.spawn(kind,p)
    this.round=1
    this.damage=0
    this.items={tonic:campaign.relics.includes(6)?5:3,smoke:2}
    this.log=[]
    this.events=[]
    this.queue=this.order()
    this.message(this.island.goal,'flag')
    this.message('Round 1 begins','sun')
    this.activate()
  }
  get living(){return this.units.filter(u=>u.hp>0)}
  get enemies(){return this.living.filter(u=>!u.ally)}
  get wardens(){return this.living.filter(u=>u.ally && u.kind!=='decoy')}
  unitAt(p){return this.units.find(u=>u.hp>0 && u.pos===p)}
  message(text,icon='attack',side=''){this.log.unshift({text,icon,side});this.log.length=Math.min(this.log.length,80)}
  spawn(kind,near) {
    const pos=cells.filter(p=>!this.unitAt(p)).sort((a,b)=>distance(a,near)-distance(b,near))[0]
    if(pos===undefined) return
    const u=enlist(kind,pos,this.campaign.level,this.campaign)
    u.id=this.units.length
    if(kind==='decoy') u.expires=this.round+2
    this.units.push(u)
    return u
  }
  order(){return this.living.filter(u=>u.speed>0).sort(bySpeed)}
  initiative(count=10){
    const list=[this.active,...this.queue].filter(u=>u?.hp>0)
    const next=this.order()
    while(list.length<count && next.length) list.push(...next)
    return list.slice(0,count)
  }
  activate() {
    this.undo=null
    while(!this.result){
      this.queue=this.queue.filter(u=>u.hp>0)
      if(!this.queue.length) this.nextRound()
      if(this.result) return
      const u=this.active=this.queue.shift()
      for(const key of u.skills) if(u.cd[key]) u.cd[key]--
      if(u.status.Poison) this.hurt(u,2,'Poison')
      if(u.status.Burning && u.hp) this.hurt(u,3,'Burning')
      if(u.hp && u.relics.includes(10)) this.heal(u,2)
      this.checkEnd()
      if(u.hp) return
    }
  }
  nextRound(){
    if(this.island.objective==='defend' && this.round>=6){
      this.result='win'
      return
    }
    this.round++
    for (const u of this.living) if(u.expires===this.round) u.hp=0
    if(this.island.objective==='defend' && [3,5].includes(this.round)){
      this.spawn('hound',at(10,2))
      this.spawn(this.round===3?'stalker':'scorpion',at(0,5))
      this.message('The tide brings reinforcements','flag','red')
    }
    this.queue=this.order()
    this.message('Round '+this.round+' begins','sun')
  }
  move(p){
    const u=this.active
    if(this.undo || p===u.pos || !routes(this,u).has(p)) return false
    this.undo={pos:u.pos,face:u.face,vertical:u.vertical}
    face(u,p)
    u.pos=p
    return true
  }
  undoMove(){
    if(!this.undo) return
    Object.assign(this.active,this.undo)
    this.undo=null
  }
  hurt(target,n,reason){
    const amount=Math.min(target.hp,n)
    target.hp-=amount
    if(!target.ally) this.damage+=amount
    this.events.push({target,label:'−'+amount,type:'harm'})
    this.message(reason+' • '+target.name+' −'+amount,'attack',target.ally?'red':'blue')
    if(!target.hp){
      this.message(target.name+' fell','crack',target.ally?'red':'blue')
    } else if(target.kind==='queen' && !this.enraged && target.hp<=target.max/2){
      this.enrage(target)
    }
  }
  enrage(queen){
    this.enraged=true
    queen.power+=2
    queen.move++
    this.spawn('moth',at(9,1))
    this.spawn('moth',at(9,6))
    this.message('Matriarch enraged • two moths join','crown','red')
    this.events.push({target:queen,type:'phase',label:'Enraged!'})
  }
  heal(u,amount){
    const gain=Math.min(u.max-u.hp,amount)
    if(!gain) return
    u.hp+=gain
    this.events.push({target:u,label:'+'+gain,type:'mend'})
    this.message(u.name+' recovered '+gain+' HP','heart','green')
  }
  apply(u,status){
    u.status[status]=2+Number(u===this.active)
    this.events.push({target:u,label:status,type:'state'})
  }
  displace(u,v,push){
    const dx=x(v.pos)-x(u.pos), dy=y(v.pos)-y(u.pos)
    const horizontal=Math.abs(dx)>=Math.abs(dy), step=Math.sign(push)
    for(let i=0;i<Math.abs(push);i++){
      const p=at(x(v.pos)+(horizontal?Math.sign(dx)*step:0),y(v.pos)+(horizontal?0:Math.sign(dy)*step))
      if(p<0 || this.unitAt(p)) break
      v.pos=p
      if(this.map[p]==='x'){this.hurt(v,3,'Glass');break}
    }
  }
  strike(u,v,action){
    const skill=skills[action]
    const f=forecast(this,u,v,action)
    if(this.rng()*100>=f.hit){
      const why=v.status.Veiled?'smoke':this.map[v.pos]==='r'?'reeds':'evasion'
      this.message(v.name+' evaded • '+why+' ('+f.hit+'%)','wind')
      this.events.push({target:v,label:'Miss',type:'miss'})
      return
    }
    this.hurt(v,f.damage,skill?.name || (f.behind?'Flank':u.name))
    if(!v.hp) return
    if(skill?.status) this.apply(v,skill.status)
    if(skill?.push) this.displace(u,v,skill.push)
    if(f.counter){
      face(v,u.pos)
      this.hurt(u,f.counter,'Counter')
    }
  }
  act(action,p=this.active.pos){
    const u=this.active, skill=skills[action]
    if(this.result || !u.hp) return false
    if(action==='wait') this.message(u.name+' held position','clock')
    else {
      if(!legalTarget(this,u,p,action)) return false
      if(skill?.item) this.items[action]--
      else if(skill) u.cd[action]=Math.max(1,skill.cooldown-Number(u.relics.includes(9)))+1
      const area=footprint(this,u,p,action)
      face(u,p)
      if(skill?.summon){
        this.spawn('decoy',p)
        this.message('Tavi folded a decoy','crane','blue')
      }
      if(skill?.warp){
        u.pos=p
        this.apply(u,'Inspired')
      }
      const targets=this.living.filter(v=>area.includes(v.pos))
      for(const v of targets){
        if(skill?.friendly || skill?.aim==='ally'){
          if(v.ally!==u.ally) continue
          if(skill.heal) this.heal(v,skill.heal+(u.relics.includes(6)?3:0))
          if(skill.shape==='point'){
            for(const bad of ['Poison','Slowed','Burning']) delete v.status[bad]
          }
          if(skill.status) this.apply(v,skill.status)
        } else if(u.ally!==v.ally) this.strike(u,v,action)
      }
      if(skill?.friendly) this.message(u.name+' used '+skill.name,skill.icon,'blue')
    }
    this.undo=null
    this.endTurn(u)
    return true
  }
  endTurn(u) {
    for(const key in u.status) if(--u.status[key]<=0) delete u.status[key]
    if(u.hp && this.map[u.pos]==='x') this.hurt(u,3,'Glass')
    if(u.hp && u.pos===this.shrine){
      this.heal(u,4)
      if(u.ally && !this.lit){
        this.lit=true
        this.message('Sun shrine lit','shrine','green')
      }
      if(!u.ally && this.island.objective==='defend') this.result='loss'
    }
    this.checkEnd()
  }
  checkEnd(){
    if(this.result) return
    if(!this.wardens.length) {this.result='loss';return}
    const goal=this.island.objective
    if((goal==='rout' && !this.enemies.length) || (goal==='seize' && this.lit) ||
      (goal==='boss' && this.lit && !this.enemies.some(u=>u.kind==='queen'))) this.result='win'
  }
}
