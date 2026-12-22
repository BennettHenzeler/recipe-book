const mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(s/3600);return(h?h+":":"")+String(Math.floor(s/60)%60).padStart(h?2:1,"0")+":"+String(s%60).padStart(2,"0")};
const label=r=>r.family?"Family recipes":CN[r.cuisine],tint=r=>"t-"+(r.family?"family":r.cuisine);
const shortTime=t=>t.replace(/^About /,"").split(",")[0].replace(/(\d+) hr (\d+) min/,"$1h $2m").replace(/ hr\b/,"h").replace(/ min\b/," min");
const unitWord=(r,n)=>r.unit?(n>1?r.unit:r.unit.replace(/s(\b|$)/,"$1").replace(/ies$/,"y")):"serving"+(n>1?"s":"");
