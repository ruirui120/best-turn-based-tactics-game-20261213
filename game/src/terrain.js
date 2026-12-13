import {path,pen,group,dot} from './folds.js'
import {x,y,at,cells} from './islands.js'
import {rollSeed} from './roster.js'

export const tw=79, th=63
export const px=p=>x(p)*tw+tw/2, py=p=>y(p)*th+th/2
export const svg=(w,h,art,cls='')=>'<svg class="'+cls+'" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" aria-hidden="true">'+art+'</svg>'
export const use=(id,t='')=>'<use href="#'+id+'" transform="'+t+'"/>'
export const place=(a,b,s=1)=>'translate('+a+' '+b+') scale('+s+')'
const white='#fffefa', sand='#ebd4a3', pink='#fa5943', red='#bd3440', amber='#ffbd29'
const stone='#837255', bronze='#96512f', dark='#393752'
export function star(a,b,size=6,c=white){
  return group(place(a,b,size/10),path('M0-12 2-2 10 0 2 2 0 12-2 2-10 0-2-2Z',c))
}
const shadow=path('M6 45 15 35 50 30 74 42 60 53 23 54Z','#d7c49e')
export function quartz(a,b,s=1){
  return group(place(a,b,s),path('M-10-5 -4-15 3-18 12-8 8 0-6 0Z',white,stone,1.5)+
    path('M-8-6 2-16 1-6 9-8 7-1-5-1Z','#bad8df')+path('M-5-1 0-5 7-1Z','#829fad'))
}
function branch(a,b,s,flip=false){
  return group(place(a,b,s)+(flip?' scale(-1 1)':''),pen('M0 0 1-34M1-8-12-16-12-29M1-16 12-21 14-34M-12-20-21-23-21-34',bronze,9)+
    pen('M0 0 1-34M1-8-12-16-12-29M1-16 12-21 14-34M-12-20-21-23-21-34',pink,6.5)+
    pen('M-1-7 0-34M-13-16-13-28M5-19 11-22 13-34M-22-26-22-34','#ffaf7d',2.3)+
    dot(-12,-29,2.8,white)+dot(14,-34,2.8,white)+dot(1,-34,2.8,white))
}
const coral=shadow+quartz(25,43,1.26)+branch(28,42,.93)+branch(51,48,1.21,true)+
  path('M27 52 16 35 32 44 31 32 41 47 55 41 48 53Z','#1d9f87',stone,1.4)+
  path('M20 39 33 47 34 51ZM34 38 40 49 37 51Z','#9ad87a')+
  quartz(58,52,.75)+quartz(18,51,.64)+quartz(40,55,.44)+dot(9,44,2,pink)+dot(65,54,1.8,red)
const blades=(a,b,s)=>group(place(a,b,s),
  path('M-3 0-24-18-11-14-22-30-8-20-12-39 0-21 6-32 5-15 21-27 10-8 21-14 7 0Z','#f4a719','#a96b26',1.6)+
  path('M-15-24-4-14-2-4ZM-8-29 0-17 0-6ZM14-21 2-4 6-15Z','#fff28e')+
  pen('M0-3 3-35M-6-5-18-31M4-3 20-30','#b47127',2)+
  pen('M3-32 4-42M-17-29-21-35M19-29 22-34',bronze,5)+pen('M3-35 4-42M-18-31-21-35M20-31 22-34','#ffd641',3))
const reeds=shadow+blades(51,39,.85)+blades(26,49,.95)+blades(50,53,.62)+
  path('M12 52 5 44 21 53 34 48 26 55ZM54 54 70 43 66 52Z','#879b49')+quartz(36,56,.42)
function pillar(a,b,s){
  return group(place(a,b,s),
    path('M-15-32-2-39 14-33 14-5 1 2-15-4Z','#ed9d76',stone,1.9)+
    path('M-14-30 1-24 1 0-14-5Z','#ffe9b7')+path('M-14-31-2-38 13-33 1-26Z',white)+
    path('M-7-23-1-21-1-8ZM4-22 12-29 12-17Z','#ffc997')+pen('M-14-31 1-25 14-32M1-25V0',stone,1.4))
}
const tower=shadow+pillar(54,41,.94)+pillar(31,44,1.26)+pillar(45,51,.77)+
  pen('M31 4V-22',dark,2.7)+path('M31-22 55-17 49-13 56-8 32-10Z',pink,'#852d37',1.6)+
  path('M34-20 47-17 34-17Z',white)+quartz(16,50,.67)+quartz(61,49,.74)+quartz(28,53,.6)+star(60,1)
const glass=path('M8 13 37 19 55 5 55 23 74 27 59 42 64 57 40 47 12 56 19 37 5 32 17 27Z','#dcd6e6')+
  path('M2 3 32 24 38 21 54 5 47 24 65 20 50 33 79 57 44 43 27 60 34 39 8 44 25 33 17 30 26 26Z','#685276')+
  path('M12 10 32 28 38 28 49 18 44 32 62 47 38 35 33 45 32 34 24 36 30 31Z','#f8aff1')+
  pen('M5 61 15 47 27 45M77 12 59 14 52 19M20 2 24 12 23 19','#947da0',2)+star(52,36,4)
