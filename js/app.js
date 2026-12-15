/* Visit Hub Rwanda: application */
(function(){
'use strict';
var K='vh-data-v2', V=window.VH, CATS=V.CATS;
var $=function(s,r){return (r||document).querySelector(s)}, $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var app=$('#app'), dlg=$('#dlg');
var S, LANG='en', Q={q:'',loc:'',cat:'',date:'',max:'',sort:'rel'}, ptab='overview', atab='overview', PREVIEW=false, tkFor='';

/* ---------- i18n ---------- */
function t(k,v){var d=window.I18N[LANG]||{},s=d[k];if(s==null)s=window.I18N.en[k];if(s==null)s=k;if(v)for(var x in v)s=s.split('{'+x+'}').join(v[x]);return s}
var LOC={en:'en-GB',fr:'fr-FR',es:'es-ES',it:'it-IT',nl:'nl-NL',rw:'rw-RW'};
function loc(){return LOC[LANG]||'en-GB'}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function money(n){n=Math.round(n*100)/100;return '$'+n.toLocaleString('en-US',{minimumFractionDigits:n%1?2:0,maximumFractionDigits:2})}
function fmt(iso){try{return new Date(iso).toLocaleString(loc(),{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}catch(e){return new Date(iso).toLocaleString('en-GB')}}
function fdate(s){if(!s)return'';var p=s.split('-').map(Number);try{return new Date(p[0],p[1]-1,p[2]).toLocaleDateString(loc(),{weekday:'short',day:'numeric',month:'short'})}catch(e){return s}}
var today=function(){return V.ymd(new Date())}, addD=V.addD;
function local(s,tm){var p=s.split('-').map(Number),h=(tm||'09:00').split(':').map(Number);return new Date(p[0],p[1]-1,p[2],h[0],h[1])}
var now=function(){return new Date().toISOString()};
function uid(p){return p+Math.random().toString(36).slice(2,8).toUpperCase()}
function hash(s){try{return crypto.subtle.digest('SHA-256',new TextEncoder().encode('vh:'+s)).then(function(b){return Array.from(new Uint8Array(b)).map(function(x){return x.toString(16).padStart(2,'0')}).join('')})}catch(e){return Promise.resolve('p:'+s)}}

/* ---------- photos ---------- */
function photo(k,w,cls,alt){var i=V.IMG[k];if(!i)return'';return '<img src="'+V.src(k,w)+'" alt="'+esc(alt||i.c)+'" loading="lazy" decoding="async"'+(cls?' class="'+cls+'"':'')+' onerror="this.style.visibility=\'hidden\'">'}
function cap(k){var i=V.IMG[k];return i?'<span class="cap">'+esc(i.c)+' · '+t('photo_by',{a:esc(i.a)})+'</span>':''}

/* ---------- state ---------- */
function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}
function me(){return S.users.find(function(u){return u.id===S.session})}
function prov(id){return S.providers.find(function(p){return p.id===id})}
function provOf(u){return S.providers.find(function(p){return p.uid===u.id})}
function lst(id){return S.listings.find(function(l){return l.id===id})}
function userById(id){return S.users.find(function(u){return u.id===id})}
function live(l){return l.status==='active'&&prov(l.pid)&&prov(l.pid).status==='verified'}
function log(a,tg){var u=me();S.audit.unshift({at:now(),who:u?u.email:'system',action:a,target:tg})}
function notify(id,txt){var u=userById(id);if(!u)return;S.notifs.unshift({id:uid('N'),uid:id,ch:'Email',to:u.email,text:txt,at:now(),read:false});if(u.phone)S.notifs.unshift({id:uid('N'),uid:id,ch:'SMS',to:u.phone,text:txt,at:now(),read:false})}
function nights(d){return d.date&&d.out?Math.round((local(d.out)-local(d.date))/864e5):0}
function snap(L,d){var u=1;if(L.cat==='stay')u=Math.max(1,nights(d))*(+d.rooms||1);else if(['experience','food','event'].indexOf(L.cat)>-1)u=+d.people||1;
  var sub=L.price*u,fee=S.cfg.fee,com=sub*S.cfg.rate;return{title:L.title,unit:L.price,units:u,sub:sub,fee:fee,total:sub+fee,com:com,net:sub-com,rate:S.cfg.rate,cancelH:L.cancelH,late:L.late}}
function terms(h,p){return t('terms',{h:h,p:p})}
function setStatus(b,s,n){b.status=s;b.hist.push({s:s,at:now(),n:n||''});var m='Booking '+b.ref+' ('+b.sn.title+'): '+t('st_'+s)+(n?'. '+n:'');notify(b.uid,m);notify(prov(b.pid).uid,m)}
function days(L,d){if(L.cat==='stay'){var n=nights(d),r=[];for(var i=0;i<n;i++)r.push(addD(d.date,i));return r}return d.date?[d.date]:[]}
function issue(L,d,skip){
  var ds=days(L,d);if(!ds.length)return t('err_date');if(ds[0]<today())return t('err_past');
  for(var i=0;i<ds.length;i++){var x=ds[i];if(L.blocked.indexOf(x)>-1)return t('err_blocked',{d:fdate(x)});
    var used=S.bookings.filter(function(b){return b.lid===L.id&&b.id!==skip&&(b.status==='accepted'||b.status==='confirmed')&&days(L,b.det).indexOf(x)>-1}).length;
    if(used>=L.cap)return t('err_full',{d:fdate(x)})}
  var n=+(d.people||d.pax||1);if(L.cat!=='stay'&&L.max&&n>L.max)return t('err_max',{n:L.max});
  if(L.cat==='stay'&&+d.guests>L.max*(+d.rooms||1))return t('err_guests',{n:L.max});return''}
function seedBookings(){var t0=today();
  function mk(lid,u,st,d,ex){var L=lst(lid),det=Object.assign({date:d,people:2,pax:2},ex||{}),at=new Date(Date.now()-50*36e5).toISOString();
    var b={id:'B'+lid+st,ref:'RV-'+lid.slice(1)+st.slice(0,2).toUpperCase()+'7Q',lid:lid,uid:u,pid:L.pid,status:st,det:det,sn:snap(L,det),at:at,resp:st==='pending'?null:new Date(Date.now()-47*36e5).toISOString(),hist:[{s:'pending',at:at}],pay:{state:'none'}};
    if(st!=='pending')b.hist.push({s:'accepted',at:b.resp});if(st==='confirmed'||st==='completed'){b.pay.state='verified';b.hist.push({s:'confirmed',at:b.resp,n:'Payment verified with gateway'})}if(st==='completed')b.hist.push({s:'completed',at:b.resp});S.bookings.push(b)}
  mk('L1','U1','completed',addD(t0,-5),{pickup:'Kigali International Airport',dest:'Kimihurura',time:'14:00',luggage:2});
  mk('L7','U1','accepted',addD(t0,4),{time:'18:00'});
  mk('L5','U1','pending',addD(t0,14),{out:addD(t0,16),guests:2,rooms:1});
  mk('L11','U1','confirmed',addD(t0,9),{people:2});
  mk('L2','U1','pending',addD(t0,6),{pickup:'Kimihurura',dest:'Nyamirambo',time:'08:00',pax:2});}

/* ---------- ui helpers ---------- */
function toast(m){var e=$('#toast');e.textContent=m;e.style.display='block';clearTimeout(toast.h);toast.h=setTimeout(function(){e.style.display='none'},3400)}
function modal(h){dlg.innerHTML=h;try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}}
function closeM(){try{dlg.close()}catch(e){dlg.removeAttribute('open')}}
function pill(s){var c={confirmed:'ok',completed:'ok',rejected:'no',cancelled:'no',refunded:'no',pending:'w',accepted:'b'}[s]||'';return '<span class="pill '+c+'">'+t('st_'+s)+'</span>'}
function rating(lid){var r=S.reviews.filter(function(x){return x.lid===lid});return r.length?{avg:r.reduce(function(a,b){return a+b.rating},0)/r.length,n:r.length}:null}
function locs(){return Array.from(new Set(S.listings.filter(live).map(function(l){return l.loc}))).sort()}
var HEART='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.3 3 4.5 6.6 4.5c2.1 0 3.6 1.2 4.4 2.5.8-1.3 2.3-2.5 4.4-2.5 3.6 0 5.7 3.8 4.2 7.2C19.5 16.4 12 21 12 21z" fill="currentColor"/></svg>';
var STAR='<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z" fill="#e5a50a"/></svg>';
function isSaved(id){var u=me();return !!(u&&(S.saved[u.id]||[]).indexOf(id)>-1)}

function card(L){var P=prov(L.pid),r=rating(L.id),sv=isSaved(L.id);
  return '<article class="card"><div class="ph"><a href="#listing-'+L.id+'" tabindex="-1">'+photo(L.img,640)+'</a><span class="tagc">'+t('cat_'+L.cat)+'</span><button class="fav'+(sv?' on':'')+'" data-save="'+L.id+'" aria-label="'+t(sv?'saved_btn':'save')+'">'+HEART+'</button>'+cap(L.img)+'</div>'+
  '<div class="bd"><div class="meta"><span>'+esc(L.loc)+'</span>'+(L.dur?'<span>'+esc(L.dur)+'</span>':'')+'</div><h3><a href="#listing-'+L.id+'">'+esc(L.title)+'</a></h3>'+
  '<div class="meta"><span>'+esc(P.biz)+'</span>'+(P.status==='verified'?'<span class="pill ok">'+t('verified')+'</span>':'')+'<span>'+(r?STAR+' '+r.avg.toFixed(1)+' ('+r.n+')':t('no_reviews'))+'</span></div>'+
  '<div class="price"><span><span class="small mut">'+t('from')+'</span> <b>'+money(L.price)+'</b> <span class="small mut">'+t('unit_'+L.cat)+'</span></span><a class="btn sm" href="#listing-'+L.id+'">'+t('view')+'</a></div></div></article>'}

/* ---------- routing ---------- */
function route(){var h=(location.hash||'#home').slice(1),i=h.indexOf('-'),v=i>-1?h.slice(0,i):h,id=i>-1?h.slice(i+1):'';
  PREVIEW=false;closeMenu();renderChrome(v);
  var views={home:home,explore:explore,listing:function(){listing(id)},trips:trips,saved:saved,support:support,login:login,join:join,profile:profile,alerts:alerts,provider:provider,admin:admin,credits:credits};
  (views[v]||home)();if(!route.keep)window.scrollTo(0,0);route.keep=false}
function rerender(){route.keep=true;route()}
function renderChrome(v){var u=me();
  var items=[['home','nav_home'],['explore','nav_explore'],['trips','nav_trips'],['saved','nav_saved'],['support','nav_support'],['provider','nav_provider'],['admin','nav_admin']];
  var un=u?S.notifs.filter(function(n){return n.uid===u.id&&!n.read}).length:0;if(u)items.push(['alerts','nav_alerts']);
  $('#nav').innerHTML=items.map(function(x){return '<a href="#'+x[0]+'" class="'+(v===x[0]?'on':'')+'">'+t(x[1])+(x[0]==='alerts'&&un?'<span class="badge">'+un+'</span>':'')+'</a>'}).join('');
  var a=$('#acct');if(u){a.textContent=u.name.split(' ')[0];a.href='#profile'}else{a.textContent=t('nav_login');a.href='#login'}
  $$('[data-t]').forEach(function(e){e.textContent=t(e.dataset.t)});
  $('#fcats').innerHTML=Object.keys(CATS).map(function(k){return '<li><a href="#explore" data-cat="'+k+'">'+t('cat_'+k)+'</a></li>'}).join('');
  document.documentElement.lang=LANG==='rw'?'rw':LANG}
function closeMenu(){$('#nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}

/* viewer: real account or read-only preview with a sample account */
function viewAs(role,sample){var u=me();if(u&&(!role||u.role===role))return{u:u,pv:false};PREVIEW=true;return{u:userById(sample),pv:true}}
function pvBar(key){return '<div class="preview"><p><b>'+t('pv_title')+'</b> '+t(key)+'</p><button class="btn sm" data-login>'+t('nav_login')+'</button></div>'}

/* ---------- home ---------- */
function home(){var L=S.listings.filter(live),h=V.IMG.hero;
  app.innerHTML='<section class="hero">'+photo('hero',2000,'bgimg','')+'<div class="wrap">'+
  '<span class="eyebrow"><i></i>'+t('hero_eyebrow')+'</span><h1>'+t('hero_title')+'</h1><p class="lead">'+t('hero_sub')+'</p>'+
  '<form class="sbox" id="hs"><div><label for="hq">'+t('what')+'</label><input id="hq" placeholder="'+t('what_ph')+'"></div><div><label for="hl">'+t('where')+'</label><select id="hl"><option value="">'+t('anywhere')+'</option>'+locs().map(function(l){return'<option>'+esc(l)+'</option>'}).join('')+'</select></div><div><label for="hd">'+t('when')+'</label><input id="hd" type="date" min="'+today()+'"></div><div class="go"><button class="btn sun wide">'+t('search')+'</button></div></form>'+
  '<div class="stats"><div><b>'+L.length+'</b>'+t('stat_services')+'</div><div><b>'+S.providers.filter(function(p){return p.status==='verified'}).length+'</b>'+t('stat_providers')+'</div><div><b>6</b>'+t('stat_langs')+'</div></div>'+
  '</div><a class="credit" href="'+V.page('hero')+'" target="_blank" rel="noopener">'+esc(h.c)+' · '+t('photo_by',{a:esc(h.a)})+'</a></section>'+
  '<section class="sec"><div class="wrap"><div class="chips" role="list">'+Object.keys(CATS).map(function(k){return '<a class="chip" role="listitem" href="#explore" data-cat="'+k+'">'+photo(CATS[k].img,120,'','')+t('cat_'+k)+'</a>'}).join('')+'</div>'+
  '<div class="head" style="margin-top:26px"><div><h2>'+t('popular')+'</h2><p class="mut">'+t('sample_note')+'</p></div><a class="btn ghost" href="#explore">'+t('see_all',{n:L.length})+'</a></div><div class="grid">'+L.slice(0,8).map(card).join('')+'</div></div></section>'+
  '<div class="checker" aria-hidden="true"></div><section class="race"><div class="wrap"><div><span class="eyebrow"><i></i>'+t('race_eyebrow')+'</span><h2>'+t('race_title')+'</h2><p>'+t('race_text')+'</p>'+
  '<div class="facts"><div><b>2030s</b><span>'+t('race_f1')+'</span></div><div><b>Bugesera</b><span>'+t('race_f2')+'</span></div><div><b>10</b><span>'+t('race_f3')+'</span></div></div>'+
  '<p class="tiny">'+t('race_disclaimer')+'</p><a class="btn sun" href="#explore">'+t('race_cta')+'</a></div><div class="ph">'+photo('kcc',1200)+cap('kcc')+'</div></div></section>'+
  '<section class="sec"><div class="wrap"><div class="head"><div><h2>'+t('dest_title')+'</h2><p class="mut">'+t('dest_sub')+'</p></div></div><div class="mosaic">'+
  V.DEST.map(function(d){return '<a href="#explore" data-loc="'+d.loc+'">'+photo(d.img,d.k==='kigali'?1400:800)+'<span class="txt"><b>'+t('d_'+d.k)+'</b><span>'+t('d_'+d.k+'_s')+'</span></span></a>'}).join('')+'</div></div></section>'+
  '<section class="sec alt"><div class="wrap"><div class="head"><div><h2>'+t('how_title')+'</h2><p class="mut">'+t('how_sub')+'</p></div></div><ol class="steps">'+
  ['s1','s2','s3','s4','s5','s6','s7','s8'].map(function(s,i){return '<li class="'+(i>=3&&i<=5?'key':'')+'">'+t(s)+'</li>'}).join('')+'</ol></div></section>'+
  '<section class="sec"><div class="wrap split"><div><h2>'+t('prov_title')+'</h2><p>'+t('prov_text')+'</p><p class="small mut">'+t('prov_fee',{fee:money(S.cfg.fee),rate:Math.round(S.cfg.rate*100)})+'</p><div class="row"><a class="btn" href="#join">'+t('prov_cta')+'</a><a class="btn ghost" href="#provider">'+t('prov_preview')+'</a></div></div><div class="ph" style="border-radius:var(--r);aspect-ratio:16/10">'+photo('bus',1000)+cap('bus')+'</div></div></section>';
  $('#hs').onsubmit=function(e){e.preventDefault();Q=Object.assign({},Q,{q:$('#hq').value.trim(),loc:$('#hl').value,date:$('#hd').value,cat:''});S.searches++;save();location.hash='explore'};
}

/* ---------- explore ---------- */
function explore(){var all=S.listings.filter(live);
  var r=all.filter(function(L){return(!Q.cat||L.cat===Q.cat)&&(!Q.loc||L.loc===Q.loc)&&(!Q.max||L.price<=+Q.max)&&(!Q.q||(L.title+' '+L.desc+' '+t('cat_'+L.cat)+' '+L.loc).toLowerCase().indexOf(Q.q.toLowerCase())>-1)&&(!Q.date||(L.blocked.indexOf(Q.date)<0&&Q.date>=today()))});
  if(Q.sort==='lo')r.sort(function(a,b){return a.price-b.price});if(Q.sort==='hi')r.sort(function(a,b){return b.price-a.price});if(Q.sort==='rt')r.sort(function(a,b){return((rating(b.id)||{}).avg||0)-((rating(a.id)||{}).avg||0)});
  app.innerHTML='<section class="sec" style="padding-top:36px"><div class="wrap"><h1 style="font-size:clamp(30px,4vw,44px)">'+t('explore_title')+'</h1>'+
  '<div class="chips" style="margin:14px 0 6px"><a class="chip'+(!Q.cat?' on':'')+'" href="#explore" data-cat="" style="padding-left:16px">'+t('all')+'</a>'+Object.keys(CATS).map(function(k){return '<a class="chip'+(Q.cat===k?' on':'')+'" href="#explore" data-cat="'+k+'">'+photo(CATS[k].img,120,'','')+t('cat_'+k)+'</a>'}).join('')+'</div>'+
  '<form class="form panel" id="ef" style="margin:8px 0 14px"><div><label for="eq">'+t('search')+'</label><input id="eq" value="'+esc(Q.q)+'" placeholder="'+t('what_ph')+'"></div><div><label for="el">'+t('where')+'</label><select id="el"><option value="">'+t('anywhere')+'</option>'+locs().map(function(l){return'<option'+(Q.loc===l?' selected':'')+'>'+esc(l)+'</option>'}).join('')+'</select></div><div><label for="ed">'+t('when')+'</label><input id="ed" type="date" min="'+today()+'" value="'+esc(Q.date)+'"></div><div><label for="em">'+t('max_price')+'</label><input id="em" type="number" min="0" value="'+esc(Q.max)+'"></div><div><label for="es">'+t('sort_by')+'</label><select id="es">'+[['rel','sort_rel'],['lo','sort_lo'],['hi','sort_hi'],['rt','sort_rt']].map(function(x){return '<option value="'+x[0]+'"'+(Q.sort===x[0]?' selected':'')+'>'+t(x[1])+'</option>'}).join('')+'</select></div></form>'+
  '<p class="mut small">'+t('results',{n:r.length,t:all.length})+'</p>'+(r.length?'<div class="grid">'+r.map(card).join('')+'</div>':'<p>'+t('no_results')+'</p>')+'</div></section>';
  var upd=function(){Q={q:$('#eq').value.trim(),cat:Q.cat,loc:$('#el').value,date:$('#ed').value,max:$('#em').value,sort:$('#es').value};S.searches++;save();var f=document.activeElement&&document.activeElement.id;rerender();var e=f&&document.getElementById(f);if(e){e.focus();if(e.type==='text'&&e.setSelectionRange)e.setSelectionRange(e.value.length,e.value.length)}};
  $('#ef').onchange=upd;$('#eq').oninput=function(){clearTimeout(upd.h);upd.h=setTimeout(upd,350)};$('#ef').onsubmit=function(e){e.preventDefault();upd()};
}

/* ---------- listing ---------- */
function listing(id){var L=lst(id);
  if(!L||!live(L)){app.innerHTML='<section class="sec"><div class="wrap"><h2>'+t('na_title')+'</h2><p>'+t('na_text')+'</p><a class="btn" href="#explore">'+t('nav_explore')+'</a></div></section>';return}
  var P=prov(L.pid),r=rating(L.id),revs=S.reviews.filter(function(x){return x.lid===L.id}),others=S.listings.filter(function(x){return live(x)&&x.id!==L.id&&(x.loc===L.loc||x.cat===L.cat)}).slice(0,2);
  function fld(f){var k=f[0],ty=f[1],req=f[2],lk=f[3]||k,lab=t('f_'+lk)+(req?'':' <span class="mut">('+t('optional')+')</span>');
    var inp=ty==='slot'?'<select id="d-'+k+'" name="'+k+'"><option>09:00 - 13:00</option><option>14:00 - 18:00</option></select>':'<input id="d-'+k+'" name="'+k+'" type="'+ty+'"'+(ty==='date'?' min="'+today()+'"':'')+(ty==='number'?' min="1"':'')+(req?' required':'')+' value="'+(k==='date'&&Q.date?esc(Q.date):ty==='number'&&req?1:'')+'">';
    return '<div'+(ty==='text'?' class="full"':'')+'><label for="d-'+k+'">'+lab+'</label>'+inp+'</div>'}
  var side=others.map(function(o){return '<a class="ph side" href="#listing-'+o.id+'">'+photo(o.img,600)+cap(o.img)+'</a>'}).join('');
  app.innerHTML='<section class="sec" style="padding-top:28px"><div class="wrap"><p class="crumbs"><a href="#explore">'+t('nav_explore')+'</a> / '+t('cat_'+L.cat)+' / '+esc(L.loc)+'</p>'+
  '<div class="gallery"><div class="ph main">'+photo(L.img,1400)+cap(L.img)+'</div>'+side+'</div>'+
  '<div class="split" style="margin-top:28px"><div><h1 style="font-size:clamp(28px,3.6vw,42px)">'+esc(L.title)+'</h1><div class="meta" style="font-size:15px"><span>'+esc(L.loc)+'</span><span>'+esc(P.biz)+'</span>'+(P.status==='verified'?'<span class="pill ok">'+t('verified_provider')+'</span>':'')+'<span>'+(r?STAR+' '+t('reviews_n',{r:r.avg.toFixed(1),n:r.n}):t('no_reviews'))+'</span></div>'+
  '<p style="margin-top:16px;font-size:17px">'+esc(L.desc)+'</p>'+(LANG!=='en'?'<p class="tiny mut">'+t('written_by_provider')+'</p>':'')+
  '<dl class="info"><dt>'+t('price')+'</dt><dd>'+money(L.price)+' '+t('unit_'+L.cat)+'</dd>'+(L.dur?'<dt>'+t('duration')+'</dt><dd>'+esc(L.dur)+'</dd>':'')+(L.meet?'<dt>'+t('meeting_point')+'</dt><dd>'+esc(L.meet)+'</dd>':'')+'<dt>'+t(L.cat==='stay'?'guests_per_room':'max_group')+'</dt><dd>'+L.max+'</dd>'+(L.amen?'<dt>'+t('amenities')+'</dt><dd>'+esc(L.amen)+'</dd>':'')+(L.safety?'<dt>'+t('safety')+'</dt><dd>'+esc(L.safety)+'</dd>':'')+'<dt>'+t('cancellation')+'</dt><dd>'+terms(L.cancelH,L.late)+'</dd>'+(L.blocked.length?'<dt>'+t('unavailable')+'</dt><dd>'+L.blocked.map(fdate).join(', ')+'</dd>':'')+'</dl>'+
  (L.cat==='event'?'<p class="small mut">'+t('event_note')+'</p>':'')+
  '<h3 style="margin-top:30px">'+t('reviews')+'</h3>'+(revs.length?revs.map(function(v){return '<div style="border-bottom:1px solid var(--line);padding:12px 0"><b>'+'★'.repeat(v.rating)+'<span class="mut">'+'★'.repeat(5-v.rating)+'</span></b> <span class="small mut">'+esc((userById(v.uid)||{}).name)+' · '+fmt(v.at)+'</span><p style="margin:6px 0">'+esc(v.text)+'</p>'+(v.reply?'<p class="small"><b>'+t('provider_reply')+'</b> '+esc(v.reply)+'</p>':'')+'</div>'}).join(''):'<p class="mut">'+t('reviews_empty')+'</p>')+
  '</div><aside class="panel sticky"><div class="row" style="justify-content:space-between"><h3 style="margin:0">'+t('request_title')+'</h3><span><b style="font-size:20px">'+money(L.price)+'</b> <span class="small mut">'+t('unit_'+L.cat)+'</span></span></div>'+
  '<form id="bf" class="form" style="grid-template-columns:1fr 1fr;margin-top:14px">'+CATS[L.cat].f.map(fld).join('')+'</form><p id="av" class="err" role="alert" style="margin:10px 0 0"></p>'+
  '<table class="sum"><tbody id="pr"></tbody></table><p class="tiny mut">'+t('total_note')+'</p><button class="btn wide" id="rq">'+t('send_request')+'</button>'+
  '<button class="btn ghost wide" data-save="'+L.id+'" style="margin-top:8px">'+t(isSaved(L.id)?'saved_btn':'save_later')+'</button></aside></div></div></section>';
  function read(){var o={};new FormData($('#bf')).forEach(function(v,k){o[k]=v});return o}
  function calc(){var d=read(),sn=snap(L,d),is=d.date?issue(L,d):'';$('#av').textContent=is;
    var lbl=L.cat==='stay'?t('u_nights'):(L.cat==='transport'||L.cat==='package')?t('u_trip'):t('u_people');
    $('#pr').innerHTML='<tr><td>'+money(sn.unit)+' × '+sn.units+' '+lbl+'</td><td>'+money(sn.sub)+'</td></tr><tr><td>'+t('fee_line')+'</td><td>'+money(sn.fee)+'</td></tr><tr class="t"><td>'+t('total_line')+'</td><td>'+money(sn.total)+'</td></tr>';return{d:d,sn:sn,is:is}}
  $('#bf').oninput=calc;calc();
  $('#rq').onclick=function(){var u=me();if(!u){loginModal(t('need_login'));return}if(u.role!=='visitor'){toast(t('visitor_only'));return}
    if(!$('#bf').reportValidity())return;var c=calc();if(c.is){toast(c.is);return}var d=c.d;
    var dup=S.bookings.find(function(b){return b.uid===u.id&&b.lid===L.id&&b.det.date===d.date&&['pending','accepted','confirmed'].indexOf(b.status)>-1});
    if(dup){modal('<h3>'+t('dup_title')+'</h3><p>'+t('dup_text',{r:dup.ref,d:fdate(d.date),s:t('st_'+dup.status)})+'</p><a class="btn" href="#trips" data-close>'+t('nav_trips')+'</a>');return}
    var b={id:uid('B'),ref:'RV-'+uid('').slice(0,6),lid:L.id,uid:u.id,pid:L.pid,status:'pending',det:d,sn:c.sn,at:now(),resp:null,hist:[{s:'pending',at:now()}],pay:{state:'none'}};
    S.bookings.push(b);notify(u.id,'Request '+b.ref+' for '+L.title+' received. Pending until the provider responds.');notify(P.uid,'New booking request '+b.ref+' for '+L.title+' on '+d.date+'. Please accept or reject.');save();
    modal('<h3>'+t('sent_title')+'</h3><p>'+t('sent_ref')+' <b>'+b.ref+'</b> '+pill('pending')+'</p><p class="small">'+t('sent_note',{p:esc(P.biz)})+'</p><a class="btn" href="#trips" data-close>'+t('track')+'</a>')};
}

/* ---------- trips ---------- */
function trips(){var v=viewAs('visitor','U1'),u=v.u;
  var bs=S.bookings.filter(function(b){return b.uid===u.id}).sort(function(a,b){return b.at.localeCompare(a.at)}),order=['pending','accepted','confirmed','completed'];
  app.innerHTML='<section class="sec" style="padding-top:36px"><div class="wrap"><h1 style="font-size:clamp(30px,4vw,44px)">'+t('trips_title')+'</h1><p class="mut">'+t('trips_sub')+'</p>'+(v.pv?pvBar('pv_trips'):'')+
  (bs.length?bs.map(function(b){var L=lst(b.lid),i=order.indexOf(b.status),rev=S.reviews.find(function(r){return r.bid===b.id});
    return '<article class="panel trip"><a class="ph" href="#listing-'+L.id+'">'+photo(L.img,400)+'</a><div><div class="row" style="justify-content:space-between"><div><h3 style="margin:0">'+esc(b.sn.title)+'</h3><span class="small mut">'+b.ref+' · '+fdate(b.det.date)+(b.det.out?' → '+fdate(b.det.out):'')+' · '+esc(prov(b.pid).biz)+'</span></div>'+pill(b.status)+'</div>'+
    '<div class="track">'+['tr_req','tr_acc','tr_pay','tr_done'].map(function(s,k){return '<span class="'+(i>=k&&i>-1?'on':'')+'">'+t(s)+'</span>'}).join('')+'</div>'+
    '<div class="row small"><span><b>'+money(b.sn.total)+'</b> ('+t('service')+' '+money(b.sn.sub)+' + '+t('fee')+' '+money(b.sn.fee)+')</span><span class="mut">'+t('payment')+': '+t('pay_'+b.pay.state)+'</span>'+(b.refund!=null?'<span>'+t('refunded_amt',{a:money(b.refund)})+'</span>':'')+'</div>'+
    '<details style="margin-top:8px"><summary class="small">'+t('details_terms')+'</summary><p class="small">'+Object.keys(b.det).filter(function(k){return b.det[k]}).map(function(k){var f=CATS[L.cat].f.find(function(x){return x[0]===k});return f?esc(t('f_'+(f[3]||k)))+': '+esc(b.det[k]):''}).filter(Boolean).join(' · ')+'</p><p class="small"><b>'+t('agreed_terms')+'</b> '+terms(b.sn.cancelH,b.sn.late)+'</p><ul class="hist">'+b.hist.map(function(h){return '<li>'+t('st_'+h.s)+' · '+fmt(h.at)+(h.n?' · '+esc(h.n):'')+'</li>'}).join('')+'</ul></details>'+
    '<div class="row" style="margin-top:12px">'+(b.status==='accepted'?'<button class="btn" data-g data-pay="'+b.id+'"'+(b.pay.state==='processing'?' disabled':'')+'>'+t('pay_btn',{a:money(b.sn.total)})+'</button>':'')+(['pending','accepted','confirmed'].indexOf(b.status)>-1?'<button class="btn danger sm" data-g data-cancel="'+b.id+'">'+t('cancel')+'</button>':'')+(b.status==='completed'&&!rev?'<button class="btn ghost sm" data-g data-review="'+b.id+'">'+t('review_btn')+'</button>':'')+(rev?'<span class="small mut">'+t('reviewed')+'</span>':'')+'<a class="btn ghost sm" href="#support" data-g data-tk="'+b.id+'">'+t('report')+'</a></div></div></article>'}).join(''):'<p>'+t('no_trips')+' <a href="#explore">'+t('nav_explore')+'</a></p>')+'</div></section>';
  $$('[data-pay]').forEach(function(x){x.onclick=function(){pay(x.dataset.pay)}});
  $$('[data-cancel]').forEach(function(x){x.onclick=function(){cancel(x.dataset.cancel)}});
  $$('[data-review]').forEach(function(x){x.onclick=function(){review(x.dataset.review)}});
  $$('[data-tk]').forEach(function(x){x.onclick=function(){tkFor=x.dataset.tk}});
}
function pay(id){var b=S.bookings.find(function(x){return x.id===id});if(b.pay.state==='verified'||b.pay.state==='processing'){toast(t('pay_already'));return}
  modal('<h3>'+t('gw_title')+'</h3><p class="small mut">'+t('gw_note')+'</p><p>'+t('amount')+': <b>'+money(b.sn.total)+'</b> · '+b.ref+'</p><div class="row"><button class="btn" id="pa">'+t('gw_ok')+'</button><button class="btn danger" id="pd">'+t('gw_fail')+'</button><button class="btn ghost" data-close>'+t('close')+'</button></div>');
  function run(ok){if(b.pay.state==='processing')return;b.pay.state='processing';save();closeM();rerender();toast(t('checking'));
    setTimeout(function(){
      if(!ok){b.pay.state='failed';b.hist.push({s:b.status,at:now(),n:'Payment declined by gateway, nothing charged'});notify(b.uid,'Payment for '+b.ref+' failed. You have not been charged.');save();rerender();toast(t('pay_failed'));return}
      var is=issue(lst(b.lid),b.det,b.id);b.pay.state='verified';
      if(is){save();cancelNow(b,'Service became unavailable before confirmation',true);rerender();toast(t('pay_unavail'));return}
      setStatus(b,'confirmed','Payment verified with gateway');log('payment verified',b.ref);save();rerender();toast(t('pay_ok'))},1200)}
  $('#pa').onclick=function(){run(true)};$('#pd').onclick=function(){run(false)}}
function refundAmt(b){if(b.pay.state!=='verified')return 0;var hrs=(local(b.det.date,b.det.time)-new Date())/36e5;return hrs>=b.sn.cancelH?b.sn.total:b.sn.sub*b.sn.late/100+(b.sn.late?b.sn.fee:0)}
function cancelNow(b,why,full){var a=full?b.sn.total:refundAmt(b);setStatus(b,'cancelled',why);if(b.pay.state==='verified'&&a>0){b.refund=a;setStatus(b,'refunded','Refund '+money(a))}log('booking cancelled',b.ref);save()}
function cancel(id){var b=S.bookings.find(function(x){return x.id===id}),a=refundAmt(b);
  modal('<h3>'+t('cancel_q',{r:b.ref})+'</h3><p class="small">'+terms(b.sn.cancelH,b.sn.late)+'</p><p>'+(b.pay.state==='verified'?t('refund_will',{a:money(a),t:money(b.sn.total)}):t('not_paid'))+'</p><div class="row"><button class="btn danger" id="cy">'+t('cancel_yes')+'</button><button class="btn ghost" data-close>'+t('keep')+'</button></div>');
  $('#cy').onclick=function(){cancelNow(b,'Cancelled by visitor');closeM();rerender();toast(t('cancelled_toast'))}}
function review(id){var b=S.bookings.find(function(x){return x.id===id});
  modal('<h3>'+t('review_btn')+'</h3><p class="small mut">'+esc(b.sn.title)+'</p><form id="rf" class="form" style="grid-template-columns:1fr"><div><label for="rr">'+t('rating')+'</label><select id="rr">'+[5,4,3,2,1].map(function(n){return '<option value="'+n+'">'+'★'.repeat(n)+'</option>'}).join('')+'</select></div><div><label for="rt">'+t('your_review')+'</label><textarea id="rt" required maxlength="800"></textarea></div><div class="row"><button class="btn">'+t('post')+'</button><button type="button" class="btn ghost" data-close>'+t('close')+'</button></div></form>');
  $('#rf').onsubmit=function(e){e.preventDefault();if(S.reviews.some(function(r){return r.bid===b.id}))return;S.reviews.push({id:uid('R'),bid:b.id,lid:b.lid,uid:b.uid,rating:+$('#rr').value,text:$('#rt').value.trim(),at:now(),reply:''});notify(prov(b.pid).uid,'New review for '+b.sn.title);save();closeM();rerender();toast(t('review_posted'))}}

/* ---------- saved ---------- */
function saved(){var u=me();
  if(!u){app.innerHTML='<section class="sec"><div class="wrap"><h1 style="font-size:clamp(30px,4vw,44px)">'+t('saved_title')+'</h1><p class="mut">'+t('saved_login')+'</p><button class="btn" data-login>'+t('nav_login')+'</button></div></section>';return}
  var L=(S.saved[u.id]||[]).map(lst).filter(function(l){return l&&live(l)});
  app.innerHTML='<section class="sec" style="padding-top:36px"><div class="wrap"><h1 style="font-size:clamp(30px,4vw,44px)">'+t('saved_title')+'</h1>'+(L.length?'<div class="grid">'+L.map(card).join('')+'</div>':'<p class="mut">'+t('saved_empty')+'</p>')+'</div></section>'}

/* ---------- support ---------- */
function support(){var v=viewAs(null,'U1'),u=v.u,mine=S.tickets.filter(function(x){return x.uid===u.id}),pp=u.role==='provider'?provOf(u):null;
  var bs=S.bookings.filter(function(b){return b.uid===u.id||(pp&&b.pid===pp.id)});
  var subj=['sub1','sub2','sub3','sub4','sub5','sub6'];
  app.innerHTML='<section class="sec" style="padding-top:36px"><div class="wrap split"><div><h1 style="font-size:clamp(30px,4vw,44px)">'+t('support_title')+'</h1><p class="mut">'+t('support_sub')+'</p>'+(v.pv?pvBar('pv_support'):'')+
  '<h3 style="margin-top:26px">'+t('your_requests')+'</h3>'+(mine.length?'<table class="tbl stack"><thead><tr><th>'+t('ticket')+'</th><th>'+t('subject')+'</th><th>'+t('booking')+'</th><th>'+t('status')+'</th></tr></thead><tbody>'+mine.map(function(x){return '<tr><td data-l="'+t('ticket')+'">'+x.id+'</td><td data-l="'+t('subject')+'">'+esc(t(x.subj))+(x.notes.length?'<div class="small mut">'+esc(x.notes[x.notes.length-1].text)+'</div>':'')+'</td><td data-l="'+t('booking')+'">'+esc(x.ref||'-')+'</td><td data-l="'+t('status')+'">'+t('tk_'+x.status)+'</td></tr>'}).join('')+'</tbody></table>':'<p class="mut">'+t('no_requests')+'</p>')+'</div>'+
  '<form class="panel form" id="tf" data-g style="grid-template-columns:1fr"><h3 style="margin:0">'+t('new_request')+'</h3><div><label for="tb">'+t('related_booking')+'</label><select id="tb"><option value="">'+t('not_booking')+'</option>'+bs.map(function(b){return '<option value="'+b.id+'"'+(tkFor===b.id?' selected':'')+'>'+b.ref+' · '+esc(b.sn.title)+'</option>'}).join('')+'</select></div><div><label for="ts">'+t('subject')+'</label><select id="ts">'+subj.map(function(s){return '<option value="'+s+'">'+t(s)+'</option>'}).join('')+'</select></div><div><label for="tt">'+t('what_happened')+'</label><textarea id="tt" required></textarea></div><button class="btn">'+t('submit')+'</button></form></div></section>';
  tkFor='';$('#tf').onsubmit=function(e){e.preventDefault();var b=S.bookings.find(function(x){return x.id===$('#tb').value});var tk={id:'T-'+(1001+S.tickets.length),uid:u.id,bid:b?b.id:'',ref:b?b.ref:'',subj:$('#ts').value,text:$('#tt').value.trim(),status:'open',at:now(),notes:[]};S.tickets.push(tk);notify(u.id,'Support request '+tk.id+' received. We will follow up.');save();rerender();toast(t('recorded',{id:tk.id}))}}

/* ---------- alerts ---------- */
function alerts(){var u=me();if(!u){location.hash='login';return}var ns=S.notifs.filter(function(n){return n.uid===u.id});
  app.innerHTML='<section class="sec" style="padding-top:36px"><div class="wrap"><h1 style="font-size:clamp(30px,4vw,44px)">'+t('alerts_title')+'</h1><p class="mut small">'+t('alerts_sub')+'</p>'+(ns.length?'<table class="tbl stack"><thead><tr><th>'+t('when')+'</th><th>'+t('channel')+'</th><th>'+t('to')+'</th><th>'+t('message')+'</th></tr></thead><tbody>'+ns.map(function(n){return '<tr><td data-l="'+t('when')+'">'+fmt(n.at)+'</td><td data-l="'+t('channel')+'">'+n.ch+'</td><td data-l="'+t('to')+'">'+esc(n.to)+'</td><td data-l="'+t('message')+'">'+(n.read?'':'<span class="pill b">'+t('new')+'</span> ')+esc(n.text)+'</td></tr>'}).join('')+'</tbody></table>':'<p>'+t('no_messages')+'</p>')+'</div></section>';
  ns.forEach(function(n){n.read=true});save();renderChrome('alerts')}

/* ---------- accounts ---------- */
var DEMO=[['role_visitor','visitor@demo.rw'],['role_provider','provider@demo.rw'],['role_provider_pending','trails@demo.rw'],['role_admin','admin@demo.rw']];
function loginForm(note){return '<form id="lf" class="form" style="grid-template-columns:1fr">'+(note?'<p class="small" style="margin:0">'+esc(note)+'</p>':'')+'<div><label for="le">'+t('email')+'</label><input id="le" type="email" required autocomplete="username"></div><div><label for="lp">'+t('password')+'</label><input id="lp" type="password" required autocomplete="current-password"></div><p class="err" id="lerr"></p><button class="btn wide">'+t('nav_login')+'</button><p class="small" style="margin:0"><button type="button" class="link" id="fp">'+t('forgot')+'</button> · <a href="#join" data-close>'+t('create_acc')+'</a></p>'+
  '<div><p class="small mut" style="margin:6px 0 0">'+t('sample_accounts')+'</p><div class="demo">'+DEMO.map(function(d){return '<button type="button" data-demo="'+d[1]+'"><span><b>'+t(d[0])+'</b><br><span class="small mut">'+d[1]+'</span></span><span class="small">'+t('use')+'</span></button>'}).join('')+'</div></div></form>'}
function bindLogin(after){$$('[data-demo]').forEach(function(b){b.onclick=function(){$('#le').value=b.dataset.demo;$('#lp').value='demo123';$('#lf').requestSubmit?$('#lf').requestSubmit():$('#lf').dispatchEvent(new Event('submit',{cancelable:true}))}});
  $('#lf').onsubmit=function(e){e.preventDefault();var u=S.users.find(function(x){return x.email.toLowerCase()===$('#le').value.trim().toLowerCase()});
    hash($('#lp').value).then(function(h){if(!u||u.pw!==h){$('#lerr').textContent=t('wrong_pw');return}if(u.status==='suspended'){$('#lerr').textContent=t('suspended');return}
      S.session=u.id;save();closeM();toast(t('welcome',{n:u.name.split(' ')[0]}));after(u)})};
  $('#fp').onclick=resetPw}
function loginModal(note){modal('<h3>'+t('nav_login')+'</h3>'+loginForm(note));bindLogin(function(){rerender()})}
function login(){if(me()){location.hash='profile';return}
  app.innerHTML='<section class="sec" style="padding-top:36px"><div class="wrap"><div class="auth"><div class="ph">'+photo('kivu',1000)+cap('kivu')+'</div><div style="padding:32px"><h1 style="font-size:34px">'+t('login_title')+'</h1><p class="mut">'+t('login_sub')+'</p>'+loginForm()+'</div></div></div></section>';
  bindLogin(function(u){location.hash=u.role==='provider'?'provider':u.role==='admin'?'admin':'home'})}
function resetPw(){var code,u;modal('<h3>'+t('reset_title')+'</h3><form id="rp1" class="form" style="grid-template-columns:1fr"><div><label for="re">'+t('email')+'</label><input id="re" type="email" required></div><button class="btn">'+t('send_code')+'</button></form><form id="rp2" class="form" style="grid-template-columns:1fr" hidden><p class="small">'+t('code_note')+' <b id="rcode"></b></p><div><label for="rc2">'+t('code')+'</label><input id="rc2" required></div><div><label for="rn">'+t('new_pw')+'</label><input id="rn" type="password" minlength="8" required></div><p class="err" id="rerr"></p><button class="btn">'+t('set_pw')+'</button></form>');
  $('#rp1').onsubmit=function(e){e.preventDefault();u=S.users.find(function(x){return x.email.toLowerCase()===$('#re').value.trim().toLowerCase()});code=String(Math.floor(1e5+Math.random()*9e5));if(u){S.notifs.unshift({id:uid('N'),uid:u.id,ch:'Email',to:u.email,text:'Password reset code: '+code,at:now(),read:false});save()}$('#rcode').textContent=u?code:'-';$('#rp1').hidden=true;$('#rp2').hidden=false};
  $('#rp2').onsubmit=function(e){e.preventDefault();if(!u||$('#rc2').value.trim()!==code){$('#rerr').textContent=t('bad_code');return}hash($('#rn').value).then(function(h){u.pw=h;save();closeM();toast(t('pw_updated'))})}}
function join(){app.innerHTML='<section class="sec" style="padding-top:36px"><div class="wrap"><div class="auth"><div class="ph">'+photo('nyungwe',1000)+cap('nyungwe')+'</div><form id="jf" class="form" style="grid-template-columns:1fr 1fr;padding:32px"><h1 class="full" style="font-size:34px;margin:0">'+t('join_title')+'</h1>'+
  '<fieldset class="full" style="border:0;padding:0;margin:0"><legend class="small" style="font-weight:600;margin-bottom:6px">'+t('i_am')+'</legend><div class="row"><label style="font-weight:500;display:flex;gap:8px;align-items:center"><input type="radio" name="role" value="visitor" checked> '+t('role_visitor')+'</label><label style="font-weight:500;display:flex;gap:8px;align-items:center"><input type="radio" name="role" value="provider"> '+t('role_provider')+'</label></div></fieldset>'+
  '<div><label for="jn">'+t('full_name')+'</label><input id="jn" required></div><div><label for="jp">'+t('phone')+'</label><input id="jp" type="tel"></div><div><label for="je">'+t('email')+'</label><input id="je" type="email" required></div><div><label for="jw">'+t('new_pw')+'</label><input id="jw" type="password" minlength="8" required></div>'+
  '<div id="pb1" hidden><label for="jb">'+t('biz_name')+'</label><input id="jb"></div><div id="pb2" hidden><label for="jc">'+t('main_cat')+'</label><select id="jc">'+Object.keys(CATS).map(function(k){return '<option value="'+k+'">'+t('cat_'+k)+'</option>'}).join('')+'</select></div>'+
  '<p class="err full" id="jerr"></p><button class="btn full">'+t('create')+'</button></form></div></div></section>';
  $$('[name=role]').forEach(function(r){r.onchange=function(){var p=$('[name=role]:checked').value==='provider';$('#pb1').hidden=$('#pb2').hidden=!p;$('#jb').required=p}});
  $('#jf').onsubmit=function(e){e.preventDefault();var em=$('#je').value.trim();if(S.users.some(function(u){return u.email.toLowerCase()===em.toLowerCase()})){$('#jerr').textContent=t('email_exists');return}
    var role=$('[name=role]:checked').value;hash($('#jw').value).then(function(h){var u={id:uid('U'),name:$('#jn').value.trim(),email:em,pw:h,role:role,phone:$('#jp').value.trim(),status:'active'};S.users.push(u);
      if(role==='provider')S.providers.push({id:uid('P'),uid:u.id,biz:$('#jb').value.trim(),cat:$('#jc').value,reg:'',docs:'',status:'unverified',at:now()});
      S.session=u.id;notify(u.id,'Welcome to Visit Hub Rwanda.');save();location.hash=role==='provider'?'provider':'home'})}}
function profile(){var u=me();if(!u){location.hash='login';return}
  app.innerHTML='<section class="sec" style="padding-top:36px"><div class="wrap"><form class="panel form" id="pf" style="max-width:620px"><h1 class="full" style="font-size:34px;margin:0">'+t('profile_title')+'</h1><p class="full small mut" style="margin:0">'+esc(u.email)+' · '+t('role_'+u.role)+'</p><div><label for="pn">'+t('full_name')+'</label><input id="pn" value="'+esc(u.name)+'" required></div><div><label for="pp">'+t('phone')+'</label><input id="pp" value="'+esc(u.phone)+'"></div><div class="row full"><button class="btn">'+t('save_changes')+'</button><button type="button" class="btn ghost" id="lo">'+t('logout')+'</button></div></form></div></section>';
  $('#pf').onsubmit=function(e){e.preventDefault();u.name=$('#pn').value.trim();u.phone=$('#pp').value.trim();save();toast(t('profile_saved'));renderChrome('profile')};
  $('#lo').onclick=function(){S.session=null;save();location.hash='home'}}

/* ---------- provider dashboard ---------- */
function bookTable(B,acts){if(!B.length)return '<p class="mut">'+t('no_bookings')+'</p>';
  return '<table class="tbl stack"><thead><tr><th>'+t('reference')+'</th><th>'+t('service')+'</th><th>'+t('visitor_details')+'</th><th>'+t('value')+'</th><th>'+t('status')+'</th>'+(acts?'<th></th>':'')+'</tr></thead><tbody>'+B.map(function(b){var L=lst(b.lid),vv=userById(b.uid);
  return '<tr><td data-l="'+t('reference')+'">'+b.ref+'<div class="tiny mut">'+fmt(b.at)+'</div></td><td data-l="'+t('service')+'">'+esc(b.sn.title)+'<div class="small">'+fdate(b.det.date)+(b.det.out?' → '+fdate(b.det.out):'')+(b.det.time?' '+esc(b.det.time):'')+'</div></td><td data-l="'+t('visitor_details')+'" class="small">'+esc(vv&&vv.name)+'<br>'+Object.keys(b.det).filter(function(k){return b.det[k]&&['date','out','time'].indexOf(k)<0}).map(function(k){var f=CATS[L.cat].f.find(function(x){return x[0]===k});return f?esc(t('f_'+(f[3]||k)))+': '+esc(b.det[k]):''}).filter(Boolean).join('<br>')+'</td><td data-l="'+t('value')+'">'+money(b.sn.sub)+'</td><td data-l="'+t('status')+'">'+pill(b.status)+(b.status==='accepted'?'<div class="tiny mut">'+t('await_pay')+'</div>':'')+'</td>'+
  (acts?'<td>'+(b.status==='pending'?'<div class="row"><button class="btn sm" data-g data-act="accept" data-id="'+b.id+'">'+t('accept')+'</button><button class="btn danger sm" data-g data-act="reject" data-id="'+b.id+'">'+t('reject')+'</button></div>':b.status==='confirmed'?'<button class="btn ghost sm" data-g data-act="complete" data-id="'+b.id+'">'+t('mark_done')+'</button>':'')+'</td>':'')+'</tr>'}).join('')+'</tbody></table>'}
function provider(){var v=viewAs('provider','U2'),u=v.u,P=provOf(u);
  var L=S.listings.filter(function(l){return l.pid===P.id}),B=S.bookings.filter(function(b){return b.pid===P.id}),R=S.reviews.filter(function(r){return L.some(function(l){return l.id===r.lid})});
  var pend=B.filter(function(b){return b.status==='pending'}),vs={unverified:['vs_unverified','w'],pending:['vs_pending','w'],verified:['vs_verified','ok'],rejected:['vs_rejected','no'],suspended:['vs_suspended','no']}[P.status];
  var tabs=[['overview','tab_overview'],['requests','tab_requests'],['listings','tab_listings'],['finance','tab_finance'],['reviews','tab_reviews'],['verify','tab_verify']],body='';
  if(ptab==='overview'){var done=B.filter(function(b){return b.status==='confirmed'||b.status==='completed'});
    body='<div class="kpi"><div><span>'+t('k_pending')+'</span><b>'+pend.length+'</b></div><div><span>'+t('k_confirmed')+'</span><b>'+B.filter(function(b){return b.status==='confirmed'}).length+'</b></div><div><span>'+t('k_completed')+'</span><b>'+B.filter(function(b){return b.status==='completed'}).length+'</b></div><div><span>'+t('k_net')+'</span><b>'+money(done.reduce(function(a,b){return a+b.sn.net},0))+'</b></div><div><span>'+t('k_listings')+'</span><b>'+L.filter(function(l){return l.status==='active'}).length+'</b></div></div>'+
    (P.status!=='verified'?'<p style="margin-top:20px"><b>'+t('not_public')+'</b> <button class="btn ghost sm" data-tab="verify">'+t('tab_verify')+'</button></p>':'')+'<h3 style="margin-top:28px">'+t('recent')+'</h3>'+bookTable(B.slice(-6).reverse(),false)}
  if(ptab==='requests')body='<p class="mut small">'+t('req_note')+'</p>'+bookTable(B.slice().reverse(),true);
  if(ptab==='listings')body='<div class="row" style="justify-content:space-between;margin-bottom:10px"><p class="mut small" style="margin:0">'+t('listings_note')+'</p><button class="btn" data-g id="nl">'+t('new_listing')+'</button></div><div class="grid">'+L.map(function(l){return '<article class="card"><div class="ph">'+photo(l.img,600)+'<span class="tagc">'+t('cat_'+l.cat)+'</span></div><div class="bd"><h3>'+esc(l.title)+'</h3><div class="meta"><span>'+esc(l.loc)+'</span><span>'+money(l.price)+' '+t('unit_'+l.cat)+'</span><span>'+t('capacity')+': '+l.cap+'</span></div><div class="price">'+(l.status==='active'?(P.status==='verified'?'<span class="pill ok">'+t('live')+'</span>':'<span class="pill w">'+t('waiting_verif')+'</span>'):'<span class="pill no">'+t('ls_'+l.status)+'</span>')+'<button class="btn ghost sm" data-g data-edit="'+l.id+'">'+t('edit')+'</button></div></div></article>'}).join('')+'</div>';
  if(ptab==='finance'){var rows=B.filter(function(b){return['confirmed','completed','refunded'].indexOf(b.status)>-1}),g=rows.filter(function(b){return b.status!=='refunded'});
    body='<div class="kpi"><div><span>'+t('k_value')+'</span><b>'+money(g.reduce(function(a,b){return a+b.sn.sub},0))+'</b></div><div><span>'+t('k_commission')+'</span><b>'+money(g.reduce(function(a,b){return a+b.sn.com},0))+'</b></div><div><span>'+t('k_net')+'</span><b>'+money(g.reduce(function(a,b){return a+b.sn.net},0))+'</b></div></div><p class="small mut" style="margin-top:12px">'+t('fin_note',{r:Math.round(S.cfg.rate*100)})+'</p>'+
    '<div class="scroll"><table class="tbl"><thead><tr><th>'+t('reference')+'</th><th>'+t('service')+'</th><th>'+t('status')+'</th><th>'+t('service_price')+'</th><th>'+t('commission')+'</th><th>'+t('net')+'</th></tr></thead><tbody>'+(rows.map(function(b){return '<tr><td>'+b.ref+'</td><td>'+esc(b.sn.title)+'</td><td>'+t('st_'+b.status)+'</td><td>'+money(b.sn.sub)+'</td><td>'+money(b.sn.com)+'</td><td>'+(b.status==='refunded'?money(0):money(b.sn.net))+'</td></tr>'}).join('')||'<tr><td colspan="6">'+t('no_paid')+'</td></tr>')+'</tbody></table></div>'}
  if(ptab==='reviews')body=R.length?R.map(function(r){return '<div class="panel" style="margin-bottom:12px"><b>'+'★'.repeat(r.rating)+'</b> <span class="small mut">'+esc(lst(r.lid).title)+' · '+fmt(r.at)+'</span><p>'+esc(r.text)+'</p>'+(r.reply?'<p class="small"><b>'+t('provider_reply')+'</b> '+esc(r.reply)+'</p>':'<form data-g data-reply="'+r.id+'" class="row"><input placeholder="'+t('reply_ph')+'" required style="flex:1"><button class="btn ghost">'+t('reply')+'</button></form>')+'</div>'}).join(''):'<p class="mut">'+t('no_prov_reviews')+'</p>';
  if(ptab==='verify')body='<p>'+t('status')+': <span class="pill '+vs[1]+'">'+t(vs[0])+'</span></p><p class="small mut">'+t('verify_note')+'</p><form id="vf" data-g class="panel form" style="max-width:680px"><div><label for="vb">'+t('biz_name')+'</label><input id="vb" value="'+esc(P.biz)+'" required></div><div><label for="vr">'+t('reg_no')+'</label><input id="vr" value="'+esc(P.reg)+'" required></div><div class="full"><label for="vd">'+t('docs')+'</label><textarea id="vd" required>'+esc(P.docs)+'</textarea></div><div class="full"><label for="vu">'+t('upload_docs')+'</label><input id="vu" type="file" multiple></div><div class="full"><button class="btn"'+(P.status==='suspended'?' disabled':'')+'>'+t(P.status==='verified'?'update_details':'submit_verify')+'</button></div></form>';
  app.innerHTML='<section class="sec" style="padding-top:36px"><div class="wrap"><div class="dhead"><div><p class="small mut" style="margin:0">'+t('nav_provider')+'</p><h1 style="font-size:clamp(28px,3.6vw,40px);margin:0">'+esc(P.biz)+'</h1></div><span class="pill '+vs[1]+'">'+t(vs[0])+'</span></div>'+(v.pv?pvBar('pv_provider'):'')+
  '<div class="tabs" role="tablist">'+tabs.map(function(x){return '<button role="tab" aria-selected="'+(ptab===x[0])+'" class="'+(ptab===x[0]?'on':'')+'" data-tab="'+x[0]+'">'+t(x[1])+(x[0]==='requests'&&pend.length?' ('+pend.length+')':'')+'</button>'}).join('')+'</div>'+body+'</div></section>';
  $$('[data-tab]').forEach(function(b){b.onclick=function(){ptab=b.dataset.tab;rerender()}});
  $$('[data-act]').forEach(function(b){b.onclick=function(){provAct(b.dataset.id,b.dataset.act)}});
  $$('[data-edit]').forEach(function(b){b.onclick=function(){editListing(P,b.dataset.edit)}});
  var nl=$('#nl');if(nl)nl.onclick=function(){editListing(P,'')};
  $$('[data-reply]').forEach(function(f){f.onsubmit=function(e){e.preventDefault();var r=S.reviews.find(function(x){return x.id===f.dataset.reply});r.reply=f.querySelector('input').value.trim();save();rerender()}});
  var vf=$('#vf');if(vf)vf.onsubmit=function(e){e.preventDefault();P.biz=$('#vb').value.trim();P.reg=$('#vr').value.trim();var fs=[].map.call($('#vu').files,function(f){return f.name});P.docs=$('#vd').value.trim()+(fs.length?' | Files: '+fs.join(', '):'');if(P.status!=='verified'){P.status='pending';P.at=now()}log('verification submitted',P.biz);S.users.filter(function(x){return x.role==='admin'}).forEach(function(a){notify(a.id,'Provider '+P.biz+' submitted verification details.')});save();toast(t('submitted'));rerender()}}
function provAct(id,a){var b=S.bookings.find(function(x){return x.id===id});
  if(a==='accept'){var is=issue(lst(b.lid),b.det,b.id);if(is){modal('<h3>'+t('cant_accept')+'</h3><p>'+esc(is)+'</p><p class="small">'+t('cant_accept_note')+'</p><button class="btn ghost" data-close>'+t('close')+'</button>');return}b.resp=now();setStatus(b,'accepted','Provider accepted. Please complete payment to confirm.');log('booking accepted',b.ref)}
  if(a==='reject'){modal('<h3>'+t('reject')+' '+b.ref+'</h3><form id="jr" class="form" style="grid-template-columns:1fr"><div><label for="jrr">'+t('reject_reason')+'</label><select id="jrr"><option value="rr1">'+t('rr1')+'</option><option value="rr2">'+t('rr2')+'</option><option value="rr3">'+t('rr3')+'</option></select></div><div class="row"><button class="btn danger">'+t('reject')+'</button><button type="button" class="btn ghost" data-close>'+t('close')+'</button></div></form>');
    $('#jr').onsubmit=function(e){e.preventDefault();b.resp=now();setStatus(b,'rejected',window.I18N.en[$('#jrr').value]);log('booking rejected',b.ref);save();closeM();rerender()};return}
  if(a==='complete'){setStatus(b,'completed','Service delivered');log('booking completed',b.ref)}
  save();rerender();toast(t('updated_notified'))}
function editListing(P,id){var l=id?lst(id):{id:'',pid:P.id,cat:P.cat,img:CATS[P.cat].img,title:'',loc:'Kigali',price:'',desc:'',dur:'',meet:'',max:2,cap:1,cancelH:24,late:0,safety:'',amen:'',blocked:[],status:'active'};
  function inp(k,lab,ty,ex){return '<div><label for="x-'+k+'">'+t(lab)+'</label><input id="x-'+k+'" type="'+(ty||'text')+'" value="'+esc(l[k])+'" '+(ex||'')+'></div>'}
  modal('<h3>'+t(id?'edit_listing':'new_listing')+'</h3><form id="xf" class="form">'+inp('title','l_title','text','required')+'<div><label for="x-cat">'+t('category')+'</label><select id="x-cat">'+Object.keys(CATS).map(function(k){return '<option value="'+k+'"'+(l.cat===k?' selected':'')+'>'+t('cat_'+k)+'</option>'}).join('')+'</select></div>'+inp('loc','where','text','required')+inp('price','l_price','number','min="1" step="0.01" required')+inp('max','l_max','number','min="1" required')+inp('cap','l_cap','number','min="1" required')+inp('dur','duration')+inp('meet','meeting_point')+inp('cancelH','l_cancel','number','min="0" required')+inp('late','l_late','number','min="0" max="100" required')+
  '<div class="full"><label for="x-desc">'+t('l_desc')+'</label><textarea id="x-desc" required>'+esc(l.desc)+'</textarea></div>'+inp('amen','amenities')+inp('safety','safety')+'<div class="full"><label for="x-bl">'+t('l_blocked')+'</label><input id="x-bl" value="'+esc(l.blocked.join(', '))+'" placeholder="'+addD(today(),7)+'"></div><div class="full"><label for="x-ph">'+t('l_photos')+'</label><input id="x-ph" type="file" accept="image/*" multiple></div><div><label for="x-st">'+t('status')+'</label><select id="x-st"><option value="active"'+(l.status==='active'?' selected':'')+'>'+t('ls_active')+'</option><option value="paused"'+(l.status==='paused'?' selected':'')+'>'+t('ls_paused')+'</option></select></div><p class="err full" id="xerr"></p><div class="row full"><button class="btn">'+t('save_listing')+'</button><button type="button" class="btn ghost" data-close>'+t('close')+'</button></div></form>');
  $('#xf').onsubmit=function(e){e.preventDefault();var g=function(k){return $('#x-'+k).value.trim()},bl=g('bl')?g('bl').split(/[,\s]+/).filter(Boolean):[];
    if(bl.some(function(d){return!/^\d{4}-\d{2}-\d{2}$/.test(d)})){$('#xerr').textContent=t('err_blockfmt');return}if(l.status==='hidden'){$('#xerr').textContent=t('err_hidden');return}
    Object.assign(l,{title:g('title'),cat:g('cat'),loc:g('loc'),price:+g('price'),max:+g('max'),cap:+g('cap'),dur:g('dur'),meet:g('meet'),cancelH:+g('cancelH'),late:+g('late'),desc:g('desc'),amen:g('amen'),safety:g('safety'),blocked:bl,status:g('st')});
    if(!id){l.id=uid('L');l.img=CATS[l.cat].img;S.listings.push(l)}log(id?'listing updated':'listing created',l.title);save();closeM();rerender();toast(t('listing_saved'))}}

/* ---------- admin dashboard ---------- */
function admin(){var v=viewAs('admin','U3');
  var tabs=[['overview','tab_analytics'],['verify','tab_verify'],['users','tab_users'],['listings','tab_listings'],['bookings','tab_bookings'],['money','tab_money'],['complaints','tab_complaints'],['settings','tab_fees'],['audit','tab_audit']];
  var B=S.bookings,paid=B.filter(function(b){return b.status==='confirmed'||b.status==='completed'}),body='',sum=function(a,f){return a.reduce(function(x,b){return x+f(b)},0)},pct=function(a,b){return b?Math.round(a/b*100)+'%':'-'};
  if(atab==='overview'){var resp=B.filter(function(b){return b.resp}).map(function(b){return(new Date(b.resp)-new Date(b.at))/36e5}),dec=B.filter(function(b){return b.status!=='pending'}),acc=dec.filter(function(b){return b.status!=='rejected'}),vis=S.users.filter(function(x){return x.role==='visitor'});
    var m=[['m_providers',S.providers.filter(function(p){return p.status==='verified'}).length],['m_visitors',vis.length],['m_returning',vis.filter(function(x){return B.filter(function(b){return b.uid===x.id}).length>1}).length],['m_searches',S.searches],['m_requests',B.length],['m_conv',pct(B.length,S.searches)],['m_accept',pct(acc.length,dec.length)],['m_complete',pct(B.filter(function(b){return b.status==='completed'}).length,paid.length)],['m_resp',resp.length?(sum(resp,function(x){return x})/resp.length).toFixed(1)+' h':'-'],['m_cancel',pct(B.filter(function(b){return b.status==='cancelled'||b.status==='refunded'}).length,B.length)],['m_complaints',pct(S.tickets.length,B.length)],['m_rating',S.reviews.length?(sum(S.reviews,function(r){return r.rating})/S.reviews.length).toFixed(1):'-'],['m_gbv',money(sum(paid,function(b){return b.sn.total}))],['m_rev',money(sum(paid,function(b){return b.sn.fee+b.sn.com}))]];
    var bc=Object.keys(CATS).map(function(k){return[k,B.filter(function(b){return(lst(b.lid)||{}).cat===k}).length]}),mx=Math.max.apply(null,[1].concat(bc.map(function(x){return x[1]})));
    body='<div class="kpi">'+m.map(function(x){return '<div><span>'+t(x[0])+'</span><b>'+x[1]+'</b></div>'}).join('')+'</div><p class="small mut" style="margin-top:10px">'+t('m_note')+'</p><h3 style="margin-top:26px">'+t('by_cat')+'</h3>'+bc.map(function(x){return '<div class="barrow"><span>'+t('cat_'+x[0])+'</span><div class="bar"><i style="width:'+(x[1]/mx*100)+'%"></i></div><span>'+x[1]+'</span></div>'}).join('')}
  if(atab==='verify')body='<table class="tbl stack"><thead><tr><th>'+t('provider')+'</th><th>'+t('reg_no')+'</th><th>'+t('docs')+'</th><th>'+t('status')+'</th><th></th></tr></thead><tbody>'+S.providers.slice().sort(function(a){return a.status==='pending'?-1:1}).map(function(p){return '<tr><td data-l="'+t('provider')+'">'+esc(p.biz)+'<div class="tiny mut">'+t('cat_'+p.cat)+' · '+esc((userById(p.uid)||{}).email)+'</div></td><td data-l="'+t('reg_no')+'">'+esc(p.reg||'-')+'</td><td data-l="'+t('docs')+'" class="small">'+esc(p.docs||'-')+'</td><td data-l="'+t('status')+'">'+t('vs_'+p.status)+'</td><td><div class="row">'+(p.status!=='verified'?'<button class="btn sm" data-g data-pv="verified" data-id="'+p.id+'"'+(!p.reg?' disabled':'')+'>'+t('approve')+'</button>':'')+(p.status==='pending'?'<button class="btn danger sm" data-g data-pv="rejected" data-id="'+p.id+'">'+t('reject')+'</button>':'')+(p.status==='verified'?'<button class="btn danger sm" data-g data-pv="suspended" data-id="'+p.id+'">'+t('suspend')+'</button>':'')+'</div></td></tr>'}).join('')+'</tbody></table><p class="small mut">'+t('suspend_note')+'</p>';
  if(atab==='users')body='<table class="tbl stack"><thead><tr><th>'+t('full_name')+'</th><th>'+t('email')+'</th><th>'+t('role')+'</th><th>'+t('booking')+'</th><th>'+t('status')+'</th><th></th></tr></thead><tbody>'+S.users.map(function(x){return '<tr><td data-l="'+t('full_name')+'">'+esc(x.name)+'</td><td data-l="'+t('email')+'">'+esc(x.email)+'</td><td data-l="'+t('role')+'">'+t('role_'+x.role)+'</td><td data-l="'+t('booking')+'">'+B.filter(function(b){return b.uid===x.id}).length+'</td><td data-l="'+t('status')+'">'+t('us_'+x.status)+'</td><td>'+(x.id!==v.u.id?'<button class="btn '+(x.status==='active'?'danger':'ghost')+' sm" data-g data-us="'+x.id+'">'+t(x.status==='active'?'suspend':'reactivate')+'</button>':'')+'</td></tr>'}).join('')+'</tbody></table>';
  if(atab==='listings')body='<table class="tbl stack"><thead><tr><th>'+t('service')+'</th><th>'+t('provider')+'</th><th>'+t('price')+'</th><th>'+t('public')+'</th><th></th></tr></thead><tbody>'+S.listings.map(function(l){return '<tr><td data-l="'+t('service')+'">'+esc(l.title)+'<div class="tiny mut">'+t('cat_'+l.cat)+' · '+esc(l.loc)+'</div></td><td data-l="'+t('provider')+'">'+esc(prov(l.pid).biz)+'</td><td data-l="'+t('price')+'">'+money(l.price)+'</td><td data-l="'+t('public')+'">'+(live(l)?'<span class="pill ok">'+t('yes')+'</span>':'<span class="pill">'+t('no')+'</span>')+'</td><td><button class="btn '+(l.status==='hidden'?'ghost':'danger')+' sm" data-g data-lh="'+l.id+'">'+t(l.status==='hidden'?'restore':'hide')+'</button></td></tr>'}).join('')+'</tbody></table>';
  if(atab==='bookings')body='<div class="scroll"><table class="tbl"><thead><tr><th>'+t('reference')+'</th><th>'+t('service')+'</th><th>'+t('role_visitor')+'</th><th>'+t('when')+'</th><th>'+t('total_line')+'</th><th>'+t('payment')+'</th><th>'+t('status')+'</th></tr></thead><tbody>'+B.slice().reverse().map(function(b){return '<tr><td>'+b.ref+'</td><td>'+esc(b.sn.title)+'</td><td>'+esc((userById(b.uid)||{}).name)+'</td><td>'+fdate(b.det.date)+'</td><td>'+money(b.sn.total)+'</td><td>'+t('pay_'+b.pay.state)+'</td><td>'+pill(b.status)+'</td></tr>'}).join('')+'</tbody></table></div><p class="small mut">'+t('stale',{n:B.filter(function(b){return b.status==='pending'&&Date.now()-new Date(b.at)>864e5}).length})+'</p>';
  if(atab==='money'){var rf=B.filter(function(b){return b.refund!=null}),fees=sum(paid,function(b){return b.sn.fee}),com=sum(paid,function(b){return b.sn.com});
    body='<div class="kpi"><div><span>'+t('mo_collected')+'</span><b>'+money(sum(paid,function(b){return b.sn.total}))+'</b></div><div><span>'+t('mo_fees')+'</span><b>'+money(fees)+'</b></div><div><span>'+t('mo_com')+'</span><b>'+money(com)+'</b></div><div><span>'+t('mo_gross')+'</span><b>'+money(fees+com)+'</b></div><div><span>'+t('mo_owed')+'</span><b>'+money(sum(paid,function(b){return b.sn.net}))+'</b></div><div><span>'+t('mo_refunds')+'</span><b>'+money(sum(rf,function(b){return b.refund}))+'</b></div></div><p class="small mut" style="margin-top:12px">'+t('mo_note')+'</p>'+
    '<h3 style="margin-top:20px">'+t('mo_refunds')+'</h3><table class="tbl stack"><thead><tr><th>'+t('reference')+'</th><th>'+t('service')+'</th><th>'+t('total_line')+'</th><th>'+t('mo_refunds')+'</th></tr></thead><tbody>'+(rf.map(function(b){return '<tr><td data-l="'+t('reference')+'">'+b.ref+'</td><td data-l="'+t('service')+'">'+esc(b.sn.title)+'</td><td data-l="'+t('total_line')+'">'+money(b.sn.total)+'</td><td data-l="'+t('mo_refunds')+'">'+money(b.refund)+'</td></tr>'}).join('')||'<tr><td colspan="4">-</td></tr>')+'</tbody></table>'}
  if(atab==='complaints')body=S.tickets.length?'<table class="tbl stack"><thead><tr><th>'+t('ticket')+'</th><th>'+t('from_user')+'</th><th>'+t('booking')+'</th><th>'+t('complaint')+'</th><th>'+t('status')+'</th><th>'+t('follow_up')+'</th></tr></thead><tbody>'+S.tickets.slice().reverse().map(function(x){return '<tr><td data-l="'+t('ticket')+'">'+x.id+'<div class="tiny mut">'+fmt(x.at)+'</div></td><td data-l="'+t('from_user')+'">'+esc((userById(x.uid)||{}).name)+'</td><td data-l="'+t('booking')+'">'+esc(x.ref||'-')+'</td><td data-l="'+t('complaint')+'"><b>'+esc(t(x.subj))+'</b><div class="small">'+esc(x.text)+'</div>'+x.notes.map(function(n){return '<div class="tiny mut">'+fmt(n.at)+': '+esc(n.text)+'</div>'}).join('')+'</td><td data-l="'+t('status')+'">'+t('tk_'+x.status)+'</td><td><form data-g data-tf="'+x.id+'" class="form" style="grid-template-columns:1fr;gap:6px"><select>'+['open','progress','resolved'].map(function(s){return '<option value="'+s+'"'+(x.status===s?' selected':'')+'>'+t('tk_'+s)+'</option>'}).join('')+'</select><input placeholder="'+t('note_ph')+'" required><button class="btn ghost sm">'+t('update')+'</button></form></td></tr>'}).join('')+'</tbody></table>':'<p class="mut">'+t('no_complaints')+'</p>';
  if(atab==='settings')body='<form id="sf" data-g class="panel form" style="max-width:560px"><p class="small mut full" style="margin:0">'+t('fees_note')+'</p><div><label for="sfee">'+t('fee_lbl')+'</label><input id="sfee" type="number" min="0" step="0.5" value="'+S.cfg.fee+'"></div><div><label for="srate">'+t('rate_lbl')+'</label><input id="srate" type="number" min="0" max="30" step="0.5" value="'+S.cfg.rate*100+'"></div><p class="small full" id="ex" style="margin:0"></p><div class="full"><button class="btn">'+t('save_rates')+'</button></div></form>';
  if(atab==='audit')body='<div class="scroll"><table class="tbl"><thead><tr><th>'+t('when')+'</th><th>'+t('who')+'</th><th>'+t('action')+'</th><th>'+t('target')+'</th></tr></thead><tbody>'+(S.audit.map(function(a){return '<tr><td>'+fmt(a.at)+'</td><td>'+esc(a.who)+'</td><td>'+esc(a.action)+'</td><td>'+esc(a.target)+'</td></tr>'}).join('')||'<tr><td colspan="4">'+t('no_audit')+'</td></tr>')+'</tbody></table></div>';
  app.innerHTML='<section class="sec" style="padding-top:36px"><div class="wrap"><h1 style="font-size:clamp(28px,3.6vw,40px)">'+t('admin_title')+'</h1>'+(v.pv?pvBar('pv_admin'):'')+'<div class="tabs" role="tablist">'+tabs.map(function(x){return '<button role="tab" aria-selected="'+(atab===x[0])+'" class="'+(atab===x[0]?'on':'')+'" data-at="'+x[0]+'">'+t(x[1])+'</button>'}).join('')+'</div>'+body+'</div></section>';
  $$('[data-at]').forEach(function(b){b.onclick=function(){atab=b.dataset.at;rerender()}});
  $$('[data-pv]').forEach(function(b){b.onclick=function(){var p=prov(b.dataset.id);p.status=b.dataset.pv;log('provider '+p.status,p.biz);notify(p.uid,'Your provider account '+p.biz+' is now '+p.status+'.');save();rerender()}});
  $$('[data-us]').forEach(function(b){b.onclick=function(){var x=userById(b.dataset.us);x.status=x.status==='active'?'suspended':'active';log('user '+x.status,x.email);save();rerender()}});
  $$('[data-lh]').forEach(function(b){b.onclick=function(){var l=lst(b.dataset.lh);l.status=l.status==='hidden'?'active':'hidden';log('listing '+l.status,l.title);save();rerender()}});
  $$('[data-tf]').forEach(function(f){f.onsubmit=function(e){e.preventDefault();var x=S.tickets.find(function(y){return y.id===f.dataset.tf});x.status=f.querySelector('select').value;var n=f.querySelector('input').value.trim();x.notes.push({at:now(),text:n});notify(x.uid,'Support '+x.id+': '+n);log('complaint '+x.status,x.id);save();rerender()}});
  var sf=$('#sf');if(sf){var ex=function(){var f=+$('#sfee').value||0,r=(+$('#srate').value||0)/100;$('#ex').innerHTML=t('fee_example',{a:money(100+f),b:money(100-100*r),c:money(f+100*r)})};sf.oninput=ex;ex();
    sf.onsubmit=function(e){e.preventDefault();S.cfg.fee=+$('#sfee').value||0;S.cfg.rate=(+$('#srate').value||0)/100;log('rates changed','fee '+money(S.cfg.fee)+', commission '+S.cfg.rate*100+'%');save();toast(t('rates_saved'))}}}

/* ---------- credits ---------- */
function credits(){app.innerHTML='<section class="sec" style="padding-top:36px"><div class="wrap"><h1 style="font-size:clamp(30px,4vw,44px)">'+t('credits_title')+'</h1><p class="mut">'+t('credits_sub')+'</p><div class="grid">'+Object.keys(V.IMG).map(function(k){var i=V.IMG[k];return '<a class="card" href="'+V.page(k)+'" target="_blank" rel="noopener" style="text-decoration:none;color:inherit"><div class="ph">'+photo(k,500)+'</div><div class="bd"><b>'+esc(i.c)+'</b><span class="small mut">'+t('photo_by',{a:esc(i.a)})+' · Wikimedia Commons</span></div></a>'}).join('')+'</div></div></section>'}

/* ---------- global events ---------- */
document.addEventListener('click',function(e){
  if(PREVIEW){var g=e.target.closest('[data-g]');if(g&&g.tagName!=='FORM'){e.preventDefault();e.stopImmediatePropagation();loginModal(t('pv_action'));return}}
},true);
document.addEventListener('submit',function(e){if(PREVIEW&&e.target.closest('[data-g]')){e.preventDefault();e.stopImmediatePropagation();loginModal(t('pv_action'))}},true);
document.addEventListener('focusin',function(e){if(PREVIEW&&e.target.closest('form[data-g]')&&!e.target.closest('#dlg')){e.target.blur();loginModal(t('pv_action'))}});
document.addEventListener('click',function(e){
  var s=e.target.closest('[data-save]');if(s){e.preventDefault();var u=me();if(!u){loginModal(t('need_login'));return}var a=S.saved[u.id]=S.saved[u.id]||[],i=a.indexOf(s.dataset.save);i>-1?a.splice(i,1):a.push(s.dataset.save);save();toast(t(i>-1?'unsaved_toast':'saved_toast'));rerender();return}
  var c=e.target.closest('[data-cat]');if(c){Q=Object.assign({},Q,{cat:c.dataset.cat,q:''});S.searches++;save();if(location.hash==='#explore'){e.preventDefault();rerender()}}
  var l=e.target.closest('[data-loc]');if(l){Q=Object.assign({},Q,{loc:l.dataset.loc,cat:'',q:''})}
  if(e.target.closest('[data-login]')){e.preventDefault();loginModal()}
  if(e.target.closest('[data-close]'))closeM();
});
$('#menu').onclick=function(){var n=$('#nav'),o=n.classList.toggle('open');this.setAttribute('aria-expanded',o)};
$('#theme').onclick=function(){var r=document.documentElement,cur=r.dataset.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'),nx=cur==='dark'?'light':'dark';r.dataset.theme=nx;try{localStorage.setItem('vh-theme',nx)}catch(e){}};
var LS=[['en','English'],['fr','Français'],['es','Español'],['it','Italiano'],['nl','Nederlands'],['rw','Ikinyarwanda']];
try{LANG=localStorage.getItem('vh-lang')||''}catch(e){}
if(!LANG){var nl=(navigator.language||'en').slice(0,2);LANG=LS.some(function(x){return x[0]===nl})?nl:'en'}
$('#lang').innerHTML=LS.map(function(x){return '<option value="'+x[0]+'"'+(x[0]===LANG?' selected':'')+'>'+x[1]+'</option>'}).join('');
$('#lang').onchange=function(){LANG=this.value;try{localStorage.setItem('vh-lang',LANG)}catch(e){}rerender()};
$('#reset').onclick=function(){hash('demo123').then(function(h){S=V.seed(h);seedBookings();save();location.hash='home';route();toast(t('reset_done'))})};
window.addEventListener('hashchange',route);
(function init(){var raw=null;try{raw=localStorage.getItem(K)}catch(e){}try{S=raw?JSON.parse(raw):null}catch(e){S=null}
  if(S&&S.v===2){route();return}hash('demo123').then(function(h){S=V.seed(h);seedBookings();save();route()})})();
})();
