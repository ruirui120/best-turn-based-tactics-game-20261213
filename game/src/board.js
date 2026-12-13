import {icon} from './icons.js'
import {sprite,path,pen,dot} from './folds.js'
import {svg,boardArt,px,py,tw,th,place,star} from './terrain.js'
import {cells,x,y,distance,coord,land,W} from './islands.js'
import {skills,conditions} from './roster.js'
import {routes,legalTarget,footprint,reach,approach,threatZone} from './tactics.js'
import {meter,orderBar,actorCard,missionBar,inspectCard,logCard,boardFooter} from './hud.js'

export function prepareTurn(b,danger=false){
  const u=b.active
  const moves=u.ally && !b.undo?routes(b,u):new Map([[u.pos,{path:[u.pos],cost:0}]])
  const attack=new Set()
  for(const p of moves.keys()){
    const range=reach(b,u,p)
    for(const q of cells) if(distance(p,q)<=range) attack.add(q)
  }
  return {mode:'move',cursor:u.pos,moves,attack,danger,threat:threatZone(b)}
}
export function planAt(b,ui){
  const p=ui.cursor, u=b.active, v=b.unitAt(p)
  if(ui.mode==='move' && u.ally){
    if(v && !v.ally){
      const from=approach(b,u,v,ui.moves)
      if(from!==undefined) return {from,...ui.moves.get(from)}
    }else if(ui.moves.has(p)) return ui.moves.get(p)
  }
  if((ui.mode==='attack' || !u.ally && ui.action) && legalTarget(b,u,p,ui.action)) return {from:u.pos}
  return {}
}

function arrowLine(points) {
  if(!points || points.length<=1) return ''
  const end=points.at(-1), prev=points.at(-2)
  const angle=Math.atan2(y(end)-y(prev),x(end)-x(prev))*180/Math.PI
  const d=points.map((p,i)=>(i?'L':'M')+px(p)+' '+py(p)).join('')
  const tip=path('M-9-13 14 0-9 13Z','#fffdf1','#153e89',3)
  return '<g stroke-linejoin="round" stroke-linecap="round">'+pen(d,'#133e8a',12)+pen(d,'#fffdf1',6)+
    points.slice(1,-1).map(p=>dot(px(p),py(p),7,'#163872')+dot(px(p),py(p),4,'white')).join('')+
    '<g transform="'+place(px(end),py(end))+' rotate('+angle+')">'+tip+'</g></g>'
}

function attackLine(from,p){
  const a=px(from),d=px(p),e=py(from),f=py(p)
  const arc='M'+a+' '+e+' Q'+(a+d)/2+' '+(Math.min(e,f)-46)+' '+d+' '+f
  return '<g stroke-dasharray="5 9" stroke-linecap="round">'+pen(arc,'#8d2335',7)+pen(arc,'#ffdb5e',4)+'</g>'
}

function prismLight(p){
  const center=place(px(p),py(p)-32)
  let art=''
  for(let i=0;i<18;i++){
    art+='<g transform="rotate('+20*i+')">'+path('M-14 -40 0 '+(i%2?-105:-81)+' 14-40Z',i%2?'#fffbd3':'#ffc52e')+'</g>'
  }
  return '<g transform="'+center+'"><g opacity=".77">'+art+'</g>'+
    star(89,-51,14)+star(-82,13,11)+star(-70,-67,16)+star(73,36,9)+'</g>'
}

