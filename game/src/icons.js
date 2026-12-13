// All pictograms share a 24-unit pen grid.
const glyphs={
  lance:'M3 21 16 8M10 10l4 4M13 8l2-4 7-2-2 7-4 2Z',
  bow:'M4 3q0 17 17 17L4 3M3 21 20 4M15 4h5v5',
  flask:'M9 3h6M10 3v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8M10 17h.5M13 19h.5',
  leaf:'M4 18Q1 5 21 3q-1 20-14 16M3 22l12-12M9 16v-5',
  shield:'M12 2 3 6q0 12 9 16 9-4 9-16ZM12 7v9M8 11h8',
  sting:'M3 5q11 0 10 13-7 1-10-13ZM10 7l6-4 4 4 1 6-6 7-4-1M16 10l5-3',
  fist:'M4 13V6l3-1 2-2 4 1 3-1 4 3v9l-4 6H8l-5-7 5-4 6 1-1 3H9M8 5v4m4-5v4m4-4v5',
  moth:'M12 11Q9 4 2 3q0 10 5 10-4 4-1 7 4 1 6-4 2 5 6 4 3-3-1-7 5 0 5-10-7 1-10 8ZM12 8v10M9 3l3 5 3-5',
  paw:'M5 15q7-10 14 0t-7 4Q2 23 5 15M3 8v2m6-6v2m6-2v2m6 2v2',
  tower:'M4 21h16L18 8l2-1V3h-4v2h-2V3h-4v2H8V3H4v4l2 1ZM7 9h10m-6 11v-5h2v5',
  crown:'M3 6l5 5 4-8 4 8 5-5-2 12H5ZM6 21h12',
  kite:'M11 2l9 6-9 10L3 8ZM11 2v16M3 8h17m-9 10q5 5 9 1',
  crane:'M2 6l8 5 7-9-2 10 5-3 2 3-3-1-6 8-6-4-5 2 4-4ZM10 11l3 8 2-7',
  attack:'M3 3l5 1 12 13-3 3L4 8ZM14 21l7-7M21 21l-2-2M15 8l3-4 4-1-1 5-4 3M9 15l-5 5M3 14l7 7M3 21l2-2',
  spark:'M12 2q1 9 10 10-9 1-10 10-1-9-10-10 9-1 10-10M4 3v4M2 5h4m13 11v5m-2.5-2.5h5',
  heart:'M12 21 3 12C-2 4 8 0 12 7 16 0 26 4 21 12Z',
  move:'M3 21h18M5 17l5-6-2-7h7l1 7 5 4-1 2ZM8 10h7M2 8h2m-3 4h4',
  target:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 2v5m10 5h-5m-5 10v-5M2 12h5m5 0h.1',
  wind:'M3 8h11a3 3 0 1 0-3-3M2 12h17a2 2 0 1 0-2-2M4 16h9a3 3 0 1 1-3 3',
  clock:'M5 3h14M5 21h14M7 4v4l5 4 5-4V4M7 20v-4l5-4 5 4v4M9 18h6',
  wave:'M2 7q2-4 5 0t5 0 5 0 5 0M2 13q2-4 5 0t5 0 5 0 5 0M2 19q2-4 5 0t5 0 5 0 5 0',
  salt:'M2 18l6-8 3 3 4-9 7 14ZM8 10l3 8m4-14 3 14',
  crack:'M3 3l7 8-7 3m7-3 4 3-3 8m3-8 7-3m-10 0 5-8',
  shrine:'M2 4q10 3 20 0M4 10h16M8 6 6 21M16 6l2 15M12 6v4m0 3v3',
  undo:'M9 5l-6 6 6 6M4 11h10q7 0 7 6v2',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
  flag:'M5 22V3m0 1q4-4 8 0t8 0v10q-4 4-8 0t-8 0',
  skull:'M8 21v-4q-5-1-5-6a9 9 0 1 1 18 0q0 5-5 6v4ZM8 10v2m8-2v2m-4 6v2',
  flame:'M11 2q-1 5-5 9c-7 13 18 15 13 1l-4-5v5q2-4-4-10ZM9 20l3-6 3 6',
  hook:'M11 6a2 2 0 1 1 2 0L12 14a5 5 0 1 0 10 0v-4l-4 4M2 8h6m-5 5h5',
  book:'M4 3h14q4 0 3 5h-4M6 3q-2 0-2 3v12h11M4 18H2q0 4 4 4h9q3 0 3-4V5M8 8h6m-6 4h5',
  sound:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q6 7 0 14',
  mute:'M3 9h4l5-5v16l-5-5H3ZM16 9l6 6m0-6-6 6',
  help:'M7 8a5 5 0 1 1 8 4q-3 1-3 4m0 4v.2',
  next:'M4 12h16m-7-7 7 7-7 7',
  prev:'M20 12H4m7 7-7-7 7-7',
  check:'M3 12l6 6L21 5',
  lock:'M5 10h14v11H5ZM8 10V7a4 4 0 1 1 8 0v3m-4 5v2',
  eye:'M2 12Q12-2 22 12 12 26 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  close:'M5 5l14 14M19 5 5 19',
  map:'M3 4l6 2 6-3 6 2v15l-6-2-6 3-6-2ZM9 6v15m6-18v15',
  warning:'M12 2 1 21h22ZM12 9v5m0 3v.2',
  token:'M4 5l8-3 8 3 1 11-9 6-9-6ZM12 6l3 5-3 5-3-5Z'
}
export function icon(key,size=20){
  return '<svg class="icon" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-'+key+'"/></svg>'
}
export function glyphLibrary(){
  return Object.entries(glyphs).map(([name,d])=>'<path id="i-'+name+'" fill="'+(name==='heart'?'currentColor':'none')+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="'+d+'"/>').join('')
}
