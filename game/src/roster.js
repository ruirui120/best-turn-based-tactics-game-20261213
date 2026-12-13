// All ranges are orthogonal distances. Cooldowns count the owner's future turns.
export const heroes = ['crane','kite','brine','reed','salt']
export const foes = ['scorpion','golem','moth','hound','cultist','stalker','sentinel']
const unit = (name, role, glyph, hp, move, range, power, speed, skills) =>
  ({name, role:role || name, glyph, hp, move, range, power, speed, skills})

export const roster = {
  crane: unit('Sora','Crane Lancer','lance',24,4,2,7,14,['thrust','dash']),
  kite: unit('Tavi','Kite Archer','bow',17,4,4,6,11,['pierce','decoy']),
  brine: unit('Miro','Brine Alchemist','flask',19,3,3,6,9,['splash','fire']),
  reed: unit('Yuna','Reed Mender','leaf',18,4,2,5,7,['heal','song']),
  salt: unit('Oro','Salt Bulwark','shield',31,3,1,8,5,['fold','hook']),
  decoy: unit('Paper Decoy','','kite',7,0,0,0,0,[]),
  scorpion: unit('Glass Scorpion','','sting',14,4,1,5,13,['sting']),
  golem: unit('Brine Golem','','fist',23,2,1,7,4,['slam']),
  moth: unit('Mirror Moth','','moth',12,4,3,4,10,['dust']),
  hound: unit('Salt Hound','','paw',13,5,1,5,12,['fang']),
  cultist: unit('Coral Cultist','','flame',14,3,3,5,6,['curse']),
  stalker: unit('Reed Stalker','','leaf',16,4,2,6,8,['snare']),
  sentinel: unit('Tower Sentinel','','tower',21,2,4,6,3,['ray']),
  queen: unit('Mirror Moth Matriarch','','crown',61,3,3,7,13,['storm','dust'])
}

function skill(name, icon, range, cooldown, description, extra={}) {
  return {name,icon,range,cooldown,description,shape:'point',aim:'enemy',bonus:0,...extra}
}
export const skills = {
  thrust:skill('Gale Thrust','lance',2,2,'Pierce a foe for +3 damage and push it one tile.',{bonus:3,push:1}),
  dash:skill('Kite Dash','kite',4,3,'Fly to an empty tile. Strike all adjacent foes and gain Inspired.',{aim:'empty',shape:'cross',warp:true}),
  pierce:skill('Sky Needle','bow',6,2,'Shoot through a straight line, dealing +2 damage to every foe.',{aim:'tile',shape:'line',bonus:2}),
  decoy:skill('Paper Decoy','crane',4,3,'Fold a crane that draws attacks for two rounds.',{aim:'empty',summon:true}),
  splash:skill('Brine Splash','flask',4,2,'Soak a 3 × 3 area for +1 damage. Slow enemies for 2 turns.',{aim:'tile',shape:'square',status:'Slowed',bonus:1}),
  fire:skill('Sun Distillate','flame',3,3,'Set a cross of tiles ablaze. Burning deals 3 damage each turn.',{aim:'tile',shape:'cross',status:'Burning',bonus:-1}),
  heal:skill('Healing Crane','heart',4,1,'Restore 10 HP to a friend and cleanse all harmful effects.',{aim:'ally',heal:10}),
  song:skill('Reed Chorus','leaf',3,3,'Heal 4 HP and inspire allies in a cross for 2 turns.',{aim:'tile',friendly:true,shape:'cross',heal:4,status:'Inspired'}),
  fold:skill('Shield Fold','shield',2,2,'Shield allies in a 3 × 3 area for 2 turns. Blocks 3 damage.',{aim:'tile',friendly:true,shape:'square',status:'Shielded'}),
  hook:skill('Anchor Line','hook',4,2,'Drag a foe two tiles closer and slow it for 2 turns.',{push:-2,status:'Slowed'}),
  sting:skill('Poison Sting','sting',1,2,'Poison deals 2 damage for 2 turns.',{status:'Poison'}),
  slam:skill('Saltbreaker','fist',1,2,'Slam for +2 damage and knock back.',{bonus:2,push:1}),
  dust:skill('Glass Dust','moth',3,2,'Slow a cross of enemies.',{shape:'cross',bonus:-1,status:'Slowed'}),
  fang:skill('Bristle Bite','paw',1,1,'Tear paper for +2 damage.',{bonus:2}),
  curse:skill('Ember Coral','flame',3,3,'Ignite one enemy.',{status:'Burning'}),
  snare:skill('Reed Snare','hook',3,2,'Pull one tile and poison.',{push:-1,status:'Poison'}),
  ray:skill('Beacon Ray','tower',4,2,'Focused ray deals +3 damage.',{bonus:3}),
  storm:skill('Prism Storm','crown',4,2,'Strike a 3 × 3 area and burn it.',{shape:'square',bonus:-1,status:'Burning'}),
  tonic:skill('Heal Tonic','flask',2,0,'Restore 12 HP and cleanse one warden.',{aim:'ally',heal:12,item:true}),
  smoke:skill('Smoke Fold','wind',3,0,'Veil a 3 × 3 area of allies. Gain 40% evasion for 2 turns.',{aim:'tile',friendly:true,shape:'square',status:'Veiled',item:true})
}
export const conditions = {
  Poison:['sting','−2 HP at turn start'], Burning:['flame','−3 HP at turn start'],
  Slowed:['wave','−2 move'], Shielded:['shield','−3 damage taken'],
  Inspired:['sun','+2 damage dealt'], Veiled:['wind','+40% evasion']
}

