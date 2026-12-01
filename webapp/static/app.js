"use strict";
const $ = (s, root=document) => root.querySelector(s);
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const numberFormats = new Map();
function fmt(n, digits=0){
  if(n==null)return "—";
  if(!numberFormats.has(digits))numberFormats.set(digits,new Intl.NumberFormat("vi-VN",{maximumFractionDigits:digits}));
  return numberFormats.get(digits).format(Number(n));
}
const pages = {defense:"Trình chiếu bảo vệ",custom:"Mô hình riêng",guide:"Định dạng dữ liệu",history:"Lịch sử",training:"Huấn luyện thử",profile:"Thông tin đề tài",overview:"Sức khỏe pin xe điện",check:"Phân tích pin",mapping:"Dữ liệu pin bên ngoài",forecast:"Dự đoán SOH · SDU",bms:"Dự đoán SOH · BAIC",capacity:"Tính SOH từ dung lượng đo",health:"Xu hướng dung lượng",fault:"Dấu hiệu lỗi",evaluation:"So sánh mô hình",demo:"Kiểm thử pin giữ riêng"};
const pageContext={check:"Chọn dữ liệu phù hợp với phép phân tích",forecast:"PHẦN CHÍNH · SDU · tế bào pin 2,4 Ah",explorer:"PHẦN CHÍNH · SDU · tín hiệu và SOH tham chiếu",demo:"KIỂM CHỨNG SOH · pin SDU_01 chưa tham gia học",evaluation:"KIỂM CHỨNG SOH · SDU và BAIC được đánh giá riêng",bms:"SOH VẬN HÀNH · 20 xe BAIC EU500 · bộ pin 145 Ah",anomalies:"PHÂN TÍCH SOH · SDU · điểm bất thường, không phải nhãn lỗi",health:"MỞ RỘNG · lịch sử SDU hoặc BAIC · dự báo mốc dung lượng",fault:"MỞ RỘNG · Zenodo 18505707 · 99 xe khác, không phải xe BAIC",audit:"DỮ LIỆU SDU · kiểm tra đầu vào trước dự đoán",quality:"DỮ LIỆU SDU · nguồn, chất lượng và phép đo bị loại",history:"KẾT QUẢ ĐÃ CHẠY · nguồn dữ liệu ghi riêng từng dòng",profile:"THÔNG TIN ĐỀ TÀI · tác giả, phương pháp và bốn nguồn dữ liệu"};
const names = {"Mean baseline":"Trung bình SOH · mốc cơ sở",Ridge:"Hồi quy Ridge",LightGBM:"LightGBM",GRU:"Mạng chuỗi GRU","Random Forest":"Random Forest","Ridge-RF residual":"Ridge–RF hiệu chỉnh phần dư",CatBoost:"CatBoost",XGBoost:"XGBoost"};
const phases = {primary:"Sử dụng ban đầu",second_life:"Tái sử dụng"};
const labels = {estimated_capacity_ah:"Dung lượng còn lại ước tính (Ah)",battery:"Mã pin",cycle:"Chu kỳ",phase:"Giai đoạn",cycles:"Số chu kỳ",soh_min:"SOH thấp nhất (%)",soh_max:"SOH cao nhất (%)",soh_pct:"SOH tham chiếu (%)",capacity_ah:"Dung lượng xả (Ah)",predicted_soh_pct:"Sức khỏe dung lượng dự đoán (SOH, %)",absolute_error:"Sai số tuyệt đối (điểm %)",phase_code:"Giai đoạn (0/1)",measurement_count:"Điểm đo",status:"Trạng thái",error:"Lý do",outside_count:"Đặc trưng ngoài miền",time:"Thời gian (s)",terminal_voltage:"Điện áp (V)",terminal_current:"Dòng điện (A)",temperature:"Nhiệt độ (°C)",vehicle:"Xe",session:"Phiên sạc",start:"Bắt đầu",month:"Tháng",reference_soh_pct:"SOH suy ra (%)",reference_capacity_ah:"Dung lượng suy ra (Ah)",reference_sessions:"Phiên tạo nhãn",feature:"Đặc trưng",contribution:"Đóng góp (điểm %)",flag:"Gắn cờ",reason:"Lý do",expected_soh:"Xu hướng từ lịch sử (%)"};
Object.assign(labels,{created_at:"Thời điểm chạy",model:"Mô hình",dataset:"Nguồn",prediction:"SOH ước tính (%)",loss_pct:"Mức chai ước tính (%)",temp_max_c:"Nhiệt độ cao nhất (°C)",outcome:"Đối chiếu tín hiệu"});

