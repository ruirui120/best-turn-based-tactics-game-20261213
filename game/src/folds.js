// Creases are painted inside each sheet, only cut edges have the full ink stroke.
const ink='#192941', paper='#fffef2', shade='#9ecbea', shade2='#547ab9', blue='#2357d6',
  sun='#ffbe32', gold='#ff8426', red='#ef373b', pink='#ff7563', night='#372e55', grape='#793cab',
  lilac='#ca9afc', pool='#23ccd5', ice='#a6fff1', pine='#087573', green='#68cd78'
export function path(d,fill,stroke='none',width=2.6){
  return '<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'"/>'
}
export const cut=(d,c,w=2.6)=>path(d,c,ink,w)
export const pen=(d,c=ink,w=2.3)=>path(d,'none',c,w)
export const group=(transform,art)=>'<g transform="'+transform+'">'+art+'</g>'
export const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'
const mirror=art=>art+group('translate(100 0) scale(-1 1)',art)
const gem=(x,y,s,c=red)=>group('translate('+x+' '+y+') scale('+s+')',
  cut('M0-9 7 0 0 10-7 0Z',c,2)+path('M0-8 0 1-6 0Z',paper)+path('M0 1 6 0 0 9Z',night))

const crane=
  cut('M40 58 64 5 65 40 55 63Z',shade2)+path('M44 57 63 9 59 38Z',paper)+
  cut('M44 69 7 75 26 65 2 53 52 60Z',shade)+path('M8 55 36 63 26 64Z',paper)+
  cut('M39 70 72 25 84 24 76 38 65 72 48 78Z',paper)+
  path('M47 73 72 28 62 64Z',shade)+path('M62 64 74 39 65 71 50 77Z',shade2)+
  cut('M77 34 84 25 99 42Z',sun,2)+path('M81 33 85 30 96 40Z',gold)+
  cut('M69 29 74 22 85 24 86 28 76 27Z',red,1.8)+dot(76,31,2.3,ink)+
  cut('M50 76 23 54 3 9 48 33 60 57Z',paper)+
  path('M6 13 45 36 54 54Z','#e3fafd')+path('M6 14 43 49 50 73 25 53Z',shade)+
  path('M7 15 25 32 36 54 23 45Z',blue)+path('M25 33 45 50 49 69Z',shade2)+
  pen('M7 14 45 49 50 73M47 35 59 57',ink,1.6)+
  cut('M47 75 62 57 70 63 58 79Z',blue,2)+path('M51 74 62 60 61 71Z',pool)+
  cut('M55 46 71 43 66 52 52 55Z',red,1.8)+
  cut('M59 52 41 59 14 44 31 48 30 41 44 50Z',red,1.7)+path('M52 52 41 57 27 49 45 54Z',pink)+
  pen('M20 91 82 62',ink,6)+pen('M20 91 82 62',gold,2)+
  cut('M72 62 98 54 81 70 78 65Z',sun,2)+path('M76 62 94 56 79 64Z',paper)+gem(56,74,.7,sun)+
  cut('M36 87 18 98 23 87 8 86 29 81Z',red,1.8)
const boots= cut('M29 71 27 86 19 93 38 93 48 78 62 94 80 94 71 85 67 70Z',night)+
  path('M29 86 25 91 35 91 41 82ZM59 83 64 91 73 91 65 89Z',sun)
const mask=(c=paper)=>cut('M30 37 50 28 70 38 65 58 51 66 36 58Z',c)+
  path('M32 38 47 49 51 64 37 57Z',shade)+
  path('M36 43 48 49 46 54 39 51ZM66 43 54 49 56 54 63 51Z',ink)+
  path('M48 47 51 39 54 47 51 56Z',red)+pen('M38 55l5 3m20-3-5 3',red,2)
const kite=
  cut('M4 89 25 56 9 44 49 2 91 35 61 78 27 66Z',sun)+
  path('M50 6 49 39 13 43Z',paper)+path('M50 6 49 39 87 34Z',gold)+
  path('M13 44 27 56 48 39Z',red)+pen('M49 5v35L12 44M49 40l39-5',ink,2)+
  path('M5 88 24 64 25 72Z',red)+path('M16 39 31 25 37 30 31 32 30 36Z',red)+
  boots+cut('M43 42 66 67 57 83 24 77Z',blue)+path('M41 49 51 77 27 76Z',pool)+mask()+
  cut('M23 41 33 25 49 15 65 29 75 42 57 37 51 31 42 38Z',blue)+
  path('M27 39 48 18 41 35Z',pool)+path('M53 20 63 30 69 39 60 34Z',shade)+gem(49,28,.75,sun)+
  cut('M61 58 36 55 17 65 4 61 13 75 42 65 57 68Z',red,2)+path('M12 66 18 70 38 60 24 62Z',pink)+
  pen('M70 21Q101 51 72 86',ink,7)+pen('M70 21Q101 51 72 86',sun,3.4)+
  pen('M70 21 55 58 72 86M54 58 96 52',ink,2)+cut('M87 48 99 52 89 58Z',red,1.6)+
  cut('M61 69 72 54 80 58 70 76Z',paper,2)
