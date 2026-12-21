/* Visit Hub Rwanda: photos, categories and sample data */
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

var CATS={
  transport:{img:'street',f:[['pickup','text',1],['dest','text',1],['date','date',1],['time','time',1],['pax','number',1],['luggage','number',0],['flight','text',0]]},
  stay:{img:'kivu',f:[['date','date',1,'checkin'],['out','date',1,'checkout'],['guests','number',1],['rooms','number',1]]},
  experience:{img:'nyungwe',f:[['date','date',1],['slot','slot',1],['people','number',1]]},
  food:{img:'isombe',f:[['date','date',1],['time','time',1],['people','number',1],['diet','text',0]]},
  event:{img:'kcc',f:[['date','date',1],['people','number',1],['notes','text',1,'notes_event']]},
  package:{img:'bus',f:[['date','date',1,'start_date'],['people','number',1,'group_size'],['notes','text',0]]}
};

var DEST=[
  {k:'kigali',img:'skyline',loc:'Kigali'},
  {k:'kivu',img:'kivushore',loc:'Rubavu'},
  {k:'nyungwe',img:'nyungwe',loc:'Nyungwe'},
  {k:'akagera',img:'zebras',loc:'Akagera'},
  {k:'musanze',img:'road',loc:'Musanze'}
];

