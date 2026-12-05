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
 M('Hang power snatch','bisagra',['bb'],2,'',10), M('Wall walks','empuje',[],1,'',5), M('Hollow rocks','core',[],1,'',20), M('Burpee pull-ups','total',['bar'],1,'',10)
];
const LOAD = {'Thrusters':['bb',43,29],'Front squat':['bb',61,43],'Back squat':['bb',61,43],'Push press':['bb',43,29],'Power clean':['bb',61,43],'Peso muerto':['bb',102,70],
 'Sumo deadlift high pull':['bb',43,29],'Goblet squat':['kb',24,16],'KB swings':['kb',24,16],'Remo con mancuerna':['db',22.5,15],'Press con mancuernas':['db',22.5,15,' c/u'],
 'DB snatch':['db',22.5,15],'Devil press':['db',22.5,15,' c/u'],'Farmer carry':['kb',24,16,' c/mano'],'Wall balls':['wb',9,6],'Sandbag clean':['sb',40,25],'Sandbag over shoulder':['sb',40,25],'Overhead squat':['bb',43,29],'Hang power snatch':['bb',43,29],'Box jumps':['h'],'Burpee box jump over':['h'],'Step-ups al cajón':['h']};
const WARM = {piernas:'10 sentadillas lentas + 10 zancadas',empuje:'Círculos de hombro + 10 flexiones lentas',tracción:'Colgarse 20 s + 10 remos escapulares',bisagra:'10 buenos días sin peso + 10 puentes',core:'30 s plancha + 10 dead bugs',total:'5 burpees lentos',cardio:'2 min de ritmo suave',acarreo:'Paseo ligero de 30 m'};
// Clásicos: rx = avanzado, sc = escalado (principiante/intermedio)
const CLASSICS = [
 {n:'Cindy',k:'amrap',m:20,t:'AMRAP 20 min',rx:['5 Dominadas','10 Flexiones','15 Sentadillas'],sc:['5 Remo australiano','10 Flexiones (rodillas si hace falta)','15 Sentadillas']},
 {n:'Mary',k:'amrap',m:20,t:'AMRAP 20 min',rx:['5 Handstand push-ups','10 Pistols','15 Dominadas'],sc:['5 Pike push-ups','10 Zancadas','15 Remo australiano']},
 {n:'Chelsea',k:'emom',m:30,t:'EMOM 30 min: cada minuto, sin parar',rx:['5 Dominadas','10 Flexiones','15 Sentadillas'],sc:['5 Remo australiano','10 Flexiones','15 Sentadillas']},
 {n:'Fran',k:'ladder',m:12,t:'21-15-9 por tiempo (cap 12 min)',rx:['Thrusters (43/29 kg)','Dominadas'],sc:['Thrusters ligeros','Remo australiano']},
 {n:'Karen',k:'chipper',m:15,t:'Por tiempo (cap 15 min)',rx:['150 Wall balls'],sc:['75 Wall balls']},
 {n:'Angie',k:'chipper',m:25,t:'Por tiempo (cap 25 min)',rx:['100 Dominadas','100 Flexiones','100 Sit-ups','100 Sentadillas'],sc:['50 Remo australiano','50 Flexiones','50 Sit-ups','50 Sentadillas']},
 {n:'Barbara',k:'rft',m:35,t:'5 rondas, 3 min de descanso entre rondas',rx:['20 Dominadas','30 Flexiones','40 Sit-ups','50 Sentadillas'],sc:['10 Remo australiano','15 Flexiones','20 Sit-ups','25 Sentadillas']},
 {n:'Helen',k:'rft',m:15,t:'3 rondas por tiempo (cap 15 min)',rx:['400 m Correr','21 KB swings','12 Dominadas'],sc:['400 m Correr','15 KB swings','12 Remo australiano']},
 {n:'Nancy',k:'rft',m:20,t:'5 rondas por tiempo (cap 20 min)',rx:['400 m Correr','15 Overhead squats'],sc:['400 m Correr','15 Sentadillas con mancuerna sobre cabeza']},
 {n:'Annie',k:'ladder',m:15,t:'50-40-30-20-10 por tiempo (cap 15 min)',rx:['Dobles de comba','Sit-ups'],sc:['Comba simples (x2)','Sit-ups']},
 {n:'DT',k:'rft',m:20,t:'5 rondas por tiempo (cap 20 min)',rx:['12 Peso muerto (70 kg)','9 Hang power clean','6 Push jerk'],sc:['12 Peso muerto ligero','9 Hang power clean ligero','6 Push press ligero']},
 {n:'Murph',k:'chipper',m:60,t:'Por tiempo (cap 60 min), con chaleco si puedes',rx:['1,6 km Correr','100 Dominadas','200 Flexiones','300 Sentadillas','1,6 km Correr'],sc:['1,6 km Correr','50 Remo australiano','100 Flexiones','150 Sentadillas','1,6 km Correr']}
];
