import {sprite} from './folds.js'
import {icon} from './icons.js'
import {skills,conditions} from './roster.js'
import {land,coord} from './islands.js'
import {stride,reach,forecast,legalTarget,footprint} from './tactics.js'

export const keycap=k=>'<kbd>'+k+'</kbd>'
export const button=(id,label,cls='',info='',off=false)=>'<button data-do="'+id+'" class="'+cls+'" '+(off?'disabled':'')+' title="'+info+'">'+label+'</button>'
export const pad=n=>String(n).padStart(2,'0')
export const faceOf=u=>sprite(u.kind,'',!u.ally)
export const logo=()=>'<div class="brand"><div class="seal">'+sprite('crane')+'</div><div>Paper Cranes<small>OVER THE SALT FLATS</small></div></div>'
export function tools(seed,muted){
  return '<div class="tools">'+button('sound',icon(muted?'mute':'sound',21),'circle','Sound (M)')+
    button('help',icon('help',22),'circle','Field guide (H)')+
    '<div class="seed">SEED '+seed+'</div></div>'
}
export function meter(u,pips=false){
  return '<div class="meter '+(u.ally?'':'foe')+(pips?' pips':'')+'"><b style="width:'+u.hp/u.max*100+'%"></b></div>'
}
export function orderBar(b,muted){
  let cards=''
  b.initiative().forEach((u,i)=>{
    cards+=(i?'<i class="chevron"></i>':'')+
      button('focus-'+u.id,faceOf(u)+meter(u,true)+(i?'':'<em>NOW</em>'),'turn '+(u.ally?'':'hostile ')+(i?'':'current'),
        u.name+' • '+u.hp+'/'+u.max+' HP • Speed '+u.speed)
  })
  return '<header>'+logo()+'<div class="order"><strong>'+icon('clock',23)+'TURN<br>ORDER</strong>'+cards+'</div>'+tools(b.campaign.seed,muted)+'</header>'
}
export function missionBar(b){
  const m=b.island, boss=m.objective==='boss'
  let goal=m.goal
  if(boss){
    if(b.lit) goal='Shrine lit • Slay the Matriarch'
    if(!b.enemies.some(u=>u.kind==='queen')) goal='Light the shrine'
  }
  const title=b.enraged?icon('crown',23)+' Phase II · Enraged':(b.campaign.solo?'':pad(b.campaign.leg+1)+' / ')+m.name
  return '<div class="missionBar '+(b.enraged?'phase':'')+'"><div class="round">'+icon('sun',24)+' ROUND <b>'+pad(b.round)+(m.objective==='defend'?'/6':'')+'</b></div>'+
    '<span class="location">'+title+'</span><span class="objective">'+icon(boss?'shrine':'flag',21)+goal+'</span>'+
    '<strong>'+icon('skull',21)+b.enemies.length+' left</strong></div>'
}
export function chips(u){
  return Object.entries(u.status).map(([name,n])=>'<span class="chip '+name+'" title="'+name+' • '+conditions[name][1]+'">'+
    icon(conditions[name][0],15)+name+'<b>'+n+'</b></span>').join('')
}
export function stats(b,u){
  return '<div class="stats">'+icon('move')+' Move <b>'+stride(u)+'</b><i></i>'+icon('target')+' Range <b>'+reach(b,u)+'</b><i></i>'+
    icon('attack')+' ATK <b>'+u.power+'</b></div>'
}
export function actorCard(b,ui){
  const u=b.active, sub=ui.mode==='skills'||ui.mode==='items'
  const name=u.kind==='queen'?'Matriarch':u.name
  let commands=''
  if(!u.ally){
    commands='<div class="foeMove">'+icon('clock',30)+' Enemy turn<small>'+u.skills.map(a=>skills[a].name).join(' · ')+'</small></div>'
  }else if(sub){
    commands=(ui.mode==='skills'?u.skills:['tonic','smoke']).map((a,i)=>{
      const skill=skills[a]
      const tag=skill.item?'× '+b.items[a]:u.cd[a]?u.cd[a]+(u.cd[a]===1?' turn':' turns'):Math.max(1,skill.cooldown-Number(u.relics.includes(9)))+' CD'
      return button('pick-'+a,keycap(i+1)+icon(skill.icon,23)+skill.name+'<small>'+tag+'</small>','skillRow '+(ui.action===a?'chosen':''),skill.description,skill.item?!b.items[a]:!!u.cd[a])
    }).join('')
  }else{
    commands=[['attack','attack','Attack'],['skills','spark','Ability'],['items','flask','Item'],['wait','clock','Wait']].map(([cmd,g,label],i)=>
      button(cmd,icon(g,23)+label+keycap(i+1),'cmd '+cmd+(ui.mode===cmd?' chosen':''),label+(cmd==='wait'?' (Space)':''))
    ).join('')
  }
  return '<div class="actor panel '+(u.ally?'':'foeCard')+'">'+
    '<div class="portrait">'+faceOf(u)+'<b>'+icon(u.glyph,16)+' Lv. '+u.level+'</b></div>'+
    '<div class="heroIdentity"><div class="line"><h2 class="'+(name.length>10?'long':'')+'">'+name+'</h2>'+
    (sub?button('cancel',icon('close',17),'backSmall','Back (Esc)'):b.undo && u.ally?button('undo',icon('undo',16)+' Undo U','backSmall'):'')+'</div>'+
    '<div class="job">'+(u.ally?u.role:'Enemy • Speed '+u.speed)+'</div>'+
    '<div class="hp">'+icon('heart',16)+meter(u)+'<b>'+u.hp+' / '+u.max+'</b></div><div class="statuses">'+chips(u)+'</div></div>'+
    stats(b,u)+'<div class="commands '+(sub?'sub':'')+'">'+commands+'</div></div>'
}
function statLine(values) {
  return '<div class="values">'+values.map(([num,label,clr])=>'<div class="'+(clr||'')+'"><b>'+num+'</b>'+label+'</div>').join('')+'</div>'
}
function infoHeading(g,label,trailing=''){
  return '<div class="infoHeading">'+icon(g,21)+label+'<span>'+trailing+'</span></div>'
}

