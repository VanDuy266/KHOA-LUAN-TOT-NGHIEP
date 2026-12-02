/* A complete assessment is kept in the browser, never in shared server storage. */
"use strict";
const assessmentKey = 'vincent-assessments-v1';
const assessmentFields = [
  ['time', 'Thời gian', [{value:'s',label:'Giây'},{value:'ms',label:'Mili giây'},{value:'min',label:'Phút'}]],
  ['terminal_voltage', 'Điện áp', ['V','mV']],
  ['terminal_current', 'Dòng điện', ['A','mA']],
  ['temperature', 'Nhiệt độ', ['C','K']]
];
function assessmentStorage(persistent=false){try{return persistent?window.localStorage:window.sessionStorage;}catch(e){return null;}}
function assessmentRecords(storage=assessmentStorage()){
  try {const rows=JSON.parse(storage.getItem(assessmentKey)||'[]');return Array.isArray(rows)?rows.filter(x=>x?.record?.id&&x?.record?.profile).slice(0,100):[];} catch(e){return [];}
}
function assessmentDownload(content,type,filename){
  const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');
  a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
}
function assessmentSave(item,persistent){
  // Remove a former copy so moving a record to session-only storage is effective.
  const target=assessmentStorage(persistent),other=assessmentStorage(!persistent);
  if(!target)throw new Error('Trình duyệt không cho lưu lịch sử.');
  const saved=[item,...assessmentRecords(target).filter(x=>x.record.id!==item.record.id)].slice(0,100);
  target.setItem(assessmentKey,JSON.stringify(saved));
  if(other)other.setItem(assessmentKey,JSON.stringify(assessmentRecords(other).filter(x=>x.record.id!==item.record.id)));
}
function assessmentDrawSignals(item,root){
  const r=item.record;if(!r.signals?.length)return;
  const x=r.task==='bms'?'time_s':'time';
  const channels=r.task==='bms'?[['pack_voltage','Điện áp bộ pin (V)'],['charge_current','Dòng sạc (A)'],['max_temperature','Nhiệt độ cao nhất (°C)']]:[['terminal_voltage','Điện áp (V)'],['terminal_current','Dòng điện (A)'],['temperature','Nhiệt độ (°C)']];
  const target=$('[data-assessment-signals]',root);if(!target)return;
  target.innerHTML=`${select('assessment-signal-view','Số đo',channels.map(([value,label])=>({value,label})),channels[0][0])}<div class="plot" id="assessment-signal-chart"></div>`;
  const draw=()=>{const key=$('[id="assessment-signal-view"]',target).value,label=channels.find(x=>x[0]===key)[1];chart('assessment-signal-chart',[series(label,r.signals,x,key)],'Thời gian (s)',label);};
  $('[id="assessment-signal-view"]',target).onchange=draw;draw();
}
function assessmentResult(item,actions=""){
  const r=item.record,v=r.results[0],isSignals=r.task==='signals';
  const metrics=isSignals?[
    {label:'Thời lượng đoạn đo',value:v.duration_seconds,unit:'s'},
    {label:'Điện áp thấp nhất',value:v.voltage_min,unit:'V'},
    {label:'Điện áp cao nhất',value:v.voltage_max,unit:'V'}
  ]:[
    {label:r.task==='bms'?'SOH vận hành ước tính':r.task==='capacity'?'SOH từ dung lượng đo':'SOH dự đoán',value:v.soh_pct,unit:'%',digits:2},
    {label:'Mức chai dung lượng',value:v.loss_pct,unit:'%',digits:2,detail:v.soh_pct>100?'Không tính mức chai âm':''},
    {label:r.task==='capacity'?'Dung lượng xả đo được':'Dung lượng còn lại ước tính',value:v.capacity_ah,unit:'Ah',digits:3}
  ];
  return `<div class="assessment-card"><span class="tag">${esc(r.sample?'Dữ liệu mẫu':'Kết quả')}</span><h2>${esc(r.profile.battery_id)}</h2><p>${esc(r.title)} · ${esc(r.profile.measured_at||'Ngày đo mẫu không khai báo')}</p>${kpis(metrics)}<p><strong>${esc(r.label_source)}</strong></p></div>`+
    `<p class="result-reading">${esc(isSignals?'Đã đọc '+fmt(r.rows)+' điểm đo trong '+fmt(v.duration_seconds,1)+' giây. Chế độ này chỉ phân tích tín hiệu, chưa tính mức chai.':v.soh_pct>100?'Kết quả vượt mốc dung lượng tham chiếu; cần đối chiếu lại điều kiện đo.':(r.task==='capacity'?'Dung lượng đo':'Dung lượng mô hình ước lượng')+' bằng khoảng '+fmt(v.soh_pct,1)+'% mốc tham chiếu, tương ứng giảm '+fmt(v.loss_pct,1)+'%. Mức điện đang còn là SOC.')} </p>`+
    r.warnings.map(w=>notice(w,'warning')).join('')+actions+
    (r.signals?.length?'<details class="panel" '+(isSignals?'open':'')+'><summary>Biểu đồ số đo</summary><p>Hiển thị tối đa 200 điểm; kiểm tra dữ liệu dùng toàn bộ đoạn đã chọn.</p><div data-assessment-signals></div></details>':'')+
    '<details class="panel result-notes"><summary>Chi tiết kết quả</summary>'+
    '<details class="result-detail"><summary>Phạm vi áp dụng</summary>'+panel('Phương pháp','',`<p>${esc(isSignals?'Đoạn dữ liệu này chỉ được tổng hợp tín hiệu. Điện lượng của một đoạn sạc/xả không phải dung lượng đầy và không xác định SOH.':r.task==='capacity'?'Tỷ lệ dung lượng hiện tại so với mốc tham chiếu do bạn cung cấp; chất lượng phụ thuộc phép đo.':'Hỗ trợ đối chiếu dung lượng trong cấu hình đã khai báo. Kết quả từ mô hình chưa thay thế phép đo dung lượng độc lập.')}</p><p>${esc(r.scope.message)}</p><p>${esc(r.uncertainty)}</p><p>${esc(r.limitation)}</p><ol>${r.next_steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`)+'</details>'+
    '<details class="result-detail"><summary>Kiểm tra dữ liệu</summary>'+table(r.checks,'kiem_tra_danh_gia')+'</details>'+
    (r.explanation?`<details class="panel"><summary>Đóng góp đặc trưng</summary>${explanationEvidence(r.explanation.evidence,r.explanation.baseline)}<p>Giải thích đóng góp của mô hình, không chứng minh nguyên nhân hư hỏng vật lý.</p></details>`:'')+
    (r.validation?.length?`<details class="panel"><summary>Chỉ số kiểm thử mô hình</summary>${table(r.validation,'kiem_thu_mo_hinh')}<p>MAE là sai số trung bình trên dữ liệu kiểm thử giữ riêng pin/xe; không phải độ chính xác của hồ sơ này.</p></details>`:'')+
    (isSignals?'<details class="result-detail"><summary>Thông số đo</summary>'+table([Object.fromEntries(Object.entries(v).filter(([,value])=>value!==null))],'tin_hieu_do')+'</details>':'')+
    `<details class="panel"><summary>Thông tin hồ sơ</summary>${table([{'Mã hồ sơ':r.id,'Ngày đo':r.profile.measured_at,'Điều kiện đo':r.profile.conditions,'File':r.source_name||'Giá trị nhập tay','SHA256 file':r.source_sha256,'Mô hình':r.model,'SHA256 mô hình':r.model_sha256||'Không dùng mô hình','Phiên bản ứng dụng':r.app_version}],'truy_xuat_ho_so')}<p>Hồ sơ lưu trong tab. Bạn có thể chọn lưu trên thiết bị. Máy chủ xử lý tệp cho từng yêu cầu.</p></details></details>`;
}
function assessmentBindExports(item,root){
  assessmentDrawSignals(item,root);
  $('[data-assessment-html]',root).onclick=()=>assessmentDownload(item.report_html,'text/html;charset=utf-8','bao_cao_pin_'+item.record.id+'.html');
  $('[data-assessment-json]',root).onclick=()=>assessmentDownload(JSON.stringify(item.record,null,2),'application/json','ho_so_pin_'+item.record.id+'.json');
  $('[data-assessment-csv]',root).onclick=()=>csvDownload(item.record.results.map(v=>({battery_id:item.record.profile.battery_id,measured_at:item.record.profile.measured_at,task:item.record.task,model:item.record.model,...v})) ,['battery_id','measured_at','task','model','soh_pct','loss_pct','capacity_ah','outside_count'],'ket_qua_danh_gia');
}
function assessmentExportButtons(){return '<button class="button primary" type="button" data-assessment-html><img src="/static/icons/file-earmark-check.svg" width="16" height="16" alt="">Tải báo cáo</button><details class="export-options"><summary>Xuất dữ liệu</summary><div class="actions"><button class="button" type="button" data-assessment-csv>CSV</button><button class="button" type="button" data-assessment-json>JSON</button></div></details>';}
function assessmentFilterControls(data,task){
  const bms=task==='bms',candidates=(bms?data.bms_filter_candidates:data.filter_candidates)||{};
  const labels={battery:bms?'Xe':'Pin',cycle:bms?'Phiên sạc':'Chu kỳ',step:'Bước đo',phase:'Giai đoạn sử dụng'};
  const keys=['battery','cycle','step','phase'].filter(key=>candidates[key]?.length);
  if(!keys.length)return '';
  return `<details class="analysis-filters"><summary>Lọc ${keys.map(key=>labels[key].toLowerCase()).join(' / ')}</summary>${keys.map(key=>`<div class="controls">${select('assessment-filter-'+key,'Cột '+labels[key].toLowerCase(),[{value:'',label:'Không lọc'},...candidates[key]],'')}<div class="field"><label for="assessment-filter-value-${key}">${labels[key]} cần lấy</label><input id="assessment-filter-value-${key}" maxlength="100" list="assessment-filter-options-${key}" placeholder="Chọn cột trước" disabled><datalist id="assessment-filter-options-${key}"></datalist></div></div>`).join('')}${candidates.step?.length?'<p class="input-example">Cycle_Index là chu kỳ. Step_Index là bước đo trong chu kỳ.</p>':''}</details>`;
}
const assessmentModels = {
  sdu: ['Random Forest','Ridge-RF residual','Ridge','LightGBM','CatBoost','XGBoost'],
  bms: ['Random Forest','Ridge-RF residual']
};

