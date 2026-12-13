let audio
export let muted=false
export function wake(){
  if(muted) return
  if(!audio){
    try{audio=new AudioContext()}catch{return}
    play('open')
  }
  if(audio.state==='suspended') audio.resume()
}
export function toggle(){
  muted=!muted
  if(!muted){wake();play('open')}
}
function note(pitch,time,length,volume=.055,kind='sine'){
  const wave=audio.createOscillator(), envelope=audio.createGain()
  wave.type=kind
  wave.frequency.setValueAtTime(pitch,time)
  envelope.gain.setValueAtTime(.0001,time)
  envelope.gain.exponentialRampToValueAtTime(volume,time+.008)
  envelope.gain.exponentialRampToValueAtTime(.0001,time+length)
  wave.connect(envelope).connect(audio.destination)
  wave.start(time); wave.stop(time+length+.01)
}
function flutter(time){
  const buffer=audio.createBuffer(1,Math.floor(audio.sampleRate*.1),audio.sampleRate)
  const data=buffer.getChannelData(0)
  for(let i=0;i<data.length;i++) data[i]=(Math.random()*2-1)*(1-i/data.length)**2
  const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain()
  src.buffer=buffer
  filter.type='bandpass'
  filter.frequency.value=2400
  gain.gain.value=.18
  src.connect(filter).connect(gain).connect(audio.destination)
  src.start(time)
}
export function play(name){
  if(!audio || muted) return
  const now=audio.currentTime
  if(name==='hop'){flutter(now);flutter(now+.046);return}
  if(name==='harm'){flutter(now);note(165,now,.16,.08,'triangle');note(70,now+.03,.21,.12);return}
  const melody={open:[587,880],turn:[659,988],mend:[784,988,1175],win:[523,659,784,1046,1319],loss:[392,330,220],phase:[196,220,294,330],pick:[880]}[name]
  melody?.forEach((freq,i)=>note(freq,now+.092*i,name==='pick'?.12:.48))
}
