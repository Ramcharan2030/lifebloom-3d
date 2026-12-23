// Areas (sft) and room sizes exactly as printed in the Myscape Palma brochure, in the order of the numbers on each plan.
const r=s=>s.split('; ').map(v=>v.split('|')).map(([a,b])=>[a,b.replace(/(\d+)-(\d+)/g,'$1′$2″').replaceAll('x',' × ').replaceAll('/',' / ')])
const west="Drawing room|17-0x11-0; Living room|",mid="Bedroom 2|12-0x10-9; Toilet 2|8-10x4-6; ",tail="Toilet 3|8-10x4-6; Kitchen|11-3x8-6; Utility|6-9x7-6; AC ledge|3-1x9-0"
const east="Drawing room|16-7x11-4; Living room|11-0x20-5; Study|11-0x10-1; Sit-out|11-0x7-0; Pooja|3-7x2-9; ",beds="Master bedroom|12-0x14-0; Master closet|5-1x6-10; Master toilet|6-7x6-10; Bedroom 2|11-8x11-6; Toilet 2|8-6x4-10; Bedroom 3|11-8x11-3; Toilet 3|8-6x4-9; ",back="Kitchen|10-0x8-6; Store|3-7x8-10; Utility|4-5x8-6; AC ledge|"
const T={
 A1:{facing:'West',carpet:1455,wall:166,balcony:161,common:659,saleable:2441,rooms:r(west+"23-0x10-6; Dining room|11-0x14-4; Powder room|4-3x5-10; Balcony|11-0x7-0; Master bedroom|12-0x14-6; Master closet|5-8x5-5; Master toilet|5-8x8-9; "+mid+"Balcony|4-5x17-9; Bedroom 3|12-0x10-3; "+tail)},
 A2:{facing:'West',carpet:1443,wall:163,balcony:154,common:652,saleable:2412,rooms:r(west+"21-8x10-6; Balcony|6-6x11-0; Dining room|11-0x14-4; Balcony|11-0x6-10; Powder room|4-3x5-10; Master bedroom|12-0x14-6; Master closet|5-8x5-5; Master toilet|5-8x8-9; "+mid+"Bedroom 3|12-0x10-3; "+tail)},
 A4:{facing:'East',carpet:1555,wall:188,balcony:152,common:701,saleable:2596,rooms:r(east+"Dining room|11-6x10-0/14-7; Powder room|6-0x4-0; Balcony|6-5x10-8; "+beds+back+"3-1x11-0/3-1x9-7")},
 A5:{facing:'East',carpet:1568,wall:188,balcony:81,common:680,saleable:2517,rooms:r(east+"Dining room|12-8x10-0/14-7; Powder room|6-0x4-0; "+beds+back+"3-1x11-1/3-1x9-7")},
 A6:{facing:'East',carpet:1568,wall:188,balcony:163,common:710,saleable:2629,rooms:r(east+"Dining room|12-8x10-0/14-7; Powder room|6-0x4-0; "+beds+"Balcony|4-6x17-9; "+back+"3-1x11-1/3-1x9-7")},
 B1:{facing:'West',carpet:1166,wall:160,balcony:84,common:522,saleable:1932,rooms:r("Living room|12-0x12-9; Dining room|12-0x16-6; Balcony|12-8x6-6; Master bedroom|14-1x12-0; Master closet|5-5x4-9; Master toilet|5-3x8-4; Bedroom 2|12-0x10-4; Toilet 2|8-1x4-6; Bedroom 3|12-0x10-0; Toilet 3|8-1x4-8; Kitchen|9-3x9-3; Utility|4-6x9-3; AC ledge|3-1x9-0")},
 B3:{facing:'East',carpet:1167,wall:161,balcony:84,common:522,saleable:1934,rooms:r("Living room|12-0x13-7; Dining room|12-0x15-8; Balcony|12-8x6-6; Master bedroom|14-1x12-0; Master closet|5-6x4-8; Master toilet|5-2x8-7; Bedroom 2|12-0x10-4; Toilet 2|8-1x4-6; Bedroom 3|12-0x10-1; Toilet 3|8-1x4-8; Kitchen|9-3x9-0; Utility|4-6x9-0; AC ledge|3-1x9-3")}}
for(const k in T)T[k].plan=k
export const FLATS={A1:T.A1,A2:T.A2,A3:T.A2,A4:T.A4,A5:T.A5,A6:T.A6,B1:T.B1,B2:T.B1,B3:T.B3,B4:T.B3,B5:T.B3,B6:T.B3}
