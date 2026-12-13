import {Battle} from './battle.js'
import {enemyPlan} from './opponent.js'
import {advanceJourney,startJourney,checkpoint,resume} from './campaign.js'
import {skills} from './roster.js'
import {x,y,at,cells,distance} from './islands.js'
import {legalTarget,routes} from './tactics.js'
import {titleMenu,mapMenu,squadMenu,prizeMenu,results} from './journey.js'
import {prepareTurn,drawBattle,drawCursor,drawCommands,planAt} from './board.js'
import {installArtwork,ocean} from './seascape.js'
import {notice,hopAlong,pause,windup,resolveEffects} from './motion.js'
import {dialog} from './guide.js'
import {situation} from './situations.js'
import * as sound from './sound.js'

const params=new URLSearchParams(location.search)
const shot=['battle','campaign','ability','boss'].includes(params.get('shot'))?params.get('shot'):null
const roll=()=>String(10000+Math.floor(Math.random()*90000))
const seed=params.get('seed')?.replace(/[^a-z0-9_-]/gi,'').slice(0,10) || (shot?'41827':roll())
const stage=document.getElementById('stage'),screen=document.getElementById('screen')
const overlay=document.getElementById('overlay'),scenery=document.getElementById('scenery')
let campaign=startJourney(seed), battle, ui, view, modal, locked=false, selection=0
let saved=shot?null:resume()
function resize(){
  const scale=Math.min(innerWidth/1280,innerHeight/720)
  stage.style.transform='scale('+scale+') translate(-50%,-50%)'
}
function save(c) {
  if(shot || c?.solo) return
  checkpoint(c)
  saved=c?structuredClone(c):null
}
function render(){
  const args=[campaign,sound.muted,selection]
  if(view==='title') screen.innerHTML=titleMenu(campaign,sound.muted,saved)
  if(view==='map') screen.innerHTML=mapMenu(...args)
  if(view==='squad') screen.innerHTML=squadMenu(...args)
  if(view==='reward') screen.innerHTML=prizeMenu(campaign,selection)
  if(view==='result') screen.innerHTML=results(battle)
  if(view==='battle') drawBattle(battle,ui,sound.muted)
}
function show(page,n=0){
  modal=null
  overlay.innerHTML=''
  document.getElementById('effects').innerHTML=''
  if(!view || (view==='title')!==(page==='title')) scenery.innerHTML=ocean(page==='title')
  if(page!=='battle' && page!=='result') battle=null
  screen.innerHTML=''
  view=page
  selection=n
  render()
}
function popup(type){
  modal=type
  overlay.innerHTML=type?dialog(type,campaign,battle):''
}
function start(mode){
  const solo=mode!=='new'
  const key=mode==='daily'?new Date().toISOString().slice(0,10).replaceAll('-',''):
    mode==='skirmish' && !params.get('seed')?roll():seed
  campaign=startJourney(key,campaign.difficulty,solo)
  save(campaign)
  show(solo?'squad':'map')
}
function deploy(){
  battle=new Battle(campaign)
  ui=prepareTurn(battle)
  show('battle')
  sound.play('turn')
}
function afterResult(){
  if(battle.result!=='win'){deploy();return}
  if(campaign.solo || campaign.leg===5){home();return}
  advanceJourney(campaign,battle)
  save(campaign)
  show('reward')
}
function takeRelic(i){
  campaign.relics.push(campaign.choices[i])
  campaign.choices=[]
  save(campaign)
  sound.play('mend')
  show('map',campaign.leg)
}
function home(){
  campaign=startJourney(seed,campaign.difficulty)
  show('title')
}

function moveCursor(p){
  if(p<0 || ui.cursor===p) return
  ui.cursor=p
  drawCursor(battle,ui)
}
function back(){
  if(ui.mode==='move' && battle.undo){
    battle.undoMove()
    ui=prepareTurn(battle,ui.danger)
    render()
  }else{
    ui.mode='move'
    ui.cursor=battle.active.pos
    ui.action=null
    drawCommands(battle,ui)
  }
}
function targetSkill(key){
  const u=battle.active
  if(u.cd[key] || battle.items[key]===0){
    notice(u.cd[key]?'Ability cooling down':'No items left','clock')
    return
  }
  ui.action=key
  const options=cells.filter(p=>legalTarget(battle,u,p,key))
  const rating=p=>{
    const v=battle.unitAt(p)
    if(!v) return 100+distance(p,u.pos)
    if(skills[key]?.friendly || skills[key]?.aim==='ally') return v.ally?v.hp/v.max:120
    return v.ally?125:v.hp
  }
  const recommended=options.sort((a,b)=>rating(a)-rating(b))[0]
  ui.cursor=recommended??u.pos
  if(!options.length) notice('No targets in range','target')
  drawCommands(battle,ui)
}
function selectAction(mode){
  const u=battle.active
  ui.mode=mode
  if(mode==='attack') return targetSkill('attack')
  const choices=mode==='items'?['tonic','smoke']:u.skills
  const available=choices.find(k=>!u.cd[k] && battle.items[k]!==0)
  if(available) return targetSkill(available)
  ui.action=null
  ui.cursor=u.pos
  notice(mode==='items'?'All supplies used':'Both abilities cooling down','clock')
  drawCommands(battle,ui)
}

