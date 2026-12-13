import {path,pen,group,dot,foldLibrary} from './folds.js'
import {svg,place,use,quartz,star,terrainLibrary} from './terrain.js'
import {glyphLibrary} from './icons.js'
import {rollSeed} from './roster.js'

export function installArtwork(){
  const ink='<linearGradient id="sea" x2="0" y2="1"><stop stop-color="#85ecdb"/><stop offset=".54" stop-color="#35cacf"/><stop offset="1" stop-color="#1da5bf"/></linearGradient>'+
    '<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#36bedc"/><stop offset="1" stop-color="#c9ffeb"/></linearGradient>'+
    '<linearGradient id="sunset" x2="0" y2="1"><stop stop-color="#ffd35b"/><stop offset="1" stop-color="#ff7241"/></linearGradient>'
  document.body.insertAdjacentHTML('afterbegin',svg(0,0,'<defs>'+ink+glyphLibrary()+foldLibrary()+terrainLibrary()+'</defs>','library'))
}

export function islet(a,b,s,features='tc'){
  const rim='M-92-5-69-23-29-22-12-32 36-29 71-19 84-2 78 12 93 20 59 30 22 29 1 38-54 31-76 18Z'
  const surf=group('scale(1.25)',path(rim,'#89ecdb','#caffea',1.6))+
    group('scale(1.12)',path(rim,'#49cace','white',4))
  const bank=group('translate(0 8)',path(rim,'#d49669','#357787',2))+
    path('M-61 29-48 37 3 45 45 34 68 29 23 28Z','#f0be84')
  let detail=''
  for(let i=0;i<features.length;i++){
    const c=features[i]
    const off=i===0?[-36,-61,1.2]:i===1?[-88,-34,.87]:[27,-35,.87]
    detail+=use('tile-'+c,place(...off))
  }
  return group(place(a,b,s),surf+bank+path(rim,'#fff9db','#aa875c',1.8)+
    path('M-58 17 24 22 72 13 59 25 22 24 0 32Z','#ffeab5')+
    quartz(-65,16,.85)+quartz(64,22,.88)+quartz(18,29,.46)+detail)
}
export function cloud(a,b,s=1){
  return group(place(a,b,s),path('M-140 0Q-120-17-73-14C-62-51-27-45-20-41 8-99 76-64 77-26Q106-40 120-11L165 0Z','#fffefa')+
    path('M-90-3-17-10Q4-26 32-14L117-3Z','#d6f8ed')+pen('M-115 10h79m29 0h19m16-5h112','white',4))
}
function sky(){
  let result=path('M0 0H1280V259H0Z','url(#sky)')+dot(920,192,145,'url(#sunset)')+
    cloud(42,149,.94)+cloud(1114,121,1.5)+cloud(738,182,.67)+cloud(317,101,.46)+cloud(968,249,.92)
  for(let i=0;i<10;i++){
    result+=group(place(i*151-40,259,.9),path('M-90 0-49-12-29-49-11-58 8-38 39-40 60-9 97 0Z','#75cbc9')+
      path('M-45-10-27-48-11-58-18-35 5-43 13-34Z','#faffdf'))
  }
  return result+pen('M0 259H1280','#fdffe0',6)
}
export function ocean(title=false){
  const rng=rollSeed('sailing')
  let sea=path('M0 0H1280V720H0Z','url(#sea)')
  for(let i=0;i<360;i++){
    const a=rng()*1280,b=rng()*720,size=rng()*1.25+.2
    const art=i%7===0?star(0,0,7):i%3?
      path('M0 0 18-3 28-2 74-3 54 1Z',i%4?'#8afbe2':'#068aa9'):
      pen('M0 0h18l11-4h17m6 0h4','white',1.8)
    sea+='<g opacity="'+(i%3?.45:.85)+'">'+group(place(a,b,size),art)+'</g>'
  }
  if(title) sea+=sky()
  return svg(1280,720,sea+islet(-18,223,1.13,'trc')+islet(-21,588,1.08,'tcr')+
    islet(1289,331,1.27,'tcr')+islet(1259,679,1.73,'rct')+islet(430,751,.84,'cr')+islet(903,764,.92,'tc'),'ocean')
}
export function titleScene(){
  return svg(1280,720,
    islet(1112,322,.83,'trc')+islet(650,335,.7,'ct')+islet(898,548,2.12,'src')+
    islet(610,650,1.26,'rct')+islet(59,675,1.67,'tcr')+
    pen('M1400 490Q1074 426 1176 250T1000 150','#ffd354',4)+
    pen('M1310 503Q1116 407 1190 263T1024 154','#ed473a',6)+
    group('translate(1100 72) rotate(12) scale(-1 1)',use('fold-crane','scale(1.35)'))+
    group('translate(717 87) rotate(8) scale(-1 1)',use('fold-decoy','scale(.63)'))+
    group('translate(784 132) rotate(10) scale(-1 1)',use('fold-decoy','scale(.42)'))+
    group('translate(1113 437) rotate(10) scale(-1 1)',use('fold-kite','scale(1.8)'))+
    '<g class="sail">'+group('translate(997 152) rotate(-5) scale(-1 1)',use('fold-crane','scale(3.52)'))+'</g>'+
    star(749,416,16)+star(687,290,13)+star(1063,305,21)+star(1147,401,10),'titleArt')
}
