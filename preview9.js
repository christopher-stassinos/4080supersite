const $ = selector => document.querySelector(selector);
const priority = ['Bape Star','Nike Air Max 97','Green 7-Eleven','NVIDIA GeForce','Pumas UNAM','Black Embroidered','Osiris','Cream Graphic','Black FTP','AMD Radeon','Goth Money','White DONG'];
const rank = item => {
  const index = priority.findIndex(prefix => item.title.startsWith(prefix));
  return index < 0 ? Infinity : index;
};
const catalog = [...DEPOP_ITEMS, ...TECH_ITEMS].sort((a,b)=>rank(a)-rank(b));
const saved = new Set();
try {
  const previous = JSON.parse(localStorage.getItem('4080.saved') || '[]');
  catalog.forEach(item => {if(previous.includes(item.url)) saved.add(item.url)});
} catch {}
const categories = [...document.querySelectorAll('nav a, a[href="#saved"]')];
const grid = $('#items'), query = $('#query'), sort = $('#sort'), product = $('#product');
const category = () => categories.some(a=>a.hash===location.hash) ? location.hash.slice(1) : 'all';
const source = item => item.tag==='tech' ? 'eBay' : 'Depop';
const price = item => '$'+item.price.toFixed(2);
const meta = item => [item.tag,item.size,source(item)].filter(Boolean).join('  /  ');
let results = [], sequence = [], active = 0;
function openItem(item, items=results) {
  sequence = items;
  active = items.indexOf(item);
  $('#position').textContent = (active+1)+' / '+items.length;
  $('.step').hidden = items.length < 2;
  product.querySelector('img').alt = item.title;
  product.querySelector('img').src = item.img;
  product.querySelector('small').textContent = meta(item);
  $('#name').textContent = item.title;
  product.querySelector('strong').textContent = price(item);
  product.querySelector('a').href = item.url;
  product.querySelector('a').textContent = 'View on '+source(item)+' ↗';
  if(!product.open) product.showModal();
}
function card(item) {
  const node = $('#card').content.firstElementChild.cloneNode(true);
  node.querySelector('img').src = item.img;
  node.querySelector('small').textContent = [item.size && 'Size '+item.size,item.tag,source(item)].filter(Boolean).join('  /  ');
  node.querySelector('.title').textContent = item.title;
  node.querySelector('strong').textContent = price(item);
  node.querySelector('.open').onclick = () => openItem(item);
  const heart = node.querySelector('.save');
  heart.setAttribute('aria-label','Save '+item.title);
  heart.setAttribute('aria-pressed',saved.has(item.url));
  heart.onclick = () => {
    if(saved.has(item.url)) saved.delete(item.url);
    else saved.add(item.url);
    try {localStorage.setItem('4080.saved',JSON.stringify([...saved]))} catch {}
    heart.setAttribute('aria-pressed',saved.has(item.url));
    $('#qty').textContent = saved.size;
    if(category()==='saved') render();
  };
  return node;
}
let limit = 12;
function render() {
  const tag = category();
  $('#crumb').textContent=tag==='all'?'Shop all':tag;
  categories.forEach(a=>a.setAttribute('aria-current',a.hash==='#'+tag?'page':'false'));
  const words = query.value.toLowerCase().trim().split(/\s+/);
  results = catalog.filter(item=>
    (tag==='all'||tag===item.tag||(tag==='saved'&&saved.has(item.url))) &&
    words.every(word=>(archiveSearchText(item)+' '+(item.size||'').toLowerCase()).includes(word)));
  if(sort.value!=='0') results.sort((a,b)=>(a.price-b.price)*Number(sort.value));
  $('#heading').textContent = tag==='direct'?'Direct shop':(tag==='saved'?'Saved':query.value?'Results':tag==='all'?'Listings':tag);
  const count = document.createElement('sup');
  count.textContent = results.length;
  $('#heading').append(count);
  $('#qty').textContent = saved.size;
  grid.replaceChildren(...results.slice(0,limit).map(card));
  $('#more').hidden = limit>=results.length;
  $('#empty').hidden = !!results.length;
  $('#empty h3').textContent = tag==='direct'?'The first direct drop is coming soon.':tag==='saved'&&!saved.size?'Tap a heart to save an item.':'No matching listings.';
  sort.disabled = !results.length;
}
function refresh(){limit=12;render()}
let lastCategory = category();
window.onhashchange = () => {
  if (category() !== lastCategory) query.value="";
  lastCategory = category();
  refresh();
};
query.oninput = () => {
  if(category()==="direct") history.replaceState(null,"","#all");
  lastCategory = category();
  refresh();
};
sort.onchange = refresh;
$('#more').onclick = () => {limit+=12;render()};
$('#reset').onclick = () => {query.value='';location.hash='all';refresh()};
const views = document.querySelectorAll('.layout button');
views.forEach((button,i)=>button.onclick=()=>{
  grid.classList.toggle('list',i===1);
  views.forEach(b=>b.setAttribute('aria-pressed',button===b));
});
document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close());
document.addEventListener('keydown',e=>{
  if(e.key==='/'&&!e.target.matches('input')&&!$('dialog[open]')){e.preventDefault();query.focus()}
});
render();

