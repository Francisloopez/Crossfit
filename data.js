// Datos: movimientos, cargas Rx de referencia (kg, hombre/mujer) y clásicos
// Generador de WODs: lógica pura (navegador y Node)
const EQUIP = {db:'Mancuernas',kb:'Kettlebell',bb:'Barra con discos',bar:'Barra de dominadas',rings:'Anillas',box:'Cajón',wb:'Balón (wall ball)',rope:'Comba',row:'Remo',bike:'Bici',sb:'Saco de arena',ski:'SkiErg',ab:'Rueda abdominal'};
const M = (name,group,eq,lvl,unit,base)=>({name,group,eq,lvl,unit,base});
const MOVES = [
 M('Sentadillas','piernas',[],0,'',20), M('Zancadas','piernas',[],0,'',20), M('Sentadilla búlgara','piernas',[],1,'',12),
 M('Pistols asistidas','piernas',[],2,'',8), M('Goblet squat','piernas',['kb','db'],0,'',15), M('Front squat','piernas',['bb'],1,'',12),
 M('Back squat','piernas',['bb'],1,'',12), M('Step-ups al cajón','piernas',['box'],0,'',20), M('Box jumps','piernas',['box'],0,'',15),
 M('Flexiones','empuje',[],0,'',15), M('Pike push-ups','empuje',[],1,'',10), M('Handstand push-ups','empuje',[],2,'',8),
 M('Fondos en cajón','empuje',['box'],0,'',15), M('Press con mancuernas','empuje',['db'],0,'',12), M('Push press','empuje',['bb'],1,'',12),
 M('Remo con mancuerna','tracción',['db','kb'],0,'',12), M('Remo australiano','tracción',['bar','rings'],0,'',12),
 M('Dominadas','tracción',['bar','rings'],1,'',8), M('Chest to bar','tracción',['bar'],2,'',8), M('Muscle-ups','tracción',['rings'],2,'',5),
 M('Peso muerto','bisagra',['bb','db','kb'],0,'',12), M('KB swings','bisagra',['kb'],0,'',20), M('Puentes de glúteo','bisagra',[],0,'',20),
 M('Power clean','bisagra',['bb'],1,'',10), M('DB snatch','bisagra',['db'],1,'',10), M('Sumo deadlift high pull','bisagra',['kb','bb'],1,'',15),
 M('Sit-ups','core',[],0,'',20), M('V-ups','core',[],1,'',15), M('Russian twists','core',[],0,'',30),
 M('Rodillas al pecho colgado','core',['bar','rings'],0,'',12), M('Toes to bar','core',['bar'],2,'',10),
 M('Burpees','total',[],0,'',12), M('Thrusters','total',['bb','db'],1,'',12), M('Wall balls','total',['wb'],0,'',20),
 M('Devil press','total',['db'],1,'',8), M('Burpee box jump over','total',['box'],1,'',10),
 M('Farmer carry','acarreo',['db','kb'],0,'m',40),
 M('Remo','cardio',['row'],0,'cal',15), M('Bici','cardio',['bike'],0,'cal',15), M('Comba (simples)','cardio',['rope'],0,'',50),
 M('Dobles de comba','cardio',['rope'],1,'',30), M('Mountain climbers','cardio',[],0,'',40), M('Jumping jacks','cardio',[],0,'',50), M('Correr','cardio',[],0,'m',200),
 M('Sandbag clean','bisagra',['sb'],1,'',10), M('Sandbag carry','acarreo',['sb'],0,'m',40), M('Sandbag over shoulder','total',['sb'],0,'',12),
 M('SkiErg','cardio',['ski'],0,'cal',15), M('Rueda abdominal','core',['ab'],1,'',12), M('Overhead squat','piernas',['bb'],2,'',10),
 M('Hang power snatch','bisagra',['bb'],2,'',10), M('Wall walks','empuje',[],1,'',5), M('Hollow rocks','core',[],1,'',20), M('Burpee pull-ups','total',['bar'],1,'',10),
 M('Hang power clean','bisagra',['bb'],1,'',9), M('Push jerk','empuje',['bb'],1,'',6), M('Clean','bisagra',['bb'],2,'',10), M('Clean and jerk','bisagra',['bb'],2,'',10), M('Snatch','bisagra',['bb'],2,'',10), M('Fondos en anillas','empuje',['rings'],2,'',15)
];
const LOAD = {'Thrusters':['bb',43,29],'Front squat':['bb',61,43],'Back squat':['bb',61,43],'Push press':['bb',43,29],'Power clean':['bb',61,43],'Peso muerto':['bb',102,70],
 'Sumo deadlift high pull':['bb',43,29],'Goblet squat':['kb',24,16],'KB swings':['kb',24,16],'Remo con mancuerna':['db',22.5,15],'Press con mancuernas':['db',22.5,15,' c/u'],
 'DB snatch':['db',22.5,15],'Devil press':['db',22.5,15,' c/u'],'Farmer carry':['kb',24,16,' c/mano'],'Wall balls':['wb',9,6],'Hang power clean':['bb',70,47],'Push jerk':['bb',70,47],'Clean':['bb',61,43],'Clean and jerk':['bb',61,43],'Snatch':['bb',61,43],'Sandbag clean':['sb',40,25],'Sandbag over shoulder':['sb',40,25],'Overhead squat':['bb',43,29],'Hang power snatch':['bb',43,29],'Box jumps':['h'],'Burpee box jump over':['h'],'Step-ups al cajón':['h']};
