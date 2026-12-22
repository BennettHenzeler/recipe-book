/* shared data: favourites, plan, shopping list, notes. Inside Claude: the artifact db when allowed. On the web: Supabase once signed in. Otherwise kept on this device */
const COLS=["favs","plan","shop","notes"];let D=S.d,mode="local",db=null,assets=null,desk=null,sync="local",dirty=0,subs=[];
const busy=()=>{const a=document.activeElement;return a&&a!=$("q")&&/INPUT|TEXTAREA/.test(a.tagName)&&a.type!="checkbox"};
function rerender(){if(busy()||$("sheet").open&&$("sheet").dataset.live!="1"){dirty=1;return}dirty=0;if(R)rec();else home()}
document.addEventListener("focusout",()=>setTimeout(()=>{if(dirty&&!busy())rerender()},60));
async function put(c,id,o){D[c]={...D[c],[id]:o};if(mode=="shared"){try{await db.doc(c+"/"+id).set(o)}catch(e){fail(e)}}else save()}
async function del(c,id){const m={...D[c]};delete m[id];D[c]=m;if(mode=="shared"){try{await db.doc(c+"/"+id).delete()}catch(e){fail(e)}}else save()}
function fail(e){if(["invalid_argument","revoked","not_granted","capability_disabled"].includes(e?.code))toLocal("You can't change the shared book, so this is saved on this device only.");else toast("Couldn't save that. Check your connection and try again.")}
function toLocal(msg){if(mode=="local")return;mode="local";D=S.d;subs.forEach(u=>{try{u()}catch{}});subs=[];sync="local";if(msg)toast(msg);rerender()}
/* Supabase: shared data for the web version, after signing in with an emailed code. Copy the URL and publishable key from the
   Supabase dashboard (Project Settings, API Keys). Both are meant to be public: row-level security keeps each household's data private.
   Changes are queued on the device (localStorage "recipe-book-sb") and sent when online; photos are kept in the "recipe-photos" cache. */
const SB_URL="https://xswdjyzsbqypkateusvh.supabase.co",SB_KEY="sb_publishable_B_0vzbiSlgbT7cgybhqGrA_nspN9YYC";
const top1=/^https?:$/.test(location.protocol)&&window.top===window&&!window.claude?.use,web=top1&&!!SB_URL,SBK="recipe-book-sb";/* top1: a normal web page, not inside Claude */
let sb=null,sbStep="",sbMail="",flushing=0,pht,SBS={};try{SBS=JSON.parse(localStorage[SBK])||{}}catch{}SBS.q??=[];
const sbSave=()=>{try{localStorage[SBK]=JSON.stringify(SBS)}catch{}};
const net=e=>!e?.code||/^PGRST3/.test(e.code);/* no server code means a connection problem: keep the change and try again */
const PH={},PHL={},phKey=p=>new URL("__photos/"+p,location.href).href;
function phCache(p,b){self.caches?.open("recipe-photos").then(c=>c.put(phKey(p),new Response(b,{headers:{"content-type":"image/jpeg"}}))).catch(()=>{})}
async function phGet(p){if(Date.now()-(PHL[p]||0)<30000)return;PHL[p]=Date.now();const path=p.slice(3);try{
 let b=await self.caches?.open("recipe-photos").then(c=>c.match(phKey(path))).then(r=>r?.blob());
 if(!b){if(!sb)throw 0;const{data,error}=await sb.storage.from("photos").download(path);if(error)throw error;b=data;phCache(path,b)}
 PH[p]=URL.createObjectURL(b);clearTimeout(pht);pht=setTimeout(rerender,60)}catch{if(!sb)delete PHL[p]}}
const sbDB={doc:p=>{const i=p.indexOf("/"),c=p.slice(0,i),id=p.slice(i+1);return{set:async o=>sbQ(c,id,o),delete:async()=>sbQ(c,id,null)}}};
const sbAssets={upload:async b=>{const off=Error("Connect to the internet to add a photo.");if(!sb||!SBS.hh)throw off;const p=SBS.hh+"/"+crypto.randomUUID()+".jpg",{error}=await sb.storage.from("photos").upload(p,b,{contentType:"image/jpeg"});
 if(error)throw net(error)?off:Error("Couldn't upload that photo.");PH["sb:"+p]=URL.createObjectURL(b);phCache(p,b);return{id:"sb:"+p}}};