const brine=
  boots+cut('M34 50 55 48 81 83 47 91 14 79Z',grape)+
  path('M37 58 45 86 19 78ZM58 55 71 80 54 86Z',lilac)+
  cut('M27 38 71 35 64 61 48 67 34 57Z',night)+
  path('M40 47 49 50 48 55 42 54ZM64 46 62 53 56 54 56 50Z',ice)+
  cut('M4 42 30 25 59 4 81 15 61 19 68 30 91 44 39 42Z',grape)+
  path('M8 40 58 7 43 30 30 36Z',lilac)+path('M57 8 75 14 59 17 49 31Z',night)+
  cut('M30 27 66 25 71 33 26 35Z',sun,1.9)+gem(50,31,.88,pool)+
  pen('M12 41 9 56',ink,2)+gem(9,57,.75,sun)+
  cut('M40 63 61 57 55 76 47 81Z',pool,2)+
  cut('M68 46 82 46 82 57 96 74 89 88 66 88 59 76 72 57Z',paper,2.7)+
  path('M65 69 76 71 87 67 94 75 87 86 68 86 61 76Z',pool)+path('M63 76 77 82 91 79 87 86 68 86Z',blue)+
  path('M67 69 73 61 73 71 68 79Z',ice)+cut('M68 43h16v8H68Z',gold,2)+dot(89,42,3,pool)+dot(96,33,2.3,ice)
const reed=
  cut('M39 71 10 80 18 58 4 47 26 39 7 21 35 25 50 5 60 22 78 13 65 43Z',pine)+
  path('M13 25 33 30 41 54ZM12 48 28 50 36 61 23 56ZM52 30 70 20 63 34Z',green)+
  boots+cut('M30 54 61 50 74 83 55 78 43 90 14 74Z',green)+
  path('M33 56 43 85 18 74ZM59 54 55 77 45 85 48 68Z',paper)+mask()+
  cut('M18 43 29 22 48 10 62 20 76 44 60 39 49 32 37 40Z',paper)+
  path('M24 39 47 13 38 34ZM52 16 63 35 71 41Z',green)+
  cut('M45 34 40 11 49 5 58 14Z',sun,2)+path('M48 9 47 29 42 13Z',paper)+
  cut('M28 55 45 62 62 57 51 72 33 66Z',pink,2)+
  pen('M71 94 86 29',ink,6)+pen('M71 94 86 29',sun,2.5)+
  group('translate(45 16) scale(.5)',cut('M71 51 47 23 65 26 77 42 93 19 93 45Z',paper,4)+
  cut('M43 22 68 18 81 43 96 50 71 50 57 27Z',paper,4)+path('M68 22 77 42 69 48Z',shade))+
  gem(85,43,.74,red)
const salt=
  boots+cut('M9 73 18 46 36 33 70 43 91 77 48 86Z',blue)+
  cut('M33 73 5 63 10 44 30 48Z',shade2)+path('M11 47 27 50 14 55 10 60Z',paper)+
  cut('M23 39 49 30 74 45 62 68 39 67Z',night)+
  path('M35 46 48 50 45 56 38 54ZM67 46 55 50 57 56 64 54Z',sun)+
  cut('M14 42 26 20 49 10 72 23 85 46 52 38Z',blue)+path('M17 40 30 22 48 14 39 36Z',shade)+
  cut('M48 37 20 28 13 6 34 23 46 25 52 14 59 26 70 20 84 5 81 28 58 42Z',sun)+
  path('M19 14 46 29 50 36 25 27ZM56 30 80 14 76 25Z',paper)+gem(52,33,1,red)+
  cut('M46 57 73 41 96 51 93 79 76 97 51 84Z',sun)+
  cut('M52 59 73 48 90 55 88 77 75 90 56 80Z',paper,2)+path('M73 49 75 89 57 79 53 60Z',shade2)+
  gem(74,68,1.35,blue)