export const relics = [
  ['Sun thread','sun','Gain 1 attack power.'],
  ['Wind knot','wind','Move 1 extra tile.'],
  ['Pearl shell','heart','Raise max HP by 5.'],
  ['Mirror lens','target','Gain 10% accuracy.'],
  ['Sea silk','wave','Cross brine for 1 move.'],
  ['Golden bell','spark','Start each battle Inspired for 2 turns.'],
  ['Reed tea','flask','Pack 2 extra tonics. All healing gains 3 HP.'],
  ['Salt lacquer','shield','Start each battle Shielded for 2 turns.'],
  ['Tail feather','bow','Deal 3 extra flank damage.'],
  ['Paper spring','clock','Reduce skill cooldowns by 1, to a minimum of 1.'],
  ['White lotus','leaf','Recover 2 HP on every activation.'],
  ['Tide stone','tower','Gain 1 more range on salt towers.']
]

export function rollSeed(seed) {
  let s = 2166136261
  for (const c of String(seed)) s = Math.imul(s ^ c.charCodeAt(0), 16777619)
  return () => {
    s ^= s << 13
    s ^= s >>> 17
    s ^= s << 5
    return (s >>> 0) / 4294967296
  }
}
export const difficulty = ['Breeze','Trade wind','Gale']

export function enlist(kind, pos, level, campaign) {
  const base = roster[kind], ally = heroes.includes(kind) || kind==='decoy'
  const has = n => ally && kind!=='decoy' && campaign.relics.includes(n)
  const scale = (level-1), difficulty = campaign.difficulty-1
  const max = base.hp + (ally ? scale*2 + (has(2)?5:0) : scale*2 + difficulty*3)
  const power = base.power + (ally ? Math.floor(scale/2) + Number(has(0)) : Math.floor(scale/3)+difficulty)
  const status = {}
  if (has(5)) status.Inspired=2
  if (has(7)) status.Shielded=2
  return {...base,kind,pos,ally,level,max,hp:max,power,move:base.move+Number(has(1)),status,cd:{},
    face:ally?1:-1,vertical:false,relics:ally?campaign.relics:[]}
}