function sbQ(c,id,o){SBS.q=SBS.q.filter(x=>x.c!=c||x.id!=id);SBS.q.push({c,id,o});SBS.d=D;sbSave();flush()}
async function flush(){if(flushing||!sb||!SBS.hh)return;flushing=1;try{while(SBS.q.length){const x=SBS.q[0],t=sb.from(x.c),{error}=x.o?await t.upsert({household_id:SBS.hh,id:x.id,data:x.o}):await t.delete().eq("household_id",SBS.hh).eq("id",x.id);
 if(error&&net(error)){if(sync!="offline"){sync="offline";rerender()}break}if(error)toast("Couldn't save a change to the shared book.");SBS.q=SBS.q.filter(y=>y!==x);sbSave()}}finally{flushing=0}}
async function pull(){if(!sb||!SBS.hh)return;try{const r=await Promise.all(COLS.map(c=>sb.from(c).select("id,data").eq("household_id",SBS.hh))),e=r.find(x=>x.error)?.error;if(e)throw e;
 const N={};COLS.forEach((c,i)=>{const m={};r[i].data.forEach(x=>m[x.id]=x.data);SBS.q.forEach(x=>{if(x.c==c){if(x.o)m[x.id]=x.o;else delete m[x.id]}});N[c]=m});
 if(db!==sbDB)return;D=N;SBS.d=D;sbSave();sync="ok";rerender();flush()}catch{if(db===sbDB){sync="offline";rerender()}}}
function listen(){const ch=sb.channel("book");COLS.forEach(c=>ch.on("postgres_changes",{event:"*",schema:"public",table:c},p=>{const n=p.new,row=n?.id?n:p.old;
 if(db!==sbDB||row?.household_id!=SBS.hh||SBS.q.some(x=>x.c==c&&x.id==row.id))return;const m={...D[c]};if(p.eventType=="DELETE")delete m[row.id];else m[row.id]=n.data;D[c]=m;SBS.d=D;sbSave();rerender()}));
 ch.subscribe(s=>{if(s=="SUBSCRIBED")pull()});subs.push(()=>sb.removeChannel(ch))}
function sbEnter(){mode="shared";db=sbDB;assets=sbAssets;D=SBS.d||{favs:{},plan:{},shop:{},notes:{}};sync="loading"}
function sbLeave(msg){SBS={q:[]};sbSave();sbStep="";self.caches?.delete("recipe-photos");if(mode=="shared")toLocal(msg);db=null;assets=null;sync="signedout";rerender()}
async function sbJoin(email){const{data,error}=await sb.from("members").select("household_id").limit(1);if(error){if(SBS.hh){sync="offline";rerender()}return}
 if(!data.length){toast("That email isn't part of a recipe book yet.");return sb.auth.signOut()}
 if(SBS.hh&&SBS.hh!=data[0].household_id){SBS.d=null;SBS.q=[]}SBS.hh=data[0].household_id;SBS.email=email;sbSave();if(db!==sbDB)sbEnter();listen();await pull()}
let booting=0;
async function sbBoot(){if(booting)return;booting=1;try{
 if(!window.supabase)await new Promise((ok,no)=>{const s=document.createElement("script");s.src="vendor/supabase.js";s.onload=ok;s.onerror=no;document.head.append(s)});
 if(!sb){sb=supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:"recipe-book-auth"}});
  sb.auth.onAuthStateChange(ev=>{if(ev=="SIGNED_OUT"&&SBS.hh)setTimeout(()=>sbLeave("Signed out. Sign in again to see the shared book."))})}
 const{data:{session}}=await sb.auth.getSession();if(session)await sbJoin(session.user.email);else if(SBS.hh){if(navigator.onLine)sbLeave("Sign in again to see the shared book.");else{sync="offline";rerender()}}
 }catch{if(SBS.hh){sync="offline";rerender()}}finally{booting=0}}
function sbStart(){if(!web)return;if(SBS.hh)sbEnter();else sync="signedout";sbBoot()}
/* back online or back in the app: reconnect if needed, then send queued changes and fetch the latest */
function sbWake(){if(!web)return;if(!sb||SBS.hh&&!subs.length)return sbBoot();if(SBS.hh){flush();pull()}}
addEventListener("online",sbWake);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState=="visible")sbWake()});
async function sbSend(){const e=($("em")?.value||"").trim().toLowerCase();if(!/^\S+@\S+\.\S+$/.test(e))return toast("Type your email address.");if(!sb)return toast("Connect to the internet to sign in.");
 const{error}=await sb.auth.signInWithOtp({email:e,options:{shouldCreateUser:false}});
 if(error)return toast(!navigator.onLine||!error.status?"Connect to the internet to sign in.":error.code=="otp_disabled"||/signups? not allowed|not found/i.test(error.message)?"That email isn't invited yet.":error.status==429?"Too many codes asked for. Wait a few minutes and try again.":error.message);
 sbMail=e;sbStep="code";await settings();$("code")?.focus()}
