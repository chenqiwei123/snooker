// Cosmetic specifications in metres. Switching cues never changes shot physics.
export const cues=[
  {name:'白蜡木',tip:.0049,shaft:'#d2a166',ferrule:'#b8904f',butt:'#271612',ring:'#d29c4e',label:'铜箍 · 9.8 mm'},
  {name:'枫木',tip:.00625,shaft:'#f1d396',ferrule:'#ede6cf',butt:'#7d2c1d',ring:'#eed4a1',label:'白箍 · 12.5 mm'},
  {name:'碳纤维',tip:.0059,shaft:'#38414a',ferrule:'#20242c',butt:'#11171a',ring:'#73c3ce',label:'黑箍 · 11.8 mm'}
];
export function cueId(i){return Number.isInteger(i)&&cues[i]?i:0;}
