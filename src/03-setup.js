<script>{
const $=i=>document.getElementById(i),K="recipe-book";let S={};try{S=JSON.parse(localStorage[K])||{}}catch{}
S.r??={};S.t??={};S.f??={};S.c??="all";S.v??=0;S.qk??=0;S.q??="";S.calm??=(S.g?1:0);S.us??=0;S.pan??=[];
S.d??={favs:{},plan:{},shop:{},notes:{}};for(const k in S.f)S.d.favs[k]??={at:Date.now()};S.f={};
const save=()=>{try{localStorage[K]=JSON.stringify(S)}catch{}};
let R=null,step=0,ac,tab="ing",view="all",book=null,from="#all",sub="week",sub2="saved",wl=null,pos={};
const st=()=>S.r[R.id]??={n:R.serves,k:{},s:0};
const CN=Object.fromEntries(CUISINES),ico=n=>`<svg class="ico"><use href="#i-${n}"/></svg>`;
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const RID=Object.fromEntries(RECIPES.map(r=>[r.id,r]));