async function walk(p){
  const u=battle.active
  const step=routes(battle,u).get(p)
  if(!step || battle.undo) return
  await hopAlong(u,step.path)
  battle.move(p)
  ui=prepareTurn(battle,ui.danger)
  render()
}

// Input stays locked through the entire stretch of non-player activations.
async function resolveTurn(action,target){
  locked=true
  for(;;){
    const actor=battle.active
    await windup(actor,target,action)
    if(!battle.act(action,target)){
      notice('That target is out of reach','target')
      break
    }
    await resolveEffects(battle)
    if(battle.result) break
    battle.activate()
    await resolveEffects(battle)
    if(battle.result) break
    ui=prepareTurn(battle,ui.danger)
    render()
    if(battle.active.ally){
      sound.play('turn')
      break
    }
    const enemy=battle.active, plan=enemyPlan(battle)
    notice(enemy.name+' · '+(skills[plan.action]?.name||(plan.action==='wait'?'Reposition':'Attack')),enemy.glyph,1080,'enemy')
    await pause(450)
    if(plan.pos!==enemy.pos) await walk(plan.pos)
    target=plan.target
    action=plan.action
    ui.cursor=target
    ui.action=action
    drawCursor(battle,ui)
    await pause(275)
  }
  if(battle.result){
    sound.play(battle.result)
    if(!campaign.solo && campaign.leg===5 && battle.result==='win') save(null)
    show('result')
  }
  locked=false
}

async function chooseTile(p){
  const u=battle.active, target=battle.unitAt(p)
  moveCursor(p)
  if(ui.mode!=='move'){
    if(ui.action && legalTarget(battle,u,p,ui.action)) return resolveTurn(ui.action,p)
    notice('Choose a highlighted target','target')
    return
  }
  if(target && !target.ally){
    const {from}=planAt(battle,ui)
    if(from===undefined){notice('Enemy out of reach','target');return}
    if(from===u.pos) return resolveTurn('attack',p)
    locked=true
    await walk(from)
    ui.cursor=p
    ui.action='attack'
    ui.mode='attack'
    drawCommands(battle,ui)
    locked=false
    return
  }
  if(target===u){
    notice('Choose a destination or an action','move')
    return
  }
  if(target || !ui.moves.has(p)){
    if(!target) notice(battle.undo?'Choose an action or undo':'Outside movement range','move')
    return
  }
  locked=true
  await walk(p)
  locked=false
}

