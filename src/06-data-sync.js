/* shared data: favourites, plan, shopping list, notes. Shared via db when allowed, otherwise kept on this device */
const COLS=["favs","plan","shop","notes"];let D=S.d,mode="local",db=null,assets=null,desk=null,sync="local",dirty=0,subs=[];
const busy=()=>{const a=document.activeElement;return a&&a!=$("q")&&/INPUT|TEXTAREA/.test(a.tagName)&&a.type!="checkbox"};
function rerender(){if(busy()||$("sheet").open&&$("sheet").dataset.live!="1"){dirty=1;return}dirty=0;if(R)rec();else home()}
document.addEventListener("focusout",()=>setTimeout(()=>{if(dirty&&!busy())rerender()},60));
async function put(c,id,o){D[c]={...D[c],[id]:o};if(mode=="shared"){try{await db.doc(c+"/"+id).set(o)}catch(e){fail(e)}}else save()}
async function del(c,id){const m={...D[c]};delete m[id];D[c]=m;if(mode=="shared"){try{await db.doc(c+"/"+id).delete()}catch(e){fail(e)}}else save()}
function fail(e){if(["invalid_argument","revoked","not_granted","capability_disabled"].includes(e?.code))toLocal("You can't change the shared book, so this is saved on this device only.");else toast("Couldn't save that. Check your connection and try again.")}
function toLocal(msg){if(mode=="local")return;mode="local";D=S.d;subs.forEach(u=>{try{u()}catch{}});subs=[];sync="local";if(msg)toast(msg);rerender()}
(async()=>{try{const cl=window.claude;if(!cl?.use)return;
 [db,assets,desk]=await Promise.all([cl.use("db"),cl.use("assets"),cl.use("desktop")]);
 let w=null;try{const u=await cl.use("user");w=u?await u.can("data.write"):null}catch{}
 if(!db||w===false){sync=db?"viewonly":"local";db=null;rerender();return}
 mode="shared";sync="loading";D={favs:{},plan:{},shop:{},notes:{}};const seen=new Set;
 const t=setTimeout(()=>{if(sync=="loading"){sync="slow";rerender()}},10000);
 COLS.forEach(c=>subs.push(db.collection(c).onSnapshot(s=>{const m={};s.docs.forEach(d=>{if(d.exists)m[d.id]=d.data()});D[c]=m;if(!s.metadata.fromCache)seen.add(c);if(seen.size==COLS.length&&sync!="ok"){sync="ok";clearTimeout(t)}rerender()},
  e=>{clearTimeout(t);if(["invalid_argument","revoked"].includes(e?.code))toLocal("The shared book isn't available, so this device's copy is shown.");else{sync="slow";rerender()}})));
 rerender()}catch{}})();
const isFav=id=>!!D.favs[id],note=id=>D.notes[id]||{};
const photo=id=>{const p=note(id).photo;return typeof p=="string"&&/^[\w.:@+~-]+$/.test(p)?"/_blob/"+p:""};
function toggleFav(id){isFav(id)?del("favs",id):put("favs",id,{at:Date.now()})}
let tt;function toast(m){const e=$("toast");e.textContent=m;e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,3200)}
/* amounts and units */
