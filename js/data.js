/* Visit Hub Rwanda: photos, categories, destinations and sample data */
(function(){
// Real photographs of Rwanda from Wikimedia Commons. Each is credited on the Photo credits page.
var IMG={
  hero:{f:'Panoramic view of Kigali (Rwanda) at night 01.jpg',a:'Adoscam',c:'Kigali at night'},
  skyline:{f:'Kigali skyline.jpg',a:'Honeybarger',c:'Downtown Kigali seen from Kimihurura'},
  kcc:{f:'Kigali Convention center, Rwanda.jpg',a:'Jim Joel',c:'Kigali Convention Centre'},
  kivu:{f:'View of Lake Kivu from Rubona peninsula, Gisenyi, Rwanda (174132).jpg',a:'Maurice Yap',c:'Lake Kivu from the Rubona peninsula, Rubavu'},
  kivushore:{f:'Lake Kivu shoreline at Gisenyi.jpg',a:'Philip Kromer',c:'Lake Kivu shoreline at Gisenyi'},
  nyungwe:{f:'Nyungwe Canopy Walk.jpg',a:'Alex Niragira',c:'Canopy walkway, Nyungwe National Park'},
  road:{f:'Road From Kigali to Musanze.jpg',a:'johncooke',c:'On the road from Kigali to Musanze'},
  zebras:{f:'Akagera National Park - Troupeau de zèbres.jpg',a:'FlorianRenaux',c:'Zebras in Akagera National Park'},
  akagera:{f:'Akagera National Park in Rwanda.jpg',a:'Emery045',c:'Akagera National Park'},
  airport:{f:'KigaliAirport.jpg',a:'SteveRwanda',c:'Kigali International Airport'},
  city:{f:'Kigali city.jpg',a:'GATETE Pacifique',c:'Kigali city view at dusk'},
  street:{f:'High Angle View Of Kigali City Street on November 29, 2018. Emmanuel Kwizera.jpg',a:'Emmanuel Kwizera',c:'A Kigali city street'},
  bus:{f:'Nyabugogo Bus Park.jpg',a:'Mrbobax',c:'Nyabugogo bus park, Kigali'},
  isombe:{f:'ISOMBE AND RICE.jpg',a:'Mutiganda',c:'Isombe served with rice'},
  inema:{f:'Vue sur Kigali.jpg',a:'FlorianRenaux',c:'Kigali seen from the Inema Art Center'},
  tea:{f:'Sorwathe Tea Plantation, Rwanda.jpg',a:'Jeremy Weate',c:'Tea plantation in Rwanda'}
};
function enc(f){return encodeURIComponent(f.replace(/ /g,'_'))}
function src(k,w){var i=IMG[k];return i?'https://commons.wikimedia.org/wiki/Special:FilePath/'+enc(i.f)+'?width='+(w||800):''}
function page(k){return 'https://commons.wikimedia.org/wiki/File:'+enc(IMG[k].f)}

// Categories. "group" is the top-level menu each category belongs to.
var CATS={
  transport:{img:'street',group:'transport',f:[['pickup','text',1],['dest','text',1],['date','date',1],['time','time',1],['pax','number',1],['luggage','number',0],['flight','text',0]]},
  stay:{img:'kivu',group:'stay',f:[['date','date',1,'checkin'],['out','date',1,'checkout'],['guests','number',1],['rooms','number',1]]},
  experience:{img:'nyungwe',group:'todo',f:[['date','date',1],['slot','slot',1],['people','number',1]]},
  food:{img:'isombe',group:'food',f:[['date','date',1],['time','time',1],['people','number',1],['diet','text',0]]},
  event:{img:'kcc',group:'event',f:[['date','date',1],['people','number',1],['notes','text',1,'notes_event']]},
  package:{img:'bus',group:'todo',f:[['date','date',1,'start_date'],['people','number',1,'group_size'],['notes','text',0]]}
};
// Top-level menu groups shown in navigation and on the home page
var GROUPS={stay:{cats:['stay'],img:'kivu'},todo:{cats:['experience','package'],img:'nyungwe'},food:{cats:['food'],img:'isombe'},transport:{cats:['transport'],img:'street'},event:{cats:['event'],img:'kcc'}};

var INTERESTS=['culture','outdoors','wildlife','food','water','city','local','relax'];

// Destinations. Facts are general and stable; drive times are approximate.
var DEST=[
  {k:'kigali',img:'skyline',img2:'inema',loc:'Kigali',lat:-1.9500,lng:30.0588,drive:0,tags:['city','culture','food']},
  {k:'kivu',img:'kivushore',img2:'kivu',loc:'Rubavu',lat:-1.6990,lng:29.2560,drive:3.5,tags:['water','relax','local']},
  {k:'musanze',img:'road',img2:'road',loc:'Musanze',lat:-1.4990,lng:29.6340,drive:2.5,tags:['outdoors','wildlife','local']},
  {k:'nyungwe',img:'nyungwe',img2:'nyungwe',loc:'Nyungwe',lat:-2.4780,lng:29.2000,drive:5,tags:['outdoors','wildlife']},
  {k:'akagera',img:'zebras',img2:'akagera',loc:'Akagera',lat:-1.8800,lng:30.7200,drive:2.5,tags:['wildlife','outdoors']},
  {k:'rulindo',img:'tea',img2:'tea',loc:'Rulindo',lat:-1.6800,lng:29.9800,drive:1.5,tags:['outdoors','local']}
];

// Curated collections on the home page
var COLLECTIONS=[
  {k:'race',img:'kcc',ids:['L1','L4','L6','L2','L7','L20']},
  {k:'first48',img:'skyline',ids:['L1','L10','L7','L12','L15']},
  {k:'lakeforest',img:'kivu',ids:['L5','L8','L17','L9','L19']},
  {k:'local',img:'tea',ids:['L19','L16','L7','L15','L18']}
];

var PLANS=[{k:'free',price:0},{k:'starter',price:15},{k:'growth',price:35},{k:'pro',price:75}];

function pad(n){return String(n).padStart(2,'0')}
function ymd(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function addD(s,n){var p=s.split('-').map(Number);return ymd(new Date(p[0],p[1]-1,p[2]+n))}

function L(o){return Object.assign({cap:3,cancelH:24,late:0,safety:'',amen:'',incl:'',access:'',hours:'',blocked:[],status:'active',appr:'approved',featured:false,offer:0,family:false,views:0,saves:0,enq:0,tags:[]},o)}

function seed(hashpw){
  var t=ymd(new Date()),ago=function(h){return new Date(Date.now()-h*36e5).toISOString()};
  var S={v:3,cfg:{fee:2,rate:.08,rwf:1450},
  users:[
    {id:'U1',name:'Amani Visitor',email:'visitor@demo.rw',pw:hashpw,role:'visitor',phone:'+250 780 000 001',status:'active'},
    {id:'U2',name:'Hills Transfers',email:'provider@demo.rw',pw:hashpw,role:'provider',phone:'+250 780 000 002',status:'active'},
    {id:'U3',name:'Platform Admin',email:'admin@demo.rw',pw:hashpw,role:'admin',phone:'',status:'active'},
    {id:'U4',name:'Lake View Stays',email:'stays@demo.rw',pw:hashpw,role:'provider',phone:'',status:'active'},
    {id:'U5',name:'Kivu Bites',email:'food@demo.rw',pw:hashpw,role:'provider',phone:'',status:'active'},
    {id:'U6',name:'Canopy Trails',email:'trails@demo.rw',pw:hashpw,role:'provider',phone:'',status:'active'},
    {id:'U7',name:'Savannah and Hills Tours',email:'tours@demo.rw',pw:hashpw,role:'provider',phone:'',status:'active'}],
  providers:[
    {id:'P1',uid:'U2',biz:'Hills Transfers',cat:'transport',reg:'SAMPLE-001',docs:'Business registration, vehicle insurance',status:'verified',plan:'growth',at:ago(400)},
    {id:'P2',uid:'U4',biz:'Lake View Stays',cat:'stay',reg:'SAMPLE-002',docs:'Business registration, operating licence',status:'verified',plan:'starter',at:ago(380)},
    {id:'P3',uid:'U5',biz:'Kivu Bites',cat:'food',reg:'SAMPLE-003',docs:'Business registration',status:'verified',plan:'free',at:ago(300)},
    {id:'P4',uid:'U6',biz:'Canopy Trails',cat:'experience',reg:'SAMPLE-004',docs:'Business registration, guide certificates',status:'pending',plan:'free',at:ago(20)},
    {id:'P5',uid:'U7',biz:'Savannah and Hills Tours',cat:'experience',reg:'SAMPLE-005',docs:'Business registration, tour operator licence',status:'verified',plan:'pro',at:ago(350)}],
  listings:[
    L({id:'L1',pid:'P1',cat:'transport',img:'airport',title:'Kigali airport transfer',loc:'Kigali',area:'Kigali International Airport to any Kigali address',lat:-1.9686,lng:30.1395,price:30,desc:'Meet-and-greet at Kigali International Airport arrivals and a direct drive to your hotel anywhere in Kigali. Sedan for up to 3 passengers with luggage.',dur:'30 to 45 min',meet:'Airport arrivals hall',hours:'Every day, all flights (book 12 hours ahead)',incl:'Driver, fuel, waiting time up to 60 minutes after landing',access:'Step-free boarding on request; tell us about wheelchairs when booking',max:3,cap:6,cancelH:24,late:50,safety:'Seat belts for every passenger. Licensed driver.',family:true,featured:true,offer:10,tags:['city'],verified:addD(t,-12),added:addD(t,-60)}),
    L({id:'L2',pid:'P1',cat:'transport',img:'city',title:'Private car and driver, full day',loc:'Kigali',area:'Anywhere in Kigali',lat:-1.9441,lng:30.0619,price:90,desc:'A car with an English and French speaking driver for up to 9 hours inside Kigali. Fuel included.',dur:'Up to 9 hours',meet:'Your hotel',hours:'07:00 to 22:00',incl:'Driver, fuel, bottled water',max:4,cap:2,cancelH:24,late:50,safety:'Licensed driver.',family:true,blocked:[addD(t,3)],tags:['city'],verified:addD(t,-20),added:addD(t,-58)}),
    L({id:'L3',pid:'P1',cat:'package',img:'road',title:'Group transfer: Kigali to Musanze',loc:'Musanze',area:'Kigali pickup, Musanze drop-off',lat:-1.4990,lng:29.6340,price:240,desc:'Minibus for groups of up to 14, one way from Kigali to Musanze, gateway to Volcanoes National Park, with a refreshment stop.',dur:'About 2.5 hours',meet:'Agreed pickup in Kigali',hours:'Departures 06:00 to 15:00',incl:'Driver, fuel, one refreshment stop',max:14,cap:1,cancelH:48,late:0,safety:'Minibus with seat belts.',family:true,tags:['outdoors'],verified:addD(t,-30),added:addD(t,-55)}),
    L({id:'L4',pid:'P1',cat:'event',img:'kcc',title:'Event shuttle pass: hotels and venues',loc:'Kigali',area:'Central Kigali hotels and event venues',lat:-1.9536,lng:30.0930,price:15,desc:'Daily shuttle loop between central Kigali hotels and major event venues during busy event weeks. A transport service only: not an event ticket and not affiliated with any event organiser.',dur:'Full day',meet:'Partner hotel lobbies',hours:'06:30 to 23:00 on event days',incl:'Unlimited rides for the day',access:'Low-floor vehicle on request',max:10,cap:60,cancelH:24,late:0,tags:['city'],verified:addD(t,-8),added:addD(t,-40)}),
    L({id:'L5',pid:'P2',cat:'stay',img:'kivu',title:'Lakeside guesthouse room',loc:'Rubavu',area:'Near the Lake Kivu shore, Rubavu',lat:-1.7050,lng:29.2600,price:65,desc:'Double room with a garden view, a short walk from the Lake Kivu shore in Rubavu. Breakfast included.',meet:'Reception',hours:'Check-in from 14:00, check-out by 11:00',incl:'Breakfast',max:2,cap:3,cancelH:72,late:0,amen:'Breakfast, Wi-Fi, hot water, parking',access:'Ground-floor room available',family:true,blocked:[addD(t,10),addD(t,11)],tags:['water','relax'],verified:addD(t,-15),added:addD(t,-50)}),
    L({id:'L6',pid:'P2',cat:'stay',img:'skyline',title:'City guesthouse, twin room',loc:'Kigali',area:'Kimihurura, Kigali',lat:-1.9520,lng:30.0880,price:48,desc:'Quiet twin room in Kimihurura, close to restaurants and the convention area.',meet:'Reception',hours:'Check-in from 13:00, check-out by 11:00',incl:'Wi-Fi',max:2,cap:5,cancelH:48,late:50,amen:'Wi-Fi, desk, breakfast on request',tags:['city'],verified:addD(t,-10),added:addD(t,-50)}),
    L({id:'L7',pid:'P3',cat:'food',img:'isombe',title:'Kigali evening food walk',loc:'Kigali',area:'Kigali city centre',lat:-1.9469,lng:30.0596,price:35,desc:'Taste brochettes, isombe and Rwandan coffee across four stops with a local host.',dur:'3 hours',meet:'Kigali city centre (shared after confirmation)',hours:'Daily at 18:00',incl:'Food and soft drinks at four stops',max:8,cap:2,cancelH:24,late:0,safety:'Tell us about allergies when you book.',offer:15,tags:['food','culture','local'],verified:addD(t,-5),added:addD(t,-45)}),
    L({id:'L8',pid:'P3',cat:'food',img:'kivushore',title:'Lake Kivu fish dinner',loc:'Rubavu',area:'Lakeshore, Rubavu',lat:-1.6930,lng:29.2520,price:22,desc:'Set dinner of grilled lake fish and sides on the shore at sunset.',dur:'2 hours',meet:'Lakeside terrace',hours:'Daily 17:30 to 21:00',incl:'Set menu and one drink',family:true,max:12,cap:6,cancelH:12,late:0,tags:['food','water'],verified:addD(t,-25),added:addD(t,-44)}),
    L({id:'L9',pid:'P4',cat:'experience',img:'nyungwe',title:'Nyungwe canopy walk day trip',loc:'Nyungwe',area:'Nyungwe National Park',lat:-2.4780,lng:29.2000,price:120,desc:'Guided day trip to Nyungwe National Park including the canopy walkway.',dur:'Full day',meet:'Shared after confirmation',max:8,cap:2,cancelH:48,late:0,safety:'The walkway is high above the forest floor. Not suitable for people with a fear of heights.',tags:['outdoors','wildlife'],verified:addD(t,-3),added:addD(t,-3)}),
    L({id:'L10',pid:'P5',cat:'experience',img:'inema',title:'Kigali city guided tour',loc:'Kigali',area:'Kigali neighbourhoods',lat:-1.9530,lng:30.0610,price:30,desc:'Half-day guided tour of Kigali neighbourhoods, art spaces, markets and viewpoints, by car and on foot.',dur:'3 hours',meet:'Your hotel lobby',hours:'Daily 09:00 and 14:00',incl:'Guide, transport, water',max:6,cap:3,cancelH:24,late:50,safety:'Some walking on hills.',family:true,tags:['culture','city'],verified:addD(t,-7),added:addD(t,-48)}),
    L({id:'L11',pid:'P5',cat:'package',img:'zebras',title:'Akagera day safari from Kigali',loc:'Akagera',area:'Kigali pickup, Akagera National Park',lat:-1.8800,lng:30.7200,price:180,desc:'Return transport in a safari vehicle from Kigali to Akagera National Park with a game drive. Park fees are paid separately at the gate.',dur:'Full day',meet:'Your hotel, early morning',hours:'Departs 05:30',incl:'Safari vehicle, driver-guide, lunch box',max:6,cap:2,cancelH:48,late:0,safety:'Stay in the vehicle during the game drive.',family:true,featured:true,offer:10,tags:['wildlife','outdoors'],verified:addD(t,-9),added:addD(t,-46)}),
    L({id:'L12',pid:'P2',cat:'stay',img:'city',title:'Hillside hotel room, Kacyiru',loc:'Kigali',area:'Kacyiru, Kigali',lat:-1.9390,lng:30.0850,price:95,desc:'Double room with city views, 10 minutes by car from the Kigali Convention Centre. Airport pickup can be added.',meet:'Reception',hours:'Check-in from 14:00, check-out by 11:00',incl:'Breakfast, Wi-Fi',max:2,cap:4,cancelH:72,late:50,amen:'Breakfast, Wi-Fi, gym, airport pickup on request',access:'Lift to all floors',family:true,tags:['city','relax'],verified:addD(t,-6),added:addD(t,-12)}),
    L({id:'L13',pid:'P2',cat:'stay',img:'road',title:'Volcano-view guest lodge',loc:'Musanze',area:'Near Kinigi, Musanze',lat:-1.4290,lng:29.5930,price:85,desc:'Simple lodge rooms close to the Volcanoes National Park headquarters at Kinigi, good for early trekking starts.',meet:'Reception',hours:'Check-in from 13:00, check-out by 10:00',incl:'Breakfast, packed lunch on request',max:3,cap:4,cancelH:72,late:0,amen:'Breakfast, hot water, fireplace, parking',family:true,tags:['outdoors','wildlife','relax'],verified:addD(t,-18),added:addD(t,-20)}),
    L({id:'L14',pid:'P5',cat:'stay',img:'akagera',title:'Savannah tented camp',loc:'Akagera',area:'Edge of Akagera National Park',lat:-1.9000,lng:30.7000,price:140,desc:'Tented rooms with private bathrooms on the edge of the park. Dinner and breakfast included.',meet:'Camp reception',hours:'Check-in from 12:00, check-out by 10:00',incl:'Dinner, breakfast',max:2,cap:3,cancelH:72,late:0,amen:'Dinner, breakfast, solar power, hot water',tags:['wildlife','relax'],verified:addD(t,-14),added:addD(t,-30)}),
    L({id:'L15',pid:'P3',cat:'food',img:'isombe',title:'Rwandan lunch buffet',loc:'Kigali',area:'Nyarugenge, Kigali',lat:-1.9480,lng:30.0560,price:12,desc:'A lunchtime buffet of Rwandan dishes such as isombe, beans, plantain and brochettes.',dur:'1 hour',meet:'Restaurant',hours:'Daily 11:30 to 15:00',incl:'Buffet and one soft drink',family:true,max:20,cap:20,cancelH:6,late:0,tags:['food','local'],verified:addD(t,-4),added:addD(t,-9)}),
    L({id:'L16',pid:'P5',cat:'experience',img:'tea',title:'Tea country day trip',loc:'Rulindo',area:'Tea estates in Rulindo',lat:-1.6800,lng:29.9800,price:75,desc:'Day trip from Kigali to the tea-growing hills of Rulindo, with a walk through the plantations and a tasting.',dur:'Full day',meet:'Your hotel',hours:'Departs 07:30',incl:'Transport, guide, tasting, lunch',max:8,cap:2,cancelH:48,late:0,family:true,tags:['outdoors','local'],verified:addD(t,-11),added:addD(t,-15)}),
    L({id:'L17',pid:'P1',cat:'transport',img:'bus',title:'Kigali to Rubavu private transfer',loc:'Rubavu',area:'Kigali pickup, Rubavu drop-off',lat:-1.6990,lng:29.2560,price:150,desc:'Private car from any Kigali address to Rubavu on Lake Kivu, with a stop on the way.',dur:'About 3.5 hours',meet:'Your Kigali address',hours:'Departures 06:00 to 14:00',incl:'Driver, fuel, one stop',max:4,cap:2,cancelH:48,late:50,family:true,tags:['water'],verified:addD(t,-16),added:addD(t,-25)}),
    L({id:'L18',pid:'P5',cat:'experience',img:'street',title:'Kigali markets and crafts walk',loc:'Kigali',area:'Kigali markets',lat:-1.9400,lng:30.1100,price:25,desc:'A guided walk through busy Kigali markets and craft stalls, with time to shop from local makers.',dur:'3 hours',meet:'Shared after confirmation',hours:'Daily 10:00',incl:'Guide, water',max:8,cap:3,cancelH:24,late:0,tags:['local','culture','city'],verified:addD(t,-2),added:addD(t,-6)}),
    L({id:'L19',pid:'P5',cat:'experience',img:'kivushore',title:'Lake Kivu fishing community morning',loc:'Rubavu',area:'Lakeshore near Rubavu',lat:-1.7100,lng:29.2650,price:28,desc:'Meet local families on the Lake Kivu shore, learn how the evening fishing works and share a simple breakfast.',dur:'3 hours',meet:'Shared after confirmation',hours:'Daily 07:00',incl:'Host, breakfast',max:8,cap:2,cancelH:24,late:0,family:true,tags:['local','water','culture'],verified:addD(t,-13),added:addD(t,-14)}),
    L({id:'L20',pid:'P1',cat:'event',img:'kcc',title:'Conference delegate transfer package',loc:'Kigali',area:'Airport, hotels and the Kigali Convention Centre',lat:-1.9536,lng:30.0930,price:85,desc:'For conference delegates: airport arrival and departure transfers plus daily hotel-to-venue shuttle for up to 5 days.',dur:'Up to 5 days',meet:'Airport arrivals hall',hours:'All flights, event days 06:30 to 23:00',incl:'Two airport transfers, daily shuttle pass',max:1,cap:40,cancelH:72,late:50,tags:['city'],verified:addD(t,-1),added:addD(t,-2),appr:'pending'})
  ],
  reviews:[],bookings:[],tickets:[],notifs:[],audit:[],saved:{},trips:[],enquiries:[],groups:[],searches:0,session:null};
  // Demo reviews: clearly labelled as demo data in the interface.
  var R=function(lid,r,ty,mo,txt,rep){S.reviews.push({id:'R'+lid+S.reviews.length,bid:'',lid:lid,uid:'',demo:true,name:'Demo traveller',rating:r,type:ty,visited:mo,text:txt,at:ago(24*(10+S.reviews.length*5)),reply:rep||'',helpful:S.reviews.length%4,status:'ok'})};
  R('L1',5,'business','2026-11','Driver was waiting at arrivals with a sign and the car was clean. Easy start to the trip.','Thank you for riding with us.');
  R('L1',4,'couple','2026-10','On time and friendly. Took about 35 minutes to Kimihurura in the evening.');
  R('L7',5,'friends','2026-11','Great way to try local food. The isombe stop was our favourite.');
  R('L7',4,'solo','2026-09','Good host and good portions. Wear comfortable shoes, there is some walking.');
  R('L5',5,'couple','2026-08','Quiet garden and a short walk to the lake. Breakfast was simple and good.','We are glad you enjoyed the garden.');
  R('L10',4,'family','2026-10','Our kids enjoyed the markets and the viewpoints. Three hours felt right.');
  R('L11',5,'family','2026-07','Saw zebras, giraffes and hippos. Long day but worth it.');
  R('L11',3,'friends','2026-09','Good guide, but the early start was hard and lunch was basic.');
  return S;
}

window.VH={IMG:IMG,src:src,page:page,CATS:CATS,GROUPS:GROUPS,INTERESTS:INTERESTS,DEST:DEST,COLLECTIONS:COLLECTIONS,PLANS:PLANS,seed:seed,ymd:ymd,addD:addD};
})();