const scorpion=
  cut('M33 67 13 55 5 35 13 17 32 5 52 9 62 26 54 41 43 24 31 21 19 31 25 44 42 49Z',red,3.6)+
  path('M8 35 15 18 30 8 32 19 19 28ZM33 9 50 11 56 18 44 21Z',pink)+
  path('M10 38 23 48 30 63 15 54ZM47 23 59 25 54 37Z',night)+
  pen('M8 35 20 34M14 18l10 8m7-18 2 12m12 3 6-12',ink,2.3)+
  cut('M42 54 52 40 73 30 92 27 83 37 95 40 79 51 64 48 60 60Z',red)+
  path('M55 43 76 32 87 30 77 38Z',paper)+
  cut('M45 62 22 63 7 82 26 74 24 89 42 78 46 94 59 72 81 88 71 61Z',night)+
  path('M16 74 26 65 36 66ZM29 83 33 71 42 71ZM49 85 49 72 55 72Z',pink)+
  cut('M24 54 49 41 75 48 81 62 59 78 34 71Z',red,3.2)+
  path('M27 54 47 45 63 49 44 58Z',pink)+path('M37 53 48 46 56 49 47 53Z',paper)+
  path('M31 61 44 58 57 74 35 69Z',grape)+
  cut('M46 56 77 48 86 64 77 72 59 71Z',night)+path('M56 60 69 62 68 67 61 66ZM80 57 82 63 74 65Z',sun)+
  cut('M54 68 66 72 86 68 99 77 82 78 93 89 70 89 55 81Z',red,3)+
  path('M56 71 72 75 84 71 76 79 61 79Z',pink)+path('M72 86 77 80 88 87Z',grape)
const golem=
  cut('M26 63 74 63 89 89 64 92 53 81 43 92 16 91Z',pine)+
  path('M22 84 31 71 40 74 35 86ZM61 76 72 71 81 86Z',pool)+
  cut('M13 50 7 15 35 27 48 3 62 27 82 11 76 59Z',pool)+
  path('M10 20 31 30 19 36ZM47 8 48 35 37 28ZM79 16 74 34 65 30Z',paper)+
  cut('M21 36 44 21 74 29 83 59 60 78 37 73Z',pine,3)+
  path('M26 36 45 24 70 30 45 40ZM44 43 59 56 57 74 42 67Z',ice)+path('M60 57 79 45 74 61 61 72Z',pool)+
  cut('M36 31 58 17 78 27 74 48 57 57 41 49Z',pool)+
  path('M41 31 58 20 57 34Z',ice)+cut('M46 36 78 33 73 43 59 49 47 44Z',night,2)+gem(62,40,.8,red)+
  cut('M4 46 26 35 43 52 35 75 13 78 3 65Z',pool,3)+
  path('M6 48 24 39 34 50 20 55Z',ice)+path('M20 56 40 53 33 72 17 75Z',pine)+
  pen('M12 61 9 71M22 63l-2 12M31 60l-4 14',ink,2)+
  cut('M73 55 87 44 99 56 97 74 80 80 70 68Z',pool)+path('M75 56 87 47 97 56 83 62Z',ice)+path('M83 62 96 58 95 72 81 76Z',pine)
const hound=
  cut('M40 59 22 36 17 17 5 29 8 51 25 69 13 89 34 89 47 74 63 74 64 90 86 90 76 80 83 63Z',gold,3)+
  path('M9 31 16 22 18 40 31 57 17 51Z',paper)+path('M18 87 36 61 42 72 31 86Z',red)+
  cut('M22 54 35 29 43 38 48 14 61 34 84 12 82 47 96 59 76 71 51 79 35 69Z',pink)+
  path('M26 54 35 35 37 49 60 73 38 66Z',red)+path('M51 21 59 38 53 45ZM81 17 78 43 68 37Z',night)+
  cut('M45 37 68 43 91 28 83 50 97 54 83 68 60 64Z',paper)+
  path('M51 42 72 50 62 60Z',shade)+path('M61 47 77 51 74 57 68 56ZM85 54 97 54 91 62Z',ink)+
  path('M45 52 56 65 66 68 52 73Z',sun)
