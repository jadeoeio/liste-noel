{
const CATS=["Mode","Sport","Beauté","Maison","Livres & culture","Tech","Sorties & expériences","Autre"];
const URL_R=(window.RESA_URL||"").trim();
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let items=[],claims={},filter="Tout",giving=null,hide=false,busy=false;
try{hide=localStorage.getItem("hideClaims")==="1";$("hide").checked=hide}catch(e){}
try{$("gN").value=localStorage.getItem("myName")||""}catch(e){}

const now=new Date(),y=now.getMonth()===11&&now.getDate()>25?now.getFullYear()+1:now.getFullYear();
$("sDays").textContent=Math.round((new Date(y,11,25)-new Date(now.getFullYear(),now.getMonth(),now.getDate()))/864e5);

function safeLink(u){u=(u||"").trim();if(!u)return"";if(!/^https?:\/\//i.test(u))u="https://"+u;u=u.replace(/^http:/i,"https:");try{new URL(u);return u}catch(e){return""}}
function host(u){try{return new URL(u).hostname.replace(/^www\./,"")}catch(e){return""}}
const src=f=>f&&/^[\w.-]+$/.test(f)?"img/"+f:"";
const num=s=>{const m=String(s||"").replace(/\s/g,"").match(/(\d+(?:[.,]\d+)?)/);return m?parseFloat(m[1].replace(",",".")):NaN};
function off(p,w){const a=num(p),b=num(w);return a&&b&&b>a?Math.round((1-a/b)*100):0}
const optsOf=i=>Array.isArray(i.opts)?i.opts:[];
function pics(i){
  const ims=[...(i.img?[i.img]:[]),...optsOf(i).map(o=>o.img).filter(Boolean)].filter((v,k,a)=>a.indexOf(v)===k).slice(0,3);
  if(!ims.length)return`<span class="ini">${esc((i.title||"?").trim()[0]?.toUpperCase())}</span>`;
  return ims.map(x=>`<img src="${src(x)}" alt="" loading="lazy"${i.photo==="full"?' class="full"':""}>`).join("");
}
function bestDeal(i){let d=off(i.price,i.was);for(const o of optsOf(i))d=Math.max(d,off(o.price,o.was));return d}
function priceRow(i){
  if(!i.price)return"";const d=off(i.price,i.was);
  return`<div class="price"><span>${esc(i.price)}</span>${i.was?`<s>${esc(i.was)}</s>`:""}${d?`<span class="off">−${d} % en ce moment</span>`:""}</div>`;
}
function optList(i){
  const o=optsOf(i);if(!o.length)return"";
  return`<div class="choice">${i.ranked?"Par ordre de préférence":"Au choix"}</div><ol class="opts">${o.map((x,k)=>{const l=safeLink(x.url),d=off(x.price,x.was);
    return`<li>${i.ranked?`<span class="n">${k+1}</span>`:""}${x.img?`<img class="th" src="${src(x.img)}" alt="">`:""}<span class="l">${esc(x.label)}${x.price?`<small>${esc(x.price)}${x.was?` <s>${esc(x.was)}</s>`:""}${d?` · −${d} %`:""}</small>`:""}</span>${l?`<a href="${esc(l)}" target="_blank" rel="noopener">Voir</a>`:""}</li>`}).join("")}</ol>`;
}
function card(i,feat){
  const c=hide?null:claims[i.id],l=safeLink(i.link),d=bestDeal(i);
  return`<article class="${feat?"feat":"it"}${c?" taken":""}">
    <div class="pics">${pics(i)}${+i.prio===3&&!feat?'<span class="badge">Coup de cœur</span>':""}${d?`<span class="badge deal">Promo −${d} %</span>`:""}${c?'<span class="stamp">Réservé</span>':""}</div>
    <div class="info">
      ${i.brand?`<div class="brand">${esc(i.brand)}</div>`:""}
      <h3>${esc(i.title)}</h3>
      ${priceRow(i)}
      ${i.note?`<p class="note">${esc(i.note)}</p>`:""}
      ${optList(i)}
      ${c?`<div class="who">offert par ${esc(c.by)}</div>`:""}
      <div class="acts">
        ${l?`<a class="go" href="${esc(l)}" target="_blank" rel="noopener">${esc(i.cta||("Voir sur "+host(l)))}</a>`:""}
        ${hide||!URL_R?"":c?`<button class="given" data-u="${esc(i.id)}">Annuler la réservation</button>`:`<button class="give" data-g="${esc(i.id)}">Je l'offre</button>`}
      </div>
    </div></article>`;
}
const SPOTS=[[2,6,34,40,-6],[36,0,30,36,4],[66,8,32,38,-3],[8,48,30,36,3],[40,40,30,40,-2],[70,50,28,34,5]];
function collage(){
  const pick=items.filter(i=>i.img||optsOf(i).some(o=>o.img)).sort((a,b)=>(b.prio-a.prio)||(a.at-b.at)).slice(0,6);
  $("collage").innerHTML=pick.map((i,k)=>{const [x,yy,w,h,r]=SPOTS[k];const im=i.img||optsOf(i).find(o=>o.img).img;
    return`<figure style="left:${x}%;top:${yy}%;width:${w}%;height:${h+14}%;transform:rotate(${r}deg);z-index:${k+1}"><i class="tape"></i><img src="${src(im)}" alt=""${i.photo==="full"?' style="object-fit:cover"':""}><figcaption>${esc((i.brand||i.title).toLowerCase())}</figcaption></figure>`}).join("");
}
let collaged=false;
function render(){
  const cats=["Tout",...CATS.filter(c=>items.some(i=>i.cat===c))];
  if(!cats.includes(filter))filter="Tout";
  $("chips").innerHTML=cats.map(c=>`<button class="chip" data-c="${esc(c)}" aria-pressed="${c===filter}">${esc(c)}</button>`).join("");
  $("sTotal").textContent=items.length;$("sFree").textContent=hide?"?":items.filter(i=>!claims[i.id]).length;
  const list=items.filter(i=>filter==="Tout"||i.cat===filter).sort((a,b)=>(b.prio-a.prio)||(a.at-b.at));
  const feat=list.filter(i=>+i.prio===3),rest=list.filter(i=>+i.prio!==3);
  $("featWrap").hidden=!feat.length;$("feat").innerHTML=feat.map(i=>card(i,true)).join("");
  $("allHead").hidden=!rest.length;$("allCount").textContent=rest.length+" envies";
  $("grid").innerHTML=rest.map(i=>card(i,false)).join("");
  if(!collaged){collage();collaged=true}
}
const msg=t=>{$("msg").textContent=t;$("msg").hidden=!t};
const live=t=>{$("live").textContent=t};
const showErr=(el,t)=>{el.textContent=t;el.hidden=!t};

async function api(params){
  const q=new URLSearchParams(params);q.set("t",Date.now());
  const r=await fetch(URL_R+(URL_R.includes("?")?"&":"?")+q.toString(),{redirect:"follow"});
  if(!r.ok)throw new Error("http "+r.status);
  return r.json();
}
async function refresh(){
  if(!URL_R||busy)return;
  try{const d=await api({});claims=d.claims||{};render();live("Réservations à jour · actualisation automatique")}
  catch(e){live("Impossible de charger les réservations pour le moment. Réessayez dans un instant.")}
}

$("chips").addEventListener("click",e=>{const b=e.target.closest("[data-c]");if(b){filter=b.dataset.c;render()}});
$("hide").addEventListener("change",e=>{hide=e.target.checked;try{localStorage.setItem("hideClaims",hide?"1":"0")}catch(_){}render()});
document.querySelector("main").addEventListener("click",async e=>{
  const g=e.target.closest("[data-g]"),u=e.target.closest("[data-u]");
  if(g){giving=g.dataset.g;$("g2t").textContent=items.find(i=>i.id===giving)?.title||"";showErr($("gErr"),"");$("dlg2").showModal();$("gN").focus()}
  if(u){if(!u.dataset.sure){u.dataset.sure="1";u.textContent="Confirmer ?";setTimeout(()=>{if(u.isConnected){delete u.dataset.sure;u.textContent="Annuler la réservation"}},4000);return}
    u.disabled=true;busy=true;try{const d=await api({action:"unclaim",id:u.dataset.u});claims=d.claims||{}}catch(err){live("L'annulation n'a pas fonctionné, réessayez.")}busy=false;render()}
});
$("gCancel").addEventListener("click",()=>$("dlg2").close());
$("frm2").addEventListener("submit",async e=>{
  e.preventDefault();const n=$("gN").value.trim();if(!n||!giving)return;
  try{localStorage.setItem("myName",n)}catch(_){}
  const btn=e.submitter||$("frm2").querySelector("[type=submit]");btn.disabled=true;busy=true;showErr($("gErr"),"Réservation en cours…");
  try{const d=await api({action:"claim",id:giving,by:n});claims=d.claims||{};
    if(d.taken){showErr($("gErr"),"Oups, quelqu'un vient de le réserver !")}else{$("dlg2").close()}
  }catch(err){showErr($("gErr"),"La réservation n'a pas fonctionné, réessayez.")}
  btn.disabled=false;busy=false;render();
});

fetch("items.json",{cache:"no-store"}).then(r=>r.json()).then(d=>{items=d;msg("");render();
  if(URL_R){live("Chargement des réservations…");refresh();setInterval(refresh,20000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh()})}
  else live("Les réservations seront bientôt ouvertes.");
}).catch(()=>msg("Impossible de charger la liste pour le moment."));
}
