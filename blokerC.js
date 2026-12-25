const $=id=>document.getElementById(id);
const pinSVG=`<svg viewBox="0 0 24 24"><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>`;
const icons={success:`<svg viewBox="0 0 24 24"><path d="M20 6L9 17l-5-5"/></svg>`,warning:`<svg viewBox="0 0 24 24"><path d="M12 3L2 20h20L12 3z"/><path d="M12 10v4M12 17h.01"/></svg>`,danger:`<svg viewBox="0 0 24 24"><path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15"/></svg>`,info:`<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/></svg>`};
let modalCallback=null;
function showModal(o){$("modalBox").className="modal "+(o.type||"success");$("modalIcon").innerHTML=icons[o.type||"success"];$("modalTitle").textContent=o.title;$("modalText").textContent=o.text;$("modalConfirm").textContent=o.confirmText||"OK";$("modalCancel").style.display=o.cancelText?"flex":"none";$("modalCancel").textContent=o.cancelText||"Cancel";$("modalBtns").className="modal-btns"+(o.cancelText?"":" single");modalCallback=o.onConfirm;$("modalOverlay").classList.add("show");}
function closeModal(){$("modalOverlay").classList.remove("show");}
$("modalCancel").onclick=closeModal;$("modalConfirm").onclick=()=>{let cb=modalCallback;closeModal();if(cb)cb();};
$("modalOverlay").onclick=e=>{if(e.target.id==="modalOverlay")closeModal();};