async function sbVerify(){const t=($("code")?.value||"").replace(/\D/g,"");if(t.length<6)return toast("Type the code from the email.");
 const{data,error}=await sb.auth.verifyOtp({email:sbMail,token:t,type:"email"});if(error)return toast(navigator.onLine?"That code didn't work. Check it, or send a new one.":"Connect to the internet to sign in.");
 sbStep="";toast("Signed in");await sbJoin(data.user.email);settings()}
async function sbOut(){await flush();if(SBS.q.length&&!confirm("Some changes haven't reached the shared book yet. Sign out anyway?"))return;const s=sb;SBS.hh=null;sbLeave("Signed out. Everything stays in the shared book.");try{await s?.auth.signOut({scope:"local"})}catch{}shut()}
document.addEventListener("keydown",e=>{if(e.key=="Enter"){if(e.target.id=="em")sbSend();if(e.target.id=="code")sbVerify()}});
const sbBlock=local=>SBS.hh?`<small>${{ok:"Shared with your household. Saved recipes, the meal plan, the shopping list, notes and photos sync for everyone in it.",loading:"Connecting to the shared recipe book…",offline:"Offline. Your changes are kept on this device and sync when you're back online."}[sync]||""} Signed in as ${esc(SBS.email||"")}.</small>${local?`<button class="btn secondary" data-migrate>Copy ${local} item${local>1?"s":""} from this device to the shared book</button>`:""}<button class="link" data-signout style="align-self:flex-start">Sign out</button>`
 :sbStep=="code"?`<small>Enter the code we emailed to ${esc(sbMail)}.</small><input id="code" class="pickin" inputmode="numeric" autocomplete="one-time-code" placeholder="Code" aria-label="Sign-in code" maxlength="10"><button class="btn primary" data-verify>Sign in</button><button class="link" data-reemail style="align-self:flex-start">Use a different email</button>`
 :`<small>Saved on this device only. Sign in with your email to share saved recipes, the meal plan, the shopping list, notes and photos with your household.</small><input id="em" class="pickin" type="email" autocomplete="email" placeholder="Email" aria-label="Email" value="${esc(sbMail)}"><button class="btn primary" data-sendcode>Email me a sign-in code</button>`;
(async()=>{try{const cl=window.claude;if(!cl?.use)return sbStart();
 [db,assets,desk]=await Promise.all([cl.use("db"),cl.use("assets"),cl.use("desktop")]);
 let w=null;try{const u=await cl.use("user");w=u?await u.can("data.write"):null}catch{}
 if(!db||w===false){sync=db?"viewonly":"local";db=null;rerender();return}
 mode="shared";sync="loading";D={favs:{},plan:{},shop:{},notes:{}};const seen=new Set;
 const t=setTimeout(()=>{if(sync=="loading"){sync="slow";rerender()}},10000);
 COLS.forEach(c=>subs.push(db.collection(c).onSnapshot(s=>{const m={};s.docs.forEach(d=>{if(d.exists)m[d.id]=d.data()});D[c]=m;if(!s.metadata.fromCache)seen.add(c);if(seen.size==COLS.length&&sync!="ok"){sync="ok";clearTimeout(t)}rerender()},
  e=>{clearTimeout(t);if(["invalid_argument","revoked"].includes(e?.code))toLocal("The shared book isn't available, so this device's copy is shown.");else{sync="slow";rerender()}})));
 rerender()}catch{}})();
const isFav=id=>!!D.favs[id],note=id=>D.notes[id]||{};
const photo=id=>{const p=note(id).photo;if(typeof p!="string")return"";if(p.startsWith("sb:"))return PH[p]||(phGet(p),"");return!top1&&/^[\w.:@+~-]+$/.test(p)?"/_blob/"+p:""};
function toggleFav(id){isFav(id)?del("favs",id):put("favs",id,{at:Date.now()})}
let tt;function toast(m){const e=$("toast");e.textContent=m;e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>e.hidden=true,3200)}
/* amounts and units */