const WARM = {piernas:'10 sentadillas lentas + 10 zancadas',empuje:'Círculos de hombro + 10 flexiones lentas',tracción:'Colgarse 20 s + 10 remos escapulares',bisagra:'10 buenos días sin peso + 10 puentes',core:'30 s plancha + 10 dead bugs',total:'5 burpees lentos',cardio:'2 min de ritmo suave',acarreo:'Paseo ligero de 30 m'};
// Clásicos: rx = avanzado, sc = escalado (principiante/intermedio)
// Clásicos (cargas Rx oficiales en kg, hombre/mujer). Movimiento, repeticiones y, si cambia, carga propia.
const CLASSICS=[
{n:'Cindy',k:'amrap',m:20,d:'AMRAP 20 min.',rx:[['Dominadas',5],['Flexiones',10],['Sentadillas',15]],sc:[['Remo australiano',5],['Flexiones',10],['Sentadillas',15]]},
{n:'Mary',k:'amrap',m:20,d:'AMRAP 20 min.',rx:[['Handstand push-ups',5],['Pistols asistidas',10],['Dominadas',15]],sc:[['Pike push-ups',5],['Zancadas',10],['Remo australiano',15]]},
{n:'Chelsea',k:'emom',m:30,all:1,d:'Cada minuto durante 30 min, haz todo el bloque.',rx:[['Dominadas',5],['Flexiones',10],['Sentadillas',15]],sc:[['Remo australiano',5],['Flexiones',10],['Sentadillas',15]]},
{n:'Fran',k:'ladder',m:12,sch:[21,15,9],rx:[['Thrusters',1],['Dominadas',1]],sc:[['Thrusters',1],['Remo australiano',1]]},
{n:'Diane',k:'ladder',m:12,sch:[21,15,9],rx:[['Peso muerto',1],['Handstand push-ups',1]],sc:[['Peso muerto',1],['Pike push-ups',1]]},
{n:'Elizabeth',k:'ladder',m:15,sch:[21,15,9],rx:[['Clean',1],['Fondos en anillas',1]],sc:[['Power clean',1],['Fondos en cajón',1]]},
{n:'Annie',k:'ladder',m:15,sch:[50,40,30,20,10],rx:[['Dobles de comba',1],['Sit-ups',1]],sc:[['Comba (simples)',1],['Sit-ups',1]]},
{n:'Karen',k:'chipper',m:15,rx:[['Wall balls',150]],sc:[['Wall balls',75]]},
{n:'Grace',k:'chipper',m:10,rx:[['Clean and jerk',30]],sc:[['Clean and jerk',30]]},
{n:'Isabel',k:'chipper',m:12,rx:[['Snatch',30]],sc:[['Snatch',30]]},
{n:'Angie',k:'chipper',m:25,rx:[['Dominadas',100],['Flexiones',100],['Sit-ups',100],['Sentadillas',100]],sc:[['Remo australiano',50],['Flexiones',50],['Sit-ups',50],['Sentadillas',50]]},
{n:'Barbara',k:'rft',m:35,rd:5,d:'5 rondas con 3 min de descanso entre rondas (o 5 rondas por tiempo sin descanso).',rx:[['Dominadas',20],['Flexiones',30],['Sit-ups',40],['Sentadillas',50]],sc:[['Remo australiano',10],['Flexiones',15],['Sit-ups',20],['Sentadillas',25]]},
{n:'Helen',k:'rft',m:15,rd:3,rx:[['Correr',400],['KB swings',21],['Dominadas',12]],sc:[['Correr',400],['KB swings',21],['Remo australiano',12]]},
{n:'Nancy',k:'rft',m:20,rd:5,rx:[['Correr',400],['Overhead squat',15]],sc:[['Correr',400],['Front squat',15]]},
{n:'DT',k:'rft',m:20,rd:5,rx:[['Peso muerto',12,[70,47]],['Hang power clean',9],['Push jerk',6]],sc:[['Peso muerto',12,[70,47]],['Hang power clean',9],['Push press',6,[70,47]]]},
{n:'Murph',k:'chipper',m:60,d:'Por tiempo, con chaleco de 9/6 kg si puedes. Dominadas, flexiones y sentadillas se pueden repartir.',rx:[['Correr',1600],['Dominadas',100],['Flexiones',200],['Sentadillas',300],['Correr',1600]],sc:[['Correr',1600],['Remo australiano',50],['Flexiones',100],['Sentadillas',150],['Correr',1600]]}
];