function pad(n){return String(n).padStart(2,'0')}
function ymd(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function addD(s,n){var p=s.split('-').map(Number);return ymd(new Date(p[0],p[1]-1,p[2]+n))}

function seed(hashpw){
  var t=ymd(new Date()),ago=function(h){return new Date(Date.now()-h*36e5).toISOString()};
  var S={v:2,cfg:{fee:2,rate:.08},
  users:[
    {id:'U1',name:'Amani Visitor',email:'visitor@demo.rw',pw:hashpw,role:'visitor',phone:'+250 780 000 001',status:'active'},
    {id:'U2',name:'Hills Transfers',email:'provider@demo.rw',pw:hashpw,role:'provider',phone:'+250 780 000 002',status:'active'},
    {id:'U3',name:'Platform Admin',email:'admin@demo.rw',pw:hashpw,role:'admin',phone:'',status:'active'},
    {id:'U4',name:'Lake View Stays',email:'stays@demo.rw',pw:hashpw,role:'provider',phone:'',status:'active'},
    {id:'U5',name:'Kivu Bites',email:'food@demo.rw',pw:hashpw,role:'provider',phone:'',status:'active'},
    {id:'U6',name:'Canopy Trails',email:'trails@demo.rw',pw:hashpw,role:'provider',phone:'',status:'active'}],
  providers:[
    {id:'P1',uid:'U2',biz:'Hills Transfers',cat:'transport',reg:'SAMPLE-001',docs:'Business registration, vehicle insurance',status:'verified',at:ago(400)},
    {id:'P2',uid:'U4',biz:'Lake View Stays',cat:'stay',reg:'SAMPLE-002',docs:'Business registration, operating licence',status:'verified',at:ago(380)},
    {id:'P3',uid:'U5',biz:'Kivu Bites',cat:'food',reg:'SAMPLE-003',docs:'Business registration',status:'verified',at:ago(300)},
    {id:'P4',uid:'U6',biz:'Canopy Trails',cat:'experience',reg:'SAMPLE-004',docs:'Business registration, guide certificates',status:'pending',at:ago(20)}],
  listings:[
    {id:'L1',pid:'P1',cat:'transport',img:'airport',title:'Kigali airport transfer',loc:'Kigali',price:30,desc:'Meet-and-greet at Kigali International Airport arrivals and a direct drive to your hotel anywhere in Kigali. Sedan for up to 3 passengers with luggage.',dur:'30 to 45 min',meet:'Airport arrivals hall',max:3,cap:6,cancelH:24,late:50,safety:'Seat belts for every passenger. Licensed driver.',amen:'',blocked:[],status:'active'},
    {id:'L2',pid:'P1',cat:'transport',img:'city',title:'Private car and driver, full day',loc:'Kigali',price:90,desc:'A car with an English and French speaking driver for up to 9 hours inside Kigali. Fuel included.',dur:'Up to 9 hours',meet:'Your hotel',max:4,cap:2,cancelH:24,late:50,safety:'Licensed driver.',amen:'',blocked:[addD(t,3)],status:'active'},
    {id:'L3',pid:'P1',cat:'package',img:'road',title:'Group transfer: Kigali to Musanze',loc:'Musanze',price:240,desc:'Minibus for groups of up to 14, one way from Kigali to Musanze, gateway to Volcanoes National Park, with a refreshment stop.',dur:'About 2.5 hours',meet:'Agreed pickup in Kigali',max:14,cap:1,cancelH:48,late:0,safety:'Minibus with seat belts.',amen:'',blocked:[],status:'active'},
    {id:'L4',pid:'P1',cat:'event',img:'kcc',title:'Event shuttle pass: hotels and venues',loc:'Kigali',price:15,desc:'Daily shuttle loop between central Kigali hotels and major event venues during busy event weeks. A transport service only: not an event ticket and not affiliated with any event organiser.',dur:'Full day',meet:'Partner hotel lobbies',max:10,cap:60,cancelH:24,late:0,safety:'',amen:'',blocked:[],status:'active'},
    {id:'L5',pid:'P2',cat:'stay',img:'kivu',title:'Lakeside guesthouse room',loc:'Rubavu',price:65,desc:'Double room with a garden view, a short walk from the Lake Kivu shore in Rubavu. Breakfast included.',dur:'',meet:'Reception',max:2,cap:3,cancelH:72,late:0,safety:'',amen:'Breakfast, Wi-Fi, hot water, parking',blocked:[addD(t,10),addD(t,11)],status:'active'},
    {id:'L6',pid:'P2',cat:'stay',img:'skyline',title:'City guesthouse, twin room',loc:'Kigali',price:48,desc:'Quiet twin room in Kimihurura, close to restaurants and the convention area.',dur:'',meet:'Reception',max:2,cap:5,cancelH:48,late:50,safety:'',amen:'Wi-Fi, desk, breakfast on request',blocked:[],status:'active'},
    {id:'L7',pid:'P3',cat:'food',img:'isombe',title:'Kigali evening food walk',loc:'Kigali',price:35,desc:'Taste brochettes, isombe and Rwandan coffee across four stops with a local host.',dur:'3 hours',meet:'Kigali city centre (shared after confirmation)',max:8,cap:2,cancelH:24,late:0,safety:'Tell us about allergies when you book.',amen:'',blocked:[],status:'active'},
    {id:'L8',pid:'P3',cat:'food',img:'kivushore',title:'Lake Kivu fish dinner',loc:'Rubavu',price:22,desc:'Set dinner of grilled lake fish and sides on the shore at sunset.',dur:'2 hours',meet:'Lakeside terrace',max:12,cap:6,cancelH:12,late:0,safety:'',amen:'',blocked:[],status:'active'},
    {id:'L9',pid:'P4',cat:'experience',img:'nyungwe',title:'Nyungwe canopy walk day trip',loc:'Nyungwe',price:120,desc:'Guided day trip to Nyungwe National Park including the canopy walkway.',dur:'Full day',meet:'Shared after confirmation',max:8,cap:2,cancelH:48,late:0,safety:'The walkway is high above the forest floor. Not suitable for people with a fear of heights.',amen:'',blocked:[],status:'active'},
    {id:'L10',pid:'P2',cat:'experience',img:'inema',title:'Kigali city guided tour',loc:'Kigali',price:30,desc:'Half-day guided tour of Kigali neighbourhoods, art spaces, markets and viewpoints, by car and on foot.',dur:'3 hours',meet:'Your hotel lobby',max:6,cap:3,cancelH:24,late:50,safety:'Some walking on hills.',amen:'',blocked:[],status:'active'},
    {id:'L11',pid:'P1',cat:'package',img:'zebras',title:'Akagera day safari from Kigali',loc:'Akagera',price:180,desc:'Return transport in a safari vehicle from Kigali to Akagera National Park with a game drive. Park fees are paid separately at the gate.',dur:'Full day',meet:'Your hotel, early morning',max:6,cap:2,cancelH:48,late:0,safety:'Stay in the vehicle during the game drive.',amen:'',blocked:[],status:'active'}
  ],
  bookings:[],reviews:[],tickets:[],notifs:[],audit:[],saved:{},searches:0,session:null};
  return S;
}

window.VH={IMG:IMG,src:src,page:page,CATS:CATS,DEST:DEST,seed:seed,ymd:ymd,addD:addD};
})();
