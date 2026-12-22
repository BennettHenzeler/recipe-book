/* screens */
const TITLES={all:"Recipes",books:"Recipe books",plan:"Meal plan",saved:"Saved",timers:"Timers",pantry:"What can I make?"};
function home(){const q=Q=fold(S.q.trim()),top=book?"books":view=="pantry"?"all":view;
document.querySelectorAll(".tabs a").forEach(a=>a.dataset.tab==top?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));
const T=book?BK[book][1]:TITLES[view];$("title").textContent=T;$("navt").textContent=T;
$("navl").innerHTML=book?`<a class="back" href="#books">${ico("back")}Books</a>`:view=="pantry"?`<a class="back" href="#all">${ico("back")}Recipes</a>`:"";
$("navr").innerHTML=`<button class="icob" data-settings aria-label="Settings">${ico("gear")}</button>`;
$("bdesc").hidden=!(book&&BK[book][2]);$("bdesc").textContent=book?BK[book][2]:"";
$("bar").hidden=!(view=="all"||view=="saved"&&sub2=="saved"||book);$("filters").hidden=view!="all"||!!book;
$("q").placeholder=book?"Search "+BK[book][1]:view=="saved"?"Search saved recipes":"Search dishes or ingredients";
if(view=="all"&&!book){$("diet").innerHTML=`<button class="chip calm" data-calm="${S.calm?0:1}" aria-pressed="${!!S.calm}">${ico("calm")}Calm tummy</button><button class="chip leaf" data-f="v" aria-pressed="${!!S.v}">${ico("leaf")}Vegan</button><button class="chip" data-f="qk" aria-pressed="${!!S.qk}">${ico("bolt")}Under 30 min</button>`;
$("cuis").innerHTML=[["all","All cuisines"],...CUISINES].map(([k,n])=>`<button class="chip" data-c="${k}" aria-pressed="${S.c==k}">${n}</button>`).join("")}
const L=$("list");
if(view=="timers"){const n=Object.keys(S.t).length;$("count").textContent=n?`${n} timer${n>1?"s":""}`:"Nothing on the stove";return timers()}
if(view=="plan"){$("count").textContent=planCount();return planView()}
if(view=="pantry"){$("count").textContent="Tell it what's in your kitchen";return pantry()}
if(view=="books"&&!book){$("count").textContent=`${BOOKS.length} books`;L.innerHTML=calmBar()+`<div class="books">${BOOKS.map(bookTile).join("")}</div>`;return}
if(book){const base=RECIPES.filter(BK[book][3]),l=base.filter(r=>calmOK(r)&&found(r)).sort(byName);
 $("count").textContent=`${base.length} recipe${base.length==1?"":"s"}`;L.innerHTML=(book=="family"?NOTE_IMG:"")+calmBar()+(l.length?rows(l,1):empty("search","No recipes found",S.calm?"Turn off Calm tummy mode to see the rest.":"Try another word."));return}
if(view=="saved"){const n=Object.keys(D.favs).filter(id=>RID[id]).length,cooked=RECIPES.filter(r=>note(r.id).cooked?.length);
 $("count").textContent=`${n} saved · ${cooked.length} cooked`;
 let h=seg("sub2",sub2,[["saved","Saved"],["cooked","Cooked"]]);
 if(sub2=="saved"){const l=RECIPES.filter(r=>isFav(r.id)&&calmOK(r)&&found(r)).sort(byName);h+=calmBar()+(l.length?rows(l,1):empty("heart","No saved recipes yet","Tap the heart on a recipe, or swipe a row left, to keep it here."))}
 else{const l=cooked.sort((a,b)=>note(b.id).cooked.length-note(a.id).cooked.length);h+=l.length?rows(l,1,r=>{const c=note(r.id).cooked,rt=note(r.id).rating;return`Made ${c.length}× · last ${new Date(Math.max(...c)).toLocaleDateString(undefined,{day:"numeric",month:"short"})}${rt?" · "+"★".repeat(rt):""}`}):empty("check","Nothing cooked yet","Tap “I made this” on a recipe to keep a log of what you cook.")}
 L.innerHTML=h;return}
