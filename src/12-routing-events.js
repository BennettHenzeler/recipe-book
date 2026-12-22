/* routing with smooth transitions */
const VT=f=>document.startViewTransition&&!matchMedia("(prefers-reduced-motion: reduce)").matches?document.startViewTransition(f):(f(),null);
function route(){const h=location.hash.slice(1)||"all",prev=R;if(!R)pos[from]=scrollY;R=RID[h]||null;if($("cook").open)cookShut();shut();
if(!R){book=h.startsWith("book/")&&BK[h.slice(5)]?h.slice(5):null;view=book?"books":["all","books","plan","saved","timers","pantry"].includes(h)?h:"all";from="#"+(book?"book/"+book:view)}
$("home").hidden=!!R;$("rec").hidden=!R;$("tabs").hidden=!!R;if(R){tab="ing";rec();scrollTo(0,0)}else{home();scrollTo(0,pos[from]||0);if(prev){const th=document.querySelector(`.row[data-id="${prev.id}"] .th`);if(th){th.style.viewTransitionName="pic";setTimeout(()=>th.style.viewTransitionName="",600)}}}onscroll()}
addEventListener("hashchange",()=>VT(route));
/* swipe rows */
let sw=null;const closeSw=x=>document.querySelectorAll(".row.open").forEach(a=>{if(a!=x){a.classList.remove("open");a.style.transform=""}});
document.addEventListener("pointerdown",e=>{const a=e.target.closest(".row");if(!a||e.button)return;closeSw(a);sw={a,x:e.clientX,y:e.clientY,dx:0,base:a.classList.contains("open")?-150:0,lock:0}});
document.addEventListener("pointermove",e=>{if(!sw)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y;if(!sw.lock){if(Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)*1.3)sw.lock=1;else{if(Math.abs(dy)>10)sw=null;return}}sw.dx=dx;sw.a.style.transition="none";sw.a.style.transform=`translateX(${Math.min(0,Math.max(-180,sw.base+dx))}px)`});
const swEnd=()=>{if(!sw)return;const{a,dx,base,lock}=sw;sw=null;if(!lock)return;a.style.transition="";const o=base+dx<-60;a.classList.toggle("open",o);a.style.transform=o?"translateX(-150px)":"";a.dataset.moved=Date.now()};
document.addEventListener("pointerup",swEnd);document.addEventListener("pointercancel",swEnd);
/* drag meals between days (mouse) */
document.addEventListener("dragstart",e=>{const li=e.target.closest?.("[data-drag]");if(li){e.dataTransfer.setData("text/plain",li.dataset.drag);e.dataTransfer.effectAllowed="move"}});
document.addEventListener("dragover",e=>{const d=e.target.closest?.(".day");if(d){e.preventDefault();document.querySelectorAll(".day.over").forEach(x=>x!=d&&x.classList.remove("over"));d.classList.add("over")}});
document.addEventListener("drop",e=>{const d=e.target.closest?.(".day");document.querySelectorAll(".day.over").forEach(x=>x.classList.remove("over"));if(!d)return;e.preventDefault();const[k,i]=e.dataTransfer.getData("text/plain").split("|");if(k)moveMeal(k,+i,d.dataset.day)});
function moveMeal(k,i,to){const a=dayIds(k),id=a[i];if(!id||k==to)return;a.splice(i,1);put("plan",k,{ids:a});put("plan",to,{ids:[...dayIds(to),id]});home()}
function addMeal(day,id){put("plan",day,{ids:[...dayIds(day),id]});toast(`${RID[id].name} added to ${DAYS.find(d=>d[0]==day)[1]}`)}
/* clicks */
document.addEventListener("click",async e=>{
const ra=e.target.closest("a.row");if(ra){if(Date.now()-(+ra.dataset.moved||0)<350){e.preventDefault();return}if(ra.classList.contains("open")){e.preventDefault();ra.classList.remove("open");ra.style.transform="";return}
 if(document.startViewTransition&&!matchMedia("(prefers-reduced-motion: reduce)").matches){e.preventDefault();const th=ra.querySelector(".th");th.style.viewTransitionName="pic";const id=ra.dataset.id;const t=document.startViewTransition(()=>{history.pushState(null,"","#"+id);route()});t.finished.finally(()=>th.style.viewTransitionName="")}return}
const b=e.target.closest("button");if(!b)return;const d=b.dataset;
if(d.c){S.c=d.c;save();return home()}
if(d.f){S[d.f]=S[d.f]?0:1;save();return home()}
if(d.calm!=null){S.calm=+d.calm;save();if($("sheet").open)settings();return rerender()}
if(d.units!=null){S.us=+d.units;save();if($("sheet").open)settings();return R?panel():0}
if(d.sub){sub=d.sub;return home()}
if(d.sub2){sub2=d.sub2;return home()}
if(d.tab2){tab=d.tab2;document.querySelectorAll("[data-tab2]").forEach(x=>x.setAttribute("aria-selected",x==b));return panel()}
if(d.cancel){delete S.t[d.cancel];save();home();return tick()}
if(d.t){try{ac??=new AudioContext();ac.resume()}catch{}const k=R.id+"/"+d.t,x=R.steps[d.t];S.t[k]?delete S.t[k]:S.t[k]={end:Date.now()+x[2]*6e4,name:R.name+": "+x[0]};save();return tick()}
if(d.sfav){toggleFav(d.sfav);toast(isFav(d.sfav)?"Saved":"Removed from saved");return rerender()}
if(d.splan)return dayPicker(d.splan);
if(d.pday){if(d.pfrom){const[k,i]=d.pfrom.split("|");moveMeal(k,+i,d.pday)}else addMeal(d.pday,d.pid);shut();return rerender()}
if(d.addday!=null)return recipePicker(d.addday);
if(d.pickr){addMeal($("sheet").dataset.day,d.pickr);shut();return home()}
if(d.move)return dayPicker(dayIds(d.move.split("|")[0])[+d.move.split("|")[1]],d.move);
if(d.unplan!=null){const[k,i]=d.unplan.split("|"),a=dayIds(k);a.splice(+i,1);put("plan",k,{ids:a});return home()}
if(d.planshop!=null){let n=0,m=0;DAYS.forEach(([k])=>dayIds(k).forEach(id=>{m++;n+=addToShop(RID[id],S.r[id]?.n||RID[id].serves)}));toast(m?`Added ${m} meal${m>1?"s'":"'s"} ingredients to the list`:"Plan some meals first");if(m){sub="shop"}return home()}
if(d.planclear!=null){if(confirm("Clear every meal from this week's plan?"))DAYS.forEach(([k])=>dayIds(k).length&&put("plan",k,{ids:[]}));return home()}
if(d.shopclear!=null){Object.entries(D.shop).forEach(([id,o])=>o.done&&del("shop",id));return home()}
if(d.shopall!=null){if(confirm("Remove everything from the shopping list?"))Object.keys(D.shop).forEach(id=>del("shop",id));return home()}
if(d.shopcopy!=null){const by={};Object.values(D.shop).filter(o=>!o.done).forEach(o=>(by[o.aisle||"Other"]??=[]).push(o));const tmp=document.createElement("div");
 const txt=AORD.filter(a=>by[a]).map(a=>a+"\n"+by[a].map(o=>{tmp.innerHTML=o.manual?esc(o.text):fmt(o.amt,o.u,esc(o.name),esc(o.p));return"- "+tmp.textContent}).join("\n")).join("\n\n");const lab=b.querySelector("span");
 try{await navigator.clipboard.writeText("Shopping list\n\n"+txt);lab.textContent="Copied"}catch{lab.textContent="Couldn't copy"}setTimeout(()=>lab.textContent="Copy list",2000);return}
if(d.pan){S.pan=[...S.pan,d.pan];save();return home()}
if(d.unpan!=null){S.pan=S.pan.filter((x,i)=>i!=+d.unpan);save();return home()}
if(d.settings!=null)return settings();
if(d.shut!=null)return shut();
if(d.zoom)return sheet(`<img class="zoom" src="${esc(d.zoom)}" alt="Mom's handwritten sambar recipe"><button class="btn secondary" data-shut style="width:100%;margin-top:12px">Close</button>`);
if(d.swap){const v=all()[d.swap];return sheet(`<h2>Swaps for ${esc(v[2])}</h2><ul class="swl">${swaps(v[2]).map(x=>`<li>${esc(x)}</li>`).join("")}</ul><p class="sm">Swaps change the taste a little. Check the dish as it cooks.</p><button class="btn secondary" data-shut style="width:100%;margin-top:12px">Close</button>`)}
if(d.install!=null){try{await desk.install.request()}catch{}return}
if(d.openapp!=null){try{await desk.install.open?.()}catch{}return}
if(d.migrate!=null){const L=S.d;Object.keys(L.favs).forEach(id=>put("favs",id,L.favs[id]));Object.entries(L.notes).forEach(([id,o])=>{const N=note(id);put("notes",id,{...o,...N,cooked:[...new Set([...(o.cooked||[]),...(N.cooked||[])])].sort()})});DAYS.forEach(([k])=>{const a=L.plan[k]?.ids||[];if(a.length)put("plan",k,{ids:[...dayIds(k),...a]})});Object.entries(L.shop).forEach(([id,o])=>{if(!D.shop[id])put("shop",id,o)});S.d={favs:{},plan:{},shop:{},notes:{}};save();toast("Copied to the shared book");return settings()}
if(d.sendcode!=null)return sbSend();if(d.verify!=null)return sbVerify();if(d.signout!=null)return sbOut();if(d.reemail!=null){sbStep="";return settings()}
if(d.go){return cookOpen()}
if(d.photo!=null)return addPhoto();
if(d.unphoto!=null){const N={...note(R.id)};delete N.photo;await put("notes",R.id,N);return rec()}
if(d.made!=null){shut();mark(R.id);b.classList.add("pop");toast("Nice! Logged in your cooking history.");setTimeout(rec,350);return}
if(d.unmade!=null){const N=note(R.id),c=[...(N.cooked||[])];c.pop();put("notes",R.id,{...N,cooked:c});return rec()}
if(d.rate){const N=note(R.id),v=+d.rate;put("notes",R.id,{...N,rating:N.rating==v?0:v});return rec()}
if(d.addshop!=null){const n=addToShop(R,st().n);toast(`${n} ingredients added to your shopping list`);return}
const s=R&&st();switch(b.id){
case"fav":toggleFav(R.id);b.setAttribute("aria-pressed",isFav(R.id));b.setAttribute("aria-label",isFav(R.id)?"Remove from saved":"Save recipe");b.classList.remove("pop");void b.offsetWidth;b.classList.add("pop");break;
case"less":case"more":s.n=Math.min(48,Math.max(1,s.n+(b.id=="more"?1:-1)));save();panel();$(b.id).focus({preventScroll:true});break;
case"clear":s.k={};save();panel();break;
case"close":cookShut();rec();break;
case"mic":listening?voiceOff():voiceOn();break;
case"prev":if(step){step--;cook()}break;
case"next":if(step<R.steps.length-1){step++;cook()}else{s.s=0;save();cookShut();sheet(`<h2>All done!</h2><p class="sm">Did you make ${esc(R.name)}? Logging it keeps your cooking history.</p><div class="row2"><button class="btn primary" data-made>${ico("check")}Yes, log it</button><button class="btn secondary" data-shut>Not now</button></div>`);rec()}break}});
document.addEventListener("change",e=>{const t=e.target,d=t.dataset;
if(d.k&&t.type=="checkbox"){st().k[d.k]=t.checked;save()}
if(d.shop){const o=D.shop[d.shop];if(o)put("shop",d.shop,{...o,done:t.checked})}
if(t.id=="mynote"){put("notes",R.id,{...note(R.id),note:t.value.slice(0,2000)});toast("Note saved")}});
document.addEventListener("submit",e=>{e.preventDefault();if(e.target.id=="shopform"){const v=$("shopin").value.trim();if(v){put("shop","m-"+Date.now(),{text:v.slice(0,120),aisle:aisle(v),done:false,manual:1,at:Date.now()});home();$("shopin").focus()}}
if(e.target.id=="panform"){const v=$("pin").value.trim().toLowerCase();if(v&&!S.pan.includes(v)){S.pan=[...S.pan,v.slice(0,40)];save()}home();$("pin").focus()}});
document.addEventListener("input",e=>{if(e.target.id=="pick")fillPick(e.target.value)});
$("cook").addEventListener("cancel",()=>{setTimeout(()=>{cookShut();rec()})});
$("q").value=S.q;$("q").addEventListener("input",e=>{S.q=e.target.value;save();home()});$("qx").addEventListener("click",()=>{S.q="";$("q").value="";save();home();$("q").focus()});
addEventListener("keydown",e=>{if(e.key=="/"&&!R&&!busy()&&document.activeElement!=$("q")&&!$("bar").hidden){e.preventDefault();$("q").focus()}if(e.key=="Escape"&&document.activeElement==$("q")){$("qx").click();$("q").blur()}
 if($("cook").open&&!busy()){if(e.key=="ArrowRight"||e.key==" "){e.preventDefault();$("next").click()}if(e.key=="ArrowLeft")$("prev").click()}});
function onscroll(){document.querySelectorAll(".nav").forEach(n=>n.classList.toggle("scrolled",scrollY>(R?260:50)))}addEventListener("scroll",onscroll,{passive:true});
document.addEventListener("visibilitychange",async()=>{if(document.visibilityState=="visible"&&$("cook").open&&!wl)try{wl=await navigator.wakeLock?.request("screen")}catch{}if(document.visibilityState=="hidden")wl=null});
addEventListener("claude:export",e=>e.detail.setRows("#list",RECIPES.map(r=>({Recipe:r.name,Cuisine:label(r),Course:r.course,Origin:r.origin,Time:r.time,Gentle:gentle(r)?"Yes":"",Saved:isFav(r.id)?"Yes":"",Cooked:note(r.id).cooked?.length||""}))));
setInterval(tick,1000);route();
}</script></body></html>
