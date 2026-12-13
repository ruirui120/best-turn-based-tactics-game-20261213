import {play} from './sound.js'
import {px,py} from './terrain.js'
import {icon} from './icons.js'

export const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const find=u=>document.getElementById('piece-'+u.id)
const offset=(p,q)=>'translate('+(px(p)-px(q))+'px,'+(py(p)-py(q))+'px)'
function effect(cls,content){
  const el=document.createElement('div')
  el.className=cls
  el.innerHTML=content
  document.getElementById('effects').append(el)
  return el
}
export function notice(message,symbol='flag',delay=1300,cls=''){
  document.querySelector('.notice')?.remove()
  const el=effect('notice '+cls,icon(symbol,22)+message)
  el.animate([{opacity:0,translate:'0 -12px'},{opacity:1,translate:'0 0',offset:.13},{opacity:1,offset:.86},{opacity:0}],delay)
  setTimeout(()=>el.remove(),delay)
}
export async function hopAlong(u,path){
  const piece=find(u)
  if(!piece || path.length<2) return
  piece.style.zIndex=24
  const actor=piece.querySelector('.figure')
  for(let i=1;i<path.length;i++){
    const from=offset(path[i-1],path[0]), to=offset(path[i],path[0])
    play('hop')
    actor.animate([{translate:'0 0'},{translate:'0 -13px',rotate:'-5deg'},{translate:'0 0'}],132)
    await piece.animate([{transform:from},{transform:to}],{duration:132,fill:'forwards'}).finished
  }
}
export async function windup(u,p,action){
  if(action==='wait') return
  const piece=find(u)
  if(!piece) return
  const dx=px(p)-px(u.pos),dy=py(p)-py(u.pos)
  const norm=Math.max(1,Math.hypot(dx,dy))
  const arc='translate('+(dx*16/norm)+'px,'+(dy*16/norm-6)+'px) scale(1.14)'
  piece.style.zIndex=24
  if(action==='dash'){
    play('hop')
    const end=offset(p,u.pos)
    await piece.animate([{transform:'scale(1)'},{transform:'scale(.25) rotate(90deg)',opacity:0,offset:.35},
      {transform:end+' scale(.3)',opacity:0,offset:.53},{transform:end+' scale(1.15)'},{transform:end}],
      {duration:355,fill:'forwards'}).finished
    play('turn')
    return
  }
  piece.querySelector('.figure').animate([{transform:'none'},{transform:arc},{transform:'none'}],245)
  if(norm>110){
    const trail=effect('projectile',icon(action==='attack'?'lance':'spark',27))
    locate(trail,u.pos)
    const turn=Math.atan2(dy,dx)*180/Math.PI+45
    trail.animate([{transform:'rotate('+turn+'deg)'},{transform:'translate('+dx+'px,'+dy+'px) rotate('+turn+'deg)'}],{duration:210,fill:'forwards'})
    setTimeout(()=>trail.remove(),218)
  }
  await pause(norm>110?205:125)
}
function locate(el,p){
  el.style.left=34+px(p)+'px'
  el.style.top=149+py(p)+'px'
}
export async function resolveEffects(b){
  if(!b.events.length) return
  const stack=new Map()
  let delay=355,shake=false
  for(const {target,label,type} of b.events.splice(0)){
    const piece=find(target), count=stack.get(target)||0
    stack.set(target,count+1)
    const el=effect('float '+type,label)
    locate(el,target.pos)
    el.style.marginTop=-(count*24)+'px'
    el.animate([{opacity:0,translate:'-50% 0'},{opacity:1,translate:'-50% -24px',offset:.15},{opacity:1,translate:'-50% -40px',offset:.68},{opacity:0,translate:'-50% -58px'}],770)
    setTimeout(()=>el.remove(),770)
    if(type==='phase'){
      notice('Phase II · The Matriarch calls her brood','crown',1900,'enemy')
      delay=1060
    }
    play(type)
    if(!piece || type!=='harm') continue
    shake=true
    const art=piece.querySelector('.figure')
    art.animate([{filter:'brightness(3)'},{filter:'brightness(1.7) saturate(0)'},{filter:'none'}],240)
    if(!target.hp){
      delay=Math.max(delay,505)
      piece.animate([{transform:'scale(1)'},{transform:'scale(.17,1.1) rotate(20deg)',offset:.48},{transform:'scale(0) rotate(140deg)',opacity:0}],{delay:165,duration:325,fill:'forwards'})
    } else {
      const dx=px(target.pos)-parseFloat(piece.style.left),dy=py(target.pos)-parseFloat(piece.style.top)
      piece.animate([{translate:'-4px 0'},{translate:'6px -3px'},{translate:'-3px 0'},{translate:dx+'px '+dy+'px'}],{duration:250,fill:'forwards'})
    }
  }
  if(shake) document.getElementById('board')?.animate([{translate:'0 0'},{translate:'-4px 3px'},{translate:'3px -2px'},{translate:'0 0'}],163)
  await pause(delay)
}