const shrine=shadow+path('M9 45 25 31 57 31 72 45 56 55 22 55Z',amber,bronze,2)+
  path('M14 45 26 36 56 36 66 45 53 51 24 51Z',white,bronze,1.4)+
  pen('M19 47 23 10M60 47 56 10',dark,8)+pen('M19 45 23 10M60 45 56 10',pink,4.5)+
  path('M11 16 67 16 67 21 11 21Z',red,dark,1.7)+
  path('M6 1Q39 9 72 1L66 12H12Z',red,dark,2)+path('M9 3Q39 10 70 3L66 7Q38 12 12 7Z',amber)+
  path('M40 16 53 31 40 48 27 31Z',amber,bronze,2)+path('M40 19 40 41 30 31Z',white)+
  star(28,21,7)+star(57,36,6)+star(43,1,5)
const art={r:reeds,c:coral,t:tower,s:shrine,x:glass}
const cap='M1 5 6 1H73L78 5V56L73 61H6L1 56Z'
const water=['#4bd6d5','#32cacc','#53dbd5']
function slab(i,wet){
  const bg=(wet?water:['#fff9e7','#fffdf2','#fff6dc'])[i%3]
  const rand=rollSeed(i+'salt')
  let detail=''
  for(let k=0;k<6;k++){
    const a=6+rand()*61, b=10+rand()*42
    detail+=group(place(a,b),path('M0 0 5-2 8 0 4 1Z',wet?'#b8fff0':sand))
  }
  if(wet){
    detail+=path('M2 5 6 2H72L77 5V15L63 12 39 18 16 11 2 19Z','#17b4c1')+
      path('M4 37 30 31 71 33 48 39Z','#7cf2d9')+
      pen('M7 25h10l6-3h10M41 45h19l7-3M26 52h8','#f4ffed',2.3)+star(54,17,5)
  }else{
    if(i%2) detail+=pen('M2 19 11 22 15 19 25 23M11 22 8 28M77 51 65 48 59 52','#eddbbb',1)
    if(i%3===0) detail+=path('M5 5 35 4 18 9ZM54 55 73 48 70 55Z','#f3e6c8')
  }
  return path('M1 7 78 6V59L73 64H6L1 60Z',wet?'#159899':'#c7b893','#677774',1.6)+
    path(cap,bg,wet?'#1697a3':'#9c9d88',1.4)+
    path('M2 55 6 57H72L77 54V56L73 60H6Z',wet?'#70f4e5':'#eee0c2')+
    pen('M4 9V6L8 4H71',wet?'#65f2e0':white,2)+detail
}
export function terrainLibrary(){
  const defs=Object.entries(art).map(([k,v])=>'<g id="tile-'+k+'">'+v+'</g>')
  for(let i=0;i<9;i++) for(const key of ['pan','sea']) defs.push('<g id="'+key+i+'">'+slab(i,key==='sea')+'</g>')
  return '<g stroke-linejoin="round" stroke-linecap="round">'+defs.join('')+'</g>'
}
export function boardArt(map){
  let base='',terrain=''
  const rand=rollSeed(map)
  for(const p of cells){
    const kind=map[p], a=x(p)*tw,b=y(p)*th, wet=kind==='~'
    const t=place(a,b)
    if(y(p)===7){
      base+=group(t,path('M1 36H78V65L72 72H7L1 65Z',wet?'#119499':'#d7986f','#28556a',2)+
        path('M5 57H66L55 69H10Z',wet?'#4ecbc4':'#efc088')+pen('M21 64l-4 6m40-7-4 7','#917255',1.6))
    }
    base+=use((wet?'sea':'pan')+Math.floor(rand()*9),t)
    if(wet){
      let edges=''
      if(map[at(x(p),y(p)-1)]!== '~') edges+='M4 5 16 10 31 7 49 10 72 5'
      if(map[at(x(p)-1,y(p))]!== '~') edges+='M4 6 8 21 5 39 8 56'
      if(map[at(x(p)+1,y(p))]!== '~') edges+='M74 5 70 21 74 38 71 55'
      if(map[at(x(p),y(p)+1)]!== '~') edges+='M6 56 27 52 38 55 58 51 73 54'
      base+=group(t,pen(edges,'#bbfdf2',5)+pen(edges,white,2))
    } else if(kind==='.' && rand()<.24){
      base+=quartz(a+11+rand()*53,b+44+rand()*12,.28+rand()*.16)
    }
    if(art[kind]) terrain+=use('tile-'+kind,t)
  }
  return svg(tw*11,th*8,base+terrain,'boardArt')
}