function battleCommand(cmd,arg){
  if(cmd==='focus'){
    const u=battle.units[arg]
    moveCursor(u.pos)
    return
  }
  if(cmd==='danger'){
    ui.danger=!ui.danger
    drawCursor(battle,ui)
  }else if(cmd==='undo'){
    ui.mode='move'
    back()
  }else if(cmd==='cancel') back()
  else if(cmd==='wait') resolveTurn('wait',battle.active.pos)
  else if(['attack','items','skills'].includes(cmd)) selectAction(cmd)
  else if(cmd==='pick') targetSkill(arg)
}
function command(id){
  if(locked) return
  const [cmd,arg]=id.split('-'),n=Number(arg)
  if(cmd==='sound'){sound.toggle();render();return}
  sound.play('pick')
  if(cmd==='home') return home()
  if(cmd==='restart' || cmd==='log' || cmd==='help' || cmd==='relic') return popup(id)
  if(cmd==='confirm'){
    const prompt=modal
    popup(null)
    if(prompt==='overwrite') start('new')
    else if(battle) deploy()
    else home()
    return
  }
  if(cmd==='close') return popup(null)
  if(modal) return
  if(view==='battle') return battleCommand(cmd,arg)
  if(cmd==='continue') return afterResult()
  if(cmd==='difficulty'){
    campaign.difficulty=n
    render()
  }else if(cmd==='resume' && saved){
    campaign=structuredClone(saved)
    show(campaign.choices.length?'reward':'map',campaign.choices.length?0:campaign.leg)
  }else if(['new','skirmish','daily'].includes(cmd)){
    if(cmd==='new' && saved) popup('overwrite')
    else start(cmd)
  }else if(cmd==='map'){
    if(campaign.solo) home()
    else show('map',campaign.leg)
  }else if(cmd==='node'){
    if(selection===n && n===campaign.leg) show('squad')
    else {selection=n;render()}
  }else if(cmd==='current'){selection=campaign.leg;render()}
  else if(cmd==='hero' || cmd==='squad') show('squad',n||0)
  else if(cmd==='deploy') deploy()
  else if(cmd==='take') takeRelic(n)
}
function menuKeys(key){
  if(key==='escape' && view!=='reward') return command(view==='squad'?'map':'home')
  if(key==='enter' || key===' '){
    if(view==='title') return command(saved?'resume':'new')
    if(view==='map') return command(selection===campaign.leg?'squad':'current')
    if(view==='squad') return command('deploy')
    if(view==='reward') return command('take-'+selection)
    if(view==='result') return command('continue')
    return
  }
  if(view==='title' && key==='s') return command('skirmish')
  if(view==='title' && key==='d') return command('daily')
  if(view==='title' && key==='n') return command('new')
  if(view==='reward' && '123'.includes(key)) return command('take-'+(Number(key)-1))
  const direction=['arrowright','arrowdown','tab','d','s'].includes(key)?1:['arrowleft','arrowup','a','w'].includes(key)?-1:0
  if(!direction) return
  if(view==='title') return command('difficulty-'+((campaign.difficulty+direction+3)%3))
  const count=view==='map'?6:view==='squad'?5:3
  selection=(selection+direction+count)%count
  render()
}
const dirs={arrowleft:[-1,0],a:[-1,0],arrowright:[1,0],d:[1,0],arrowup:[0,-1],w:[0,-1],arrowdown:[0,1],s:[0,1]}
let tapDanger=false
function battleKeys(e,key){
  if(key==='d' && !e.repeat && !e.shiftKey){tapDanger=true;return}
  if(dirs[key]){
    tapDanger=false
    const [dx,dy]=dirs[key]
    return moveCursor(at(x(ui.cursor)+dx,y(ui.cursor)+dy))
  }
  if(key==='tab'){
    const heroes=battle.wardens, index=heroes.indexOf(battle.unitAt(ui.cursor))
    return moveCursor(heroes[(index+(e.shiftKey?-1:1)+heroes.length)%heroes.length].pos)
  }
  if(key==='enter') return chooseTile(ui.cursor)
  if(key==='escape') return command('cancel')
  if(key==='u') return command('undo')
  if(key===' ') return command('wait')
  if(key==='l') return command('log')
  if('1234'.includes(key)){
    const i=Number(key)-1
    if(i<2 && ['items','skills'].includes(ui.mode)){
      return command('pick-'+(ui.mode==='items'?['tonic','smoke']:battle.active.skills)[i])
    }
    command(['attack','skills','items','wait'][i])
  }
}
window.addEventListener('keydown',e=>{
  if(e.ctrlKey || e.altKey || e.metaKey) return
  const key=e.key.toLowerCase()
  if(key==='tab'||key===' '||key.startsWith('arrow')||key==='enter') e.preventDefault()
  if(locked || (e.repeat && !dirs[key])) return
  sound.wake()
  if(key==='m') return command('sound')
  if(modal){
    if(key==='enter') return command(['restart','overwrite'].includes(modal)?'confirm':'close')
    if(['h','?','escape','l'].includes(key)) return popup(null)
    if(modal==='log' && dirs[key]) document.querySelector('.history').scrollBy(0,dirs[key][1]*60)
    return
  }
  if(key==='h'||key==='?') return command('help')
  if(key==='r') return command('restart')
  if(view==='battle') battleKeys(e,key)
  else menuKeys(key)
})
window.addEventListener('keyup',e=>{
  if(e.key.toLowerCase()==='d'){
    if(tapDanger && view==='battle' && !modal) command('danger')
    tapDanger=false
  }
})
window.addEventListener('pointerdown',sound.wake)
stage.addEventListener('pointermove',e=>{
  if(locked || view!=='battle' || modal) return
  const cell=e.target.closest('[data-tile]')
  if(cell) moveCursor(Number(cell.dataset.tile))
})
stage.addEventListener('click',e=>{
  if(locked) return
  const button=e.target.closest('[data-do]')
  if(button && !button.disabled) return command(button.dataset.do)
  const tile=e.target.closest('[data-tile]')
  if(tile && !modal && view==='battle') return chooseTile(Number(tile.dataset.tile))
  if(!button && view==='title' && !modal) command(saved?'resume':'new')
})
stage.addEventListener('contextmenu',e=>{
  e.preventDefault()
  if(view==='battle' && !modal) command('cancel')
})
window.addEventListener('resize',resize)
resize()
installArtwork()
if(shot){
  // Hold the idle marker at its starting point until the first input.
  stage.classList.add('still')
  const animate=()=>stage.classList.remove('still')
  window.addEventListener('pointerdown',animate,{once:true})
  window.addEventListener('keydown',animate,{once:true})
  const situationState=situation(shot,seed)
  campaign=situationState.campaign
  battle=situationState.b
  ui=situationState.ui
  show(battle?'battle':'map',campaign.leg)
}else show('title')

