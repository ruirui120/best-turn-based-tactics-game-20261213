import {foes,rollSeed} from './roster.js'

export const W=11, H=8, cells=Array.from({length:W*H},(_,i)=>i)
export const x=p=>p%W, y=p=>Math.floor(p/W)
export const at=(c,r)=>c<0 || c>=W || r<0 || r>=H ? -1 : r*W+c
export const distance=(a,b)=>Math.abs(x(a)-x(b))+Math.abs(y(a)-y(b))
export const around=p=>[at(x(p)+1,y(p)),at(x(p)-1,y(p)),at(x(p),y(p)-1),at(x(p),y(p)+1)].filter(i=>i>=0)
export const coord=p=>'ABCDEFGHIJK'[x(p)]+(y(p)+1)
export const land = {
  '.':['Salt pan','Clear footing','salt'],
  '~':['Brine pool','Costs 2 move','wave'],
  c:['Coral reef','−2 damage taken','shield'],
  r:['Reed bed','+25% evasion','leaf'],
  t:['Salt tower','+1 range & damage','tower'],
  x:['Cracked glass','−3 HP on stopping','crack'],
  s:['Sun shrine','Heal 4 HP at turn end','shrine']
}
function island(name,objective,goal,story,rows,squad,enemies) {
  return {name,objective,goal,story,map:rows.join(''),squad:squad.map(([a,b])=>at(a,b)),
    enemies:enemies.map(([kind,a,b])=>[kind,at(a,b)])}
}

export const route = [
  island('First Light','rout','Defeat all enemies','The low tide has exposed a crossing. Clear the strand before the flock takes flight.',[
    '~..r...c.~~',
    '.c..~~..r.~',
    '...t..c....',
    '.....r...t.',
    '.r..s...~..',
    '...c..r.~~.',
    '~r..~~...c.',
    '~~.t..cr..~'
  ],[[2,3],[1,1],[1,5],[0,3],[2,6]],
  [['scorpion',6,3],['hound',8,1],['golem',8,5],['cultist',9,4]]),

  island('Singing Reeds','seize','Seize the sun shrine','Ride the updraft over the reed beds. Finish a warden’s turn on the golden shrine.',[
    'r..~~.r..tt',
    '..cr...cr..',
    'tr..r~..r..',
    '.~.~~x~..s.',
    '~~.c..~~.cr',
    'r..r..x..r.',
    '.....trr.~.',
    '.c.r~..c.~~'
  ],[[1,5],[1,2],[2,4],[0,6],[2,6]],
  [['stalker',5,5],['moth',6,1],['scorpion',7,4],['hound',8,2],['golem',10,3]]),

  island('Coral Crossing','rout','Defeat all enemies','The glass brood is nesting in these shallows. Break its grip on the coral causeway.',[
    '~~.r..ct.~~',
    '~.c..~~..r~',
    '.r....~.c..',
    '...c..t.rt.',
    's.......c..',
    '.tr..~...~r',
    '~..c.~~x..~',
    '~~.r..t.rc~'
  ],[[2,4],[1,2],[1,5],[0,3],[2,6]],
  [['scorpion',7,3],['moth',8,1],['golem',9,4],['stalker',8,6],['cultist',10,2],['hound',6,5]]),

  island('Glasswatch','defend','Guard the shrine for 6 rounds','Keep enemies off the shrine through round six. Reinforcements cross the pools in rounds three and five.',[
    'c..~~t..r.c',
    '..x...c..~.',
    '.tr..r..~~~',
    '...cs.c....',
    '~.c..r...x.',
    '~~.r.t..cr.',
    't..xx..~..t',
    '.c...~~~.r.'
  ],[[4,3],[2,2],[3,5],[2,4],[5,4]],
  [['sentinel',9,6],['stalker',8,3],['scorpion',1,0],['golem',10,4],['moth',7,1],['hound',1,7]]),

  island('Needle Spires','seize','Seize the sun shrine','Climb the salt staircase under the sentinels’ gaze. End a turn at the shrine beyond the fault.',[
    '~~t..x...cs',
    '~.r..t~.tr.',
    'c..x.~~..x.',
    't~.r.tx..~t',
    '.~...cc.~~~',
    '...c~..xt..',
    '.r.t~.cr...',
    '...~~.x.c~t'
  ],[[2,5],[1,6],[0,5],[2,7],[1,7]],
  [['sentinel',8,1],['sentinel',8,5],['golem',9,0],['scorpion',6,4],['cultist',5,1],['hound',7,6],['stalker',4,2]]),

  island('Mirror Crown','boss','Light the shrine & slay the Matriarch','End a turn on the shrine and defeat the Matriarch. At half health she calls her brood and grows stronger.',[
    '~~rc.t...~~',
    '~..t..~.c.r',
    'c...x....t.',
    '.r.~...r...',
    '...~.s....c',
    '.t...~.x...',
    'r.c..~~.crt',
    '~~.r.t...~~'
  ],[[2,4],[1,2],[1,5],[0,3],[2,6]],
  [['queen',8,3],['golem',8,5],['moth',7,1],['stalker',6,4],['scorpion',5,2],['cultist',9,6]])
]
export function skirmish(seed) {
  const rng=rollSeed(seed+'tide')
  const tiles='..........~~~ccrrttx'
  const map=cells.map(()=>tiles[Math.floor(rng()*tiles.length)])
  map[at(5,3)]='s'
  const squad=[], enemies=[]
  for (let i=0;i<6;i++){
    if (i<5) squad.push(at(i%2+1,i+1))
    enemies.push([foes[Math.floor(rng()*foes.length)],at(8+i%2,i+1)])
  }
  for (const p of [...squad,...enemies.map(e=>e[1])]) map[p]='.'
  return {name:'Drift Isles',objective:'rout',goal:'Defeat all enemies',story:'An uncharted shoal rises from the tide.',map:map.join(''),squad,enemies}
}