function assessmentHome(token){
  const overview=state('overview');
  const choices = [
    ['sdu','battery-half','Pin SDU','CSV đo 120 giây đầu xả · NMC 2,4 Ah','Dự đoán SOH'],
    ['bms','car-front','Bộ pin BAIC','CSV đầu sạc · BAIC EU500 145 Ah','Dự đoán SOH'],
    ['capacity','bar-chart-line','Dung lượng đã đo','Hai số đo Ah trong cùng điều kiện','Tính SOH'],
    ['signals','activity','Số đo pin khác','Thời gian, điện áp, dòng điện và nhiệt độ','Xem biểu đồ']
  ];
  if(!put(`
    <section class="battery-intro">
      <div class="battery-hero-media" aria-hidden="true">
        <video muted loop playsinline preload="none" tabindex="-1" data-dashboard-video></video>
      </div>
      <div class="battery-hero-copy">
        <h1>Pin còn bao nhiêu <em>dung lượng?</em></h1>
        <p>Phân tích số đo, xem sức khỏe pin (SOH) và lưu kết quả để đối chiếu.</p>
        <div class="actions">
          <a class="button primary" href="#battery-start-title" id="battery-choose">Các loại dữ liệu hỗ trợ</a>
          <button class="button" type="button" id="battery-demo">Xem pin mẫu SDU</button>
        </div>
        <p class="sample-disclosure">Mẫu SDU đã tham gia huấn luyện.</p>
      </div>
      <form class="dashboard-model-picker" id="dashboard-model-picker">
        <div><h2>Dự đoán sức khỏe pin</h2><p>Chọn nguồn và mô hình để bắt đầu.</p></div>
        ${select('dashboard-source','Nguồn dữ liệu',[{value:'sdu',label:'Pin SDU'},{value:'bms',label:'Xe BAIC'}],overview.predictionSource||'sdu')}
        ${select('dashboard-model','Mô hình',assessmentModels.sdu,'Random Forest')}
        <div class="dashboard-model-actions">
          <button class="button primary" type="submit">Dùng dữ liệu của tôi</button>
          <button class="button" id="dashboard-model-demo" type="button">Chạy mẫu</button>
        </div>
      </form>
    </section>
    <section class="battery-overview" aria-labelledby="battery-overview-title">
      <div class="battery-overview-heading">
        <div><h2 id="battery-overview-title">Vincent D qua số liệu</h2><p id="battery-overview-source">Dữ liệu thử nghiệm SDU</p></div>
        <div class="segmented" role="group" aria-label="Nguồn dữ liệu thống kê">
          <button type="button" data-home-dataset="SDU" aria-pressed="true">SDU</button>
          <button type="button" data-home-dataset="BMS" aria-pressed="false">BAIC</button>
        </div>
        <a class="button" href="#guide">Định dạng tệp <span aria-hidden="true">→</span></a>
      </div>
      <div id="battery-overview-metrics" aria-busy="true"><p role="status">Đang tải số liệu…</p></div>
    </section>
    <section class="battery-start" aria-labelledby="battery-start-title">
      <h2 id="battery-start-title" tabindex="-1">Bạn có dữ liệu nào?</h2>
      <div class="dashboard-inputs">
      <div class="battery-options">${choices.map(([task,icon,title,input,label])=>`
        <button class="battery-option" type="button" data-start-task="${task}">
          <span class="battery-option-icon" aria-hidden="true" style="--option-icon:url('/static/icons/${icon}.svg')"></span>
          <span class="battery-option-name">${title}</span>
          <span class="battery-option-input">${input}</span>
          <span class="battery-option-action">${label} <span aria-hidden="true">→</span></span>
        </button>`).join('')}
      </div>
      <form class="battery-calculator" id="battery-calculator">
        <h2>Thử tính SOH</h2>
        <div class="battery-meter-status">
          <div class="battery-meter" id="battery-meter" aria-hidden="true"><span></span></div>
          <output id="battery-soh" for="home-reference home-measured" aria-label="SOH tính từ số đo">85%</output>
        </div>
        <div class="battery-calculator-fields">
          <label for="home-reference">Ban đầu (Ah)
            <input id="home-reference" type="number" min="0.001" step="any" value="100" required>
          </label>
          <label for="home-measured">Hiện tại (Ah)
            <input id="home-measured" type="number" min="0.001" step="any" value="85" required>
          </label>
        </div>
        <p id="battery-meter-note" class="battery-meter-note" hidden>Vượt mốc dung lượng ban đầu. Hãy đối chiếu điều kiện đo.</p>
        <button class="battery-calculator-link" type="submit">Mở phân tích từ số đo <span aria-hidden="true">→</span></button>
      </form>
      </div>
    </section>
    <section class="battery-research">
      <h2>Kết quả và mô hình</h2>
      <div class="battery-workspace-links">
        ${[
          ['evaluation','bar-chart-line','So sánh mô hình','Xem sai số trên SDU và BAIC'],
          ['training','activity','Thử huấn luyện','Chạy mẫu SDU hoặc dùng CSV của bạn'],
          ['history','clock-history','Xem lịch sử','Mở lại, đối chiếu hoặc sao lưu hồ sơ'],
          ['defense','play-circle','Trình chiếu bảo vệ','Dữ liệu, kết quả mô hình và demo'],
        ].map(([route,icon,title,detail])=>`<a class="battery-workspace-link" href="#${route}">
          <span class="battery-option-icon" aria-hidden="true" style="--option-icon:url('/static/icons/${icon}.svg')"></span>
          <span><strong>${title}</strong><small>${detail}</small></span>
          <span class="battery-workspace-arrow" aria-hidden="true">↗</span>
        </a>`).join('')}
      </div>
    </section>`,token))return;
  const sourcePicker=$('#dashboard-source');
  const modelPicker=$('#dashboard-model');
  const selectedModels=overview.predictionModels||={};
  const updateModels=()=>{
    const task=sourcePicker.value;
    overview.predictionSource=task;
    modelPicker.replaceChildren(...assessmentModels[task].map(model=>
      new Option(names[model]||model,model,false,model===selectedModels[task])));
  };
  sourcePicker.onchange=updateModels;
  modelPicker.onchange=()=>{selectedModels[sourcePicker.value]=modelPicker.value;};
  updateModels();
  const openPrediction=(task,model,sample=false)=>{
    const check=state('check');
    check.entryTask=task;
    check.entryModel=model;
    if(sample){check.sampleTask=task;check.runSample=true;}
    location.hash='check';
  };
  $('#dashboard-model-picker').onsubmit=event=>{
    event.preventDefault();
    openPrediction(sourcePicker.value,modelPicker.value);
  };
  $('#dashboard-model-demo').onclick=()=>openPrediction(sourcePicker.value,modelPicker.value,true);
  const switchDataset=dataset=>{
    overview.dataset=dataset;
    $('#battery-overview-source').textContent=dataset==='SDU'?'Dữ liệu thử nghiệm SDU':'Dữ liệu sạc BAIC EU500';
    document.querySelectorAll('[data-home-dataset]').forEach(button=>{
      const isCurrent=button.dataset.homeDataset===dataset;
      button.setAttribute('aria-pressed',String(isCurrent));
      button.classList.toggle('selected',isCurrent);
    });
    loadHomeMetrics(token,dataset);
  };
  document.querySelectorAll('[data-home-dataset]').forEach(button=>{
    button.onclick=()=>{if(button.dataset.homeDataset!==overview.dataset)switchDataset(button.dataset.homeDataset);};
  });
  switchDataset(overview.dataset||'SDU');
  $('#battery-choose').onclick=event=>{
    event.preventDefault();
    $('#battery-start-title').focus({preventScroll:true});
    $('#battery-start-title').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  };
  const calculator=$('#battery-calculator');
  const reference=$('#home-reference');
  const measured=$('#home-measured');
  const displaySoh=()=>{
    const ratio=measured.valueAsNumber/reference.valueAsNumber*100;
    const valid=reference.validity.valid && measured.validity.valid && Number.isFinite(ratio);
    $('#battery-soh').value=valid?fmt(ratio,1)+'%':'—';
    $('#battery-meter').style.setProperty('--charge',valid?Math.min(ratio,100)+'%':'0%');
    $('#battery-meter-note').hidden=!(valid && ratio>100);
  };
  calculator.addEventListener('input',displaySoh);
  displaySoh();
  calculator.onsubmit=event=>{
    event.preventDefault();
    state('check').entryTask='capacity';
    state('check').capacityDraft={reference:reference.value,measured:measured.value};
    location.hash='check';
  };
  for(const button of document.querySelectorAll('[data-start-task]'))button.onclick=()=>{state('check').entryTask=button.dataset.startTask;location.hash='check';};
  $('#battery-demo').onclick=()=>{state('check').sampleTask='sdu';state('check').runSample=true;location.hash='check';};
}
function loadHomeMetrics(token,dataset){
  const target=$('#battery-overview-metrics');
  const request=Number(target.dataset.request||0)+1;
  target.dataset.request=String(request);
  const current=()=>token===version && target.dataset.request===String(request);
  try{
    const isBms=dataset==='BMS';
    const data=JSON.parse($('#home-metrics').textContent)[dataset];
    if(!current())return;
    const metrics=[
      ['battery-half',isBms?'Xe trong dữ liệu':'Tế bào pin',isBms?data.dataset.vehicles:data.dataset.battery_count],
      ['activity','Dòng đo',isBms?data.dataset.raw_rows:data.dataset.measurement_rows],
      ['graph-up-arrow',isBms?'Phiên sạc':'Chu kỳ xả',isBms?data.dataset.sessions:data.dataset.discharge_cycles],
      ['bar-chart-line','Mô hình và mốc so sánh',data.model_count],
    ];
    if(!metrics.every(([, ,value])=>Number.isSafeInteger(value) && value>=0))throw new Error('Số liệu chưa hợp lệ.');
    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const reducedMotion=motion.matches;
    target.innerHTML=`<dl class="battery-metric-grid">${metrics.map(([icon,label,value])=>`
      <div class="battery-metric">
        <dt><span class="battery-metric-icon" aria-hidden="true" style="--metric-icon:url('/static/icons/${icon}.svg')"></span>${label}</dt>
        <dd><span class="battery-metric-display" aria-hidden="true">${reducedMotion?fmt(value):'0'}</span><span class="battery-metric-text">${fmt(value)}</span></dd>
      </div>`).join('')}</dl>`+
      `<div class="battery-result-highlight">
        <div><h3>Kết quả nổi bật · ${isBms?'BAIC':'SDU'}</h3>
          <p><strong>${esc(names[data.highlight.model]||data.highlight.model)}</strong>
          đạt MAE ${fmt(data.highlight.macro_mae,3)} điểm % SOH qua ${fmt(data.highlight.folds)} vòng kiểm thử.</p>
          ${isBms?'<p class="muted">SOH tham chiếu được suy ra từ dòng điện và SOC.</p>':''}
        </div>
        <a class="button" href="#evaluation" id="home-benchmark-detail">Xem chi tiết <span aria-hidden="true">→</span></a>
      </div>`;
    $('#home-benchmark-detail',target).onclick=()=>{
      state('evaluation').benchmarkDataset=dataset;
      state('evaluation').benchmarkMetric='macro_mae';
    };
    if(reducedMotion)return;
    const displays=target.querySelectorAll('.battery-metric-display');
    const start=performance.now();
    const count=now=>{
      if(!current())return;
      const progress=motion.matches?1:Math.min(1,Math.max(0,(now-start)/860));
      const factor=1-Math.pow(1-progress,3);
      metrics.forEach(([, ,value],index)=>{
        displays[index].textContent=fmt(Math.floor(value*factor));
      });
      if(progress<1)requestAnimationFrame(count);
    };
    requestAnimationFrame(count);
  }catch(error){
    if(error.name==='AbortError'||!current())return;
    target.innerHTML='<p role="status">Chưa đọc được số liệu. Hãy tải lại trang.</p>';
  }finally{
    if(current())target.setAttribute('aria-busy','false');
  }
}
async function assessment(token){
  const today=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
  const tasks=[{value:'signals',label:'Xem điện áp, dòng điện và nhiệt độ'},{value:'capacity',label:'Tính từ dung lượng đo'},{value:'sdu',label:'Dự đoán pin SDU (2,4 Ah)'},{value:'bms',label:'Dự đoán bộ pin BAIC (145 Ah)'}];
  if(!put(`<div class="analysis-heading"><a class="analysis-back" href="#overview">← Chọn dữ liệu khác</a><h1 id="assessment-title">Phân tích pin</h1></div><form id="assessment-form" class="analysis-form" novalidate><div class="controls analysis-main-fields">${select('assessment-task','Loại kết quả',tasks,'signals','name="task"')}<div class="field"><label for="assessment-battery">Tên hoặc mã pin</label><input id="assessment-battery" maxlength="100" placeholder="Ví dụ: Pin xe A"></div><div class="field"><label for="assessment-date">Ngày đo</label><input id="assessment-date" type="date" value="${today}"></div></div><p id="assessment-purpose" class="analysis-purpose"></p><div id="assessment-upload-panel"><div class="field"><label for="assessment-file">Tệp số đo</label><div class="file-picker"><label class="button" for="assessment-file"><img src="/static/icons/file-earmark-check.svg" width="16" height="16" alt="">Chọn tệp</label><span id="assessment-filename">Chưa chọn tệp</span><input id="assessment-file" class="file-picker-input" type="file" accept=".csv,.csv.gz,.gz,.json" aria-label="Chọn tệp dữ liệu"></div><small>CSV / CSV.GZ ≤ 512 MiB · JSON ≤ 20 MiB</small></div><div id="assessment-preview" aria-live="polite"></div><div id="assessment-mapping"></div></div><div id="assessment-capacity-panel" hidden><p class="input-example">Ví dụ 100 Ah ban đầu và 85 Ah hiện tại cho SOH 85%.</p><div class="controls"><div class="field"><label for="assessment-reference">Dung lượng tham chiếu (Ah)</label><input id="assessment-reference" type="number" min="0.000001" step="any"></div><div class="field"><label for="assessment-measured">Dung lượng hiện tại (Ah)</label><input id="assessment-measured" type="number" min="0.000001" step="any"></div></div><label class="check"><input id="assessment-comparable" type="checkbox">Hai số đo cùng pin và cùng điều kiện xả.</label></div><div id="assessment-model-choice">${select('assessment-model','Mô hình dự đoán',assessmentModels.sdu,'Random Forest')}</div><details class="analysis-settings"><summary>Thông số bổ sung</summary><div class="controls">${select('assessment-origin','Nguồn',[{value:'other',label:'Khác / chưa xác định'},{value:'SDU',label:'SDU'},{value:'BAIC EU500',label:'BAIC EU500'}],'other')}${select('assessment-chemistry','Hóa học pin',[{value:'unknown',label:'Chưa xác định'},...'NMC LFP LCO NCA LTO'.split(' '),{value:'other',label:'Khác'}],'unknown')}${select('assessment-level','Cấp đo',[{value:'unknown',label:'Chưa xác định'},{value:'cell',label:'Cell'},{value:'pack',label:'Bộ pin'}],'unknown')}${select('assessment-mode','Chế độ',[{value:'unknown',label:'Chưa xác định'},{value:'charge',label:'Sạc'},{value:'discharge',label:'Xả'},{value:'mixed',label:'Sạc và xả'}],'unknown')}<div class="field"><label for="assessment-nominal">Dung lượng định mức (Ah)</label><input id="assessment-nominal" type="number" min="0.000001" step="any"></div></div><div class="field"><label for="assessment-conditions">Điều kiện đo / thiết bị</label><input id="assessment-conditions" maxlength="300" placeholder="Nhiệt độ, chế độ đo, thiết bị"></div><div id="assessment-model-panel"><div class="controls"><div id="assessment-cycle-wrap" class="field"><label for="assessment-cycle">Chu kỳ nếu tệp chưa có</label><input id="assessment-cycle" type="number" value="1" min="1" step="1"></div><div id="assessment-phase-wrap">${select('assessment-phase','Giai đoạn nếu tệp chưa có',[{value:'0',label:'Sử dụng ban đầu'},{value:'1',label:'Tái sử dụng'}],'0')}</div></div></div></details><label id="assessment-confirm-wrap" class="check" hidden><input id="assessment-confirm" type="checkbox"><span id="assessment-confirm-text">Xác nhận cấu hình pin.</span></label><p id="assessment-sample-status" class="sample-status" role="status"></p><div class="analysis-actions"><button class="button primary" id="assessment-check" type="submit"><img src="/static/icons/play-circle.svg" width="16" height="16" alt="">Phân tích</button><button class="button" type="button" id="assessment-quick-sample">Xem kết quả mẫu</button><a id="assessment-sample-link" href="/api/download/sample?kind=sdu">Tải định dạng mẫu</a></div><details id="assessment-samples" class="analysis-samples"><summary>Dữ liệu mẫu</summary><div class="actions"><button class="button small" type="button" data-assessment-sample="sdu">Pin SDU</button><button class="button small" type="button" data-assessment-sample="bms">Xe BAIC</button></div><small>Mẫu có sẵn, đã tham gia huấn luyện.</small></details></form><div id="assessment-result" aria-live="polite"></div>`,token))return;
  const form=$('#assessment-form');let sample=false,revision=0,previewRevision=0,reading=false,previewError=null,schemaIssue=null;
  const currentTask=() => $('#assessment-task').value;
  const invalidate=event=>{event?.target?.removeAttribute?.('aria-invalid');revision++;$('#assessment-result').innerHTML='';};
  function taskUI(){
    const task=currentTask(),bms=task==='bms';$('#assessment-title').textContent={signals:'Xem số đo pin',capacity:'Tính SOH từ dung lượng đo',sdu:'Dự đoán sức khỏe cell pin SDU',bms:'Dự đoán sức khỏe bộ pin BAIC'}[task];$('#assessment-check').lastChild.textContent=task==='capacity'?'Tính SOH':task==='signals'?'Phân tích số đo':'Dự đoán sức khỏe pin';$('#assessment-purpose').textContent={signals:'Vẽ biểu đồ điện áp, dòng điện và nhiệt độ.',capacity:'Dùng hai số đo dung lượng từ lần xả đầy đủ.',sdu:'Chọn tệp đo 120 giây đầu xả của pin SDU NMC 2,4 Ah.',bms:'Chọn tệp số đo lúc bắt đầu sạc xe BAIC EU500 145 Ah.'}[task];$('#assessment-quick-sample').hidden=task==='capacity';$('#assessment-confirm-text').textContent=bms?'Đây là dữ liệu đầu sạc của BAIC EU500, bộ pin NMC 145 Ah.':'Đây là dữ liệu 120 giây đầu xả của cell SDU NMC 2,4 Ah.';
    $('#assessment-upload-panel').hidden=task==='capacity';$('#assessment-capacity-panel').hidden=task!=='capacity';$('#assessment-model-choice').hidden=!(task in assessmentModels);$('#assessment-model-panel').hidden=task!=='sdu';$('#assessment-confirm-wrap').hidden=!['sdu','bms'].includes(task);
    $('#assessment-cycle-wrap').hidden=bms;$('#assessment-phase-wrap').hidden=bms;$('#assessment-mapping').hidden=false;for(const node of form.querySelectorAll('.column-recognition,#assessment-column-settings'))node.hidden=bms;
    const selectedModel=$('#assessment-model').value;$('#assessment-model').innerHTML=(assessmentModels[task]||assessmentModels.sdu).map(v=>`<option ${v===selectedModel?'selected':''}>${esc(v)}</option>`).join('');
    $('#assessment-sample-link').href='/api/download/sample?kind='+(bms?'bms':'sdu');$('#assessment-sample-link').hidden=task==='capacity';
  }
  function defaults(task){if(['sdu','bms'].includes(task)){const bms=task==='bms';$('#assessment-origin').value=bms?'BAIC EU500':'SDU';$('#assessment-chemistry').value='NMC';$('#assessment-level').value=bms?'pack':'cell';$('#assessment-mode').value=bms?'charge':'discharge';$('#assessment-nominal').value=bms?'145':'2.4';}}
  form.addEventListener('input',invalidate);form.addEventListener('change',event=>{invalidate();if(event.target.id==='assessment-task'){sample=false;schemaIssue=null;$('#assessment-sample-status').textContent='';$('#assessment-confirm').checked=false;defaults(currentTask());taskUI();if($('#assessment-file').files.length&&currentTask()!=='capacity')preview();else{previewRevision++;reading=false;$('#assessment-check').disabled=!!schemaIssue;}}});
  async function preview(){
    const rev=++previewRevision,file=$('#assessment-file').files[0],out=$('#assessment-preview');$('#assessment-mapping').innerHTML='';sample=false;$('#assessment-sample-status').textContent='';$('#assessment-filename').textContent=file?.name||'Chưa chọn tệp';previewError=null;schemaIssue=null;if(!file){reading=false;$('#assessment-check').disabled=false;return;}const assignedName=!$('#assessment-battery').value.trim();if(assignedName)$('#assessment-battery').value=file.name.replace(/\.(csv\.gz|csv|gz|json)$/i,'')||file.name;
    reading=true;$('#assessment-check').disabled=true;out.innerHTML='<p class="loading" role="status">Đang đọc tệp…</p>';
    try{const body=new FormData();body.set('file',file);const d=await api('/api/column-mapping/preview',{method:'POST',body});if(token!==version||rev!==previewRevision)return;
      const filenameName=file.name.replace(/\.(csv\.gz|csv|gz|json)$/i,'')||file.name;if(assignedName&&$('#assessment-battery').value===filenameName&&d.context_values?.battery)$('#assessment-battery').value=d.context_values.battery;
      out.innerHTML=`<details class="data-preview"><summary>${esc(file.name)} · Xem 5 dòng đầu</summary>${table(d.preview,'xem_truoc')}</details>`;
      const options=[{value:'',label:'Chọn cột'},...d.columns];
      const recognized=assessmentFields.every(([key])=>d.suggestions[key]);
      $('#assessment-mapping').innerHTML=`<p class="column-recognition">${recognized?'Đã nhận diện đủ 4 cột.':'Chọn các cột chưa được nhận diện.'}</p><details id="assessment-column-settings" ${recognized?'':'open'}><summary>Cột và đơn vị: ${assessmentFields.map(([key,label])=>label+' ('+esc(d.suggested_units?.[key]||'')+')').join(' · ')}</summary><fieldset class="column-mapping"><legend>Cột dữ liệu và đơn vị</legend>${assessmentFields.map(([key,label,units])=>`<div class="mapping-row">${select('assessment-map-'+key,label,options,d.suggestions[key])}${select('assessment-unit-'+key,'Đơn vị',units,d.suggested_units?.[key]||(typeof units[0]==='object'?units[0].value:units[0]))}</div>`).join('')}<label class="check"><input id="assessment-positive" type="checkbox">Đổi dấu dòng điện: nguồn quy ước xả dương.</label></fieldset></details>${assessmentFilterControls(d,currentTask())}`;
      for(const key of ['battery','cycle','phase','step']){
        const column=$('#assessment-filter-'+key);if(!column)continue;
        column.onchange=()=>{const input=$('#assessment-filter-value-'+key),values=d.filter_values?.[column.value]||[];input.value='';input.disabled=!column.value;input.placeholder=column.value?(values.length?'Ví dụ: '+values.slice(0,3).join(', '):'Nhập giá trị'):'Chọn cột trước';$('#assessment-filter-options-'+key).innerHTML=values.map(value=>`<option value="${esc(value)}"></option>`).join('');};
      }
      if(currentTask()==='bms'&&d.bms_missing?.length){
        schemaIssue='Tệp không đúng cấu trúc BMS BAIC EU500. Thiếu các cột: '+d.bms_missing.join(', ')+'.';
        out.insertAdjacentHTML('afterbegin',notice('Tệp không đúng cấu trúc BMS BAIC EU500; chưa chạy dự đoán.','error')+'<button class="button" type="button" id="assessment-switch-signals">Chuyển sang xem số đo của tệp</button><details><summary>Các cột còn thiếu</summary><p>'+esc(d.bms_missing.join(', '))+'</p></details>');
        $('#assessment-switch-signals').onclick=()=>{for(const key of ['origin','chemistry','level','mode'])$('#assessment-'+key).value=key==='origin'?'other':'unknown';$('#assessment-nominal').value='';$('#assessment-task').value='signals';$('#assessment-task').dispatchEvent(new Event('change',{bubbles:true}));};
      }
      for(const [key] of assessmentFields){const node=$('#assessment-map-'+key);if(!node.value)node.setAttribute('aria-invalid','true');}
      taskUI();
    }catch(e){if(token===version&&rev===previewRevision&&e.name!=='AbortError'){previewError=e.message;out.innerHTML=notice(e.message,'error');}}finally{if(token===version&&rev===previewRevision){reading=false;$('#assessment-check').disabled=!!schemaIssue;}}
  }
  $('#assessment-file').onchange=preview;
  for(const button of form.querySelectorAll('[data-assessment-sample]'))button.onclick=()=>{invalidate();previewRevision++;reading=false;previewError=null;schemaIssue=null;$('#assessment-check').disabled=false;sample=true;const task=button.dataset.assessmentSample;$('#assessment-task').value=task;defaults(task);taskUI();$('#assessment-file').value='';$('#assessment-filename').textContent='Chưa chọn tệp';$('#assessment-preview').innerHTML='';$('#assessment-mapping').innerHTML='';$('#assessment-battery').value=task==='sdu'?'SDU_01':'Mẫu BAIC 01';$('#assessment-conditions').value='Dữ liệu mẫu kèm sản phẩm';$('#assessment-sample-status').textContent='Dữ liệu mẫu '+(task==='sdu'?'SDU':'BAIC')+' · đã tham gia huấn luyện.';};
  $('#assessment-quick-sample').onclick=()=>{form.querySelector('[data-assessment-sample="'+(currentTask()==='bms'?'bms':'sdu')+'"]').click();form.requestSubmit();};
  function fieldError(id,message){const node=$('#'+id)||$('#assessment-file');node.setAttribute('aria-invalid','true');const detail=node.closest('details');if(detail)detail.open=true;node.focus();throw new Error(message);}
  function payload(){
    if(reading)throw new Error('Tệp đang được đọc. Vui lòng chờ hoàn tất.');if(previewError&&currentTask()!=='capacity')fieldError('assessment-file',previewError);const body=new FormData(),task=currentTask();if(schemaIssue&&task==='bms')fieldError('assessment-task',schemaIssue);for(const [key,value] of Object.entries({task,sample:sample?'1':'0',model:$('#assessment-model').value,phase_code:$('#assessment-phase').value,cycle:$('#assessment-cycle').value,confirmed:$('#assessment-confirm').checked?'1':'0'}))body.set(key,value);
    const profile={};for(const [key,id] of Object.entries({battery_id:'battery',measured_at:'date',conditions:'conditions',origin:'origin',chemistry:'chemistry',level:'level',mode:'mode',nominal_ah:'nominal'}))profile[key]=$('#assessment-'+id).value;
    if(!sample&&!profile.battery_id.trim())fieldError('assessment-battery','Nhập tên hoặc mã pin.');
    if(!sample&&!profile.measured_at)fieldError('assessment-date','Chọn ngày đo.');
    if(!sample&&['sdu','bms'].includes(task)&&!$('#assessment-confirm').checked)fieldError('assessment-confirm','Xác nhận đúng loại pin và đoạn đo trước khi dự đoán.');
    body.set('profile',JSON.stringify(profile));
    if(task==='capacity'){for(const [id,label] of [['assessment-reference','Dung lượng ban đầu'],['assessment-measured','Dung lượng hiện tại']])if(!Number.isFinite(Number($('#'+id).value))||Number($('#'+id).value)<=0)fieldError(id,label+' phải là số lớn hơn 0, đơn vị Ah.');if(!$('#assessment-comparable').checked)fieldError('assessment-comparable','Xác nhận hai phép đo cùng pin và cùng điều kiện.');body.set('reference_ah',$('#assessment-reference').value);body.set('measured_ah',$('#assessment-measured').value);body.set('comparable',$('#assessment-comparable').checked?'1':'0');}
    else if(!sample){const file=$('#assessment-file').files[0];if(!file)fieldError('assessment-file','Chọn tệp số đo hoặc dùng nút Xem kết quả mẫu.');body.set('file',file);const mapping={},units={};for(const [key] of assessmentFields){mapping[key]=$('#assessment-map-'+key)?.value||'';units[key]=$('#assessment-unit-'+key)?.value||'';}if(task!=='bms')for(const [key,label] of assessmentFields)if(!mapping[key])fieldError('assessment-map-'+key,'Chọn cột '+label.toLowerCase()+' trong tệp.');body.set('mapping',JSON.stringify(mapping));body.set('units',JSON.stringify(units));body.set('positive_discharge',$('#assessment-positive')?.checked?'1':'0');for(const key of ['battery','cycle','phase','step']){body.set('filter_'+key+'_column',$('#assessment-filter-'+key)?.value||'');const selectedColumn=$('#assessment-filter-'+key)?.value||'',filterValue=$('#assessment-filter-value-'+key)?.value||'';if(selectedColumn&&!filterValue.trim())fieldError('assessment-filter-value-'+key,'Nhập giá trị cho bộ lọc '+selectedColumn+'.');body.set('filter_'+key+'_value',filterValue);}}
    return body;
  }
  form.onsubmit=async event=>{
    event.preventDefault();const rev=revision,button=$('#assessment-check'),out=$('#assessment-result');button.disabled=true;
    try{const body=payload();out.innerHTML='<p class="loading" role="status">Đang phân tích…</p>';const item=await api('/api/assessment',{method:'POST',body});if(token!==version||rev!==revision)return;
      form.hidden=true;out.innerHTML=assessmentResult(item,`<div class="result-toolbar">${assessmentExportButtons()}<button class="button" id="assessment-save" type="button">Lưu kết quả</button><button class="button" id="assessment-edit" type="button">Sửa dữ liệu</button><button class="button" id="assessment-new" type="button">Phân tích khác</button></div><label class="check result-retention"><input id="assessment-persist" type="checkbox">Giữ kết quả trên thiết bị này.</label><p id="assessment-saved" role="status"></p>`);
      assessmentBindExports(item,out);$('#assessment-save').onclick=()=>{try{assessmentSave(item,$('#assessment-persist').checked);$('#assessment-saved').innerHTML='Đã lưu. <a href="#history">Xem lịch sử</a>';}catch(e){$('#assessment-saved').textContent='Không lưu được trong trình duyệt. Có thể tải báo cáo để giữ kết quả.';}};
      $('#assessment-edit').onclick=()=>{form.hidden=false;invalidate();$('#assessment-task').focus();};$('#assessment-new').onclick=render;
      out.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    }catch(e){if(token===version&&rev===revision&&e.name!=='AbortError'){out.innerHTML=notice(e.message,'error');if(/nhiều pin|giá trị lọc|chọn cột.*lọc|khớp bộ lọc|bộ lọc bước/i.test(e.message)){const filters=$('.analysis-filters',form);if(filters)filters.open=true;}if(e.details?.checks?.length)out.innerHTML+=table(e.details.checks,'loi_du_lieu');}}finally{button.disabled=false;}
  };
  const entryTask=state('check').entryTask;delete state('check').entryTask;if(tasks.some(t=>t.value===entryTask)){$('#assessment-task').value=entryTask;defaults(entryTask);}taskUI();
  const entryModel=state('check').entryModel;
  delete state('check').entryModel;
  if (assessmentModels[entryTask]?.includes(entryModel)) {
    $('#assessment-model').value=entryModel;
  }
  const capacityDraft=state('check').capacityDraft;
  delete state('check').capacityDraft;
  if(entryTask==='capacity' && capacityDraft){
    $('#assessment-reference').value=capacityDraft.reference;
    $('#assessment-measured').value=capacityDraft.measured;
  }
  receiveUpload('assessment','assessment-file');const task=state('check').sampleTask;if(task){delete state('check').sampleTask;form.querySelector('[data-assessment-sample="'+task+'"]')?.click();if(state('check').runSample){delete state('check').runSample;form.requestSubmit();}}
}
function assessmentAll(){
  return [...new Map([...assessmentRecords(),...assessmentRecords(assessmentStorage(true))].map(item=>[item.record.id,item])).values()].sort((a,b)=>b.record.created_at.localeCompare(a.record.created_at));
}
function assessmentComparable(a,b){
  const keys=['battery_id','origin','chemistry','level','mode','nominal_ah','conditions'];
  return a.task===b.task&&a.model===b.model&&a.model_sha256===b.model_sha256&&a.source_battery_id===b.source_battery_id&&a.sample===b.sample&&keys.every(k=>a.profile[k]===b.profile[k])&&a.profile.conditions&&a.profile.measured_at&&b.profile.measured_at&&a.profile.measured_at!==b.profile.measured_at&&a.results[0].phase_code===b.results[0].phase_code&&(a.task!=='capacity'||a.results[0].reference_ah===b.results[0].reference_ah);
}
async function assessmentHistory(token){
  const unique=assessmentAll();
  const prefix='{"format":"vincent-assessments","version":1,"records":[';
  const suffix=']}';
  const encoder=new TextEncoder();
  const maxBytes=5*1024*1024;
  const parts=[];
  let items=[],size=prefix.length+suffix.length;
  for(const {record} of unique){
    const json=JSON.stringify(record);
    const bytes=encoder.encode(json).length;
    if(items.length && (items.length===100 || size+bytes+1>maxBytes)){
      parts.push(items);
      items=[];
      size=prefix.length+suffix.length;
    }
    size+=bytes+Number(items.length>0);
    items.push(json);
  }
  if(items.length)parts.push(items);
  const multipleBackups=parts.length>1;
  const extraBackups=parts.slice(1).map((_,i)=>`<button class="button" type="button" data-backup-part="${i+1}">Tải phần ${i+2}</button>`).join('');
  const backup='<details class="history-backup"><summary>Sao lưu / Nhập hồ sơ</summary>'+panel('Sao lưu và khôi phục','',`<div class="actions"><button class="button" id="assessment-backup" ${unique.length?'':'disabled'}>${multipleBackups?'Tải phần 1':'Tải toàn bộ hồ sơ JSON'}</button>${extraBackups}<a class="button" href="#check">Tạo hồ sơ mới</a></div>${multipleBackups?'<p>Tải từng phần. Khi khôi phục hơn 100 hồ sơ, chia giữa tab hiện tại và bộ nhớ thiết bị.</p>':''}<div class="field"><label for="assessment-import">Nhập một hồ sơ hoặc gói sao lưu JSON · tối đa 5 MiB</label><input id="assessment-import" type="file" accept=".json"></div><label class="check"><input id="assessment-import-persist" type="checkbox">Lưu hồ sơ nhập trên thiết bị này (mặc định chỉ trong tab).</label><p id="assessment-import-status" role="status"></p>`)+'</details>';
  const rows=unique.length?`<div class="field"><label for="assessment-history-filter">Tìm theo mã pin hoặc xe</label><input id="assessment-history-filter" type="search" placeholder="Nhập mã pin"></div><p id="assessment-history-count" role="status">${unique.length} hồ sơ</p><div class="table-wrap"><table><thead><tr><th>Chọn</th><th>Mã pin / xe</th><th>Ngày đo</th><th>Bài toán / mô hình</th><th>SOH</th><th>Thao tác</th></tr></thead><tbody>${unique.map(({record:r})=>`<tr data-battery="${esc(r.profile.battery_id.toLowerCase())}"><td><input type="checkbox" data-compare="${esc(r.id)}" aria-label="Chọn ${esc(r.profile.battery_id)} ngày ${esc(r.profile.measured_at)}"></td><td>${esc(r.profile.battery_id)}${r.sample?'<br><small>Mẫu minh họa</small>':''}${r.restored?'<br><small>Hồ sơ nhập · chưa xác thực</small>':''}</td><td>${esc(r.profile.measured_at)}</td><td>${esc(r.title)}<br><small>${esc(r.model)}</small></td><td>${fmt(r.results[0].soh_pct,2)} %</td><td><button class="button small" data-open-assessment="${esc(r.id)}">Mở báo cáo</button> <button class="button small" data-delete-assessment="${esc(r.id)}">Xóa</button></td></tr>`).join('')}</tbody></table></div><div class="actions"><button class="button" id="assessment-compare">Đối chiếu hai lần đo</button><button class="button" id="assessment-trend">Phân tích xu hướng từ hồ sơ đã chọn</button></div><div class="field"><label for="assessment-trend-threshold">Mốc SOH cần đối chiếu (%)</label><input id="assessment-trend-threshold" type="number" min="1" max="99" value="80"></div><p>Dùng 2 hồ sơ để so sánh hoặc từ 5 ngày đo để xem xu hướng. Chọn cùng pin và điều kiện đo.</p>`:'<p>Chưa có hồ sơ. Sau khi phân tích, chọn “Lưu vào lịch sử”, hoặc nhập gói sao lưu bên trên.</p>';
  if(!put(header('Lịch sử','')+panel('Kết quả đã lưu',`${unique.length} hồ sơ · tối đa 100 hồ sơ mỗi nơi lưu`,rows)+backup+'<div id="assessment-comparison" aria-live="polite"></div><div id="assessment-history-report"></div>',token))return;
  const backupPart=index=>{
    const part=parts[index];
    if(!part)return;
    const payload=prefix+part.join(',')+suffix;
    if(encoder.encode(payload).length>maxBytes){toast('Một hồ sơ vượt giới hạn sao lưu 5 MiB.');return;}
    const name='sao_luu_ho_so_pin'+(multipleBackups?'_'+(index+1):'')+'.json';
    assessmentDownload(payload,'application/json',name);
  };
  $('#assessment-backup').onclick=()=>backupPart(0);
  for(const button of document.querySelectorAll('[data-backup-part]')){
    button.onclick=()=>backupPart(Number(button.dataset.backupPart));
  }
  $('#assessment-import').onchange=async()=>{
    const file=$('#assessment-import').files[0],out=$('#assessment-import-status');if(!file)return;
    try{if(file.size>5*1024*1024)throw new Error('Gói JSON tối đa 5 MiB.');const raw=JSON.parse(await file.text());if(token!==version||$('#assessment-import').files[0]!==file)return;out.textContent='Đang kiểm tra hồ sơ và tạo lại báo cáo…';
      const d=await api('/api/assessment/restore',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(raw)});if(token!==version||$('#assessment-import').files[0]!==file)return;
      const existing=new Set(assessmentAll().map(x=>x.record.id)),incoming=d.items.filter(x=>!existing.has(x.record.id)),storage=assessmentStorage($('#assessment-import-persist').checked);
      if(!storage)throw new Error('Trình duyệt không cho lưu. Hãy giữ gói sao lưu bên ngoài.');
      const merged=[...incoming,...assessmentRecords(storage)];if(merged.length>100)throw new Error('Vượt 100 hồ sơ tại nơi lưu đã chọn. Hãy xóa hoặc đổi nơi lưu trước khi nhập.');
      storage.setItem(assessmentKey,JSON.stringify(merged));toast('Đã nhập '+incoming.length+' hồ sơ; bỏ qua '+(d.items.length-incoming.length)+' mã đã có. Hồ sơ nhập chưa được xác thực.');render();
    }catch(e){if(token===version&&e.name!=='AbortError')out.textContent='Không nhập hồ sơ: '+e.message;}
  };
  const legacy=readHistory();
  if(legacy.length){$('#content').insertAdjacentHTML('beforeend',panel('Dự đoán trong giao diện cũ','Kết quả cũ chưa đủ hồ sơ để đối chiếu điều kiện đo.',table(legacy,'lich_su_cu')+'<button class="button" id="assessment-clear-legacy">Xóa lịch sử dự đoán cũ</button>'));$('#assessment-clear-legacy').onclick=()=>{try{assessmentStorage()?.removeItem('vincent-history');render();}catch(e){toast('Không thể xóa lịch sử cũ.');}};}
  if(!unique.length)return;
  let historyRevision=0;
  const comparison=$('#assessment-comparison');
  const invalidateComparison=()=>{historyRevision++;comparison.innerHTML='';};
  const byId=new Map(unique.map(item=>[item.record.id,item]));
  const historyRows=[...document.querySelectorAll('tr[data-battery]')];
  document.querySelectorAll('[data-compare],#assessment-trend-threshold').forEach(node=>node.addEventListener('input',invalidateComparison));
  const selected=()=>[...document.querySelectorAll('[data-compare]:checked')]
    .map(node=>byId.get(node.dataset.compare).record)
    .sort((a,b)=>a.profile.measured_at.localeCompare(b.profile.measured_at));
  $('#assessment-history-filter').oninput=event=>{
    const query=event.target.value.trim().toLowerCase();
    let visible=0;
    for(const row of historyRows){
      row.hidden=!row.dataset.battery.includes(query);
      if(row.hidden)$('[data-compare]',row).checked=false;
      else visible++;
    }
    $('#assessment-history-count').textContent=visible?visible+' hồ sơ':'Không tìm thấy hồ sơ phù hợp.';
    invalidateComparison();
  };
  for(const b of document.querySelectorAll('[data-delete-assessment]'))b.onclick=()=>{try{for(const storage of [assessmentStorage(),assessmentStorage(true)].filter(Boolean))storage.setItem(assessmentKey,JSON.stringify(assessmentRecords(storage).filter(x=>x.record.id!==b.dataset.deleteAssessment)));render();}catch(e){toast('Không thể xóa trong trình duyệt này.');}};
  for(const b of document.querySelectorAll('[data-open-assessment]'))b.onclick=()=>{const item=byId.get(b.dataset.openAssessment),out=$('#assessment-history-report');out.innerHTML=assessmentResult(item,`<div class="result-toolbar">${assessmentExportButtons()}</div>`);assessmentBindExports(item,out);out.scrollIntoView({block:'start'});};
  $('#assessment-compare').onclick=()=>{
    const records=selected(),out=$('#assessment-comparison');if(records.length!==2){out.innerHTML=notice('Chọn đúng hai hồ sơ để đối chiếu.');return;}
    const [a,b]=records,compatible=assessmentComparable(a,b),finite=records.every(r=>Number.isFinite(r.results[0].soh_pct));
    out.innerHTML=panel('Đối chiếu hai hồ sơ',compatible?'Điều kiện khai báo phù hợp; chưa xác nhận nguyên nhân thay đổi.':'Không đủ điều kiện tính mức thay đổi có ý nghĩa.',table(records.map(r=>({'Mã pin':r.profile.battery_id,'Ngày đo':r.profile.measured_at,'Bài toán':r.title,'Mô hình':r.model,'SOH (%)':r.results[0].soh_pct,'Điều kiện đo':r.profile.conditions})),'doi_chieu_ho_so')+(compatible&&finite?notice('Thay đổi giữa hai ngày đo: '+fmt(b.results[0].soh_pct-a.results[0].soh_pct,2)+' điểm % SOH. Chênh lệch có thể do sai số mô hình hoặc phép đo.'):notice('Chỉ hiển thị hai hồ sơ; chưa đủ điều kiện tính mức thay đổi.','warning'))+(records.some(r=>r.restored)?notice('Có hồ sơ nhập từ file, chưa xác thực. Hãy đối chiếu file đo nguồn.','warning'):''));
  };
  $('#assessment-trend').onclick=async()=>{
    const submittedRevision=historyRevision,records=selected(),out=$('#assessment-comparison'),button=$('#assessment-trend');button.disabled=true;
    try{if(records.length<5)throw new Error('Chọn ít nhất 5 hồ sơ khác ngày, cùng pin và điều kiện.');out.innerHTML='<p class="loading">Đang kiểm tra lịch sử và tính xu hướng…</p>';
      const d=await api('/api/assessment/trend',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({records,threshold:Number($('#assessment-trend-threshold').value)})});if(token!==version||submittedRevision!==historyRevision)return;
      out.innerHTML=panel('Xu hướng của '+d.battery_id,d.result.message,kpis([{label:'Số mốc đo',value:d.result.samples},{label:'SOH mới nhất',value:d.result.soh_pct,unit:'%',digits:2},{label:'Ngày xuống mốc (thử nghiệm)',value:d.crossing_date||'Chưa ước tính'}])+'<div id="assessment-history-trend" class="plot"></div>'+notice(d.scope)+table(d.points,'lich_su_theo_ngay'));
      chart('assessment-history-trend',[series('SOH từ hồ sơ',d.result.points,'position','soh_pct'),series('Ngoại suy thử nghiệm',d.result.forecast,'position','soh_pct')],'Ngày kể từ '+d.first_date,'SOH (%)');
    }catch(e){if(token===version&&submittedRevision===historyRevision&&e.name!=='AbortError')out.innerHTML=notice(e.message,'error');}finally{button.disabled=false;}
  };
}