$("count").textContent=`${RECIPES.length} recipes · ${RECIPES.filter(gentle).length} gentle`;
const hit=RECIPES.filter(match).sort(byName),filtered=q||S.v||S.qk||S.c!="all";
if(!hit.length){L.innerHTML=calmBar()+empty("search","No recipes found","Try another word or clear the filters.");return}
if(filtered){L.innerHTML=calmBar()+`<p class="count" aria-live="polite">${hit.length} recipe${hit.length>1?"s":""}${q?` for “${esc(S.q.trim())}”`:""}</p>`+rows(hit,1);return}
let A="",cur="";hit.forEach(r=>{const c=r.name[0].toUpperCase().normalize("NFD")[0];if(c!=cur){A+=(cur?"</ul>":"")+`<p class="letter">${c}</p><ul class="rows two">`;cur=c}A+=row(r)});A+="</ul>";
L.innerHTML=calmBar()+`<div class="duo"><a class="calmcard" href="#book/calm"><span class="ic">${ico("calm")}</span><div><b>Calm tummy</b><span>${RECIPES.filter(gentle).length} mild, soothing recipes</span></div></a><a class="calmcard pan" href="#pantry"><span class="ic">${ico("fridge")}</span><div><b>What can I make?</b><span>Find dishes from what you have</span></div></a></div>
<section class="sec"><div class="sec-h"><h2>Recipe books</h2><a class="link" href="#books">See all</a></div><div class="bstrip">${BOOKS.slice(0,8).map(bookTile).join("")}</div></section>
<section class="sec"><div class="sec-h"><h2>All recipes</h2><span class="hint">Swipe a row left to save or plan</span></div>${A}</section>`}
function timers(){const now=Date.now(),ks=Object.keys(S.t);
$("list").innerHTML=ks.length?`<div class="tlist" style="margin-top:8px">${ks.map(k=>{const t=S.t[k],[id]=k.split("/");return`<div class="t${t.done?" done":""}"><div><a href="#${id}"><b>${esc(t.name.split(": ").slice(1).join(": ")||t.name)}</b><small>${esc(t.name.split(": ")[0])}</small></a></div><span class="big" data-tk="${k}">${t.done?"Done":mmss(t.end-now)}</span><button class="btn secondary" style="min-height:36px;padding:0 14px;font-size:15px" data-cancel="${k}">${t.done?"Clear":"Cancel"}</button></div>`}).join("")}</div>`:empty("timer","No timers running","Start a timer from any step in a recipe and it will show up here.")}
/* meal plan + shopping */
const planCount=()=>{const n=DAYS.reduce((s,[k])=>s+dayIds(k).length,0),m=Object.values(D.shop).filter(o=>!o.done).length;return`${n} meal${n==1?"":"s"} planned · ${m} to buy`};
function planView(){let h=seg("sub",sub,[["week","This week"],["shop","Shopping list"]]);
if(sub=="week"){h+=`<div class="days">${DAYS.map(([k,n])=>{const ids=dayIds(k);return`<section class="day" data-day="${k}"><div class="dh"><h3>${n}</h3><button class="link" data-addday="${k}">${ico("plus")}Add</button></div>${ids.length?`<ul class="pl">${ids.map((id,i)=>{const r=RID[id],ph=photo(id);return`<li draggable="true" data-drag="${k}|${i}"><a href="#${id}" class="pi"><div class="th sm ${tint(r)}">${ph?`<img src="${ph}" alt="">`:draw(r)}</div><span><b>${esc(r.name)}</b><small>${shortTime(r.time)} · ${(S.r[id]?.n)||r.serves} ${unitWord(r,(S.r[id]?.n)||r.serves)}</small></span></a><button class="icob sm" data-move="${k}|${i}" aria-label="Move to another day">${ico("move")}</button><button class="icob sm" data-unplan="${k}|${i}" aria-label="Remove">${ico("x")}</button></li>`}).join("")}</ul>`:`<p class="nothing">Nothing planned</p>`}</section>`}).join("")}</div>
<div class="row2"><button class="btn primary" data-planshop>${ico("cart")}Add week to shopping list</button><button class="btn secondary" data-planclear>Clear week</button></div><p class="hint c">On a computer you can drag meals between days.</p>`}
else{const items=Object.entries(D.shop),open=items.filter(([,o])=>!o.done);
 h+=`<form class="addrow" id="shopform"><input id="shopin" placeholder="Add an item, like “bread”" autocomplete="off" aria-label="Add an item"><button class="btn primary" type="submit">Add</button></form>`;
 if(!items.length)h+=empty("cart","Your shopping list is empty","Add a recipe's ingredients from its page, or plan the week and add it all at once.");
 else{const by={};items.forEach(([id,o])=>(by[o.aisle||"Other"]??=[]).push([id,o]));
  h+=AORD.filter(a=>by[a]).map(a=>`<p class="grp-h">${esc(a)}</p><div>${by[a].sort((x,y)=>x[1].done-y[1].done||String(x[1].name||x[1].text).localeCompare(y[1].name||y[1].text)).map(([id,o])=>`<label class="ing shop"><input type="checkbox" data-shop="${esc(id)}" ${o.done?"checked":""}><span>${o.manual?esc(o.text):fmt(o.amt,o.u,esc(o.name),esc(o.p))}${o.from?.length?`<small>${esc(o.from.join(", "))}</small>`:""}</span></label>`).join("")}</div>`).join("")+
  `<div class="row2"><button class="btn secondary" data-shopcopy>${ico("copy")}<span>Copy list</span></button><button class="btn secondary" data-shopclear>Clear ticked${items.length-open.length?` (${items.length-open.length})`:""}</button></div><button class="link danger" data-shopall>Empty the whole list</button>`}}
$("list").innerHTML=h}
/* pantry */
const PAN_SUG=["rice","onion","tomato","potato","egg","chicken","lentil","yoghurt","coconut milk","spinach","paneer","chickpea","carrot","pasta","lemon","ginger"];
function pantry(){const P=S.pan;let h=calmBar()+`<form class="addrow" id="panform"><input id="pin" placeholder="Type an ingredient, like “rice”" autocomplete="off" aria-label="Add an ingredient you have"><button class="btn primary" type="submit">Add</button></form>
<div class="chips wrapc">${P.map((t,i)=>`<button class="chip on" data-unpan="${i}">${esc(t)}${ico("x")}</button>`).join("")}${PAN_SUG.filter(s=>!P.includes(s)).slice(0,P.length?6:10).map(s=>`<button class="chip ghost" data-pan="${s}">${ico("plus")}${s}</button>`).join("")}</div>`;
if(!P.length){$("list").innerHTML=h+empty("fridge","What's in your kitchen?","Add two or three things you have, and the best matches show up here.");return}
const res=RECIPES.filter(calmOK).map(r=>{const ns=ingNames(r).map(fold),hit=P.filter(t=>ns.some(n=>n.includes(fold(t))));return{r,hit,rest:ns.length-hit.length}}).filter(x=>x.hit.length).sort((a,b)=>b.hit.length-a.hit.length||a.rest-b.rest);
h+=res.length?`<p class="count">${res.length} recipe${res.length>1?"s":""}, best matches first</p><ul class="rows two">${res.slice(0,60).map(x=>row(x.r,`Uses ${x.hit.map(esc).join(", ")}${x.hit.length==P.length?" ✓":""} · ${x.rest} other ingredient${x.rest==1?"":"s"}`)).join("")}</ul>`:empty("search","No matches","Try a more common word, like “rice” instead of “basmati rice”.");
$("list").innerHTML=h}