$(".brand").onclick=()=>{query.value="";sort.value="0";refresh();window.scrollTo(0,0)};
function move(step) {
  openItem(sequence[(active+step+sequence.length)%sequence.length],sequence);
}
$('#next').onclick = ()=>move(1);
$('#prev').onclick = ()=>move(-1);
product.onkeydown = e=>{
  if(e.key==='ArrowLeft') move(-1);
  if(e.key==='ArrowRight') move(1);
};
$('#expand').onclick = ()=>{
  const img = $('#zoom img');
  img.src = sequence[active].img;
  img.alt = sequence[active].title;
  $('#zoom').showModal();
};
$('#zoom img').onclick=()=>$('#zoom').close();
for(const dialog of document.querySelectorAll('dialog')) dialog.onclick=e=>{
  if(e.target===dialog) dialog.close();
};
$('#lucky').onclick = ()=>openItem(catalog[Math.floor(Math.random()*catalog.length)],catalog);

function updateTheme() {
  const night=document.body.classList.contains('night');
  $('#switch').textContent=night?'Light':'Dark';
  $('#switch').setAttribute('aria-label', night?'Switch to light mode':'Switch to dark mode');
}
updateTheme();
$('#switch').onclick=()=>{
  const mode=document.body.classList.toggle('night')?'dark':'light';
  const url=new URL(location.href);
  url.searchParams.set('theme',mode);
  history.replaceState(null,'',url);
  try{ localStorage.setItem('4080.market',mode) }catch{}
  updateTheme();
};
document.querySelectorAll('nav a').forEach(a=>{
  const tag=a.hash.slice(1);
  const badge=document.createElement('span');
  badge.textContent = tag==='direct'?'':tag==='all'?catalog.length:catalog.filter(x=>x.tag===tag).length;
  a.append(badge);
});
function tick() {
  $('time').textContent = new Date().toLocaleTimeString('en-US',{hour12:false});
}
tick();setInterval(tick,1000);
const news = [
  '4080SUPER   /   '+catalog.length+' LISTINGS',
  'YES, WE SELL RAM AND PANTS.',
  'CHECK YOUR WAIST SIZE AND YOUR MOTHERBOARD.',
  'BUNDLES? DM @4080SUPER ON INSTAGRAM.',
  'NO, THE HOODIE WON’T FIX YOUR FRAME RATE.',
  'YOU LEFT A TAB OPEN. IT’S THIS ONE.'
].join('     +++     ')+'     +++     ';
for(let i=0;i<4;i++){
  const span = document.createElement('span');
  span.textContent=news;
  if(i) span.setAttribute('aria-hidden','true');
  $('#tape').append(span);
}
let paused=matchMedia('(prefers-reduced-motion: reduce)').matches;
function updateTape(){
  $('#tape').style.animationPlayState = paused?'paused':'running';
  $('#pause').textContent=paused?'▶':'Ⅱ';
  $('#pause').setAttribute('aria-label',paused?'Play news':'Pause news');
}
$('#pause').onclick=()=>{paused=!paused;updateTape()};
updateTape();

// Leave native input and zoom behavior intact. Only mouse movement draws a trail.
const trailAllowed = matchMedia('(any-pointer:fine) and (prefers-reduced-motion:no-preference)');
let lastPoint;
document.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse' || !trailAllowed.matches || event.buttons ||
      event.target.closest('input,textarea,select,dialog') || $('dialog[open]')) return;
  const {clientX:x,clientY:y,timeStamp:t} = event;
  if (lastPoint && (t-lastPoint.t < 48 || Math.hypot(x-lastPoint.x,y-lastPoint.y)<10)) return;
  lastPoint = {x,y,t};
  const activeLink = event.target.closest('a,button:enabled');
  const dark = document.body.classList.contains('night');
  const spark = document.createElement('i');
  spark.className='glint';
  spark.setAttribute('aria-hidden','true');
  spark.style.left = (x+9)+'px';
  spark.style.top = (y+14)+'px';
  spark.style.setProperty('--length', (6 + Math.random()*5)+'px');
  spark.style.setProperty('--tint', activeLink ? (dark?'#f5d794':'#ad781b') : (dark?'#cee2f5':'#507092'));
  document.body.append(spark);
  setTimeout(()=>spark.remove(),380);
},{passive:true});