export function inspectCard(b,ui,plan){
  const u=b.active,v=b.unitAt(ui.cursor),skill=skills[ui.action],canUse=skill && legalTarget(b,u,ui.cursor,ui.action)
  let content='',cls=''
  if(v && v!==u && v.ally!==u.ally && (plan.from!==undefined || (canUse && !skill.friendly))){
    const f=forecast(b,u,v,canUse?ui.action:'attack',plan.from??u.pos)
    const effects=f.effects.length?f.effects.join('  ·  '):land[b.map[v.pos]][0]+' · No modifiers'
    content=infoHeading('target','Attack forecast',f.kill?icon('skull',16)+' Lethal':coord(v.pos))+
      '<div class="victim">'+faceOf(v)+'<strong>'+v.name+'</strong><b>'+icon('heart',14)+v.hp+'/'+v.max+'</b></div>'+
      statLine([[f.damage,'Damage','red'],[f.hit+'%','Hit','green'],[f.counter||'—','Counter']])+
      '<div class="bonuses" title="'+effects+'">'+effects+'</div>'
    cls='forecast'
  }else if(skill){
    const area=canUse?footprint(b,u,ui.cursor,ui.action):[]
    const friend=skill.friendly||skill.aim==='ally'
    const affected=b.living.filter(t=>area.includes(t.pos) && (friend===t.ally))
    const rangeFrom=skill.warp?ui.cursor:u.pos
    const attacker=skill.warp?{...u,status:{...u.status,Inspired:2}}:u
    const healing=skill.heal?skill.heal+(u.relics.includes(6)?3:0):0
    const amount=affected.reduce((sum,t)=>sum+(friend?Math.min(t.max-t.hp,healing):forecast(b,attacker,t,ui.action,rangeFrom).damage),0)
    content=infoHeading(skill.icon,skill.name,'Range '+reach(b,u,u.pos,ui.action))+
      '<p>'+skill.description+'</p><div class="skillFoot">'+(canUse?
        (skill.warp?'Dash · ':skill.summon?'Summon · ':'')+(affected.length?affected.length+' in area'+(amount?' • '+amount+(friend?' heal':' damage'):''):'Ready'):'Choose a valid tile')+
        button('cancel','Esc Back','link')+'</div>'
    cls='skillInfo'
  }else if(v && v!==u){
    content=infoHeading(v.glyph,v.ally?'Warden':'Enemy intel',coord(v.pos))+
      '<div class="victim">'+faceOf(v)+'<strong>'+v.name+'</strong><b>'+icon('heart',14)+v.hp+'/'+v.max+'</b></div>'+
      stats(b,v)+'<div class="bonuses">'+(chips(v)||v.skills.map(id=>skills[id].name).join(' · ')||'Draws attacks')+'</div>'
  }else{
    const moved=!!b.undo
    const heading=ui.mode==='attack'?'Select a target':moved?'Choose an action':'Plan your move'
    content=infoHeading(moved?'attack':'move',u.ally?heading:'Enemy moving',coord(ui.cursor))+
      '<p>'+(!u.ally?u.name+' is acting. Watch the turn order to plan your response.':
        ui.mode==='attack'?'Pick an enemy inside the red border. A flank prevents counters.':
        moved?'Choose a command above or undo your move. Wait to hold this tile.':
        'Move to a blue tile or select an enemy to preview your approach and attack.')+'</p>'+
      '<div class="skillFoot">'+(plan.path?.length>1?'Move cost '+plan.cost+' / '+stride(u):
        land[b.map[u.pos]][0]+' · '+land[b.map[u.pos]][1])+
      (moved || ui.mode!=='move'?button('cancel','Esc Back','link'):'')+'</div>'
  }
  return '<div class="inspect panel '+cls+'">'+content+'</div>'
}

export function logCard(b){
  return '<div class="log panel"><div class="logTitle">'+icon('book',21)+'Battle log'+button('log','Full log '+icon('next',15),'link')+'</div>'+
    b.log.slice(0,3).map(l=>'<div class="logline"><b class="'+l.side+'">'+icon(l.icon,16)+'</b>'+l.text+'</div>').join('')+'</div>'
}
export function boardFooter(b,ui){
  const [name,effect,g]=land[b.map[ui.cursor]]
  return '<div class="boardFooter panel"><span class="legend"><i class="mv"></i> Move <i class="atk"></i> Attack <i class="aoe"></i> Ability</span>'+
    button('danger',icon('warning',18)+' Danger zone '+keycap('D'),'danger '+(ui.danger?'enabled':''))+
    '<div class="terrainLabel">'+icon(g,22)+'<b>'+name+'</b><span>'+effect+'</span></div></div>'
}