Object.assign(labels,{groups:"Số pin/xe",samples:"Số mẫu",folds:"Số vòng kiểm thử",fold:"Vòng kiểm thử",macro_mae:"MAE trung bình theo pin/xe (điểm %)",macro_rmse:"RMSE trung bình theo pin/xe (điểm %)",macro_r2:"R² trung bình theo pin/xe",pooled_mae:"MAE gộp mẫu (điểm %)",pooled_rmse:"RMSE gộp mẫu (điểm %)",pooled_r2:"R² gộp mẫu",voltage_mean:"Điện áp trung bình (V)",voltage_min:"Điện áp thấp nhất (V)",voltage_max:"Điện áp cao nhất (V)",voltage_std:"Độ lệch chuẩn điện áp (V)",voltage_slope:"Độ dốc điện áp (V/s)",current_mean:"Dòng điện trung bình (A)",current_std:"Độ lệch chuẩn dòng điện (A)",temperature_mean:"Nhiệt độ trung bình (°C)",temperature_max:"Nhiệt độ cao nhất (°C)",temperature_slope:"Độ dốc nhiệt độ (°C/s)",max_temperature:"Nhiệt độ cao nhất (°C)",min_temperature:"Nhiệt độ thấp nhất (°C)",max_cell_voltage:"Điện áp cell cao nhất (V)",min_cell_voltage:"Điện áp cell thấp nhất (V)",pack_voltage:"Điện áp bộ pin (V)",charge_current:"Dòng sạc (A)",time_s:"Thời gian (s)",soc:"Mức điện (SOC, %)",position:"Mốc chu kỳ/tháng",Mô_hình:"Mô hình",Precision:"Tỷ lệ cảnh báo đúng (Precision)",Recall:"Tỷ lệ nhận ra mẫu lỗi (Recall)",F1:"F1 nhóm lỗi",Balanced_accuracy:"Độ chính xác cân bằng",Accuracy:"Tỷ lệ phân loại đúng"});
Object.assign(labels,{label:"Hạng mục",detail:"Chi tiết",duration_seconds:"Thời gian (s)",charged_ah:"Điện lượng nạp (Ah)",discharged_ah:"Điện lượng xả (Ah)",seen_in_training:"Pin đã có trong tập học"});
let pendingUpload=null;
let active="overview", version=0, controller=new AbortController(), exports=new Map(), exportId=0;
const selections={};
function state(page=active){return selections[page] ||= {phase:"primary"};}
// Cache only public read-only JSON; predictions/uploads always reach the server.
const readCacheKey="vincent-public-cache:"+document.querySelector('script[src*="app.js"]')?.getAttribute("src");
let readCache=[];
try{readCache=JSON.parse(sessionStorage.getItem(readCacheKey)||"[]").filter(x=>Date.now()-x.at<120000).slice(-12);}catch(e){readCache=[];}
async function api(url, options={}){
  const cacheable=(!options.method||options.method.toUpperCase()==="GET")&&!options.body&&/^\/api\/(overview|trends|evaluation|benchmarks|thesis-audit|explorer|quality|bms|profile)(\?|$)/.test(url);
  const cached=cacheable&&readCache.find(x=>x.url===url&&Date.now()-x.at<120000);
  if(cached)return structuredClone(cached.data);
  const response=await fetch(url,{...options,signal:controller.signal,headers:{Accept:"application/json",...(options.headers||{})}});
  let data;try{data=await response.json();}catch(e){throw new Error("Máy chủ chưa trả dữ liệu. Có thể tải lại yêu cầu.");}
  if(!response.ok){const error=new Error(data.error||`Lỗi HTTP ${response.status}`);error.details=data.preflight;throw error;}
  if(cacheable){
    const item={url,at:Date.now(),data};
    if(JSON.stringify(item).length<100000){
      readCache=readCache.filter(x=>x.url!==url&&Date.now()-x.at<120000).slice(-11);readCache.push(item);
      try{sessionStorage.setItem(readCacheKey,JSON.stringify(readCache));}catch(e){}
    }
  }
  return data;
}
function header(title,subtitle,eyebrow=""){return `<div class="welcome${eyebrow==="ĐỀ TÀI KHÓA LUẬN"?" thesis-heading":""}">${eyebrow?`<div class="eyebrow">${esc(eyebrow)}</div>`:""}${pageContext[active]?`<div class="page-context">${esc(pageContext[active])}</div>`:""}<h1>${esc(title)}</h1><p>${esc(subtitle)}</p></div>`;}
function panel(title,sub,body){return `<section class="panel"><h2>${esc(title)}</h2>${sub?`<p class="sub">${esc(sub)}</p>`:""}${body}</section>`;}
function notice(text,kind=""){return `<div class="notice ${kind}">${esc(text)}</div>`;}
const kpiMotion = matchMedia("(prefers-reduced-motion: reduce)");
const kpiVisibility = new IntersectionObserver(entries => {
  for (const {target,isIntersecting} of entries) {
    if (!isIntersecting) continue;
    kpiVisibility.unobserve(target);
    if (kpiMotion.matches) continue;
    const value = Number(target.dataset.kpiCount);
    const digits = Number(target.dataset.kpiDigits);
    const start = performance.now();
    target.textContent = fmt(0,digits);
    const frame = now => {
      if (!target.isConnected) return;
      const progress = kpiMotion.matches ? 1 : Math.min(1,Math.max(0,(now-start)/850));
      target.textContent = fmt(value*(1-(1-progress)**3),digits);
      if (progress<1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
});
const revealSelector = ".battery-overview,.battery-start,.battery-research,.panel,.assessment-card,.analysis-form";
const revealVisibility = new IntersectionObserver(entries => {
  for (const {target,isIntersecting} of entries) {
    if (!isIntersecting) continue;
    revealVisibility.unobserve(target);
    if (!kpiMotion.matches) target.classList.add("dashboard-revealed");
  }
});

let dashboardVideoVisible = false;
function syncDashboardVideo(){
  const video = $("[data-dashboard-video]");
  if (!video) return;
  if (!dashboardVideoVisible || document.hidden || kpiMotion.matches || navigator.connection?.saveData) {
    video.pause();
    return;
  }
  if (!video.hasAttribute("src")) video.src = document.body.dataset.heroVideo;
  video.play().catch(() => {});
}
const videoVisibility = new IntersectionObserver(entries => {
  for (const {target,isIntersecting} of entries) {
    if (!target.isConnected) continue;
    dashboardVideoVisible = isIntersecting;
    syncDashboardVideo();
  }
},{threshold:.2});
document.addEventListener("visibilitychange",syncDashboardVideo);
kpiMotion.addEventListener("change",syncDashboardVideo);

new MutationObserver(records => {
  for (const record of records) {
    for (const [nodes,added] of [[record.removedNodes,false],[record.addedNodes,true]]) {
      for (const node of nodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        for (const [selector,observer] of [
          ["[data-kpi-count]",kpiVisibility],
          [revealSelector,revealVisibility],
          ["[data-dashboard-video]",videoVisibility],
        ]) {
          const targets = node.matches(selector) ? [node,...node.querySelectorAll(selector)] : node.querySelectorAll(selector);
          for (const target of targets) {
            if (added) observer.observe(target);
            else observer.unobserve(target);
          }
        }
      }
    }
  }
}).observe($("#content"),{childList:true,subtree:true});
document.addEventListener("playing",event => {
  if (event.target.matches?.("[data-dashboard-video]")) event.target.classList.add("dashboard-video-ready");
},true);

function kpis(items){
  return `<div class="kpis">${items.map(x=>{
    const digits = x.digits ?? 3;
    const value = Number.isFinite(x.value) ? fmt(x.value,digits) : esc(x.value ?? "—");
    const display = Number.isFinite(x.value)
      ? `<span aria-hidden="true" data-kpi-count="${x.value}" data-kpi-digits="${digits}">${value}</span><span class="battery-metric-text">${value}</span>`
      : value;
    return `<div class="kpi${x.tone?" "+esc(x.tone):""}"><div class="kpi-label">${esc(x.label)}</div><div class="kpi-value">${display}${x.unit?` <small>${esc(x.unit)}</small>`:""}</div><small>${esc(x.detail||"")}</small></div>`;
  }).join("")}</div>`;
}
function select(id,label,items,current,extra=""){
  return `<div class="field"><label for="${id}">${esc(label)}</label><select id="${id}" ${extra}>${items.map(item=>{const v=typeof item==="object"?item.value:item;const l=typeof item==="object"?item.label:item;return `<option value="${esc(v)}" ${String(v)===String(current)?"selected":""}>${esc(l)}</option>`;}).join("")}</select></div>`;
}
function phaseControl(value){return select("phase","Giai đoạn",Object.entries(phases).map(([value,label])=>({value,label})),value);}
function bindPhase(){const node=$("#phase");if(node)node.onchange=()=>{state().phase=node.value;delete state().cycle;render();};}
function change(id,key,reset=[]){$(id).onchange=()=>{state()[key]=$(id).value;reset.forEach(k=>delete state()[k]);render();};}
function table(rows,title="du_lieu",columns=null){
  if(!rows?.length)return '<div class="empty">Chưa có dòng dữ liệu trong lựa chọn này.</div>';
  const cols=columns||Object.keys(rows[0]), id=String(++exportId);exports.set(id,{rows,cols,title});
  return `<div class="actions"><button class="button small" data-export="${id}">Tải CSV</button><span class="muted">${fmt(rows.length)} dòng${rows.length>500?" · hiển thị 500 dòng đầu":""}</span></div><div class="table-wrap"><table><thead><tr>${cols.map(c=>`<th scope="col">${esc(labels[c]||c)}</th>`).join("")}</tr></thead><tbody>${rows.slice(0,500).map(r=>`<tr>${cols.map(c=>{const v=r[c];return `<td>${esc(typeof v==="number"?fmt(v,5):typeof v==="boolean"?(v?"Có":"Không"):((c==="feature"||c==="Đặc trưng")&&labels[v])||phases[v]||v|| (v===0?0:"—"))}</td>`;}).join("")}</tr>`).join("")}</tbody></table></div>`;
}
function csvDownload(rows,cols,title){
  const cell=v=>{let s=String(v??"");if(typeof v==="string"&&/^[=+@\-\t\r]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"';};
  const csv="\uFEFF"+[cols.map(cell).join(","),...rows.map(r=>cols.map(c=>cell(r[c])).join(","))].join("\r\n");
  const url=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download=title+".csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
document.addEventListener("click",event=>{const button=event.target.closest("[data-export]");if(button){const x=exports.get(button.dataset.export);if(x)csvDownload(x.rows,x.cols,x.title);}});
function put(html,token){if(token!==version)return false;$("#content").innerHTML=html;return true;}
function series(name,rows,x,y){return {name,points:rows.map(r=>({x:r[x],y:r[y]}))};}
function chart(id,lines,xLabel="Chu kỳ",yLabel="SOH (%)"){
  const target=document.getElementById(id);if(!target)return;
  const colors=["#219579","#6878d4","#d6993c","#d46687","#3e9cc2","#9d74be"];
  const seriesData=lines.map(line=>({...line,points:line.points.filter(p=>
    (typeof p.x==="string" || Number.isFinite(p.x)) && p.y!=null && Number.isFinite(Number(p.y)))}));
  const all=seriesData.flatMap(line=>line.points);
  if(!all.length){target.innerHTML='<div class="empty">Không có đủ điểm để vẽ biểu đồ.</div>';return;}
  const categorical=all.some(p=>typeof p.x!=="number");
  const categories=categorical?[...new Set(all.map(p=>p.x))].sort():[];
  const indexes=new Map(categories.map((value,index)=>[value,index]));
  const valueX=x=>categorical?indexes.get(x):x;
  let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
  for(const point of all){
    const x=valueX(point.x),y=Number(point.y);
    minX=Math.min(minX,x);maxX=Math.max(maxX,x);
    minY=Math.min(minY,y);maxY=Math.max(maxY,y);
  }
  if(minX===maxX)maxX=minX+1;const pad=Math.max((maxY-minY)*.12,.05);minY-=pad;maxY+=pad;
  const W=800,H=300,L=62,R=20,T=18,B=48,pw=W-L-R,ph=H-T-B;
  const sx=x=>L+(valueX(x)-minX)/(maxX-minX)*pw,sy=y=>T+(maxY-y)/(maxY-minY)*ph;
  let svg=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(yLabel)} theo ${esc(xLabel)}">`;
  for(let i=0;i<=4;i++){const y=T+i*ph/4,v=maxY-i*(maxY-minY)/4;svg+=`<line x1="${L}" x2="${W-R}" y1="${y}" y2="${y}" stroke="var(--line)"/><text x="${L-9}" y="${y+4}" text-anchor="end">${esc(fmt(v,1))}</text>`;}
  for(let i=0;i<=4;i++){const v=minX+i*(maxX-minX)/4,x=L+i*pw/4,label=categorical?categories[Math.min(categories.length-1,Math.round(v))]:fmt(v,0);svg+=`<text x="${x}" y="${H-24}" text-anchor="middle">${esc(label)}</text>`;}
  seriesData.forEach((line,i)=>{const valid=line.points;svg+=`<polyline fill="none" stroke="${colors[i%colors.length]}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" points="${valid.map(p=>`${sx(p.x)},${sy(p.y)}`).join(" ")}"/>`;if(valid.length===1)svg+=`<circle cx="${sx(valid[0].x)}" cy="${sy(valid[0].y)}" r="4" fill="${colors[i%colors.length]}"/>`;});
  svg+=`<text x="${W/2}" y="${H-3}" text-anchor="middle">${esc(xLabel)}</text><text x="${L}" y="11">${esc(yLabel)}</text></svg>`;
  target.innerHTML=svg+`<div class="legend">${lines.map((l,i)=>`<span><i style="background:${colors[i%colors.length]}"></i>${esc(l.name)}</span>`).join("")}</div><div class="plot-tooltip" hidden></div>`;
  const tip=$(".plot-tooltip",target),plot=$("svg",target);
  // Multiple series can share an x value. Keep the first one for a stable tooltip.
  const byX=new Map();
  for(const line of seriesData){
    for(const point of line.points){
      const x=sx(point.x);
      if(!byX.has(x))byX.set(x,{x,point,name:line.name});
    }
  }
  const hoverPoints=[...byX.values()].sort((a,b)=>a.x-b.x);
  let lastPoint;
  plot.onpointermove=event=>{
    const rect=plot.getBoundingClientRect();
    if(!rect.width)return;
    const vx=(event.clientX-rect.left)/rect.width*W;
    let left=0,right=hoverPoints.length;
    while(left<right){
      const mid=(left+right)>>>1;
      if(hoverPoints[mid].x<vx)left=mid+1;
      else right=mid;
    }
    const before=hoverPoints[left-1],after=hoverPoints[left];
    const best=!before?after:!after||vx-before.x<=after.x-vx?before:after;
    tip.hidden=false;
    if(best!==lastPoint){
      lastPoint=best;
      tip.innerHTML=`<strong>${esc(best.name)}</strong><br>${esc(xLabel)}: ${esc(best.point.x)}<br>${esc(yLabel)}: ${esc(fmt(best.point.y,3))}`;
    }
    tip.style.left=Math.min(Math.max(event.clientX-rect.left+12,0),Math.max(0,rect.width-210))+"px";tip.style.top="24px";
  };plot.onpointerleave=()=>tip.hidden=true;
}
function bars(id,rows,name,value){const t=document.getElementById(id);if(!t)return;const max=Math.max(...rows.map(r=>Math.abs(Number(r[value]))),.001);t.innerHTML=`<div class="bar-list">${rows.map(r=>`<div class="bar-row"><span>${esc(name==="feature"?(labels[r[name]]||r[name]):r[name])}</span><div class="bar-track"><i style="width:${Math.max(1,Math.abs(Number(r[value]))/max*100)}%;${r[value]<0?"background:#d46687":""}"></i></div><span class="bar-value">${fmt(r[value],3)}</span></div>`).join("")}</div>`;}

function workflowSteps(step=1){return `<ol id="workflow-progress" class="workflow-steps" aria-label="Tiến trình phân tích">${['Dữ liệu','Phân tích','Kết quả'].map((name,i)=>`<li class="${i+1===step?'current':i+1<step?'done':''}" ${i+1===step?'aria-current="step"':''}><span>${i+1}</span>${name}</li>`).join('')}</ol>`;}
function updateWorkflow(step){const node=$('#workflow-progress');if(node)node.outerHTML=workflowSteps(step);}
function launchExample(){state('check').sampleTask='bms';if(active==='check')render();else location.hash='check';}
function receiveUpload(target,inputId){
  if(pendingUpload?.target!==target)return;
  const input=$('#'+inputId);if(!input)return;
  try{const transfer=new DataTransfer();transfer.items.add(pendingUpload.file);input.files=transfer.files;input.dispatchEvent(new Event('change'));}catch(e){toast('Chọn lại file tại ô dữ liệu để tiếp tục.');}
  pendingUpload=null;
}

async function defense(token){
  const [sdu,bms]=await Promise.all([api('/api/benchmarks?dataset=SDU'),api('/api/benchmarks?dataset=BMS')]);
  const sduBest=sdu.rows.reduce((a,b)=>a.macro_mae<=b.macro_mae?a:b);
  const bmsBest=bms.rows.reduce((a,b)=>a.macro_mae<=b.macro_mae?a:b);
  const slides=[
    ['Dữ liệu nghiên cứu',`<div class="grid-equal">
      ${panel('SDU',fmt(sduBest.groups)+' tế bào · '+fmt(sduBest.samples)+' chu kỳ xả','<p>Đầu vào: 120 giây đầu xả. SOH tham chiếu từ dung lượng xả và mốc 2,4 Ah.</p>')}
      ${panel('BAIC',fmt(bmsBest.groups)+' xe · '+fmt(bmsBest.samples)+' phiên sạc','<p>Đầu vào: 120 giây đầu sạc. SOH tham chiếu suy ra từ dòng điện và SOC.</p>')}
    </div><p>Chia kiểm thử theo mã pin hoặc mã xe để giữ đối tượng độc lập trong từng vòng.</p>`],
    ['Kết quả mô hình',`${kpis([
      {label:'MAE tốt nhất · SDU',value:sduBest.macro_mae,digits:3,detail:names[sduBest.model]||sduBest.model},
      {label:'MAE tốt nhất · BAIC',value:bmsBest.macro_mae,digits:3,detail:names[bmsBest.model]||bmsBest.model},
    ])}<p>Đơn vị: điểm phần trăm SOH. BAIC dùng nhãn suy ra, chưa có phép đo dung lượng độc lập.</p><a class="button" href="#evaluation">Mở bảng so sánh</a>`],
    ['Demo phân tích SOH','<p>Chọn chu kỳ của pin giữ riêng, chạy dự đoán rồi mở SOH tham chiếu để xem sai số của chu kỳ đó.</p><a class="button primary" href="#demo">Chạy demo pin giữ riêng</a>'],
  ];
  if(!put(`<section id="defense-stage" class="defense-stage" tabindex="0" aria-label="Trình chiếu bảo vệ">
    <div class="defense-controls"><a class="button" href="#overview">Về trang chủ</a><button class="button" type="button" id="defense-fullscreen">Toàn màn hình</button></div>
    <div id="defense-slide" aria-live="polite"></div>
    <div class="defense-controls"><button class="button" type="button" id="defense-prev">← Phần trước</button><span id="defense-position"></span><button class="button primary" type="button" id="defense-next">Phần tiếp →</button></div>
  </section>`,token))return;
  const stage=$('#defense-stage');
  const previous=$('#defense-prev');
  const next=$('#defense-next');
  const fullscreen=$('#defense-fullscreen');
  let index=0;
  const show=()=>{
    const [title,body]=slides[index];
    $('#defense-slide').innerHTML=`<h1>${title}</h1>${body}`;
    $('#defense-position').textContent=(index+1)+' / '+slides.length;
    previous.disabled=index===0;
    next.disabled=index===slides.length-1;
    if(document.activeElement===previous && previous.disabled)next.focus();
    if(document.activeElement===next && next.disabled)previous.focus();
  };
  const move=step=>{index=Math.max(0,Math.min(slides.length-1,index+step));show();};
  previous.onclick=()=>move(-1);
  next.onclick=()=>move(1);
  stage.onkeydown=event=>{
    if(event.key!=='ArrowLeft' && event.key!=='ArrowRight')return;
    event.preventDefault();
    move(event.key==='ArrowLeft'?-1:1);
  };
  if(!document.fullscreenEnabled || !stage.requestFullscreen)fullscreen.hidden=true;
  else fullscreen.onclick=async ()=>{
    try{
      if(document.fullscreenElement===stage)await document.exitFullscreen();
      else await stage.requestFullscreen();
    }catch(error){toast('Trình duyệt chưa thể mở toàn màn hình.');}
  };
  stage.addEventListener('fullscreenchange',()=>{
    fullscreen.textContent=document.fullscreenElement===stage?'Thoát toàn màn hình':'Toàn màn hình';
  });
  show();
  stage.focus({preventScroll:true});
}
function shapSummaryPlot(id,features){
  const root=document.getElementById(id),width=850,rowHeight=42,left=240,right=45,height=features.length*rowHeight+55;
  const max=Math.max(...features.flatMap(f=>f.points.map(p=>Math.abs(p.shap))),.001),sx=x=>left+(x/max+1)*(width-left-right)/2;
  root.innerHTML=`<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Phân bố đóng góp SHAP, xanh giá trị thấp, đỏ giá trị cao"><line x1="${sx(0)}" x2="${sx(0)}" y1="0" y2="${height-40}" stroke="currentColor" opacity=".3"/>${features.map((f,i)=>{const vals=f.points.map(p=>p.value),lo=Math.min(...vals),hi=Math.max(...vals),y=25+i*rowHeight;return `<text x="${left-12}" y="${y+4}" text-anchor="end" fill="currentColor" font-size="13">${esc(labels[f.feature]||f.feature)}</text>`+f.points.map((p,j)=>{const ratio=hi>lo?(p.value-lo)/(hi-lo):.5,color=`hsl(${220-220*ratio} 72% 53%)`;return `<circle cx="${sx(p.shap)}" cy="${y+((j*17)%23-11)}" r="2" fill="${color}" opacity=".6"><title>${esc(labels[f.feature]||f.feature)}: ${esc(p.value)}; SHAP: ${esc(p.shap)} điểm %</title></circle>`;}).join('');}).join('')}<text x="${left}" y="${height-15}" fill="currentColor" font-size="13">−${fmt(max,1)}</text><text x="${sx(0)}" y="${height-15}" fill="currentColor" font-size="13">0</text><text x="${width-right}" y="${height-15}" text-anchor="end" fill="currentColor" font-size="13">+${fmt(max,1)} điểm % SOH</text></svg>`;
}
async function research(token){
  const section=state().researchSection||'shap',d=await api('/api/research?section='+section);
  let body='';
  if(section==='shap')body=panel('SHAP tổng hợp · CatBoost',`${d.samples} mẫu · ${d.batteries} pin SDU · tối đa 3 chu kỳ mỗi pin/giai đoạn.`,`<p>Giải thích mô hình cuối đã học trên SDU; các mẫu có tham gia học. Đây là phân tích mô tả, không phải điểm kiểm thử độc lập.</p><div class="plot" id="shap-summary"></div><p class="sub">Mỗi chấm là một mẫu. Trái: kéo SOH dự đoán xuống; phải: kéo lên. Xanh: giá trị đầu vào thấp; đỏ: cao, tính riêng trong từng đặc trưng. Không suy nguyên nhân gây chai.</p><div id="shap-ranking"></div><p class="sub">Sai lệch tái dựng lớn nhất: ${esc(d.reconstruction_max_error)} điểm %.</p><a class="button" href="/api/download/research?kind=shap">Tải đóng góp trung bình</a>`);
  if(section==='curves')body=panel('ICA / DVA từ toàn bộ đoạn xả','SDU_01 · ba chu kỳ mỗi giai đoạn · không dùng làm đầu vào dự đoán 120 giây.',`<p>Tích phân dòng xả tạo Q (Ah). ICA: dQ/dV; DVA: dV/dQ. Đường xả thường có đạo hàm âm. Có làm trơn và kiểm tra dòng gần ổn định; hình dạng phụ thuộc chế độ đo.</p>${select('curve-phase','Giai đoạn',Object.entries(phases).map(([value,label])=>({value,label})),state().curvePhase||'primary')}<div id="ica-plot" class="plot"></div><div id="dva-plot" class="plot"></div><details><summary>Phương pháp và chất lượng</summary><p>Tích phân dòng xả theo thời gian; làm trơn điện áp Savitzky–Golay 21 điểm bậc 3. ICA nội suy lưới 10 mV và làm trơn 11 điểm; DVA nội suy 200 mốc dung lượng, làm trơn 11 điểm trước khi lấy đạo hàm.</p><p>Không gán đỉnh đường cong cho cơ chế hóa học cụ thể. Dùng toàn chu kỳ để diễn giải, không dùng thông tin tương lai để dự đoán sớm.</p>${table(d.curves.map(c=>({phase:c.phase,cycle:c.cycle,capacity_ah:c.integrated_ah,'Hệ số biến thiên dòng':c.current_cv})), 'chat_luong_duong_cong')}</details><a class="button" href="/api/download/research?kind=curves">Tải đường cong</a>`);
  if(section==='transfer')body=panel('Kiểm chứng chéo SDU → NASA','4 cell · 636 chu kỳ xả · không điều chỉnh mô hình SDU theo nhãn NASA.',table(d.summary.map(r=>({'Thực nghiệm':r.experiment,'Số cell':r.cells,'Số chu kỳ':r.samples,'MAE (điểm %)':r.mae,'RMSE (điểm %)':r.rmse,'R²':r.r2})), 'kiem_chung_nasa')+`<p><strong>Kết luận:</strong> chuyển thẳng mô hình SDU sang NASA không đủ tin cậy. Ridge–RF ngoại suy rất xa phạm vi SOH; giữ số gốc, không cắt về 0–100 để che sai số.</p><p>RF học NASA giữ riêng từng cell tốt hơn RF gộp trong thí nghiệm này. Mô hình gộp có dung lượng định mức làm đặc trưng nhưng chưa chứng minh tổng quát hóa sang nguồn hoàn toàn mới.</p><details><summary>Thiết kế và nguồn nhãn</summary><p>SOH NASA = Capacity nguồn / 2 Ah × 100. Đầu vào 120 giây đầu xả, phase_code=0 theo quy ước, chu kỳ là thứ tự xả. Dòng xả và điện áp kết thúc khác SDU; không coi hai nhãn tương đương tuyệt đối.</p><p>NASA → NASA và mô hình gộp dùng leave-one-cell-out, không cho chu kỳ của cell test vào train. Cấu hình RF cố định từ mô hình cũ, không chọn bằng kết quả test NASA. Đây là thí nghiệm thích nghi có dữ liệu NASA trong train, không phải zero-shot.</p><p>Chưa kiểm chứng MIT và chưa đưa mô hình NASA/gộp vào phục vụ người dùng.</p><a href="${esc(d.source_page)}" target="_blank" rel="noopener">Nguồn NASA</a></details><div class="actions"><a class="button" href="/api/download/research?kind=nasa">Sai số từng pin</a><a class="button" href="/api/download/research?kind=predictions">Dự đoán từng chu kỳ</a><a class="button" href="/api/download/research?kind=protocol">Phương pháp tái lập</a></div>`);
  if(!put(header('Phân tích chuyên sâu','Tách kết quả mô tả, kiểm chứng ngoài nguồn và ứng dụng dự đoán.')+`<div class="defense-nav">${[['shap','SHAP tổng hợp'],['curves','ICA / DVA'],['transfer','Kiểm chứng NASA']].map(([key,label])=>`<button class="button ${section===key?'primary':''}" data-research="${key}" aria-pressed="${section===key}">${label}</button>`).join('')}</div>`+body,token))return;
  document.querySelectorAll('[data-research]').forEach(b=>b.onclick=()=>{state().researchSection=b.dataset.research;render();});
  if(section==='shap'){shapSummaryPlot('shap-summary',d.features);bars('shap-ranking',d.features,'feature','mean_abs_shap');}
  if(section==='curves'){const draw=()=>{const selected=d.curves.filter(c=>c.phase===$('#curve-phase').value);chart('ica-plot',selected.map(c=>series('Chu kỳ '+c.cycle,c.ica,'voltage','dqdv')),'Điện áp (V)','dQ/dV (Ah/V)');chart('dva-plot',selected.map(c=>series('Chu kỳ '+c.cycle,c.dva,'capacity','dvdq')),'Dung lượng xả tích phân (Ah)','dV/dQ (V/Ah)');};$('#curve-phase').onchange=()=>{state().curvePhase=$('#curve-phase').value;draw();};draw();}
}
function externalResult(r){if(!r)return '';const chemistry=r.profile.chemistry==='unknown'?'chưa rõ':r.profile.chemistry,level={cell:'một cell',pack:'bộ pin',unknown:'chưa rõ cấp đo'}[r.profile.level];return panel('Kết quả phân tích tín hiệu',`${chemistry} · ${level} · ${fmt(r.rows)} điểm đo`,kpis([{label:'Nhiệt độ cao nhất',value:r.temperature_max,unit:'°C',digits:1},{label:'Điện áp thấp nhất',value:r.voltage_min,unit:'V',digits:3},{label:'Điện áp cao nhất',value:r.voltage_max,unit:'V',digits:3},{label:'Mức điện SOC cuối đoạn',value:r.soc_pct,unit:r.soc_pct==null?'':'%',digits:1}])+table([{'Đại lượng':'Thời gian đoạn đo','Giá trị':r.duration_seconds,'Đơn vị':'Giây'},{'Đại lượng':'Điện lượng xả trong đoạn','Giá trị':r.discharged_ah,'Đơn vị':'Ah'},{'Đại lượng':'Điện lượng nạp trong đoạn','Giá trị':r.charged_ah,'Đơn vị':'Ah'}], 'phan_tich_tin_hieu')+r.warnings.map(x=>notice(x)).join('')+'<button class="button" id="external-download">Tải kết quả phân tích (JSON)</button><p><strong>SOH và mức chai:</strong> chưa tính từ đoạn đo này. Điện lượng của một đoạn sạc/xả không phải dung lượng đầy của pin.</p><p class="sub">Dự đoán học máy cần mô hình đã kiểm chứng cho đúng cấu hình. Dữ liệu đo đơn thuần không xác nhận pin hỏng hoặc an toàn.</p><a class="button" href="#capacity">Có dung lượng đo đầy đủ? Tính SOH</a>');}
async function mapping(token){
  if(!put(header('Phân tích dữ liệu pin bên ngoài','CSV/CSV.GZ tối đa 512 MiB · JSON tối đa 20 MiB · chọn một pin/chu kỳ, tối đa 100.000 dòng kết quả.')+panel('1. Xem trước file','Không đưa dữ liệu vào mô hình ở bước này.',`<form id="mapping-upload"><div class="field"><label for="mapping-file">File CSV / CSV.GZ / JSON</label><input id="mapping-file" type="file" name="file" accept=".csv,.csv.gz,.gz,.json" required></div><button class="button primary">Đọc cột & xem 5 dòng</button></form><div id="mapping-preview"></div>`)+`<div id="mapping-settings"></div><div id="mapping-result" aria-live="polite"></div>`,token))return;
  let selectedFile=null, normalized=null;
  $('#mapping-file').onchange=()=>{selectedFile=null;normalized=null;$('#mapping-settings').innerHTML='';$('#mapping-result').innerHTML='';$('#mapping-preview').innerHTML='';};
  $('#mapping-upload').onsubmit=async event=>{event.preventDefault();const out=$('#mapping-preview');$('#mapping-settings').innerHTML='';$('#mapping-result').innerHTML='';selectedFile=null;normalized=null;const file=$('#mapping-file').files[0];const limit=/\.json$/i.test(file.name)?20:512;if(file.size>limit*1024*1024){out.innerHTML=notice('File vượt '+limit+' MiB.','error');return;}const uploadButton=$('#mapping-upload button');uploadButton.disabled=true;out.innerHTML='<p class="loading">Đang tải file và đọc 5 dòng đầu…</p>';try{const d=await api('/api/column-mapping/preview',{method:'POST',body:new FormData(event.target)});if(token!==version||$('#mapping-file').files[0]!==file)return;selectedFile=file;out.innerHTML=table(d.preview,'xem_truoc_csv');const fields=[['time','Thời gian',[{value:'s',label:'Giây'},{value:'ms',label:'Mili giây'},{value:'min',label:'Phút'}]],['terminal_voltage','Điện áp đo',['V','mV']],['terminal_current','Dòng điện',['A','mA']],['temperature','Nhiệt độ',['C','K']]];$('#mapping-settings').innerHTML=panel('2. Xác nhận cột và đơn vị','Gợi ý tên cột cần được kiểm tra. Chưa hỗ trợ timestamp ngày giờ; xuất thời gian dạng số trước khi tải.',`<form id="mapping-form"><h3>Chọn pin và chu kỳ trong file (nếu có nhiều nhóm)</h3><div class="controls">${select('filter-battery-column','Cột mã pin',[{value:'',label:'Không lọc pin'},...d.columns],'')}<div class="field"><label for="filter-battery-value">Mã pin cần lấy</label><input id="filter-battery-value" maxlength="100" placeholder="Ví dụ: SDU_01"></div>${select('filter-cycle-column','Cột chu kỳ',[{value:'',label:'Không lọc chu kỳ'},...d.columns],'')}<div class="field"><label for="filter-cycle-value">Chu kỳ cần lấy</label><input id="filter-cycle-value" maxlength="100" placeholder="Ví dụ: 1"></div>${select('filter-phase-column','Cột giai đoạn',[{value:'',label:'Không lọc giai đoạn'},...d.columns],'')}<div class="field"><label for="filter-phase-value">Giai đoạn cần lấy</label><input id="filter-phase-value" maxlength="100" placeholder="primary, second_life hoặc 0/1"></div></div><p class="sub">File lớn được đọc từng khối. Chỉ nhóm đã chọn được giữ để phân tích; không gộp nhiều pin thành một kết quả.</p><h3>Cấu hình pin đang phân tích</h3><div class="controls">${select('external-chemistry','Hóa học pin',[{value:'unknown',label:'Chưa rõ'},...['NMC','LFP','LCO','NCA','LTO'],{value:'other',label:'Khác'}],'unknown')}${select('external-level','Cấp đo',[{value:'unknown',label:'Chưa rõ'},{value:'cell',label:'Một cell'},{value:'pack',label:'Cả bộ pin'}],'unknown')}${select('external-mode','Chế độ đo',[{value:'unknown',label:'Chưa rõ'},{value:'discharge',label:'Xả'},{value:'charge',label:'Sạc'},{value:'mixed',label:'Sạc và xả'}],'unknown')}<div class="field"><label for="external-nominal">Dung lượng định mức (Ah), nếu biết</label><input id="external-nominal" type="number" min="0.000001" step="any"></div></div>${select('external-soc','Cột SOC (%), nếu có',[{value:'',label:'Không có SOC'},...d.columns],'')}<h3>Cột tín hiệu và đơn vị</h3>${fields.map(([key,label,units])=>`<div class="controls">${select('map-'+key,label,[{value:'',label:'Chọn cột'},...d.columns],d.suggestions[key])}${select('unit-'+key,'Đơn vị',units,units[0].value||units[0])}</div>`).join('')}<label class="check"><input id="mapping-positive" type="checkbox">Nguồn quy ước dòng xả dương (chuyển thành dòng xả âm).</label><p class="sub">Chỉ tải một đoạn đo, không trộn nhiều pin/chu kỳ. Thời gian chuẩn hóa bắt đầu từ 0 ở dòng đầu. Không biến điện áp bộ pin thành điện áp cell bằng đổi tên.</p><button class="button primary">Chuẩn hóa & phân tích tín hiệu</button></form>`);
    for(const key of ['battery','cycle','phase']){const node=$('#filter-'+key+'-column'),allowed=d.filter_candidates?.[key]||[];node.innerHTML='<option value="">Không lọc</option>'+allowed.map(col=>`<option value="${esc(col)}">${esc(col)}</option>`).join('');node.closest('.controls').hidden=!allowed.length;const value=$('#filter-'+key+'-value');value.disabled=true;node.onchange=()=>{value.value='';value.disabled=!node.value;};}
    $('#mapping-form').onsubmit=async e=>{e.preventDefault();normalized=null;const result=$('#mapping-result');try{const cols={},units={};for(const [key] of fields){cols[key]=$('#map-'+key).value;units[key]=$('#unit-'+key).value;}const body=new FormData();body.set('file',selectedFile);body.set('mapping',JSON.stringify(cols));body.set('units',JSON.stringify(units));body.set('positive_discharge',$('#mapping-positive').checked?'1':'0');const profile={chemistry:$('#external-chemistry').value,level:$('#external-level').value,mode:$('#external-mode').value,nominal_ah:$('#external-nominal').value};body.set('profile',JSON.stringify(profile));body.set('soc_column',$('#external-soc').value);for(const key of ['battery','cycle','phase']){body.set('filter_'+key+'_column',$('#filter-'+key+'-column').value);body.set('filter_'+key+'_value',$('#filter-'+key+'-value').value);}const submittedFile=selectedFile;const r=await api('/api/column-mapping/normalize',{method:'POST',body});if(token!==version||selectedFile!==submittedFile)return;normalized=r.csv;const eligible=profile.chemistry==='NMC'&&profile.level==='cell'&&profile.mode==='discharge'&&Number(profile.nominal_ah)===2.4;result.innerHTML=externalResult(r.analysis)+panel('3. Dữ liệu đã chuẩn hóa',`${fmt(r.rows)} dòng · time (s), terminal_voltage (V), terminal_current (A), temperature (°C)`,table(r.preview,'du_lieu_chuan')+`<button class="button" id="mapping-download">Tải CSV chuẩn hóa</button><p>Chuẩn hóa cột chưa chứng minh mô hình phù hợp với loại pin này.</p><label class="check"><input id="mapping-compatible" type="checkbox" ${eligible?'':'disabled'}>Tôi xác nhận đây là dữ liệu đầu xả cell SDU NMC 2,4 Ah, đúng phạm vi mô hình SDU.</label><button class="button primary" id="mapping-predict" disabled>Chuyển sang dự đoán SDU</button><p class="sub">Pin khác: cần kiểm chứng riêng hoặc <a href="#capacity">tính từ dung lượng đo</a>. Đã kiểm thử NASA nhưng chuyển miền còn kém; mô hình NASA/gộp chưa phục vụ dự đoán. Chưa kiểm chứng MIT.</p>`);if(r.analysis)$('#external-download').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(r.analysis,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='phan_tich_pin_ben_ngoai.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};$('#mapping-compatible').onchange=()=>{$('#mapping-predict').disabled=!eligible||!$('#mapping-compatible').checked;};$('#mapping-download').onclick=()=>{const url=URL.createObjectURL(new Blob([normalized],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='tin_hieu_chuan_hoa.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};$('#mapping-predict').onclick=()=>{if(!eligible||!$('#mapping-compatible').checked)return;pendingUpload={target:'forecast',file:new File([normalized],'tin_hieu_chuan_hoa.csv',{type:'text/csv'})};location.hash='forecast';};}catch(err){if(err.name!=='AbortError'&&token===version)result.innerHTML=notice(err.message,'error');}};
  }catch(err){if(err.name!=='AbortError'&&token===version)out.innerHTML=notice(err.message,'error');}finally{uploadButton.disabled=false;}};
  receiveUpload('mapping','mapping-file');if($('#mapping-file').files.length)$('#mapping-upload').requestSubmit();
}
async function capacity(token){
  if(!put(header('Pin khác: tính sức khỏe từ dung lượng đo','Dùng cho cell hoặc bộ pin khi đã có dung lượng đo hiện tại và dung lượng ban đầu cùng điều kiện.')+panel('Hai giá trị cần có','Không sử dụng mô hình SDU hoặc BAIC cho cấu hình pin khác.',`<form id="capacity-form"><div class="controls"><div class="field"><label for="reference-ah">Dung lượng ban đầu / tham chiếu (Ah)</label><input id="reference-ah" name="reference_ah" type="number" min="0.000001" step="any" required></div><div class="field"><label for="measured-ah">Dung lượng xả đo hiện tại (Ah)</label><input id="measured-ah" name="measured_ah" type="number" min="0.000001" step="any" required></div></div><p class="sub">Lấy từ phép đo dung lượng xả. Không dùng phần trăm SOC hoặc lượng điện nạp của một phiên sạc dở dang thay cho dung lượng này.</p><label class="check"><input name="comparable" type="checkbox" value="1" required>Hai giá trị thuộc cùng cell/bộ pin, cùng đơn vị, nhiệt độ, chế độ xả và giới hạn điện áp đối chiếu.</label><button class="button primary">Tính SOH và mức chai</button></form>`)+`<div id="capacity-result" aria-live="polite"></div>`,token))return;
  $('#capacity-form').onsubmit=async event=>{event.preventDefault();const out=$('#capacity-result');try{const d=await api('/api/capacity-measurement',{method:'POST',body:new FormData(event.target)});out.innerHTML=panel('Kết quả từ dung lượng đo','Phép tính tỷ lệ dung lượng, không phải dự đoán học máy.',kpis([{label:'Sức khỏe dung lượng (SOH)',value:d.soh_pct,unit:'%',digits:1},{label:'Mức chai',value:d.loss_pct,unit:'%',digits:1},{label:'Dung lượng đo hiện tại',value:d.measured_ah,unit:'Ah'}])+(d.above_reference?notice('Dung lượng đo cao hơn mốc tham chiếu: kiểm tra mốc ban đầu và điều kiện đo.'):'')+'<p>SOH = dung lượng hiện tại / dung lượng tham chiếu × 100.</p><p>Không kết luận pin hỏng hoặc an toàn từ tỷ lệ này.</p>');}catch(e){out.innerHTML=notice(e.message,'error');}};
}
async function check(token){
  if(!put(header('Phân tích sức khỏe pin','Bắt đầu bằng file của bạn hoặc dữ liệu mẫu đã có.')+workflowSteps(1)+panel('Dữ liệu pin cần phân tích','CSV/CSV.GZ tối đa 512 MiB; JSON dạng bảng tối đa 20 MiB. File nhiều pin/chu kỳ sẽ được lọc ở bước tiếp theo.',`<div class="field"><label for="check-file">Chọn file của bạn</label><input id="check-file" type="file" accept=".csv,.csv.gz,.gz,.json"></div><div id="check-detected" aria-live="polite"></div><div class="actions"><button class="button primary" id="check-open">Mở bộ tiếp nhận dữ liệu</button><button class="button" id="check-example">Thử dữ liệu mẫu BAIC</button></div>`)+`<details><summary>Chọn trực tiếp nguồn đã được hỗ trợ</summary><div class="actions"><a class="button" href="#forecast">Pin SDU · NMC 2,4 Ah</a><a class="button" href="#bms">Xe BAIC EU500 · 145 Ah</a><a class="button" href="#capacity">Có dung lượng đo đầy đủ</a></div><p>Đổi tên cột không chứng minh mô hình phù hợp với pin khác. Bộ tiếp nhận cho phép khai báo cấu hình trước khi chọn cách phân tích.</p></details>`,token))return;
  $('#check-example').onclick=launchExample;
  const open=()=>{const file=$('#check-file').files[0];if(file){const max=/\.json$/i.test(file.name)?20:512;if(file.size>max*1024*1024){toast('File vượt '+max+' MiB.');return;}if(!/\.(csv|gz|json)$/i.test(file.name)){toast('Chỉ nhận CSV, CSV.GZ hoặc JSON.');return;}}pendingUpload=file?{target:'mapping',file}:null;location.hash='mapping';};$('#check-open').onclick=open;
  $('#check-file').onchange=()=>{const f=$('#check-file').files[0];$('#check-detected').innerHTML=f?`<p>${esc(f.name)} · ${fmt(f.size/1024/1024,2)} MiB. Bấm mở để xem cột và chọn pin/chu kỳ.</p>`:'';};
}
async function explorer(token){
  const s=state(),q=new URLSearchParams({phase:s.phase,...s.battery?{battery:s.battery}:{},...s.cycle?{cycle:s.cycle}:{},full:s.full||"0"}),d=await api("/api/explorer?"+q);
  if(!put(header("Tra cứu và so sánh pin","Xem tín hiệu điện áp, dòng điện và nhiệt độ theo từng chu kỳ.")+panel("Bộ lọc","",`<div class="controls">${phaseControl(s.phase)}${select("battery","Mã pin",d.batteries,d.battery)}${select("cycle","Chu kỳ",d.cycles,d.cycle)}${select("full","Phạm vi",[{value:"0",label:"120 giây đầu"},{value:"1",label:"Toàn bộ đoạn xả"}],s.full||"0")}</div>`)+kpis([{label:"SOH tham chiếu",value:d.summary.soh_pct,unit:"%",detail:"Không phải dự đoán"},{label:"Dung lượng xả",value:d.summary.capacity_ah,unit:"Ah"},{label:"Điểm đo đang xem",value:d.measurement_count},{label:"Chu kỳ",value:d.cycle,detail:d.battery}])+panel("Diễn biến SOH",phases[s.phase],'<div id="explorer-trend" class="plot"></div>')+`<div class="grid-equal">${panel("Điện áp","V",'<div id="voltage" class="plot"></div>')}${panel("Dòng điện","A · dòng xả âm",'<div id="current" class="plot"></div>')}</div>`+panel("Nhiệt độ","°C",'<div id="temperature" class="plot"></div>')+panel("Phép đo chu kỳ","Sau 120 giây dữ liệu được lấy thưa; nhãn dung lượng lấy từ chu kỳ đầy đủ.",`<a class="button" href="/api/download/cycle?phase=${s.phase}&battery=${encodeURIComponent(d.battery)}&cycle=${d.cycle}">Tải toàn bộ CSV chu kỳ</a>${table(d.signals,"tin_hieu_hien_thi")}`)+panel("So sánh SOH giữa các pin","Chọn nhiều pin để đối chiếu đường SOH; khác giai đoạn được xem riêng.",`<div class="field"><label for="compare-pins">Pin cần so sánh · tối đa 6</label><select id="compare-pins" multiple>${d.batteries.map((p,i)=>`<option ${i<3?"selected":""}>${esc(p)}</option>`).join("")}</select></div><div id="compare-plot" class="plot"></div>`),token))return;
  document.querySelector("#content").insertAdjacentHTML("beforeend",panel("So sánh hai chu kỳ","Chọn độc lập pin và giai đoạn A/B; tín hiệu trong 120 giây đầu.",'<div id="cycle-compare"></div>'));await compareCycles(d,token);if(token!==version)return;
  bindPhase();change("#battery","battery",["cycle"]);change("#cycle","cycle");change("#full","full");
  chart("explorer-trend",[series(d.battery,d.trend,"cycle","soh_pct")]);chart("voltage",[series("Điện áp",d.signals,"time","terminal_voltage")],"Thời gian (s)","V");chart("current",[series("Dòng điện",d.signals,"time","terminal_current")],"Thời gian (s)","A");chart("temperature",[series("Nhiệt độ",d.signals,"time","temperature")],"Thời gian (s)","°C");
  const load=async()=>{const pins=[...$("#compare-pins").selectedOptions].map(x=>x.value);if(!pins.length||pins.length>6){$("#compare-plot").innerHTML=notice("Chọn từ 1 đến 6 pin.");return;}try{const r=await api(`/api/trends?phase=${s.phase}&batteries=${encodeURIComponent(pins.join(","))}`);if(token===version)chart("compare-plot",r.series.map(x=>series(x.name,x.points,"cycle","soh_pct")));}catch(e){if(e.name!=="AbortError")toast(e.message);}};$("#compare-pins").onchange=load;await load();
}
function modelVerdict(rows,dataset){
  const sorted=[...rows].sort((a,b)=>a.macro_mae-b.macro_mae),best=sorted[0],rf=sorted.find(r=>r.model==="Random Forest"),gain=(rf.macro_mae-best.macro_mae)/rf.macro_mae*100;
  const ranked=sorted.map((r,i)=>{const delta=r.macro_mae-rf.macro_mae,relative=Math.abs(delta)/rf.macro_mae*100;return {"Hạng MAE":i+1,"Mô hình":names[r.model]||r.model,"MAE ↓":fmt(r.macro_mae,4),"RMSE ↓":fmt(r.macro_rmse,4),"R² ↑":fmt(r.macro_r2,4),"MAE so với Random Forest":r.model==="Random Forest"?"Mốc so sánh":`${delta<0?"Giảm":"Tăng"} ${fmt(Math.abs(delta),4)} điểm % (${fmt(relative,2)}%)`};});
  return panel(`${dataset} · Mô hình nào tốt hơn?`,`${best.groups} ${dataset==="SDU"?"pin":"xe"} · ${fmt(best.samples,0)} mẫu/mô hình · cùng 5 vòng kiểm thử theo nhóm`,
    `<div class="assessment-card"><div class="eyebrow">MAE THẤP NHẤT TRONG CÁC CẤU HÌNH ĐÃ THỬ</div><h2>${esc(names[best.model]||best.model)}</h2><p><strong>MAE ${fmt(rf.macro_mae,4)} → ${fmt(best.macro_mae,4)} điểm % SOH</strong></p><p>Giảm ${fmt(rf.macro_mae-best.macro_mae,4)} điểm % · tương đương giảm <strong>${fmt(gain,2)}% sai số MAE</strong> so với Random Forest.</p><p>${dataset==="SDU"?"Ridge–RF chỉ nhỉnh hơn theo MAE macro. Random Forest có RMSE macro thấp hơn và MAE gộp tốt hơn; chưa có mô hình vượt trội mọi tiêu chí. Ridge–RF giảm MAE trên 40/86 pin; khoảng bootstrap của chênh MAE chứa 0.":"Ridge–RF tốt hơn Random Forest về MAE, RMSE và R² macro trong dữ liệu này; MAE giảm trên 20/20 xe. Đây là mức khớp với nhãn SOH suy ra từ vận hành, chưa kiểm chứng dung lượng đo độc lập."}</p></div>`+
    table(ranked,`xep_hang_${dataset.toLowerCase()}`)+`<p class="sub">Xếp hạng theo MAE macro (trung bình đều theo pin/xe). Mức giảm sai số không phải độ chính xác phần trăm. MAE/RMSE càng thấp càng tốt; R² càng cao càng tốt.</p>`);
}
function explanationEvidence(e,baseline){
  if(!e)return '';
  return `<div class="explanation-equation"><strong>${fmt(baseline,3)}% ${e.contribution_sum<0?'−':'+'} ${fmt(Math.abs(e.contribution_sum),3)} điểm % = ${fmt(e.reconstructed,3)}% SOH</strong><p class="sub">${e.reconstruction_ok?'Đã đối chiếu tổng đóng góp với đầu ra mô hình.':'Tổng đóng góp chưa khớp đầu ra; cần kiểm tra cách giải thích.'} Sai lệch tái dựng: ${fmt(e.reconstruction_error,6)} điểm %.</p></div>`+table(e.top_effects.map(x=>({'Đặc trưng':labels[x.feature]||x.feature,'Giá trị đầu vào':x.value,'Tác động lên dự đoán (điểm %)':x.contribution})), 'giai_thich_du_doan')+'<p class="sub">Ba đóng góp có độ lớn cao nhất. Dương: kéo SOH dự đoán lên; âm: kéo xuống so với mốc. Không chứng minh nguyên nhân gây chai pin.</p>';
}
function researchChecklist(){return `<details class="panel"><summary>Đối chiếu sáu tiêu chí của bài Data Science</summary>${table([{'Tiêu chí':'Chống rò rỉ','Bằng chứng':'Chia theo pin/xe, pin demo giữ riêng','Chưa kết luận':'Chưa tái huấn luyện độc lập toàn bộ'},{'Tiêu chí':'Đặc trưng miền','Bằng chứng':'Điện áp, dòng, nhiệt độ, độ dốc trong 120 giây','Chưa kết luận':'ICA/DVA bổ sung toàn chu kỳ, không dùng dự đoán sớm'},{'Tiêu chí':'So sánh','Bằng chứng':'Cùng mẫu kiểm thử, MAE/RMSE/R² và thời gian','Chưa kết luận':'Ngân sách tinh chỉnh/phần cứng chưa đồng nhất'},{'Tiêu chí':'Giải thích','Bằng chứng':'Đóng góp cục bộ và kiểm tra tái dựng đầu ra','Chưa kết luận':'SHAP tổng hợp là mô tả mô hình cuối; không suy nhân quả'},{'Tiêu chí':'Tổng quát hóa','Bằng chứng':'Ánh xạ CSV, SDU/BAIC đánh giá riêng','Chưa kết luận':'Đã kiểm thử bốn cell NASA; chưa MIT/mọi loại pin'},{'Tiêu chí':'Giới hạn','Bằng chứng':'Nguồn nhãn, phạm vi mô hình và kết quả có điều kiện','Chưa kết luận':'Không chứng nhận an toàn hoặc mọi loại pin'}], 'doi_chieu_tieu_chi_ds')}<a class="button" href="/api/download/thesis-audit?kind=methods">Tải phương pháp và kế hoạch kiểm chứng chéo</a></details>`;}
function healthValidation(rows){return panel('Dự báo xuống ngưỡng: đã đối chiếu ra sao?', 'Mốc nghiên cứu 80% · OLS trên tối đa 20 mốc gần nhất.',table(rows.map(r=>({'Nguồn':r.dataset,'Lượt cắt lịch sử':r.origins,'Có dự báo':r.forecasted,'Quan sát chạm ngưỡng tương lai':r.future_crossings,'Có dự báo và chạm ngưỡng để chấm':r.scored_crossings,'MAE thời điểm':r.crossing_mae,'Đơn vị':r.unit==='months'?'Tháng':'Chu kỳ'})), 'kiem_chung_nguong')+'<p class="sub">Cắt tại 60%, 70%, 80% lịch sử; chỉ dùng phần trước để dự báo. MAE chỉ trên lượt có dự báo và quan sát chạm ngưỡng, không đại diện mọi pin. Nhiều lượt thuộc cùng pin/xe không độc lập. BMS là kiểm chứng hồi cứu bằng nhãn suy ra; không so trực tiếp MAE tháng với chu kỳ.</p><a class="button" href="/api/download/health-validation">Tải phương pháp và giới hạn</a>');}
function benchmarkTable(rows,metric){
  const ordered=[...rows].sort((a,b)=>metric==='macro_r2'?b[metric]-a[metric]:a[metric]-b[metric]);
  return `<div class="table-wrap benchmark-table"><table><thead><tr><th>Hạng</th><th>Mô hình</th><th>MAE ↓</th><th>RMSE ↓</th><th>R² ↑</th><th>Học / vòng</th><th>Dự đoán / mẫu</th></tr></thead><tbody>${ordered.map((r,i)=>`<tr class="${i===0?'best-row':''}"><td>${i+1}</td><td><strong>${esc(names[r.model]||r.model)}</strong>${i===0?'<span class="rank-badge">Dẫn đầu tiêu chí</span>':''}</td><td>${fmt(r.macro_mae,3)}</td><td>${fmt(r.macro_rmse,3)}</td><td>${fmt(r.macro_r2,3)}</td><td>${fmt(r.fit_seconds_mean,3)} s</td><td>${r.predict_ms_per_sample==null?'Chưa đo':fmt(r.predict_ms_per_sample,4)+' ms'}</td></tr>`).join('')}</tbody></table></div>`;
}
function benchmarkGraph(rows,metric){
  if(metric==='macro_r2')return '<p class="muted">R² cao hơn là tốt hơn; không phải phần trăm chính xác. Xem giá trị ở bảng.</p>';
  const max=Math.max(...rows.map(r=>r[metric]),.001);
  return `<div class="metric-bars">${[...rows].sort((a,b)=>a[metric]-b[metric]).map((r,i)=>`<div class="metric-rank-row ${i===0?'metric-rank-winner':''}" style="--rank-delay:${i*45}ms"><div class="metric-bar-label"><span>${esc(names[r.model]||r.model)}</span><strong>${fmt(r[metric],3)}</strong></div><div class="metric-bar-track"><i class="${i===0?'winner':''}" style="width:${r[metric]/max*100}%"></i></div></div>`).join('')}</div>`;
}
async function evaluation(token){
  const st=state(),dataset=st.benchmarkDataset||'SDU',metric=st.benchmarkMetric||'macro_mae',d=await api('/api/benchmarks?dataset='+dataset);
  const ordered=[...d.rows].sort((a,b)=>metric==='macro_r2'?b[metric]-a[metric]:a[metric]-b[metric]),best=ordered[0],titles={macro_mae:'MAE',macro_rmse:'RMSE',macro_r2:'R²'};
  const gain=metric==='macro_r2'?`R² ${fmt(best.macro_r2,3)}`:`${titles[metric]} ${fmt(best[metric],3)} điểm % SOH`;
  if(!put(header('So sánh mô hình','Chọn bộ dữ liệu và chỉ số để xem mô hình dẫn đầu.')+`<div class="comparison-toolbar"><div class="segmented" aria-label="Nguồn kiểm thử"><button data-benchmark="SDU" class="${dataset==='SDU'?'selected':''}" aria-pressed="${dataset==='SDU'}">SDU · 86 pin</button><button data-benchmark="BMS" class="${dataset==='BMS'?'selected':''}" aria-pressed="${dataset==='BMS'}">BAIC · 20 xe</button></div>${select('benchmark-metric','Xếp hạng theo',[{value:'macro_mae',label:'MAE · thấp hơn tốt hơn'},{value:'macro_rmse',label:'RMSE · thấp hơn tốt hơn'},{value:'macro_r2',label:'R² · cao hơn tốt hơn'}],metric)}<a class="button primary" href="#training">Thử huấn luyện</a></div>`+
    `<section class="benchmark-verdict"><span class="eyebrow">DẪN ĐẦU THEO ${titles[metric]}</span><h2>${esc(names[best.model]||best.model)}</h2><strong>${gain}</strong></section>`+
    panel('Xếp hạng theo '+titles[metric],metric==='macro_r2'?'R² cao hơn là tốt hơn.':'Sai số thấp hơn là tốt hơn.',benchmarkGraph(d.rows,metric))+
    `<details class="panel" id="benchmark-details"><summary>Bảng chỉ số và thời gian chạy</summary>${benchmarkTable(d.rows,metric)}<p>${best.groups} ${dataset==='SDU'?'pin':'xe'} · ${fmt(best.samples)} mẫu mỗi mô hình · 5 vòng kiểm thử.</p>${dataset==='SDU'?'<a class="button" href="#demo">Thử dự đoán pin giữ riêng</a>':'<a class="button" href="/api/download/thesis-audit?kind=bms">Tải sai số từng xe</a>'}</details>`+
    `<details class="panel"><summary>Báo cáo và dấu vết kiểm chứng</summary><div class="actions"><a class="button" href="/api/download/thesis-audit?kind=report">Báo cáo kết quả</a><a class="button" href="/api/download/thesis-audit?kind=verification">Kiểm chứng chia tập</a><a class="button" href="/api/download/research?kind=protocol">Thực nghiệm ngoài nguồn</a><a class="button" href="/api/download/thesis-audit?kind=review">Rà soát và giới hạn</a></div><p>BAIC là đánh giá hồi cứu với nhãn xe–tháng suy ra; chưa chứng minh dự đoán tương lai thời gian thực. Không lấy 100 − MAE làm độ chính xác.</p></details>`,token))return;
  const detail=$('#benchmark-details');
  const refresh=async focus=>{
    st.benchmarkDetailsOpen=detail.open;
    await render();
    if(active==='evaluation')$(focus)?.focus({preventScroll:true});
  };
  detail.open=Boolean(st.benchmarkDetailsOpen);
  document.querySelectorAll('[data-benchmark]').forEach(b=>b.onclick=()=>{
    if(b.dataset.benchmark===dataset)return;
    st.benchmarkDataset=b.dataset.benchmark;
    refresh(`[data-benchmark="${b.dataset.benchmark}"]`);
  });
  $('#benchmark-metric').onchange=()=>{
    st.benchmarkMetric=$('#benchmark-metric').value;
    refresh('#benchmark-metric');
  };
}
function trainingResults(r){
  const ranked = [...r.scores].sort((a,b)=>a.macro_mae-b.macro_mae);
  const best = ranked[0];
  return `<section class="assessment-card">
    <h2>Sai số trung bình thấp nhất: ${esc(names[best.model]||best.model)}</h2>
    <p><strong>${fmt(best.macro_mae,2)} điểm % SOH</strong> trên ${r.test_batteries.length} pin kiểm thử.</p>
    <button id="training-download" class="button primary">Tải mô hình và kết quả</button>
  </section>`+
  table(ranked.map(x=>({'Mô hình':names[x.model]||x.model,'Sai số trung bình (MAE)':x.macro_mae})), 'so_sanh_mae')+
  `<details class="panel"><summary>Biểu đồ và chỉ số chi tiết</summary>
    <p>${r.train_batteries.length} pin học · ${r.test_batteries.length} pin kiểm thử. Nhãn: ${esc(r.label_source)}.</p>
    ${table(ranked.map(x=>({'Mô hình':names[x.model]||x.model,'RMSE (điểm %)':x.macro_rmse,'R²':x.macro_r2,'Thời gian học (s)':x.fit_seconds})), 'huan_luyen_thu')}
    <div class="controls">${select('training-view-model','Mô hình',ranked.map(x=>({value:x.model,label:names[x.model]||x.model})),best.model)}${select('training-view-pin','Pin kiểm thử',r.test_batteries,r.test_batteries[0])}${select('training-view-phase','Giai đoạn',[{value:'0',label:'Sử dụng ban đầu'},{value:'1',label:'Tái sử dụng'}],'0')}</div>
    <div class="plot" id="training-plot"></div>
    <details id="training-predictions"><summary>Xem 50 dự đoán đầu</summary><div id="training-predictions-table"></div><p>Tệp ZIP chứa toàn bộ dự đoán kiểm thử.</p></details>
  </details>`;
}
async function training(token){
  if(!put(header('Huấn luyện mô hình','Dùng CSV có nhãn SOH để thử Ridge và Random Forest.')+`<div class="actions"><a class="button" href="#evaluation">← Kết quả chính của khóa luận</a><a class="button" href="/api/download/training-template">Tải CSV mẫu</a><button class="button primary" id="training-demo" type="button">Chạy thử với mẫu SDU</button></div>`+panel('Dữ liệu huấn luyện','CSV đặc trưng có nhãn SOH · 40–5.000 dòng · 4–200 pin, mỗi pin ít nhất 5 mẫu.',`<form id="training-form"><div class="field"><label for="training-file">Bảng đặc trưng và nhãn SOH</label><input id="training-file" name="file" type="file" accept=".csv" required></div><div class="field"><label for="training-label-source">Nguồn / cách xác định nhãn SOH</label><input id="training-label-source" name="label_source" maxlength="300" required placeholder="Ví dụ: dung lượng xả đo / dung lượng ban đầu × 100"></div><p class="sub">Dùng các cột như CSV mẫu. Nếu có số đo thô, hãy <a href="#custom">trích đặc trưng</a> trước.</p>${customTrainingControls()}<button type="submit" class="button primary">Huấn luyện & kiểm thử</button></form>`)+`<div id="training-result" aria-live="polite"></div>`,token))return;
  let trainingRevision=0;const invalidateTraining=()=>{trainingRevision++;$('#training-result').innerHTML='';};$('#training-form').addEventListener('input',invalidateTraining);$('#training-form').addEventListener('change',invalidateTraining);
  const form = $('#training-form');
  const demoButton = $('#training-demo');
  const submitButton = $('button[type=submit]',form);
  const out = $('#training-result');

  async function runTraining(createBody){
    const submittedRevision = ++trainingRevision;
    submitButton.disabled = demoButton.disabled = true;
    out.innerHTML = '<p class="loading">Đang huấn luyện và kiểm thử…</p>';
    try {
      const body = await createBody();
      if(token!==version || submittedRevision!==trainingRevision)return;
      const r = await api('/api/training',{method:'POST',body});
      if(token!==version || submittedRevision!==trainingRevision)return;
      out.innerHTML = trainingResults(r)+panel('Dùng mô hình trên dữ liệu mới','',`
        <div class="actions">
          <button class="button" id="training-portable">Tải Ridge JSON</button>
          <button class="button primary" id="training-use-custom" ${r.portable_ridge.domain?'':'disabled'}>Dự đoán dữ liệu mới</button>
        </div>
        ${r.portable_ridge.domain?'':'<p>Để dự đoán dữ liệu mới, khai báo cấu hình trong biểu mẫu rồi huấn luyện lại.</p>'}`);
      $('#training-portable').onclick = ()=>assessmentDownload(JSON.stringify(r.portable_ridge,null,2),'application/json','ridge_portable.json');
      $('#training-use-custom').onclick = ()=>{
        state('custom').portable = r.portable_ridge;
        location.hash = 'custom';
      };
      const preview = $('#training-predictions');
      preview.addEventListener('toggle',()=>{
        const target = $('#training-predictions-table',preview);
        if(preview.open && !target.hasChildNodes())target.innerHTML = table(r.predictions.slice(0,50),'mau_du_doan_kiem_thu');
      });
      const draw = ()=>{
        const model = $('#training-view-model').value;
        const pin = $('#training-view-pin').value;
        const byPin = r.predictions.filter(x=>x.battery===pin && x.model===model);
        const available = [...new Set(byPin.map(x=>String(x.phase_code)))];
        const phaseSelect = $('#training-view-phase');
        if(!available.includes(phaseSelect.value))phaseSelect.value = available[0];
        const points = byPin.filter(x=>String(x.phase_code)===phaseSelect.value).sort((a,b)=>a.cycle-b.cycle);
        chart('training-plot',[series('SOH tham chiếu',points,'cycle','actual_soh'),series('SOH dự đoán',points,'cycle','predicted_soh')]);
      };
      for(const id of ['training-view-model','training-view-pin','training-view-phase'])$('#'+id).onchange = draw;
      const details = $('#training-plot').closest('details');
      details.addEventListener('toggle',()=>{if(details.open)draw();});
      $('#training-download').onclick = ()=>{
        const bytes = Uint8Array.from(atob(r.bundle_base64),c=>c.charCodeAt(0));
        assessmentDownload(bytes,'application/zip','huan_luyen_pin.zip');
      };
      out.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    } catch(e) {
      if(e.name!=='AbortError' && token===version && submittedRevision===trainingRevision)out.innerHTML = notice(e.message,'error');
    } finally {
      submitButton.disabled = demoButton.disabled = false;
    }
  }

  form.onsubmit = event=>{
    event.preventDefault();
    const file = $('#training-file').files[0];
    if(!file)return;
    if(file.size>20*1024*1024){toast('CSV huấn luyện tối đa 20 MiB.');return;}
    const body = new FormData(form);
    if($('#training-portable-enabled').checked)body.set('domain_profile',JSON.stringify(customDomainValues('training-domain')));
    runTraining(()=>body);
  };
  demoButton.onclick = ()=>runTraining(async ()=>{
    const response = await fetch('/api/download/training-template',{signal:controller.signal});
    if(!response.ok)throw new Error('Chưa tải được CSV mẫu SDU.');
    const body = new FormData();
    body.set('file',await response.blob(),'mau_sdu.csv');
    body.set('label_source','Mẫu SDU · dung lượng xả tham chiếu trên 2,4 Ah');
    return body;
  });
  receiveUpload('training','training-file');
}
async function compareCycles(initial,token){
  const target=$("#cycle-compare"),choice={a:{phase:state().phase,battery:initial.battery,cycle:initial.cycle},b:{phase:state().phase,battery:initial.battery,cycle:initial.cycles[Math.min(1,initial.cycles.length-1)]}},data={};let channel="terminal_voltage",revision=0;
  const channels=[{value:"terminal_voltage",label:"Điện áp (V)"},{value:"terminal_current",label:"Dòng điện (A)"},{value:"temperature",label:"Nhiệt độ (°C)"}];
  async function refresh(){const rev=++revision;try{
    const result=await Promise.all(["a","b"].map(async key=>[key,await api("/api/explorer?"+new URLSearchParams(choice[key]))]));
    if(token!==version||rev!==revision)return;
    result.forEach(([key,d])=>{data[key]=d;choice[key].battery=d.battery;choice[key].cycle=d.cycle;});
    target.innerHTML=`<div class="grid-equal">${["a","b"].map(key=>`<div><h3>Chu kỳ ${key.toUpperCase()}</h3><div class="controls">${select("cmp-phase-"+key,"Giai đoạn",Object.entries(phases).map(([value,label])=>({value,label})),choice[key].phase)}${select("cmp-pin-"+key,"Mã pin",data[key].batteries,data[key].battery)}${select("cmp-cycle-"+key,"Chu kỳ",data[key].cycles,data[key].cycle)}</div><p class="sub">SOH tham chiếu: ${fmt(data[key].summary.soh_pct,3)}% · Dung lượng: ${fmt(data[key].summary.capacity_ah,4)} Ah</p></div>`).join("")}</div><div class="controls">${select("cmp-channel","Tín hiệu",channels,channel)}</div><div id="cycle-compare-plot" class="plot"></div>`;
    function draw(){chart("cycle-compare-plot",["a","b"].map(key=>series(key.toUpperCase()+" · "+data[key].battery+" · chu kỳ "+data[key].cycle,data[key].signals,"time",channel)),"Thời gian (s)",channels.find(x=>x.value===channel).label);}
    for(const key of ["a","b"]){$("#cmp-phase-"+key).onchange=()=>{choice[key].phase=$("#cmp-phase-"+key).value;delete choice[key].cycle;refresh();};$("#cmp-pin-"+key).onchange=()=>{choice[key].battery=$("#cmp-pin-"+key).value;delete choice[key].cycle;refresh();};$("#cmp-cycle-"+key).onchange=()=>{choice[key].cycle=$("#cmp-cycle-"+key).value;refresh();};}
    $("#cmp-channel").onchange=()=>{channel=$("#cmp-channel").value;draw();};draw();
  }catch(e){if(e.name!=="AbortError"&&token===version)target.innerHTML=notice(e.message,"error");}}
  await refresh();
}

function uploadForm(kind){const isBms=kind==="bms",audit=kind==="audit";
  return workflowSteps(1)+`<form id="upload-form"><div class="field"><label for="csv-file">CSV${!isBms?" hoặc CSV.GZ":""} · tối đa 20 MiB</label><input id="csv-file" type="file" name="file" accept=".csv,.csv.gz,.gz"></div><label class="check"><input type="checkbox" name="sample" value="1" id="use-sample">Dùng dữ liệu mẫu có sẵn</label>${isBms?'<label class="check" id="bms-configuration"><input type="checkbox" name="configuration" value="BAIC EU500 145Ah">Tôi xác nhận dữ liệu đúng cấu hình BAIC EU500, bộ pin 145 Ah.</label><details class="comparison-settings"><summary>Ngưỡng đối chiếu tùy chọn</summary><p class="sub">Tiêu chí đối chiếu do người dùng cung cấp; nguồn chưa được thẩm định.</p><div class="controls"><div class="field"><label for="limit-temp">Nhiệt độ sạc tối đa (°C)</label><input id="limit-temp" type="number" name="limit_temperature_max" min="-30" max="85" step="0.1" placeholder="Chưa đặt"></div><div class="field"><label for="limit-spread">Chênh điện áp cell tối đa (mV)</label><input id="limit-spread" type="number" name="limit_cell_spread_mv" min="0" max="2500" step="0.1" placeholder="Chưa đặt"></div><div class="field"><label for="limit-soh">Mốc SOH cần kiểm tra (%)</label><input id="limit-soh" type="number" name="limit_soh_min" min="0" max="100" step="0.1" placeholder="Chưa đặt"></div></div><div class="field"><label for="limit-source">Nguồn của tiêu chí đối chiếu</label><input id="limit-source" name="limit_source" maxlength="300" placeholder="Tên tài liệu hoặc tiêu chí nghiên cứu"></div></details>':""}<details class="model-settings"><summary>Mô hình và thông số đầu vào</summary><div class="controls">${!audit?select("predict-model","Mô hình",Object.entries(names).filter(([k])=>(isBms?["Random Forest","Ridge-RF residual"]:["Random Forest","Ridge-RF residual","Ridge","LightGBM","CatBoost","XGBoost"]).includes(k)).map(([value,label])=>({value,label})),"Random Forest",'name="model"'):""}${!isBms?select("phase-code","Giai đoạn nếu file chưa có",[{value:"0",label:"Sử dụng ban đầu"},{value:"1",label:"Tái sử dụng"}],"0",'name="phase_code"'):""}</div>${!isBms?'<div class="field"><label for="fallback-cycle">Số chu kỳ nếu CSV chưa có cột cycle</label><input id="fallback-cycle" type="number" name="cycle" min="1" step="1" value="1" required></div>':""}</details><div class="actions"><button class="button primary" type="submit">${audit?"Kiểm tra dữ liệu":"Chạy dự đoán"}</button><a class="button" href="/api/download/sample?kind=${isBms?"bms":"sdu"}">Tải CSV mẫu</a></div></form><div id="form-result" aria-live="polite"></div>`;
}
function bmsAssessment(d){
  const a=d.assessment;
  if(!a)return kpis([{label:"SOH ước tính",value:d.prediction,unit:"%"}])+notice("Chưa có bản đánh giá chi tiết cho kết quả này.");
  const m=a.metrics,condition={unset:"Chưa có ngưỡng",within:"Chưa vượt tiêu chí đã nhập",exceeded:"Vượt tiêu chí đã nhập"};
  const checks=a.indicators.map(r=>r.code==="capacity"&&r.threshold==null?{"Chỉ số":r.label,"Giá trị":fmt(r.value,2)+" %","Ngưỡng đã nhập":fmt(a.capacity_reference.threshold,1)+"% · tham khảo nghiên cứu (không do người dùng nhập)","Đối chiếu":a.capacity_reference.message,"Diễn giải":a.capacity_reference.scope}:({"Chỉ số":r.label,"Giá trị":fmt(r.value,2)+" "+r.unit,"Ngưỡng đã nhập":r.threshold==null?"Chưa đặt":fmt(r.threshold,2)+" "+r.unit,"Đối chiếu":condition[r.status],"Diễn giải":r.explanation}));
  const signals=[
    {"Tín hiệu":"Nhiệt độ cảm biến","Khoảng quan sát":fmt(m.temperature_min_c,1)+"–"+fmt(m.temperature_max_c,1)+" °C"},
    {"Tín hiệu":"Điện áp bộ pin","Khoảng quan sát":fmt(m.pack_voltage_min_v,2)+"–"+fmt(m.pack_voltage_max_v,2)+" V"},
    {"Tín hiệu":"Biên độ dòng sạc","Khoảng quan sát":fmt(m.charge_current_min_a,2)+"–"+fmt(m.charge_current_max_a,2)+" A"},
    {"Tín hiệu":"Điện áp cell nhỏ nhất/lớn nhất","Khoảng quan sát":fmt(m.cell_voltage_min_v,3)+"–"+fmt(m.cell_voltage_max_v,3)+" V"},
    {"Tín hiệu":"Chênh nhiệt độ cảm biến lớn nhất cùng thời điểm","Khoảng quan sát":fmt(m.temperature_spread_max_c,1)+" °C"},
    {"Tín hiệu":"SOC đầu → cuối cửa sổ","Khoảng quan sát":fmt(m.soc_start_pct,1)+"% → "+fmt(m.soc_end_pct,1)+"%"},
    {"Tín hiệu":"Số điểm và khoảng thời gian","Khoảng quan sát":m.measurements+" điểm · 0–"+fmt(m.observed_seconds,1)+" giây đầu sạc"},
  ];
  const missing=a.missing.map(x=>({"Thông tin cần có":x.item,"Hiện có / còn thiếu":x.status,"Vì sao cần":x.purpose,"Cách bổ sung":x.action}));
  const meaning=["Khoảng nhiệt độ cảm biến ghi nhận trong cửa sổ; cần giới hạn sạc của đúng bộ pin để đối chiếu.","Điện áp toàn bộ bộ pin; không phải điện áp của một cell.","Độ lớn dòng điện đang nạp vào pin; không phải dung lượng còn lại.","Giá trị thấp nhất và cao nhất trong cửa sổ; hai cực trị có thể ở hai thời điểm khác nhau. Độ chênh cell phải tính tại cùng thời điểm.","Chênh lệch lớn nhất giữa cảm biến nóng nhất và lạnh nhất tại cùng thời điểm; chưa xác định vị trí cảm biến.","SOC là phần trăm điện đang có; tăng khi sạc. Không dùng SOC thay cho SOH để đánh giá độ chai.","Chỉ mô tả đoạn đầu phiên sạc, không bao quát lúc xe chạy hay toàn bộ tuổi thọ pin."];
  signals.forEach((r,i)=>r["Ý nghĩa và giới hạn"]=meaning[i]);
  const flagged=a.indicators.filter(x=>x.status==="exceeded");
  const capacity=a.indicators.find(x=>x.code==="capacity");
  const reference=a.capacity_reference,capacityLabel=reference.message;
  return `<section class="assessment-card ${a.level==="review"?"review":""}"><div class="eyebrow">KẾT QUẢ SỨC KHỎE PIN · ƯỚC TÍNH</div>`+
    kpis([{label:"Sức khỏe dung lượng (SOH)",value:m.soh_pct,digits:1,unit:"%",detail:"So với dung lượng ban đầu danh định"},{label:"Mức chai ước tính",value:m.loss_pct,digits:1,unit:m.loss_pct==null?"":"%",detail:m.loss_pct==null?"Chưa tính khi SOH vượt 100%":"100 − SOH"},{label:"Dung lượng còn lại ước tính",value:m.capacity_ah,digits:1,unit:"Ah",detail:"Mốc ban đầu: 145 Ah"}])+
    `<p><strong>Kết luận dung lượng:</strong> ${esc(capacityLabel)}</p>${flagged.length?`<p><strong>Vượt tiêu chí đã nhập:</strong> ${esc(flagged.map(x=>x.label.toLowerCase()).join(", "))}.</p>`:""}<p class="sub">${reference.kind==="research_reference"?'Mốc 80% là tham khảo nghiên cứu, không phải giới hạn lỗi/an toàn của hãng.':'Mốc đối chiếu do người dùng cung cấp; nguồn chưa thẩm định.'}</p><p><strong>Tình trạng lỗi của mẫu này:</strong> Chưa có kết quả kiểm tra lỗi.</p><p class="sub">Đầu vào SOH không có mã lỗi hoặc nhãn chẩn đoán. Kết quả dung lượng không xác nhận hỏng/an toàn.</p><div class="actions"><button class="button small" id="bms-open-limits" type="button">Đổi mốc / tiêu chí đối chiếu</button><a class="button small" href="/api/download/bms-evidence">Căn cứ đánh giá</a></div>${d.sample?'<p class="muted">Mẫu minh họa đã dùng huấn luyện.</p>':""}</section>`+
    kpis([{label:"Nhiệt độ cao nhất",value:m.temperature_max_c,digits:1,unit:"°C",tone:a.indicators.find(x=>x.code==="temperature").status==="exceeded"?"attention":"signal",detail:"Thấp nhất "+fmt(m.temperature_min_c,1)+" °C"},
      {label:"Chênh điện áp cell",value:m.cell_spread_max_mv,digits:1,unit:"mV",detail:"Lớn nhất tại cùng thời điểm"},
      {label:"Mức điện hiện tại (SOC)",value:m.soc_end_pct,digits:1,unit:"%",detail:"Cuối cửa sổ đo · khác độ chai"}])+
    (a.alerts.length?notice(a.alerts.map(r=>r.text).join(" "),"warning"):"")+
    `<div class="report-actions actions"><button class="button primary" id="bms-report-html">Tải báo cáo</button></div><details class="bms-more"><summary>Xem đối chiếu, biểu đồ và giải thích chi tiết</summary><p>${esc(reference.source)} ${esc(reference.scope)}</p><p><strong>Lỗi và an toàn:</strong> bộ dữ liệu BAIC không có mã lỗi, điện áp định danh từng cell và kết quả kiểm định an toàn để xác nhận trên chính xe này.</p><p>${esc(a.explanation)}</p><p class="sub">${esc(a.scope)} · ${esc(a.source.label)}${a.source.vehicle?" · "+esc(a.source.vehicle)+" / phiên "+esc(a.source.session):""}</p>`+
    panel("Đối chiếu từng chỉ số: giá trị thực tế so với tiêu chí",a.limits.source?"Nguồn/ghi chú do người dùng nhập: "+a.limits.source:"Ngưỡng là mốc dùng để so sánh: nhiệt độ và độ lệch cell không quá mốc tối đa; SOH không thấp hơn mốc tối thiểu. Chưa có mốc thì chỉ báo số liệu, chưa xếp loại tốt/xấu.",table(checks,"doi_chieu_bms"))+
    `<div class="grid-equal">${panel("Nhiệt độ đầu phiên sạc","Số đo của cảm biến nhỏ nhất và lớn nhất, không phải nhiệt độ toàn bộ tuổi thọ pin.",'<div id="bms-result-temperature" class="plot"></div>')}${panel("Chênh điện áp cell","Chênh giữa điện áp lớn nhất và nhỏ nhất tại cùng thời điểm.",'<div id="bms-result-spread" class="plot"></div>')}</div>`+
    panel("Các tín hiệu đã quan sát và cách hiểu","BMS là Hệ thống quản lý pin (Battery Management System). Các tín hiệu dưới đây được ghi lại từ bộ pin trên xe; web phân tích dữ liệu, không điều khiển hoặc kiểm tra trực tiếp xe.",table(signals,"tin_hieu_tom_tat_bms"))+
    panel("Theo dõi qua các tháng trước",a.history.message,a.history.points.length>=2?`<div id="bms-result-history" class="plot"></div><p class="sub">Thay đổi giữa mốc đầu và cuối đã quan sát: ${fmt(a.history.delta_soh_pp,2)} điểm % SOH suy ra.</p>`:notice("Chưa có đủ hai mốc tháng trước phiên này để mô tả xu hướng."))+
    panel("Còn thiếu gì để kết luận rõ hơn?","Trạng thái dữ liệu và phép kiểm tra còn thiếu.",table(missing,"thong_tin_can_bo_sung_bms"))+
    panel("Kiểm tra bổ sung","",`<ul class="assessment-advice">${a.recommendations.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`)+
    `<details><summary>Báo cáo đầy đủ và dữ liệu cửa sổ hiển thị</summary><p class="sub">Chỉ số tính trên toàn bộ ${m.measurements} điểm; biểu đồ/bảng xem trước giữ điểm cực trị và giới hạn số điểm khi file dày.</p>${table(a.report_rows,"bao_cao_bms")}${table(d.signals,"du_lieu_cua_so_hien_thi_bms")}</details></details>`;
}
function finishBmsResult(d){
  if(!d.assessment)return;
  const limitsButton=$("#bms-open-limits");
  if(limitsButton)limitsButton.onclick=()=>{const section=$(".comparison-settings");if(section){section.open=true;section.scrollIntoView({block:"center"});$("#limit-soh").focus();}};
  chart("bms-result-temperature",[series("Cảm biến thấp nhất",d.signals,"time_s","min_temperature"),series("Cảm biến cao nhất",d.signals,"time_s","max_temperature")],"Giây từ đầu sạc","°C");
  chart("bms-result-spread",[series("Chênh điện áp cell",d.signals.map(r=>({time_s:r.time_s,spread_mv:(r.max_cell_voltage-r.min_cell_voltage)*1000})),"time_s","spread_mv")],"Giây từ đầu sạc","mV");
  if(d.assessment.history.points.length>=2)chart("bms-result-history",[series("Nhãn SOH suy ra theo tháng",d.assessment.history.points,"month","soh_pct")],"Tháng trước phiên đang chọn","SOH suy ra (%)");
  $("#bms-report-html").onclick=()=>downloadReport($("#form-result"),"Báo cáo đánh giá BMS · Vincent D");
}
function downloadReport(node,title){
  const copy=node.cloneNode(true);copy.querySelectorAll("details").forEach(n=>n.open=true);copy.querySelectorAll("button,.actions,.plot-tooltip").forEach(n=>n.remove());
  const css=':root{--muted:#59677b;--line:#dce3eb}*{box-sizing:border-box}body{font:16px/1.55 "Times New Roman",serif;color:#243b53;max-width:1100px;margin:25px auto;padding:15px}h1,h2{line-height:1.3}h1{font-size:26px}h2{font-size:21px}.assessment-card,.panel{padding:18px;border:1px solid #dce3eb;border-radius:10px;margin:14px 0}.assessment-card{border-left:4px solid #487e86}.assessment-limit{padding:12px;background:#f1f4f8}.assessment-limit strong,.assessment-limit span{display:block}.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}.kpi{border:1px solid #dce3eb;padding:12px;border-radius:8px}.kpi-value{font-size:25px;font-weight:bold;color:#157347}.kpi-label,.sub,small{color:#59677b}.notice{padding:12px;border-left:3px solid #7872b3;background:#f6f7fb;margin:12px 0}.legend{font-size:12px}table{width:100%;border-collapse:collapse;font-size:13px}th,td{border-bottom:1px solid #dce3eb;padding:8px;text-align:left;white-space:normal;overflow-wrap:anywhere}svg{max-width:100%;height:auto}svg text{font:12px "Times New Roman",serif;fill:#59677b}.grid-equal{display:grid;grid-template-columns:1fr 1fr;gap:12px}[hidden]{display:none!important}@media(max-width:700px){.kpis,.grid-equal{grid-template-columns:1fr 1fr}}@media print{body{margin:0;padding:0}.panel,.kpi{break-inside:avoid}summary{font-weight:bold}a{color:inherit}}';
  const html=`<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>${css}</style><body><h1>${esc(title)}</h1><p>Thời điểm xuất: ${esc(new Date().toLocaleString("vi-VN"))}</p>${copy.innerHTML}</body></html>`;
  const url=URL.createObjectURL(new Blob([html],{type:"text/html;charset=utf-8"}));const link=document.createElement("a");link.href=url;link.download="bao_cao_bms_vincent_d.html";link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}

function bindUpload(kind,token){
  const form=$("#upload-form"),file=$("#csv-file"),sample=$("#use-sample");sample.onchange=()=>{file.disabled=sample.checked;const confirmation=$("#bms-configuration");if(confirmation)confirmation.hidden=sample.checked;};
  const uploadRevision=formRevision(form,$("#form-result"));
  form.onsubmit=async event=>{event.preventDefault();const submittedRevision=uploadRevision();if(!sample.checked&&!file.files.length){toast("Chọn file hoặc bật dữ liệu mẫu.");return;}if(!sample.checked&&file.files[0]?.size>20*1024*1024){toast("File vượt 20 MiB.");return;}
    const button=$("button[type=submit]",form),out=$("#form-result");button.disabled=true;updateWorkflow(2);out.innerHTML='<p class="loading" role="status">Đang phân tích dữ liệu pin…</p>';
    try{const d=await api(kind==="bms"?"/api/bms/predict":kind==="audit"?"/api/audit":"/api/forecast",{method:"POST",body:new FormData(form)});if(token!==version||submittedRevision!==uploadRevision())return;
      if(kind==="audit"){const valid=d.checks.filter(r=>r.status==="Hợp lệ").length;out.innerHTML=kpis([{label:"Điểm đo",value:d.rows},{label:"Chu kỳ hợp lệ",value:valid},{label:"Chu kỳ có lỗi",value:d.checks.length-valid}])+(d.issue?notice(d.issue,"warning"):notice("Đã kiểm tra cấu trúc và các chu kỳ trong file."))+panel("Kết quả từng chu kỳ","",table(d.checks,"kiem_tra_chu_ky"))+panel("Cấu trúc cột","",table(d.schema,"kiem_tra_cot"))+panel("Xem trước dữ liệu","100 dòng đầu",table(d.preview,"xem_truoc"));}
      else if(kind==="bms"){out.innerHTML=bmsAssessment(d);finishBmsResult(d);saveHistory([{model:d.model,dataset:"BMS",prediction:d.prediction,loss_pct:d.assessment?.metrics.loss_pct,temp_max_c:d.assessment?.metrics.temperature_max_c,outcome:d.assessment?.comparison}]);}
      else{const ok=d.results.filter(r=>r.status==="Thành công");out.innerHTML=(d.sample?notice("Mẫu minh họa đã tham gia học. Kiểm chứng độc lập nằm trong Huấn luyện & so sánh."):"")+kpis(ok.length===1?[{label:"Sức khỏe dung lượng (SOH)",value:ok[0].predicted_soh_pct,unit:"%",digits:1},{label:"Mức chai ước tính",value:ok[0].predicted_soh_pct<=100?100-ok[0].predicted_soh_pct:null,unit:"%",digits:1},{label:"Dung lượng còn lại ước tính",value:2.4*ok[0].predicted_soh_pct/100,unit:"Ah",digits:3,detail:"Mốc định mức SDU: 2,4 Ah"}]:[{label:"Chu kỳ thành công",value:ok.length},{label:"Chu kỳ có lỗi",value:d.results.length-ok.length},{label:"SOH dự đoán trung bình",value:ok.length?ok.reduce((a,r)=>a+r.predicted_soh_pct,0)/ok.length:null,unit:"%"}])+(d.results.length===1?'<details class="panel"><summary>Chi tiết chu kỳ và tải kết quả</summary>':'')+panel("Kết quả dự đoán",names[d.model],table(d.results.map(r=>({...r,estimated_capacity_ah:r.status==="Thành công"?2.4*r.predicted_soh_pct/100:null,loss_pct:r.status==="Thành công"&&r.predicted_soh_pct<=100?100-r.predicted_soh_pct:null})),"du_doan_soh"))+(d.results.length===1?'</details>':'');if(d.explanation){out.innerHTML+=`<details><summary>Vì sao mô hình đưa ra kết quả này?</summary>`+panel("Đóng góp đặc trưng",`Dự đoán = mốc ${fmt(d.explanation.baseline,3)}% + tổng đóng góp. ${d.explanation.method} Không phải quan hệ nhân quả.`,explanationEvidence(d.explanation.evidence,d.explanation.baseline)+'<div id="effects"></div>')+`</details>`;bars("effects",d.explanation.effects,"feature","contribution");}saveHistory(ok.map(r=>({model:d.model,dataset:"SDU",battery:r.battery,cycle:r.cycle,prediction:r.predicted_soh_pct})));}
      if(token===version)updateWorkflow(3);
      if(token===version)out.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
    }catch(error){if(error.name!=="AbortError"&&token===version&&submittedRevision===uploadRevision()){out.innerHTML=notice(error.message,"error");updateWorkflow(1);}}finally{button.disabled=false;}
  };
  receiveUpload(kind==='forecast'?'forecast':kind,'csv-file');
  if(state().runExample){delete state().runExample;sample.checked=true;sample.dispatchEvent(new Event('change'));form.requestSubmit();}
}
async function forecast(token){if(!put(header("Dự đoán sức khỏe dung lượng pin","Tải CSV của một hoặc nhiều chu kỳ; dùng 120 giây đầu xả để ước lượng SOH.")+panel("Dữ liệu SDU","Cell NMC(532)/graphite · dung lượng danh định 2,4 Ah",uploadForm("forecast"))+notice("Chỉ dùng với dữ liệu cùng định dạng và điều kiện SDU. Kết quả ngoài miền học cần được kiểm tra; không dùng để kết luận an toàn pin."),token))return;bindUpload("forecast",token);}
async function audit(token){if(!put(header("Kiểm tra file đầu vào","Kiểm tra cấu trúc cột, tín hiệu và lỗi từng chu kỳ trước khi gọi mô hình.")+panel("Chọn dữ liệu","CSV SDU gốc sẽ được quy đổi về cửa sổ đầu xả 120 giây.",uploadForm("audit")),token))return;bindUpload("audit",token);}
function readHistory(){try{return JSON.parse(sessionStorage.getItem("vincent-history")||"[]");}catch(e){return [];}}
function saveHistory(items){try{const time=new Date().toLocaleString("vi-VN");sessionStorage.setItem("vincent-history",JSON.stringify([...items.map(r=>({created_at:time,...r})),...readHistory()].slice(0,2000)));}catch(e){toast("Kết quả đã tính xong; trình duyệt không cho lưu lịch sử phiên.");}}
async function historyPage(token){const rows=readHistory().map(({time,...r})=>({created_at:r.created_at||time,...r}));if(!put(header("Lịch sử dự đoán","Kết quả dự đoán trong tab hiện tại.")+panel("Kết quả trong phiên","Dữ liệu phiên trình duyệt; không lưu trên máy chủ.",`<button class="button" id="clear-history">Xóa lịch sử phiên</button>${table(rows,"lich_su_du_doan",[...new Set(rows.flatMap(r=>Object.keys(r)))])}`),token))return;$("#clear-history").onclick=()=>{try{sessionStorage.removeItem("vincent-history");}catch(e){}render();};}
async function demo(token){
  const s=state(),d=await api(`/api/demo?phase=${s.phase}`),cycles=d.results.map(r=>r.cycle);
  if(!put(header("Kiểm thử pin chưa tham gia huấn luyện",`${d.battery} được giữ riêng hoàn toàn ở cả hai giai đoạn.`)+
    notice(`Mô hình Random Forest ở đây chỉ học từ ${d.train_batteries} pin khác. SOH tham chiếu của ${d.battery} dùng để tính sai số, không đưa vào đầu vào dự đoán.`)+
    kpis([{label:"Pin kiểm thử",value:d.battery},{label:"Pin tham gia học",value:d.train_batteries},{label:"Chu kỳ kiểm thử ở giai đoạn này",value:d.results.length},{label:"MAE toàn giai đoạn",value:d.mae,detail:"Điểm % SOH · cùng mô hình demo"}])+
    panel("Kiểm thử theo chu kỳ","Dự đoán và SOH tham chiếu được hiển thị tách biệt.",`<form id="demo-form"><div class="controls">${phaseControl(s.phase)}${select("demo-cycle","Chu kỳ",cycles,s.cycle||cycles[0])}</div><button class="button primary" type="submit">Chạy dự đoán pin giữ riêng</button></form><div id="demo-result" aria-live="polite"></div>`)+
    `<details><summary>Kết quả kiểm thử toàn giai đoạn</summary><div id="demo-plot" class="plot"></div>${table(d.results,"kiem_thu_pin_giu_rieng")}</details>`,token))return;
  bindPhase();$("#demo-cycle").onchange=()=>{s.cycle=$("#demo-cycle").value;$("#demo-result").innerHTML="";};
  chart("demo-plot",[series("SOH tham chiếu",d.results,"cycle","soh_pct"),series("Dự đoán giữ riêng pin",d.results,"cycle","predicted_soh_pct")]);
  $("#demo-form").onsubmit=async event=>{event.preventDefault();const button=$("#demo-form button[type=submit]"),out=$("#demo-result");button.disabled=true;out.innerHTML='<p class="loading">Đang dự đoán bằng mô hình giữ riêng pin…</p>';
    try{const body=new FormData();body.set("phase",s.phase);body.set("cycle",$("#demo-cycle").value);const r=await api('/api/demo/predict',{method:'POST',body});if(token!==version)return;
      out.innerHTML=kpis([{label:"SOH dự đoán",value:r.prediction,digits:2,unit:"%",detail:r.battery+" · chu kỳ "+r.cycle},{label:"Mức chai ước tính",value:r.prediction<=100?100-r.prediction:null,digits:2,unit:"%"},{label:"Dung lượng còn lại ước tính",value:2.4*r.prediction/100,digits:3,unit:"Ah",detail:"Mốc SDU: 2,4 Ah"}])+`<button class="button" id="demo-reveal" aria-controls="demo-reference" aria-expanded="false">Hiện SOH tham chiếu và sai số</button><div id="demo-reference" hidden></div>`+
        '<details><summary>Đầu vào và giải thích dự đoán</summary>'+panel("Đầu vào của mô hình","Chỉ các đặc trưng đầu xả, chu kỳ và giai đoạn; không có SOH tham chiếu trong đầu vào.",table(r.features,"dac_trung_demo"))+
        panel("Đóng góp đặc trưng",`Mốc ${fmt(r.baseline,3)}% + tổng đóng góp. ${r.method} Không phải quan hệ nhân quả.`,explanationEvidence(r.evidence,r.baseline)+'<div id="demo-effects"></div>')+'</details>';
      bars("demo-effects",r.effects,"feature","contribution");
      $("#demo-reveal").onclick=()=>{const node=$("#demo-reference");node.hidden=false;node.innerHTML=kpis([{label:"SOH tham chiếu",value:r.reference,digits:2,unit:"%"},{label:"Sai số tuyệt đối",value:r.absolute_error,unit:"điểm %"}])+notice(`Đã đối chiếu cùng pin ${r.battery}, giai đoạn ${phases[r.phase]}, chu kỳ ${r.cycle}.`);$("#demo-reveal").setAttribute("aria-expanded","true");$("#demo-reveal").disabled=true;};
      if(token===version)out.scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
    }catch(error){if(error.name!=="AbortError"&&token===version)out.innerHTML=notice(error.message,"error");}finally{button.disabled=false;}
  };
}

async function anomalies(token){const s=state(),q=new URLSearchParams({phase:s.phase,...s.battery?{battery:s.battery}:{}}),d=await api("/api/anomalies?"+q);if(!put(header("Xu hướng bất thường","Đối chiếu SOH tham chiếu với lịch sử quan sát trước đó.")+notice("Điểm gắn cờ là bất thường SOH trong dữ liệu SDU, chưa phải lỗi pin. Dữ liệu SDU không có nhãn lỗi để tính độ phát hiện lỗi.")+panel("Chọn pin","",`<div class="controls">${phaseControl(s.phase)}${select("anomaly-battery","Mã pin",d.batteries,d.battery)}</div>`)+kpis([{label:"Chu kỳ quan sát",value:d.points.length},{label:"Điểm gắn cờ",value:d.flagged.length}])+panel("SOH và xu hướng từ lịch sử","Các điểm đầu có thể chưa đủ lịch sử để tính đường xu hướng.",'<div class="plot" id="anomaly-plot"></div>')+panel("Điểm cần xem xét","",table(d.flagged,"diem_bat_thuong",["battery","cycle","soh_pct","expected_soh","reason"]))+`<details><summary>Toàn bộ chu kỳ và cờ kiểm tra</summary>${table(d.points,"tat_ca_co_kiem_tra")}</details>`,token))return;bindPhase();change("#anomaly-battery","battery");chart("anomaly-plot",[series("SOH tham chiếu",d.points,"cycle","soh_pct"),series("Xu hướng từ lịch sử",d.points,"cycle","expected_soh")]);}
async function bms(token){
  const s=state(),view="predict",q=new URLSearchParams({view,...s.vehicle?{vehicle:s.vehicle}:{},...s.session?{session:s.session}:{},...s.testModel?{model:s.testModel}:{}}),d=await api("/api/bms?"+q);
  const tabs=[['predict','Dự đoán & đánh giá'],['data','Tra cứu & theo dõi'],['evaluation','Kiểm thử giữ riêng xe'],['source','Nguồn & phương pháp']];
  let body=header("Phân tích pin trên xe","Dự đoán dung lượng và mức chai từ dữ liệu sạc BAIC EU500 145 Ah.")+
    `<p class="sub">SOH là ước tính dung lượng; dữ liệu này không thay thế kiểm định lỗi hoặc an toàn.</p>`;
  if(view!=="source")body+=(view==="predict"?`<details class="bms-example-picker"><summary>Mẫu: ${esc(d.vehicle)} · mã phiên ${esc(d.session)} — đổi mẫu</summary>`:"")+panel(view==="predict"?"Dữ liệu mẫu":"Chọn xe và phiên sạc",view==="predict"?"Lựa chọn này áp dụng khi bật dữ liệu mẫu; CSV tải lên được đánh giá riêng.":"",`<div class="controls">${select("vehicle","Xe",d.vehicles,d.vehicle)}${select("bms-session","Phiên sạc",d.sessions.map((r,i)=>({value:r.session,label:"Phiên "+(i+1)+"/"+d.sessions.length+" · mã gốc "+r.session+" · "+r.start})),d.session)}</div>`)+(view==="predict"?"</details>":"");
  if(view==="predict"){
    
    let form=uploadForm("bms").replace('<form id="upload-form">',`<form id="upload-form"><input type="hidden" name="sample_vehicle" value="${esc(d.vehicle)}"><input type="hidden" name="sample_session" value="${esc(d.session)}">`);
    form=form.replace('Dùng dữ liệu mẫu có sẵn',`Dùng phiên đã chọn: ${esc(d.vehicle)} · phiên ${esc(d.session)}`);
    body+=panel("Dự đoán và đọc tình trạng dung lượng","Dùng phiên minh họa hoặc CSV cùng cấu hình; kết quả hiện SOH, suy giảm ước tính, nhiệt độ và các chỉ số cần đối chiếu.",form);
  }else if(view==="data"){
    body+=kpis([{label:"Xe thực tế",value:d.dataset.vehicles},{label:"Bản ghi nguồn",value:d.dataset.raw_rows},{label:"Phiên đánh giá",value:d.dataset.sessions},{label:"Dung lượng danh định",value:145,unit:"Ah"}])+
      panel("Diễn biến SOH suy ra","Trung vị theo tháng; ít nhất 3 phiên đạt điều kiện trong tháng.",'<div id="bms-monthly" class="plot"></div>')+
      `<div class="grid-equal">${panel("Điện áp bộ pin","V · cửa sổ đầu sạc",'<div id="bms-voltage" class="plot"></div>')}${panel("Dòng điện nguồn","A · sạc mang dấu âm",'<div id="bms-current" class="plot"></div>')}</div>`+
      panel("Nhãn theo tháng","Các phiên trong cùng tháng dùng chung nhãn dung lượng vận hành.",table(d.monthly,"nhan_xe_thang"));
  }else if(view==="evaluation"){
    const audit=await api("/api/thesis-audit");
    body+=modelVerdict(audit.bms,"BMS")+panel("Kết quả trên xe chưa tham gia học","5 vòng GroupKFold theo xe; không so trực tiếp MAE này với MAE SDU.",table(d.metrics,"danh_gia_bms")+`<div class="controls">${select("bms-test-model","Mô hình kiểm thử",["Ridge-RF residual","Random Forest","Ridge","Mean baseline"],d.model)}</div><div id="bms-comparison" class="plot"></div>`)+
      panel("Chi tiết theo xe","",table(d.by_vehicle,"danh_gia_theo_xe"))+panel("Tốc độ mô hình BMS","Số đo batch trong thực nghiệm, không phải độ trễ tải web.",table(d.speed_summary.map(r=>({"Mô hình":r.model,"Học trung bình mỗi vòng (s)":r.fit_seconds_mean,"Dự đoán mỗi mẫu (ms)":r.predict_ms_per_sample,"Vòng có đo":r.timed_folds})),"toc_do_bms"))+panel("Thời gian từng vòng","",table(d.timings,"thoi_gian_bms"));
  }else{
    body+=panel("Nguồn dữ liệu thực tế","",`<p class="source">Deng và cộng sự · Applied Energy (2023). <a href="https://doi.org/10.1016/j.apenergy.2023.120954" target="_blank" rel="noopener">Bài báo nguồn</a> · <a href="https://github.com/BatICM/battery-charging-data-of-on-road-electric-vehicles" target="_blank" rel="noopener">Dữ liệu công bố</a>.</p><p>20 xe BAIC EU500 · bộ pin CATL NCM 145 Ah · 90 cell nối tiếp · 32 cảm biến nhiệt.</p>`)+
      panel("Cách tạo nhãn và đọc kết quả","",'<p>Nhãn dung lượng tính từ phần sau cửa sổ 120 giây: tích phân dòng điện chia cho mức tăng SOC. Giữ đoạn đủ điểm và tăng ít nhất 20 điểm % SOC; nhãn theo tháng cần tối thiểu 3 phiên hợp lệ.</p><p>Các phép kiểm tra định dạng CSV chỉ loại dữ liệu không hợp lệ, không phải giới hạn vận hành an toàn. Ngưỡng người dùng nhập phải được đối chiếu với tài liệu của đúng cấu hình pin.</p><p>Để xác định cell hỏng hoặc lỗi cụ thể cần mã lỗi BMS, điện áp từng cell và kiểm tra chuyên môn phù hợp.</p>');
  }
  if(!put(body,token))return;
  document.querySelectorAll('[data-bms-view]').forEach(button=>button.onclick=()=>{s.bmsView=button.dataset.bmsView;render();});
  if(view!=="source"){change("#vehicle","vehicle",["session"]);change("#bms-session","session");}
  if(view==="predict")bindUpload("bms",token);
  if(view==="data"){
    chart("bms-monthly",[series("SOH suy ra",d.monthly,"month","soh_pct")],"Tháng","SOH suy ra (%)");
    chart("bms-voltage",[series("Điện áp",d.signals,"time_s","pack_voltage")],"Giây từ đầu sạc","V");
    chart("bms-current",[series("Dòng điện",d.signals,"time_s","charge_current")],"Giây từ đầu sạc","A");
  }
  if(view==="evaluation"){
    change("#bms-test-model","testModel");chart("bms-comparison",[series("Nhãn suy ra theo tháng",d.comparison,"month","reference_soh_pct"),series("Dự đoán giữ riêng xe",d.comparison,"month","prediction")],"Tháng","SOH suy ra (%)");
  }
}

async function fault(token){
  const d=await api('/api/fault'),m=d.summary.metrics,b=d.summary.majority_baseline;
  if(!put(header('Phân loại dấu hiệu lỗi pin','Nguồn: Zenodo 18505707 · 99 xe ẩn danh · dữ liệu điện áp có nhãn lỗi, riêng với SDU và BAIC.')+
    panel('Mẫu đang kiểm tra','Mã xe đã ẩn danh. Mỗi đoạn đo gồm 50 lần ghi điện áp của 14 cell.',`<form id="fault-form"><div class="controls">${select('fault-sample','Xe và đoạn đo',[{value:'',label:'Tải CSV điện áp của bạn'},...d.examples.map((e,i)=>({value:e.id,label:'Mẫu '+(i+1)+' · xe mã '+e.vehicle+' · đoạn đo '+e.snapshot}))],'','name="sample_id"')}</div><div class="field" id="fault-upload" hidden><label for="fault-file">CSV điện áp · 50 hàng × 14 cột · đơn vị mV</label><input id="fault-file" name="file" type="file" accept=".csv"></div><div class="actions"><button class="button primary" type="submit">Kiểm tra mẫu này</button><a class="button" href="/api/download/fault-sample">Tải CSV mẫu</a></div></form><div id="fault-result" aria-live="polite"></div>`)+
    `<details><summary>Kiểm chứng mô hình lỗi</summary>`+panel('Chất lượng mô hình trên toàn bộ tập kiểm thử','Các số dưới đây không phải độ chắc chắn của mẫu đang chọn.',kpis([{label:'Nhận ra mẫu có nhãn lỗi',value:m.recall*100,unit:'%',digits:1,detail:'Khoảng 97/100 mẫu lỗi được nhận ra'},{label:'Cảnh báo trùng nhãn lỗi',value:m.precision*100,unit:'%',digits:1,detail:'Khoảng 91/100 cảnh báo là đúng'},{label:'Mẫu lỗi bị bỏ sót',value:m.confusion_matrix[1][0],detail:'Nhãn nguồn có lỗi, mô hình không gắn cờ'},{label:'Mẫu bị báo nhầm',value:m.confusion_matrix[0][1],detail:'Nhãn nguồn không lỗi, mô hình gắn cờ'}])+`<p class="sub">${fmt(d.summary.vehicles)} xe · ${fmt(d.summary.samples)} mẫu điện áp từng cell · 5 vòng kiểm thử theo xe. Kết quả có sai số; không chứng nhận pin an toàn.</p><details><summary>Bảng chỉ số và số mẫu đúng/sai</summary>${table([{Mô_hình:'Luôn dự đoán không lỗi',Precision:b.precision,Recall:b.recall,F1:b.f1,Balanced_accuracy:b.balanced_accuracy,Accuracy:b.accuracy},{Mô_hình:'Random Forest · xe giữ riêng',Precision:m.precision,Recall:m.recall,F1:m.f1,Balanced_accuracy:m.balanced_accuracy,Accuracy:m.accuracy}],'kiem_chung_loi')}${table([{'Nhãn nguồn':'Không lỗi','Dự đoán không lỗi':m.confusion_matrix[0][0],'Dự đoán có lỗi':m.confusion_matrix[0][1]},{'Nhãn nguồn':'Có lỗi','Dự đoán không lỗi':m.confusion_matrix[1][0],'Dự đoán có lỗi':m.confusion_matrix[1][1]}],'so_mau_dung_sai_loi')}<p>Precision đo tỷ lệ cảnh báo đúng; recall đo tỷ lệ mẫu lỗi được nhận ra. Tất cả cell và đoạn đo của cùng xe được giữ chung một vòng kiểm thử.</p></details>`)+
    `</details><details><summary>Nguồn dữ liệu và phạm vi áp dụng</summary><p><a href="https://zenodo.org/records/18505707" target="_blank" rel="noopener">Zenodo 18505707 v1 · Li và cộng sự · CC BY 4.0</a>. Phân loại nhị phân: lớp nguồn 0 và nhóm lỗi 1–4. Chưa gán tên từng loại lỗi.</p><p>Dữ liệu đọc thực tế: ${fmt(d.summary.samples)} mẫu; README nguồn ghi 47.968. Mỗi mẫu là điện áp một cell trong một đoạn đo, không phải một lần sạc. Vị trí cell 1–14 là vị trí cột trong mẫu.</p><p>Mô hình Random Forest dùng 9 đặc trưng điện áp/cell, tham số cố định, kiểm thử 5 vòng tách theo xe. Không tái hiện mô hình cross-modal của bài nguồn. Mẫu minh họa có cả trường hợp đúng và sai; không đại diện tần suất chung. Không dùng CSV BAIC min/max để chạy mô hình này.</p></details>`,token))return;
  const toggle=()=>{$('#fault-upload').hidden=!!$('#fault-sample').value;$('#fault-result').innerHTML='';};$('#fault-sample').onchange=toggle;toggle();
  const faultRevision=formRevision($('#fault-form'),$('#fault-result'));
  $('#fault-form').onsubmit=async e=>{
    e.preventDefault();const submittedRevision=faultRevision();const out=$('#fault-result'),button=$('#fault-form button[type=submit]'),submitted=$('#fault-sample').value,selected=d.examples.find(x=>x.id===submitted);button.disabled=true;out.innerHTML='<p class="loading">Đang kiểm tra mẫu…</p>';
    try{
      const r=await api('/api/fault/predict',{method:'POST',body:new FormData(e.target)});if(token!==version||submittedRevision!==faultRevision()||$('#fault-sample').value!==submitted)return;
      const known=r.cells.every(c=>c.reference!=null),reference=r.cells.filter(c=>c.reference===1).map(c=>c.cell),missed=r.cells.filter(c=>c.reference===1&&!c.signal).map(c=>c.cell),falseAlarm=r.cells.filter(c=>c.reference===0&&c.signal).map(c=>c.cell),correct=r.cells.filter(c=>c.reference===c.signal).length;
      const list=values=>values.length?'Cell '+values.join(', '):'Không có';
      out.innerHTML=`<section class="assessment-card ${known&&(missed.length||falseAlarm.length)?'review':''}"><div class="eyebrow">${known?'KẾT LUẬN THEO NHÃN DỮ LIỆU NGUỒN':'KẾT LUẬN DỰ ĐOÁN · CHƯA CÓ NHÃN ĐỐI CHIẾU'}</div><h2>${known?(reference.length?'Có lỗi theo nhãn nguồn · '+reference.length+'/14 cell':'Không có nhãn lỗi trong mẫu nguồn'):(r.flagged.length?'Mô hình dự đoán: thuộc nhóm lỗi':'Mô hình dự đoán: thuộc nhóm không lỗi')}</h2><p><strong>Mô hình phát hiện:</strong> ${r.flagged.length}/14 cell.</p><p><strong>Cell mô hình gắn cờ:</strong> ${esc(list(r.flagged))}.</p>${known?`<p><strong>Cell có nhãn lỗi trong dữ liệu nguồn:</strong> ${esc(list(reference))}.</p><p><strong>Đối chiếu:</strong> đúng ${correct}/14 cell · bỏ sót ${missed.length} · báo nhầm ${falseAlarm.length}.</p>${missed.length?`<p><strong>Bỏ sót:</strong> ${esc(list(missed))}.</p>`:''}${falseAlarm.length?`<p><strong>Báo nhầm:</strong> ${esc(list(falseAlarm))}.</p>`:''}`:'<p><strong>Đối chiếu:</strong> CSV chưa có nhãn kiểm chứng.</p>'}<p class="sub">${selected?'Xe '+selected.vehicle+' · đoạn đo '+selected.snapshot+' · xe không nằm trong tập học của vòng '+selected.fold+'.':'CSV điện áp tải lên; chưa xác nhận cấu hình tương thích.'} Đây là phân loại từ điện áp, không phải xác nhận hỏng hoặc an toàn.</p>${r.outside?notice('Dữ liệu ngoài phạm vi tập học; kết quả chưa được kiểm chứng.','warning'):''}</section>`+
        `<details><summary>Xem kết quả từng cell và phạm vi dữ liệu</summary>${table(r.cells.map(c=>({'Cell trong mẫu':c.cell,'Mô hình dự đoán':c.signal?'Có dấu hiệu lỗi':'Không gắn cờ','Nhãn nguồn':c.reference==null?'Chưa có':c.reference?'Có lỗi':'Không lỗi','Đối chiếu':c.reference==null?'Chưa đối chiếu':c.reference===c.signal?'Đúng':c.reference?'Bỏ sót lỗi':'Báo nhầm'})),'doi_chieu_dau_hieu_loi')}<p>${esc(r.scope)}</p><p>${esc(r.mode)}</p></details>`;
    }catch(err){if(err.name!=='AbortError'&&token===version&&submittedRevision===faultRevision()&&$('#fault-sample')?.value===submitted)out.innerHTML=notice(err.message,'error');}finally{button.disabled=false;}
  };
  if(pendingUpload?.target==='fault'){$('#fault-sample').value='';toggle();receiveUpload('fault','fault-file');}
}
async function health(token){
  const d=await api('/api/health/options');
  if(!put(header("Xu hướng dung lượng","Xem pin giảm dung lượng ra sao và khi nào có thể chạm mốc bạn chọn.")+
    panel("Chọn lịch sử pin","Lịch sử của cùng một pin và một giai đoạn.",`<form id="health-form"><div class="controls">${select("health-kind","Nguồn",[{value:"sdu",label:"SDU · lịch sử dung lượng tham chiếu"},{value:"bms",label:"BMS · lịch sử SOH suy ra"},{value:"upload",label:"Tải CSV lịch sử của bạn"}],"upload",'name="kind"')}${select("health-pin","Pin SDU",d.batteries,d.batteries[0],'name="battery"')}${select("health-phase","Giai đoạn SDU",Object.entries(phases).map(([value,label])=>({value,label})),"primary",'name="phase"')}${select("health-vehicle","Xe BMS",d.vehicles,d.vehicles[0],'name="vehicle"')}</div><div class="controls"><div class="field"><label for="health-threshold">Mốc theo dõi (%)</label><input id="health-threshold" name="threshold" type="number" value="80" min="1" max="99" step="0.1" required><details><summary>Ý nghĩa mốc theo dõi</summary><p>Mốc dung lượng dùng để dự báo, có thể thay đổi. Mặc định 80% là tiêu chí minh họa, không phải ngưỡng hỏng/an toàn của hãng.</p></details></div><div class="field"><label for="health-cutoff">Chỉ dùng lịch sử đến chu kỳ/tháng (tùy chọn)</label><input id="health-cutoff" name="cutoff" type="number" min="0" step="any" placeholder="Để trống: dùng hết lịch sử đã có"></div></div><div id="health-upload" hidden><div class="field"><label for="health-file">CSV: position, soh_pct; tùy chọn soc_pct</label><input id="health-file" name="file" type="file" accept=".csv"></div>${select("health-unit","Đơn vị position",[{value:"cycles",label:"Chu kỳ"},{value:"months",label:"Tháng"}],"cycles",'name="unit"')}<a href="/api/download/health-sample">Tải mẫu định dạng giả lập</a></div><button class="button primary" type="submit">Phân tích sức khỏe & xu hướng</button></form><div id="health-result" aria-live="polite"></div>`)+`<details><summary>Kiểm chứng dự báo xuống mốc dung lượng</summary>${healthValidation(d.validation)}</details>`,token))return;
  const update=()=>{const k=$('#health-kind').value;$('#health-upload').hidden=k!=="upload";for(const [id,show] of [['health-pin',k==='sdu'],['health-phase',k==='sdu'],['health-vehicle',k==='bms']]){$('#'+id).disabled=!show;$('#'+id).closest('.field').hidden=!show;}$('#health-result').innerHTML="";};$('#health-kind').onchange=update;update();
  const healthRevision=formRevision($('#health-form'),$('#health-result'));
  $('#health-form').onsubmit=async event=>{event.preventDefault();const submittedRevision=healthRevision();const button=$('#health-form button[type=submit]'),out=$('#health-result');button.disabled=true;out.innerHTML='<p class="loading">Đang phân tích lịch sử…</p>';
    try{const d=await api('/api/health',{method:'POST',body:new FormData(event.target)});if(token!==version||submittedRevision!==healthRevision())return;const r=d.result,unit=d.unit==='months'?'tháng':'chu kỳ';
      out.innerHTML=`<section class="assessment-card"><div class="eyebrow">KẾT QUẢ PIN</div><h2>Dung lượng còn ${fmt(r.soh_pct,1)}% · ${r.loss_pct==null?'chưa tính mức chai':`chai ước tính ${fmt(r.loss_pct,1)}%`}</h2><p><strong>${r.remaining==null?'Chưa đủ cơ sở dự báo thời điểm xuống mốc':r.remaining===0?`Đã xuống mốc dung lượng ${fmt(r.threshold,1)}%`:`Dự kiến còn ${fmt(r.remaining,0)} ${unit} tới mốc ${fmt(r.threshold,1)}%`}</strong></p></section>`+kpis([{label:'Phiên sạc đủ điều kiện',value:r.charge_sessions,detail:r.charge_sessions==null?'Chưa có nhật ký phiên sạc':'Đếm trong lịch sử đã chọn · không phải tổng cả đời pin'},{label:'Chu kỳ SDU ghi nhận',value:r.recorded_cycles,detail:'Chu kỳ thử nghiệm trong phạm vi đã chọn'},{label:'Mức điện SOC',value:r.soc_pct,unit:r.soc_pct==null?'':'%',detail:r.soc_pct==null?'Lịch sử này không có SOC':'Giá trị cuối được cung cấp · khác SOH'},{label:'Mốc lịch sử cuối',value:r.current_position,unit},{label:'Mốc dùng tính xu hướng',value:r.fit_samples,detail:'Tối đa 20 mốc gần nhất'}])+panel('Lịch sử và xu hướng',d.source,'<div id="health-plot" class="plot"></div>')+`<details><summary>Xem chi tiết và kiểm chứng</summary><p>${esc(r.message)}</p><p>${esc(r.fault_status)}</p><p>${esc(r.method)} Xu hướng cần giảm và R² fit ≥ 0,3 mới ngoại suy; đây là quy tắc chất lượng mô hình, không phải ngưỡng an toàn. Không quy đổi chu kỳ thành ngày khi chưa có tần suất sử dụng. Không coi đường ngoại suy là khoảng tin cậy.</p><p>Lịch sử tải lên cần SOH theo cùng cách xác định. SOC chỉ hiển thị nếu có trong CSV; không suy ra từ SOH. Lỗi/hỏng cần mã lỗi BMS, tín hiệu lỗi và kiểm tra xác nhận; dữ liệu hiện tại không hỗ trợ dự báo thời điểm xảy ra sự cố.</p><a href="/api/download/health-validation">Tải kiểm chứng dự báo theo thời gian</a>${table(r.points,'lich_su_suc_khoe')}${table(r.forecast,'ngoai_suy_nguong')}</details>`;
      chart('health-plot',[series('Lịch sử SOH',r.points,'position','soh_pct'),series('Ngoại suy thử nghiệm',r.forecast,'position','soh_pct'),series('Ngưỡng theo dõi',[{position:r.points[0].position,soh_pct:r.threshold},{position:r.crossing??r.current_position,soh_pct:r.threshold}],'position','soh_pct')],unit,'SOH (%)');
    }catch(e){if(e.name!=='AbortError'&&token===version&&submittedRevision===healthRevision())out.innerHTML=notice(e.message,'error');}finally{button.disabled=false;}
  };
}
async function quality(token){const d=await api("/api/quality");put(header("Nguồn và chất lượng dữ liệu","SDU 2025 · DOI 10.5281/zenodo.14859405 · CC BY 4.0")+kpis([{label:"Dòng đo được giữ",value:d.dataset.all_measurement_rows},{label:"Mẫu chu kỳ",value:d.dataset.feature_rows},{label:"Điểm nghi vấn",value:d.dataset.suspected_points},{label:"Nghi vấn trong cửa sổ",value:d.dataset.suspected_points_in_window}])+notice("Bản chọn giữ đủ các chu kỳ xả tham chiếu, cửa sổ 120 giây đầu và điểm cuối; đoạn sau được lấy thưa. Không sửa giá trị dòng nguồn. Nhãn dung lượng lấy từ chu kỳ đầy đủ.")+panel("Kiểm toán theo pin và giai đoạn","",table(d.audit,"kiem_toan_du_lieu"))+panel("Điểm cần xem xét","Được giữ để đối chiếu nguồn, không tự động coi là lỗi.",table(d.suspected,"diem_nghi_van"))+`<details><summary>Các phép đo đã loại trong quy trình</summary>${table(d.removed,"phep_do_da_loai")}</details>`,token);}
async function profile(token){put(header("Thông tin đề tài","Phân tích và dự đoán tình trạng sức khỏe pin xe điện bằng các mô hình học máy")+panel("Mục tiêu và thành quả","Phần chính: phân tích và dự đoán SOH bằng học máy.",'<p>Đo hoặc dự đoán sức khỏe pin, theo dõi dung lượng và xem dấu hiệu lỗi. Mỗi mục hướng dẫn bạn chọn đúng dữ liệu.</p><div class="actions"><a class="button primary" href="#check">Mở phân tích pin</a><a class="button" href="#evaluation">Xem kết quả mô hình</a><a class="button" href="/api/download/thesis-audit?kind=defense">Tải nội dung bảo vệ</a></div>')+`<div class="grid-equal">${panel("Tác giả","",'<div class="profile"><img src="/assets/logo.png" alt="Logo Vincent D"><div><h2>Nguyễn Văn Duy</h2><p>MSSV 2311553949</p><span class="muted">Khoa Học Dữ Liệu · Lớp 23DTH2A</span></div></div><p>Trường Đại học Nguyễn Tất Thành</p><p>GVHD: ThS. Vương Xuân Chí</p>')}${panel("Chỉ số sức khỏe pin","",'<p><strong>SOH:</strong> sức khỏe dung lượng = dung lượng tham chiếu / dung lượng danh định × 100%.</p><p><strong>Mức chai:</strong> 100 − SOH, khi SOH không vượt 100%. <strong>SOC:</strong> mức điện đang còn, khác SOH.</p><p class="sub">SDU: 2,4 Ah; dữ liệu tế bào trong phòng thí nghiệm. BMS: bộ pin 145 Ah, nhãn dung lượng vận hành suy ra từ dòng điện/SOC.</p><p>Dự báo thử nghiệm thời điểm SOH xuống ngưỡng dung lượng; không dự báo ngày xảy ra sự cố và không chứng nhận an toàn.</p>')}</div>`+panel("Nguồn SDU","Cell Lishen LR1865SZ · NMC(532)/graphite",'<p class="source">Shuquan Wang, Feng Gao và Hao Tian, Đại học Sơn Đông (Trung Quốc). Công bố 12/02/2025, CC BY 4.0. <a href="https://doi.org/10.5281/zenodo.14859405" target="_blank" rel="noopener">Dữ liệu Zenodo</a> · <a href="https://doi.org/10.1016/j.xcrp.2025.102657" target="_blank" rel="noopener">Bài báo liên quan</a>.</p>')+panel("Nguồn BMS trên xe","20 xe BAIC EU500 · bộ pin 145 Ah",'<p class="source">Deng và cộng sự · Applied Energy (2023) · <a href="https://doi.org/10.1016/j.apenergy.2023.120954" target="_blank" rel="noopener">Bài báo nguồn</a> · <a href="https://github.com/BatICM/battery-charging-data-of-on-road-electric-vehicles" target="_blank" rel="noopener">Dữ liệu công bố</a>.</p><p>SOH suy ra từ dòng điện/SOC sau cửa sổ đầu sạc, tổng hợp theo xe–tháng; không phải phép đo dung lượng độc lập.</p>')+panel("Nguồn điện áp có nhãn lỗi","99 xe · 47.698 mẫu cell–snapshot · dữ liệu xử lý",'<p class="source">Li và cộng sự · <a href="https://zenodo.org/records/18505707" target="_blank" rel="noopener">Zenodo 18505707 v1</a> · CC BY 4.0.</p><p>Phân loại nhị phân bằng Random Forest; kiểm thử 5 vòng theo xe. Đây là dữ liệu riêng, không gắn nhãn lỗi sang pin SDU hoặc xe BAIC.</p>')+panel("NASA · kiểm chứng ngoài nguồn","4 cell · 636 chu kỳ xả",'<p>Dữ liệu NASA dùng để kiểm tra mô hình SDU trên pin ngoài nguồn và thí nghiệm giữ riêng cell. Kết quả chuyển miền còn kém; không dùng mô hình này cho mọi pin.</p><a class="button" href="/api/download/research?kind=protocol">Tải thực nghiệm NASA và phương pháp</a>')+panel("Phương pháp và phạm vi","",'<p>Ridge, Random Forest, LightGBM, GRU, CatBoost và XGBoost là thuật toán đã công bố. Ridge–RF là phương án kết hợp thuật toán có sẵn, không khẳng định thuật toán mới.</p><p class="sub">Chọn cấu hình CatBoost/XGBoost bằng validation giữ riêng pin bên trong tập học. Kết quả kiểm thử được giữ tách khỏi mô hình bàn giao học lại toàn bộ dữ liệu.</p><p class="sub">File tải lên được xử lý cho yêu cầu hiện tại, không tự đưa vào tập huấn luyện. Bộ tiếp nhận CSV có bước lọc pin/chu kỳ/giai đoạn.</p>'),token);}
const renderers={defense,custom:customWorkbench,guide:usageGuide,training,profile,mapping,capacity,check:assessment,history:assessmentHistory,fault,health,overview:assessmentHome,evaluation,forecast,demo,bms};
async function render(){const token=++version;controller.abort();controller=new AbortController();exports=new Map();exportId=0;$("#breadcrumb").textContent=pages[active];document.title="Vincent D | Phân tích sức khỏe pin xe điện";document.querySelectorAll("nav a").forEach(a=>{const selected=a.dataset.page===active||(a.dataset.page==="overview"&&["check","forecast","bms","mapping","capacity"].includes(active));a.classList.toggle("active",selected||((a.dataset.page==="overview"&&["check","forecast","bms","mapping","capacity"].includes(active))||(a.dataset.page==="evaluation"&&["training","demo"].includes(active))));if(selected){const group=a.closest("details");if(group)group.open=true;}if(selected)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});$("#content").innerHTML=header(pages[active],"")+'<p class="loading" role="status">Đang lấy dữ liệu…</p>';try{await renderers[active](token);}catch(error){if(error.name!=="AbortError"&&token===version){$("#content").innerHTML=header(pages[active],"")+notice(error.message,"error")+'<button class="button" id="retry">Thử lại</button>';$("#retry").onclick=render;}}}
function route(){document.querySelector(".sidebar")?.classList.remove("menu-open");$("#menu-toggle")?.setAttribute("aria-expanded","false");const wanted=location.hash.slice(1)||"overview";active=Object.hasOwn(pages,wanted)?wanted:({research:"evaluation",defense:"evaluation",audit:"check",explorer:"check",history:"check",anomalies:"health",quality:"evaluation",profile:"overview"}[wanted]||"overview");if(active!==wanted)window.history.replaceState(null,"","#"+active);render();}
function toast(text){const node=$("#toast");node.textContent=text;node.style.display="block";clearTimeout(toast.timer);toast.timer=setTimeout(()=>node.style.display="none",4500);}
$("#theme").onclick=()=>{const dark=document.documentElement.dataset.theme!=="dark";document.documentElement.dataset.theme=dark?"dark":"light";try{localStorage.setItem("vincent-theme",dark?"dark":"light");}catch(e){}$("#theme").setAttribute("aria-pressed",String(dark));};
$("#menu-toggle").onclick=()=>{const sidebar=document.querySelector(".sidebar"),open=sidebar.classList.toggle("menu-open");$("#menu-toggle").setAttribute("aria-expanded",String(open));};
window.addEventListener("hashchange",route);route();