const cultist=
  cut('M16 79 29 43 21 30 38 33 43 8 56 27 75 13 69 31 85 35 70 59 77 91 54 81 43 93 35 78Z',red)+
  path('M17 78 37 60 34 75ZM48 16 55 34 40 37ZM68 26 57 37 67 34Z',pink)+
  cut('M27 50 49 26 74 52 57 74 38 67Z',night)+
  path('M37 48 51 36 65 50 52 65Z',paper)+path('M40 49 48 47 52 61Z',gold)+
  dot(54,49,4,red)+gem(50,77,1,sun)+
  pen('M79 94 86 34M87 40 97 33 95 24',ink,6)+pen('M79 94 86 34M87 40 97 33 95 24',gold,3)+
  cut('M85 40 75 29 88 4 96 24Z',pink)+path('M87 34 80 28 87 17Z',sun)+
  cut('M26 58 7 48 11 72 27 70Z',grape)
const stalker=
  boots+cut('M18 69 7 41 25 46 18 12 42 31 57 4 65 36 83 21 69 60 81 76 51 83Z',pine)+
  path('M22 20 38 36 35 51ZM56 11 57 31 45 34ZM12 46 26 51 27 63Z',sun)+
  cut('M24 48 47 26 74 42 66 66 37 72Z',night)+
  path('M32 47 48 32 67 41 45 39Z',green)+path('M39 50 55 55 52 60 45 58ZM68 49 59 55 61 58 66 57Z',pink)+
  cut('M24 62 12 79 34 68 56 77 77 57 63 62 41 66Z',red,2)+
  cut('M68 79 89 51 93 24 99 53 79 84Z',paper)+path('M73 77 94 55 78 82Z',shade2)
const sentinel=
  mirror(cut('M47 53 20 30 1 27 13 61 33 75Z',sun)+path('M7 32 20 34 37 47 16 46Z',paper)+
    path('M17 49 35 52 30 69Z',gold)+gem(14,21,.64,pink))+
  cut('M28 29 49 8 72 29 68 68 50 94 32 68Z',paper)+path('M31 30 49 12 49 89 34 66Z',shade2)+
  cut('M21 42 50 31 79 42 60 59 40 59Z',night)+gem(50,46,1.35,red)+gem(50,71,.7,sun)+
  pen('M26 20 50 28 73 20',ink,4)
function wings(royal){
  const upper=cut('M48 46 33 22 1 11 6 43 24 58 9 71 19 88 41 74 51 57Z',royal?night:grape,2.8)+
    path('M4 15 30 25 46 48 15 34Z',royal?pink:lilac)+
    path('M5 18 14 35 44 50 23 51 9 42Z',royal?red:'#dd4595')+
    path('M14 69 33 57 46 56 21 84Z',royal?gold:pool)+
    path('M16 70 33 60 20 73Z',paper)+
    path('M12 21 29 28 35 38 20 33Z',paper)+
    gem(24,39,royal?1.34:1.08,royal?sun:pool)+
    pen('M29 55 46 52 36 70',royal?sun:lilac,2)
  return mirror((royal?
    cut('M42 64 22 96 23 78 6 90 16 64 1 54 4 9 34 18 40 38Z',sun,2)+
    path('M4 14 5 50 20 54ZM28 74 39 66 24 88Z',red):'')+upper)+
    mirror(pen('M49 43 41 19 32 12',ink,2.4)+dot(32,12,3,sun))+
    cut('M40 44 50 31 60 44 56 64 50 77 44 64Z',night,2)+
    path('M41 43 50 48 59 43 56 52 50 56 44 52Z',paper)+gem(50,59,.69,red)+
    (royal?cut('M38 23 46 29 50 15 54 29 63 23 58 39 50 43 42 39Z',sun,1.8)+gem(50,34,.68,red):'')
}

const drawings={crane,kite,brine,reed,salt,scorpion,golem,hound,cultist,stalker,sentinel,queen:wings(true),moth:wings(false),
  decoy:cut('M2 29 46 45 69 12 63 51 83 35 99 52 84 46 60 78 28 73 46 59Z',paper)+path('M10 34 49 48 58 75Z',shade2)}
export function foldLibrary(){
  return Object.entries(drawings).map(([key,art])=>'<g id="fold-'+key+'" stroke-linejoin="round" stroke-linecap="round">'+art+'</g>').join('')
}
export function sprite(kind,cls='',flip=false){
  return '<svg aria-hidden="true" viewBox="0 0 100 100" class="sprite '+cls+'"><use href="#fold-'+kind+'" '+(flip?'transform="translate(100 0) scale(-1 1)"':'')+'/></svg>'
}
