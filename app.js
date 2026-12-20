(()=>{"use strict";
const KEY="outlet-qr-manager-v1", $=id=>document.getElementById(id);let data=[],pending=null,activeId=null,toastTimer;
const clean=v=>String(v??"").trim(),valid=o=>o&&clean(o.name)&&clean(o.masterQRCode);
function toast(s){$("toast").textContent=s;$("toast").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").classList.remove("show"),2600)}
function id(){return crypto?.randomUUID?.()||"outlet-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2)}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function save(){localStorage.setItem(KEY,JSON.stringify(data))}
function qr(el,value,size){el.innerHTML="";if(typeof QRCode==="undefined"){el.textContent="QR library unavailable. Connect to internet and reload.";return}try{new QRCode(el,{text:value,width:size,height:size,correctLevel:QRCode.CorrectLevel.M})}catch(e){el.textContent="QR generation failed"}}
function render(){let q=clean($("searchInput").value).toLocaleLowerCase(),list=[...data].sort((a,b)=>$("sortSelect").value==="newest"?(b.createdAt||0)-(a.createdAt||0):a.name.localeCompare(b.name,undefined,{sensitivity:"base"})).filter(o=>o.name.toLocaleLowerCase().includes(q)||o.masterQRCode.toLocaleLowerCase().includes(q));$("resultCount").textContent=`${list.length} of ${data.length} outlets`; $("emptyState").classList.toggle("hidden",!!list.length);$("outletGrid").innerHTML=list.map(o=>`<article class="card"><button class="thumb" data-act="qr" data-id="${esc(o.id)}" aria-label="Show QR">${esc("QR")}</button><div class="info"><h3>${esc(o.name)}</h3><div class="code">${esc(o.masterQRCode)}</div><div class="actions"><button class="tiny" data-act="qr" data-id="${esc(o.id)}">View QR</button><button class="tiny" data-act="edit" data-id="${esc(o.id)}">Edit</button><button class="tiny" data-act="del" data-id="${esc(o.id)}">Delete</button></div></div></article>`).join("");list.forEach(o=>{let b=[...$("outletGrid").querySelectorAll(".card")].find(x=>x.querySelector(`[data-id="${CSS.escape(o.id)}"]`));if(b)qr(b.querySelector(".thumb"),o.masterQRCode,70)})}
function form(o){$("outletForm").reset();$("editingId").value=o?.id||"";$("dialogTitle").textContent=o?"Edit outlet":"Add outlet";$("outletName").value=o?.name||"";$("masterCode").value=o?.masterQRCode||"";$("outletDialog").showModal()}
function showQr(o){activeId=o.id;$("qrTitle").textContent=o.name;$("qrCodeText").textContent=o.masterQRCode;qr($("largeQr"),o.masterQRCode,240);$("qrDialog").showModal()}
function download(){let el=$("largeQr").querySelector("canvas")||$("largeQr").querySelector("img"),url=el?.toDataURL?.("image/png")||el?.src;if(!url?.startsWith("data:image/"))return toast("QR is not ready yet");let o=data.find(x=>x.id===activeId),a=document.createElement("a");a.href=url;a.download=(o.name.replace(/[^a-z0-9-_]+/gi,"_")||"outlet")+".png";a.click()}
function file(name,content,type){let u=URL.createObjectURL(new Blob([content],{type})),a=document.createElement("a");a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
function exportJSON(){file("outlets-backup.json",JSON.stringify({version:1,outlets:data},null,2),"application/json");toast("JSON exported")}
function exportCSV(){let q=v=>'"'+String(v??"").replace(/"/g,'""')+'"';file("outlets-backup.csv","\uFEFF"+[["id","name","masterQRCode"],...data.map(o=>[o.id,o.name,o.masterQRCode])].map(r=>r.map(q).join(",")).join("\r\n"),"text/csv;charset=utf-8");toast("CSV exported")}
function parseCSV(t){let rows=[],row=[],f="",quoted=false;for(let i=0;i<t.length;i++){let c=t[i],n=t[i+1];if(quoted){if(c==='"'&&n==='"'){f+='"';i++}else if(c==='"')quoted=false;else f+=c}else if(c==='"'&&!f)quoted=true;else if(c===","){row.push(f);f=""}else if(c==="\n"){row.push(f);rows.push(row);row=[];f=""}else if(c!=="\r")f+=c}if(quoted)throw Error("CSV has an unclosed quote");if(f||row.length){row.push(f);rows.push(row)}if(!rows.length)return[];let h=rows.shift().map(x=>x.trim().replace(/^\uFEFF/,"").toLowerCase()),ni=h.findIndex(x=>["name","outletname","outlet name"].includes(x)),ci=h.findIndex(x=>["masterqrcode","master qrcode","code","qr code"].includes(x));if(ni<0||ci<0)throw Error("CSV must include name and masterQRCode columns");return rows.filter(r=>r.some(clean)).map(r=>({name:clean(r[ni]),masterQRCode:clean(r[ci])}))}
function normalize(x){let a=Array.isArray(x)?x:x?.outlets;if(!Array.isArray(a))throw Error("JSON must contain an outlets array");let n=a.map(o=>({id:clean(o.id)||id(),name:clean(o.name||o.outletName),masterQRCode:clean(o.masterQRCode||o.masterQrCode||o.code)}));if(n.some(o=>!valid(o)))throw Error("Every row needs outlet name and Master QRCode");return n}
async function importFile(f){if(!f)return;try{let t=await f.text();pending=f.name.toLowerCase().endsWith(".csv")?parseCSV(t):normalize(JSON.parse(t));pending=normalize(pending);$("importFileName").textContent=`${f.name} · ${pending.length} records`; $("importOptions").classList.remove("hidden")}catch(e){pending=null;$("importOptions").classList.add("hidden");toast(e.message||"Import failed")}}
function importRecords(list,mode){if(mode==="replace"){if(!confirm("Replace all existing records?"))return;data=[]}let seen=new Set(data.map(o=>o.masterQRCode)),added=0,skipped=0;list.forEach(o=>{if(seen.has(o.masterQRCode)){skipped++;return}seen.add(o.masterQRCode);data.push({...o,id:id(),createdAt:Date.now()+added++})});save();render();pending=null;$("importOptions").classList.add("hidden");$("importFile").value="";toast(`${added} added; ${skipped} duplicates skipped`)}
async function starter(){try{let r=await fetch("data/outlets.json");if(!r.ok)throw Error("Starter data file not found");importRecords(normalize(await r.json()),"merge")}catch(e){toast(e.message)}}
function page(p){document.querySelectorAll(".page").forEach(x=>x.classList.toggle("active",x.id===p));document.querySelectorAll(".nav").forEach(x=>x.classList.toggle("active",x.dataset.page===p));scrollTo(0,0)}
$("addBtn").onclick=()=>form(null);$("searchInput").oninput=render;$("sortSelect").onchange=render;
$("outletForm").onsubmit=e=>{e.preventDefault();let eid=$("editingId").value,n=clean($("outletName").value),c=clean($("masterCode").value);if(!n||!c)return toast("Both fields are required");if(data.some(o=>o.masterQRCode===c&&o.id!==eid))return toast("That Master QRCode already exists");if(eid){let i=data.findIndex(o=>o.id===eid);if(i>=0)data[i]={...data[i],name:n,masterQRCode:c,updatedAt:Date.now()}}else data.push({id:id(),name:n,masterQRCode:c,createdAt:Date.now()});save();render();$("outletDialog").close();toast(eid?"Outlet updated":"Outlet added")};
$("closeDialogBtn").onclick=$("cancelDialogBtn").onclick=()=>$("outletDialog").close();$("closeQrBtn").onclick=()=>$("qrDialog").close();$("downloadQrBtn").onclick=download;$("editFromQrBtn").onclick=()=>{let o=data.find(x=>x.id===activeId);$("qrDialog").close();if(o)form(o)};
$("outletGrid").onclick=e=>{let b=e.target.closest("[data-act]");if(!b)return;let o=data.find(x=>x.id===b.dataset.id);if(!o)return;if(b.dataset.act==="qr")showQr(o);if(b.dataset.act==="edit")form(o);if(b.dataset.act==="del"&&confirm(`Delete ${o.name}?`)){data=data.filter(x=>x.id!==o.id);save();render();toast("Deleted")}};
document.querySelectorAll(".nav").forEach(b=>b.onclick=()=>page(b.dataset.page));$("exportJsonBtn").onclick=exportJSON;$("exportCsvBtn").onclick=exportCSV;$("importFile").onchange=e=>importFile(e.target.files[0]);$("confirmImportBtn").onclick=()=>pending&&importRecords(pending,document.querySelector('[name="importMode"]:checked')?.value||"merge");
$("starterBtn").onclick=()=>confirm("Load supplied starter outlets? Duplicate QR values will be skipped.")&&starter();$("clearBtn").onclick=()=>{if(confirm("Delete every outlet stored on this device?")){data=[];save();render();toast("All records deleted")}};
try{let saved=JSON.parse(localStorage.getItem(KEY)||"[]");data=Array.isArray(saved)?saved.filter(valid):[]}catch(e){data=[];toast("Saved data unreadable; import a backup")};render();
let swReady=false;
if("serviceWorker" in navigator && (location.protocol==="https:" || location.hostname==="localhost")){
  addEventListener("load", async ()=>{
    try {
      const reg=await navigator.serviceWorker.register("/QR/sw.js",{scope:"/QR/",updateViaCache:"none"});
      await reg.update().catch(()=>{});
      swReady=true;
      $("installBtn").setAttribute("aria-label","Install Outlet QR Manager");
    } catch(err) {
      console.error("PWA service worker registration failed:",err);
      toast("PWA setup could not start. Check that /QR/sw.js is published.");
    }
  });
}
let installEvent=null;
addEventListener("beforeinstallprompt",e=>{
  e.preventDefault();
  installEvent=e;
  $("installBtn").textContent="＋ Install app";
  $("installBtn").classList.remove("hidden");
});
addEventListener("appinstalled",()=>{
  installEvent=null;
  $("installBtn").classList.add("hidden");
  toast("App installed");
});
$("installBtn").onclick=async()=>{
  if(installEvent){
    installEvent.prompt();
    const choice=await installEvent.userChoice;
    installEvent=null;
    if(choice && choice.outcome==="accepted") toast("Installation started");
    return;
  }
  const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent);
  if(isIOS) toast("In Safari, tap Share → Add to Home Screen.");
  else if(!swReady) toast("PWA setup is not ready. Confirm /QR/sw.js opens, then reload this page.");
  else toast("Open this page in Chrome, tap ⋮, then choose Install app or Add to Home screen. If missing, check Chrome's site settings and reload.");
};
})();