const tileFrame='M3 6 7 3H72L76 7V55L72 59H7L3 55Z'
const colors={move:['#279aff','#146beb'],attack:['#ff7265','#eb413e'],aim:['#ffc84b','#df8c1e'],area:['#ffb511','#ff7a00']}
function paint(p,type,cost){
  const [fill,line]=colors[type]
  const amount={area:.69,move:.48,aim:.18,attack:.33}[type]
  return '<g transform="'+place(x(p)*tw,y(p)*th)+'"><g opacity="'+amount+'">'+path(tileFrame,fill)+'</g>'+
    pen(tileFrame,line,type==='area'?3.8:2.2)+
    (type==='move'?'<text x="9" y="20" stroke="#deffff" stroke-width="2.6" paint-order="stroke" font-size="15" font-weight="900" fill="#104390">'+cost+'</text>':
      type==='attack'?'<g transform="translate(5 5) scale(.65)" color="#d93035"><use href="#i-target"/></g>':
      type==='area'?path('M5 6H21L5 21ZM74 56H58L74 41Z','#fff296'):'')+'</g>'
}
export function tileOverlay(b,ui,plan){
  const u=b.active, key=ui.action, skill=skills[key]
  const area=skill && legalTarget(b,u,ui.cursor,key)?footprint(b,u,ui.cursor,key):[]
  let result=''
  for(const p of cells){
    const v=b.unitAt(p)
    if(ui.danger && ui.threat.has(p) && !area.includes(p)){
      result+='<g transform="'+place(x(p)*tw,y(p)*th)+'">'+path(tileFrame,'url(#warningGrid)','#bd4a5aa1',1.5)+
        path('M66 4H75V13Z','#d83f53')+'</g>'
    }
    if(!u.ally){
      if(area.includes(p) || ui.action==='attack' && p===ui.cursor) result+=paint(p,'attack')
      continue
    }
    if(p===u.pos && !area.includes(p)) continue
    if(skill) {
      if(area.includes(p)) result+=paint(p,'area')
      else if(legalTarget(b,u,p,key)) result+=paint(p,'aim')
    } else if(ui.mode==='attack'){
      if(distance(u.pos,p)<=reach(b,u) && !v?.ally) result+=paint(p,'attack')
    } else if(ui.moves.has(p)) result+=paint(p,'move',ui.moves.get(p).cost)
    else if(!v?.ally && ui.attack.has(p)) result+=paint(p,'attack')
  }
  const selected=ui.cursor
  const hot=b.unitAt(selected)?.ally===!u.ally
  const ring='M17 2H6L2 6V17M62 2H73L77 6V17M2 45V56L6 60H17M62 60H73L77 56V45'
  let cursor=''
  if(selected!==u.pos || skill) cursor='<g stroke-linecap="square" transform="'+place(x(selected)*tw,y(selected)*th)+'">'+
    pen(ring,hot?'#ae1734':'#132c47',7)+pen(ring,skill?'#fff171':'white',3.5)+'</g>'
  const focus='<g transform="'+place(x(u.pos)*tw,y(u.pos)*th)+'">'+path(tileFrame,u.ally?'#3494fb':'#f75a54','#162f52',5)+
    pen(tileFrame,'#ffe451',3.6)+'</g>'
  const queen=b.enraged && b.enemies.find(v=>v.kind==='queen' && y(v.pos)>1)
  return svg(11*tw,8*th,'<defs><pattern id="warningGrid" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#ef4570" opacity=".07"/><path d="M-1 1 1-1M0 12 12 0M11 13 13 11" stroke="#c11d56" opacity=".2" stroke-width="2"/></pattern></defs>'+
    result+(queen?prismLight(queen.pos):'')+focus+(plan.from!==undefined?attackLine(plan.from,selected):'')+arrowLine(plan.path)+cursor,'highlights')
}

export function piece(u,active,b){
  const angle=u.vertical?90*u.face:u.face===1?0:180
  const boss=u.kind==='queen'
  const crowded=boss && (!y(u.pos) || !x(u.pos) || x(u.pos)===10 || b.living.some(v=>v!==u && Math.abs(x(v.pos)-x(u.pos))<=1 && y(u.pos)-y(v.pos)<=1 && y(v.pos)<=y(u.pos)))
  const packed=b.unitAt(u.pos-W)
  const classes=[u.ally?'friend':'hostile',active && 'active',boss && 'boss',crowded && 'compact',!y(u.pos) && 'topRow',packed && 'packed'].filter(Boolean).join(' ')
  return '<div class="piece '+classes+'" id="piece-'+u.id+'" style="left:'+px(u.pos)+'px;top:'+py(u.pos)+'px;z-index:'+(y(u.pos)*2+Number(active)+1)+'">'+
    '<div class="foot"><i style="transform:rotate('+angle+'deg)"></i></div>'+
    (active?'<div class="marker"></div>':'')+
    sprite(u.kind,'figure',u.vertical?!u.ally:u.face===-1)+
    '<div class="tag"><b>'+icon(u.glyph,13)+u.level+'</b>'+meter(u)+'</div>'+
    '<div class="tokens">'+Object.keys(u.status).map(name=>'<i class="chip '+name+'">'+icon(conditions[name][0],13)+u.status[name]+'</i>').join('')+'</div></div>'
}
const panel=id=>document.getElementById(id)
export function drawCursor(b,ui){
  const plan=planAt(b,ui)
  const v=b.unitAt(ui.cursor)
  panel('aim').innerHTML=(v && v.ally!==b.active.ally && (plan.from!==undefined || (skills[ui.action] && !skills[ui.action].friendly && legalTarget(b,b.active,v.pos,ui.action))))?
    '<div class="reticle" style="left:'+px(v.pos)+'px;top:'+py(v.pos)+'px">'+icon('target',21)+'</div>':''
  panel('ranges').innerHTML=tileOverlay(b,ui,plan)
  panel('inspect').innerHTML=inspectCard(b,ui,plan)
  panel('footer').innerHTML=boardFooter(b,ui)
}
export function drawCommands(b,ui){
  panel('actor').innerHTML=actorCard(b,ui)
  drawCursor(b,ui)
}
export function drawBattle(b,ui,muted){
  if(!panel('board')){
    panel('screen').innerHTML='<div id="top"></div><div id="goal"></div><div id="board">'+boardArt(b.map)+
      '<div id="ranges"></div><div id="army"></div><div id="tiles">'+
      cells.map(p=>'<button data-tile="'+p+'" aria-label="'+coord(p)+' '+land[b.map[p]][0]+'"></button>').join('')+
      '</div><div id="aim"></div></div><div class="aside"><div id="actor"></div><div id="inspect"></div><div id="log"></div></div><div id="footer"></div>'
  }
  panel('top').innerHTML=orderBar(b,muted)
  panel('goal').innerHTML=missionBar(b)
  panel('army').innerHTML=b.living.map(u=>piece(u,b.active===u,b)).join('')
  panel('log').innerHTML=logCard(b)
  drawCommands(b,ui)
}