/* BOTTOM NAV */
function goPage(name){
  document.querySelectorAll(".page").forEach(p=>p.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach(b=>b.classList.toggle("active",b.dataset.page===name));
  $("page-"+name).classList.add("active");window.scrollTo({top:0,behavior:"smooth"});
  localStorage.setItem("blokerc_page",name);
}
document.querySelectorAll(".nav-btn").forEach(b=>b.onclick=()=>goPage(b.dataset.page));
$("goCountBtn").onclick=()=>goPage("count");

function blankSite(name){return{name,count:0,target:0,price:0,workers:0,trips:0,note:"",history:[],undo:[],records:[]};}
let db=JSON.parse(localStorage.getItem("blokerc_db")||"null");
if(!db){let o=blankSite("Woji Site");db={current:o.name,sites:{[o.name]:o}};}
let S=()=>db.sites[db.current];
function save(){localStorage.setItem("blokerc_db",JSON.stringify(db));}
for(let i=1;i<=10;i++){
  let b=document.createElement("button");b.type="button";b.className="add-btn";b.textContent="+"+i;b.onclick=()=>changeCount(i);$("addGrid").appendChild(b);
  let m=document.createElement("button");m.type="button";m.className="minus-btn";m.textContent="-"+i;m.onclick=()=>changeCount(-i);$("minusGrid").appendChild(m);
}
function reportText(s=S()){let r=s.target?Math.max(0,s.target-s.count):0,t=s.count*s.price;return `BlokerC Report\nSite: ${s.name}\nDate: ${new Date().toLocaleString()}\nTarget: ${s.target||"-"}\nLoaded: ${s.count}\nRemaining: ${r}\nTrips: ${s.trips}\nTotal: ₦${t.toLocaleString()}\nWorkers: ${s.workers||"-"}\nPer Worker: ₦${(s.workers?Math.floor(t/s.workers):0).toLocaleString()}\nNote: ${s.note||"-"}`;}
function render(){
  let s=S(),rem=s.target?Math.max(0,s.target-s.count):0,total=s.count*s.price;
  $("siteSelect").innerHTML=Object.keys(db.sites).map(n=>`<option ${n===db.current?"selected":""}>${n}</option>`).join("");
  if(document.activeElement!==$("siteInput"))$("siteInput").value=s.name;
  if(document.activeElement!==$("priceInput"))$("priceInput").value=s.price||"";
  if(document.activeElement!==$("targetInput"))$("targetInput").value=s.target||"";
  if(document.activeElement!==$("workersInput"))$("workersInput").value=s.workers||"";
  if(document.activeElement!==$("noteInput"))$("noteInput").value=s.note||"";
  $("siteName").innerHTML=pinSVG+`<span>${s.name} • ${new Date().toLocaleDateString()}</span>`;
  $("display").textContent=s.count;$("display2").textContent=s.count;
  $("remaining").textContent=rem;$("remaining2").textContent=rem;
  $("remaining").className="num"+(s.target&&rem===0?" done":"");
  $("remainingLabel").textContent=!s.target?"set target for Setup":rem>0?`remain from ${s.target}`:"complete";
  $("navBadge").style.display=s.target&&rem>0?"block":"none";$("navBadge").textContent=rem;
  $("tripsDisplay").textContent=s.trips;$("avgDisplay").textContent=s.trips?Math.round(s.count/s.trips):0;
  $("perWorkerDisplay").textContent="₦"+(s.workers?Math.floor(total/s.workers):0).toLocaleString();
  $("moneyDisplay").textContent="₦"+total.toLocaleString();
  $("remainingMoney").textContent=s.target&&s.price?`Remaining money: ₦${(rem*s.price).toLocaleString()}`:"";
  let p=s.target?Math.min(100,Math.round(s.count/s.target*100)):0;
  $("progressBar").style.width=p+"%";$("progressText").textContent=s.target?`Loaded ${s.count} / Target ${s.target} - ${p}%`:"Go Setup set Fixed Target";
  let hist=s.history.slice(-15).reverse().map(h=>`<div class="item">${h}</div>`).join("")||"No history yet.";
  $("historyList").innerHTML=hist;$("historyList2").innerHTML=hist;
  let q=($("searchInput").value||"").toLowerCase();
  let recs=s.records.filter(r=>!q||(r.date+" "+(r.note||"")).toLowerCase().includes(q));
  $("recordsList").innerHTML=recs.slice().reverse().map(r=>`<div class="item"><b>${r.date}</b><br>Loaded ${r.count} • Trips ${r.trips} • ₦${r.total.toLocaleString()}<br>${r.note||""}</div>`).join("")||"No record found.";
  // chart: last 6 records + today
  let data=[...s.records.slice(-6).map(r=>({label:r.date.slice(0,5),value:r.count})),{label:"Today",value:s.count}];
  let max=Math.max(1,...data.map(d=>d.value));
  $("chart").innerHTML=data.map(d=>`<div class="bar-wrap"><div>${d.value}</div><div class="bar" style="height:${Math.max(4,d.value/max*82)}px"></div><div>${d.label}</div></div>`).join("");
  save();
}
function changeCount(a){let s=S();s.undo.push({count:s.count,trips:s.trips});s.count=Math.max(0,s.count+a);if(a>0)s.trips++;let r=s.target?Math.max(0,s.target-s.count):0;s.history.push(`Trip ${s.trips}: ${a>0?"+":""}${a} → Loaded ${s.count} • Remaining ${r}`);if(navigator.vibrate)navigator.vibrate(30);render();if(s.target&&s.count===s.target)showModal({type:"success",title:"Target Complete!",text:reportText(),confirmText:"Great!"});}
function needAmount(){showModal({type:"warning",title:"Type Load Amount",text:"Type e.g. 84 first.",confirmText:"Okay"});}
$("plusBtn").onclick=()=>{let v=+$("input").value;v?changeCount(v):needAmount();};
$("minusBtn").onclick=()=>{let v=+$("input").value;v?changeCount(-v):needAmount();};
$("equalBtn").onclick=()=>{if($("input").value==="")return needAmount();let s=S();s.undo.push({count:s.count,trips:s.trips});s.count=+$("input").value||0;render();};
$("priceInput").oninput=e=>{S().price=+e.target.value||0;render()};
$("targetInput").oninput=e=>{S().target=+e.target.value||0;render()};
$("workersInput").oninput=e=>{S().workers=+e.target.value||0;render()};
$("noteInput").oninput=e=>{S().note=e.target.value;save()};
$("searchInput").oninput=render;
$("siteInput").onchange=e=>{let old=db.current,name=e.target.value.trim();if(!name||name===old)return render();if(db.sites[name])return showModal({type:"warning",title:"Site Don Exist",text:name,confirmText:"OK"});db.sites[name]=S();db.sites[name].name=name;delete db.sites[old];db.current=name;render();};
$("siteSelect").onchange=e=>{db.current=e.target.value;render();};
$("newSiteBtn").onclick=()=>{let n="Site "+(Object.keys(db.sites).length+1);while(db.sites[n])n+="x";db.sites[n]=blankSite(n);db.current=n;render();};
$("deleteSiteBtn").onclick=()=>{if(Object.keys(db.sites).length<=1)return showModal({type:"warning",title:"No Fit Delete",text:"At least 1 site must remain.",confirmText:"OK"});showModal({type:"danger",title:"Delete "+db.current+"?",text:"Records go delete.",confirmText:"Delete",cancelText:"Cancel",onConfirm:()=>{delete db.sites[db.current];db.current=Object.keys(db.sites)[0];render();}});};
$("finishDayBtn").onclick=()=>{let s=S();showModal({type:"warning",title:"Finish Today?",text:reportText(),confirmText:"Save Day",cancelText:"Cancel",onConfirm:()=>{s.records.push({date:new Date().toLocaleDateString(),count:s.count,target:s.target,trips:s.trips,total:s.count*s.price,note:s.note});s.count=0;s.trips=0;s.history=[];s.note="";s.undo=[];render();goPage("records");}});};
$("resetBtn").onclick=()=>showModal({type:"danger",title:"Reset Today?",text:"Past records safe.",confirmText:"Reset",cancelText:"Cancel",onConfirm:()=>{let s=S();s.count=0;s.trips=0;s.history=[];render();}});
$("undoBtn").onclick=()=>{let s=S();if(!s.undo.length)return showModal({type:"info",title:"Nothing To Undo",text:"No load yet.",confirmText:"OK"});let l=s.undo.pop();s.count=l.count;s.trips=l.trips;render();};
$("statsBtn").onclick=()=>showModal({type:"info",title:"Stats",text:reportText(),confirmText:"Close"});
$("clearHistoryBtn").onclick=()=>{S().history=[];render();};
$("whatsappBtn").onclick=()=>window.open("https://wa.me/?text="+encodeURIComponent(reportText()),"_blank");
function download(name,content,type){let a=document.createElement("a");a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();}
$("downloadBtn").onclick=()=>download("BlokerC-report.txt",reportText(),"text/plain");
$("backupBtn").onclick=()=>download("BlokerC-backup.json",JSON.stringify(db,null,2),"application/json");
$("restoreInput").onchange=e=>{let f=e.target.files[0];if(!f)return;f.text().then(t=>{try{let data=JSON.parse(t);if(!data.sites||!data.current)throw 0;db=data;render();showModal({type:"success",title:"Restore Done",text:"All sites and records don return.",confirmText:"OK"});}catch(_){showModal({type:"danger",title:"Bad Backup File",text:"That file no be BlokerC backup.",confirmText:"OK"});}});};
$("themeBtn").onclick=()=>{document.body.classList.toggle("light");$("themeBtn").querySelector("span").textContent=document.body.classList.contains("light")?"Dark":"Light";};
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
let installPrompt=null;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;$("installBtn").style.display="flex";});
$("installBtn").onclick=async()=>{if(installPrompt){installPrompt.prompt();await installPrompt.userChoice;}};
render();goPage(localStorage.getItem("blokerc_page")||"overview");

/* SPLASH SCREEN - Hide after 4 seconds */
(function(){
  const splash = document.getElementById("splash");
  if(!splash) return;

  // Optional: show only once per app open session
  // If you want am every refresh, remove the next 4 lines
  if(sessionStorage.getItem("blokerc_splash_seen")){
    splash.remove();
    return;
  }
  sessionStorage.setItem("blokerc_splash_seen","1");

  const hideSplash = () => splash.classList.add("hide");
  setTimeout(hideSplash, 4000); // 4000 = 4 seconds
  splash.addEventListener("click", hideSplash);
})();
