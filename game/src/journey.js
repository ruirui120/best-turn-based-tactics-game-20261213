import {icon} from './icons.js'
import {skills,difficulty,relics} from './roster.js'
import {route,cells,x,y} from './islands.js'
import {grade,squadFor,destination} from './campaign.js'
import {button,logo,tools,keycap,meter,pad} from './hud.js'
import {sprite,group,pen,dot} from './folds.js'
import {svg,place,star,use} from './terrain.js'
import {titleScene,islet,cloud} from './seascape.js'

export function titleMenu(c,muted,saved){
  const settings=difficulty.map((label,i)=>button('difficulty-'+i,label,'choice '+(c.difficulty===i?'on':''))).join('')
  return titleScene()+'<div class="homeTools">'+tools(c.seed,muted)+'</div>'+
    '<div class="title panel"><div class="edition">'+icon('kite',20)+' A KITE-WARDENS’ TACTICS '+icon('kite',20)+'</div>'+
    '<h1>Paper Cranes<span>over the Salt Flats</span></h1>'+
    '<div class="rule">'+icon('sun',24)+'</div>'+
    '<p>Five wardens. Six islands. One last crossing before the tide returns.</p>'+
    '<div class="setting">'+settings+'</div>'+
    (saved?button('resume',icon('map',25)+' Continue · '+route[saved.leg].name+keycap('Enter'),'primary'):'')+
    button('new',icon('flag',23)+(saved?' New campaign':' Begin campaign')+(saved?'':keycap('Enter')),saved?'secondary':'primary')+
    '<div class="pair">'+button('skirmish',icon('attack',23)+' Skirmish','secondary','Random island (S)')+
    button('daily',icon('sun',23)+' Daily tide','secondary','Daily island (D)')+'</div>'+
    '<div class="startKeys">'+keycap('←')+keycap('→')+' Difficulty '+keycap('H')+' Field guide '+keycap('M')+' Sound</div></div>'
}
function heading(c,muted,title,tag){
  return '<header>'+logo()+'<div class="menuTitle"><i></i>'+title+'<i></i></div>'+
    '<div class="progress">'+tag+'<small>'+difficulty[c.difficulty]+' · '+c.score+' points</small></div>'+tools(c.seed,muted)+'</header>'
}
const islands=[
  [119,390,'tcr'],[257,224,'rrc'],[410,373,'ctc'],[538,197,'src'],[681,373,'ttc'],[775,170,'tct']
]
function seaChart(c,n){
  let land='',nodes=''
  const line='M119 390Q100 240 257 224C389 211 285 386 410 373S404 230 538 197C695 152 517 405 681 373Q811 369 775 170'
  const trail=pen(line,'#146085',6)+pen(line,'#fff9cb',4)
  const ring=([a,b],s,color)=>'<ellipse cx="'+a+'" cy="'+b+'" rx="'+97*s+'" ry="'+49*s+'" fill="none" stroke="'+color+'" stroke-width="4" stroke-dasharray="9 6"/>'
  islands.forEach(([a,b,art],i)=>{
    const selected=i===n,cleared=i<c.leg,locked=i>c.leg
    const s=selected?1.13:i===5?.84:.8
    land+=(selected?ring([a,b],s,'#ffcf32'):'')+islet(a,b,s,art)
    if(i===5) land+=group(place(a-48,b-90,.95),use('fold-queen'))
    if(selected) land+=group(place(a-98,b-79,.77),use('fold-crane'))+star(a+69,b-60,12)
    nodes+=button('node-'+i,'<span style="left:'+a+'px;top:'+b+'px" class="pin '+(selected?'selected ':'')+(cleared?'cleared':locked?'locked':'open')+'">'+
      '<b>'+(locked?icon('lock',18):cleared?icon('check',20):icon('flag',18))+'</b>'+
      '<em>'+pad(i+1)+' '+route[i].name+'</em></span>','routeNode',route[i].goal)
  })
  return svg(1280,720,cloud(276,149,.62)+cloud(719,290,.45)+
    '<g stroke-dasharray="6 13" stroke-linecap="round">'+trail+'</g>'+land,'chart')+nodes
}
const colors={'.':'#fffae5','~':'#18c4d0',c:'#ff6a45',r:'#efb01e',t:'#e8a16d',s:'#ffce23',x:'#8c769b'}
function preview(m){
  const grid=cells.map(p=>'<rect x="'+(2+x(p)*14)+'" y="'+(2+y(p)*14)+'" width="13" height="13" rx="2" fill="'+colors[m.map[p]]+'"/>').join('')
  const units=m.enemies.map(([,p])=>[p,'#e6353d']).concat(m.squad.map(p=>[p,'#0e66e2']))
  return svg(158,116,grid+units.map(([p,color])=>dot(8+x(p)*14,8+y(p)*14,5.8,'#243752')+dot(8+x(p)*14,8+y(p)*14,4,color)).join(''),'preview')
}
function relicRow(c){
  return '<div class="relics panel"><div class="overline">'+icon('token')+'Relics carried <span>'+c.relics.length+'</span></div>'+
    '<div class="badges">'+(c.relics.length?c.relics.map(id=>button('relic-'+id,icon(relics[id][1],21)+(c.relics.length<=2?relics[id][0]:''),'trinket',relics[id][0]+' • '+relics[id][2])).join(''):'<small>Choose a relic after each crossing.</small>')+'</div></div>'
}
export function mapMenu(c,muted,n){
  const island=route[n],squad=squadFor(c)
  const rows=squad.map((u,i)=>button('hero-'+i,
    '<div class="miniPortrait">'+sprite(u.kind)+'</div>'+
    '<div class="bio"><b>'+u.name+'</b> <small>Lv. '+u.level+'</small><span>'+u.role+'</span></div>'+
    '<div class="miniHp">'+icon('heart',15)+' '+u.hp+'/'+u.max+meter(u)+'</div>'+
    '<span class="miniStat">'+icon('move')+u.move+'</span><span class="miniStat">'+icon('target')+u.range+'</span>'+icon('next',16),'rosterRow')).join('')
  return seaChart(c,n)+heading(c,muted,'The Salt Road',c.leg+' / 6 cleared')+
    '<div class="brief panel">'+preview(island)+'<div><div class="overline">Mission '+pad(n+1)+' · '+(n>c.leg?'Locked':n<c.leg?'Cleared':'Next crossing')+'</div>'+
    '<h2>'+island.name+'</h2><div class="briefGoal">'+icon('flag',18)+island.goal+'</div><p>'+island.story+'</p></div></div>'+
    '<div class="routeKeys">'+button('home',icon('prev',17)+' Title','link')+'<span>'+keycap('←')+keycap('→')+' Select mission</span>'+
    '<span>'+keycap('Enter')+' Review squad</span><span>'+keycap('H')+' Field guide</span></div>'+
    '<div class="roster"><div class="squad panel"><div class="overline">'+icon('crane',22)+'Your squad<span>5 wardens</span></div>'+rows+'</div>'+
    relicRow(c)+button(n===c.leg?'squad':'current',n===c.leg?'Review squad '+icon('next',23):'Return to mission '+pad(c.leg+1),'primary')+'</div>'
}
export function squadMenu(c,muted,selected){
  const cards=squadFor(c).map((u,i)=>
    '<div class="warden panel '+(i===selected?'selected':'')+'" data-do="hero-'+i+'">'+
    '<div class="heroSky">'+sprite(u.kind)+'<b>Lv. '+u.level+'</b></div>'+
    '<h2>'+u.name+'</h2><div class="role">'+icon(u.glyph,18)+u.role+'</div>'+
    '<div class="hp">'+icon('heart',16)+meter(u)+'<b>'+u.hp+' / '+u.max+'</b></div>'+
    '<div class="stats">'+icon('move')+u.move+icon('target')+u.range+icon('attack')+u.power+'</div>'+
    u.skills.map(key=>{
      const s=skills[key]
      return '<div class="abilityEntry"><strong>'+icon(s.icon,18)+s.name+'</strong><small>Range '+s.range+' · '+Math.max(1,s.cooldown-Number(c.relics.includes(9)))+' turn cooldown</small>'+s.description+'</div>'
    }).join('')+'</div>').join('')
  return heading(c,muted,'Ready the flock',c.solo?'Skirmish':'Mission '+pad(c.leg+1))+
    '<div class="squadCards">'+cards+'</div><div class="deploy">'+button('map',icon('prev')+(c.solo?'Title':'Map'),'secondary')+
    '<div class="deployGoal"><b>'+destination(c).name+'</b> · '+destination(c).goal+'</div>'+
    button('deploy',icon('flag',22)+' Deploy '+keycap('Enter'),'primary')+'</div>'
}
export function prizeMenu(c,n){
  return '<div class="veil"><div class="reward panel"><div class="overline">The wardens reach level '+c.level+'</div><h2>Choose a relic</h2>'+
    '<p>Everyone recovers 55% of their maximum HP. The relic travels with you for the rest of the journey.</p><div class="picks">'+
    c.choices.map((id,i)=>button('take-'+i,icon(relics[id][1],52)+'<b>'+relics[id][0]+'</b><span>'+relics[id][2]+'</span>'+keycap(i+1),'choice '+(i===n?'on':''))).join('')+'</div></div>'
}
export function results(b){
  const c=b.campaign,{score,lost,damage,rounds,rank}=grade(b)
  const win=b.result==='win',end=win && !c.solo && c.leg===5
  return '<div class="veil"><div class="result panel">'+sprite(win?'crane':'decoy')+
    '<div class="overline">'+(end?'Campaign victory':b.island.name)+'</div>'+
    '<h2>'+(end?'The tide is quiet':win?'Crossing secured':'The flock falls')+'</h2>'+
    '<p>'+(end?'The Matriarch folds into a thousand white moths. The wardens glide home above six sunlit shrines.':
      win?'The wardens take to the sky.':b.wardens.length?'The brood has occupied the shrine.':'No wardens remain on the flats.')+'</p>'+
    '<div class="values">'+[[rounds,'Rounds'],[lost,'Units lost'],[damage,'Damage'],[score,'Score']].map(([n,l])=>'<div><b>'+n+'</b>'+l+'</div>').join('')+'</div>'+
    '<div class="rank">'+icon('crown',26)+rank+(end?' · '+(score+c.score)+' total':'')+'</div>'+
    '<div class="pair">'+button('home','Title','secondary')+button('continue',(win?(end||c.solo?'Play again':'Choose relic'):'Retry')+icon('next'),'primary')+'</div></div></div>'
}
