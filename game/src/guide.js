import {button,keycap} from './hud.js'
import {icon} from './icons.js'
import {conditions,relics} from './roster.js'
import {land} from './islands.js'

const entry=(g,name,text)=>'<div class="guideLine">'+icon(g,21)+'<b>'+name+'</b><span>'+text+'</span></div>'
function guide(c,b){
  const keys=[['Arrows / WASD','Aim the cursor'],['Enter','Confirm tile or action'],['1 – 4','Attack, skill, item, wait'],['1 / 2','Pick a skill or item'],['U / Esc','Undo move / back'],['Tab','Inspect next warden'],['Space','Wait and hold tile'],['D','Toggle danger zone'],['M / H','Sound / field guide'],['R','Restart battle']]
  const columns=[
    '<h3>Taking a turn</h3><p>Speed sets the order each round. Move once on blue, then act. Click a foe to approach, then click again to strike. If already in range, clicking attacks immediately.</p>'+
    '<p>Tiles with a red border are within attack reach after moving. Use an ability to preview its shape in gold. Friendly skills spare enemies and harmful skills spare allies.</p>'+
    '<p>Attack behind a base arrow for +2 damage, +5% accuracy and no counter. A normal frontal hit can draw a half-power counter if the foe survives within range.</p>'+
    '<p>Cooldowns count the owner’s next turns. A decoy draws attacks for two rounds. Shrine effects trigger at turn end.</p>',
    '<h3>Controls</h3>'+keys.map(([key,text])=>'<div class="keyRow">'+keycap(key)+' '+text+'</div>').join('')+
    '<p>Tap D for threat tiles. Hold D or use Shift+D to move right. Danger shows potential reach, including abilities.</p>',
    '<h3>Terrain & effects</h3>'+Object.values(land).map(([name,desc,g])=>entry(g,name,desc)).join('')+
    '<hr>'+Object.entries(conditions).map(([name,[g,desc]])=>entry(g,name,desc)).join('')
  ]
  return '<div class="veil"><div class="panel guide"><h2>Warden’s field guide</h2><div class="guideGrid">'+
    columns.map(col=>'<div>'+col+'</div>').join('')+'</div><div class="guideButtons">'+
    (b?button('restart','Restart battle','secondary')+button('home','Return to title','secondary'):'')+
    button('close','Back '+keycap('Esc'),'primary')+'</div></div></div>'
}
export function dialog(kind,c,b){
  if(kind==='help') return guide(c,b)
  let content='',buttons=button('close','Back '+keycap('Esc'),'primary')
  if(kind==='log') content='<h2>Battle log</h2><div class="history">'+b.log.map(l=>'<div class="logline"><b class="'+l.side+'">'+icon(l.icon,19)+'</b>'+l.text+'</div>').join('')+'</div>'
  else if(kind.startsWith('relic-')){
    const [name,g,desc]=relics[Number(kind.split('-')[1])]
    content=icon(g,48)+'<h2>'+name+'</h2><p>'+desc+'</p>'
  }else{
    content=kind==='overwrite'?'<h2>Begin a new journey?</h2><p>This replaces your saved campaign.</p>':
      '<h2>'+(b?'Restart this battle?':'Return to the title?')+'</h2><p>'+(b?'Redeploy the squad with the same seed and supplies.':'Your last campaign checkpoint will stay available.')+'</p>'
    buttons=button('close','Cancel','secondary')+button('confirm','Confirm '+keycap('Enter'),'primary')
  }
  return '<div class="veil"><div class="panel dialog">'+content+'<div class="pair">'+buttons+'</div></div></div>'
}
