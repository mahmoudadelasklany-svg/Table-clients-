const F=['c1','c2','name','rem','date','note'];
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let rows=[],active='c1',dict=null,rec=null,listening=false,want=false;
try{rows=JSON.parse(localStorage.getItem('vt_rows')||'[]')}catch(e){}
rows.forEach(r=>{if(r.c1===undefined&&r.c2===undefined){const m=String(r.code||'').match(/^(\d{1,4})\D+(\d{1,8})$/);r.c1=m?m[1]:'';r.c2=m?m[2]:String(r.code||'');delete r.code}});
let store=null;
try{store=JSON.parse(localStorage.getItem('vt_store')||'null')}catch(e){}
if(!store||!store.sheets||!store.sheets.length)store={cur:0,sheets:[{name:'كشف 1',rows:rows}]};
if(!store.sheets[store.cur])store.cur=0;
rows=store.sheets[store.cur].rows;
function dup(v,ex){return !!v&&rows.some(r=>r!==ex&&r.c2===v)}
function warnDup(v){const r=rows.find(x=>x.c2===v);toast('⚠️ تحذير: كود العميل الكبير '+v+' مُدخل من قبل'+(r&&r.name?' ('+r.name+')':'')+'. لا يمكن تكرار نفس الكود في هذا الكشف.',7000,true);$('f_c2').classList.add('bad')}
function remNum(v){const m=norm(v).replace(/[,،٬]/g,'').replace(/٫/g,'.').match(/-?\d+(?:\.\d+)?/);return m?parseFloat(m[0]):0}
function fmtTotal(){const t=Math.round(rows.reduce((a,r)=>a+remNum(r.rem),0)*100)/100;return t.toLocaleString('en-US',{maximumFractionDigits:2})}
function clean(f,s){s=f==='date'?fixDate(s):norm(s);if(f==='c1')return s.replace(/\D/g,'').slice(0,4);if(f==='c2')return s.replace(/\D/g,'').slice(0,8);return s}
const save=()=>{try{store.sheets[store.cur].rows=rows;localStorage.setItem('vt_store',JSON.stringify(store))}catch(e){}};
function toast(t,ms,w){const e=$('toast');e.style.background=w?'#b3261e':'#222';e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',ms||3500)}

// ---- تنظيف النص
function norm(s){
  s=String(s||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).trim();
  return s;
}
function fixDate(s){
  s=norm(s);
  return /^\d{1,4}[\s\/\-.,،]+\d{1,2}[\s\/\-.,،]+\d{1,4}$/.test(s)?s.split(/[\s\/\-.,،]+/).join('/'):s;
}
function ts(s){
  const m=norm(s).match(/^(\d{1,4})[\s\/\-.,،]+(\d{1,2})[\s\/\-.,،]+(\d{1,4})$/);
  if(!m)return null;
  let a=+m[1],b=+m[2],c=+m[3],y,mo,d;
  if(m[1].length===4){y=a;mo=b;d=c}else{d=a;mo=b;y=c<100?2000+c:c}
  if(mo<1||mo>12||d<1||d>31)return null;
  return Date.UTC(y,mo-1,d);
}

// ---- الجدول
function view(){
  const a=rows.slice(),s=$('sort').value;
  if(s!=='in')a.sort((x,y)=>{const p=ts(x.date),q=ts(y.date);if(p===null&&q===null)return 0;if(p===null)return 1;if(q===null)return -1;return s==='asc'?p-q:q-p});
  return a;
}
function render(){drawSheets();$('tot').textContent=fmtTotal();
  const q=norm($('q').value).toLowerCase(),tb=$('tb');tb.innerHTML='';let n=0;
  view().forEach((r,i)=>{
    if(q&&!F.some(f=>String(r[f]).toLowerCase().includes(q)))return;
    n++;
    const tr=document.createElement('tr');
    const c0=document.createElement('td');c0.textContent=i+1;tr.appendChild(c0);
    F.forEach(f=>{
      const td=document.createElement('td');td.contentEditable='true';td.textContent=r[f];
      td.onblur=()=>{const v=clean(f,td.textContent);if(f==='c2'&&v!==r.c2&&dup(v,r)){warnDup(v);td.textContent=r.c2;return}if(v!==r[f]){r[f]=v;save();render()}};
      tr.appendChild(td);
    });
    const d=document.createElement('td'),b=document.createElement('button');b.className='del';b.textContent='🗑';b.setAttribute('aria-label','حذف');
    b.onclick=()=>{if(b.dataset.s){rows=rows.filter(x=>x!==r);save();render()}else{b.dataset.s=1;b.textContent='؟';toast('اضغط مرة أخرى لتأكيد الحذف');setTimeout(()=>{delete b.dataset.s;b.textContent='🗑'},3000)}};
    d.appendChild(b);tr.appendChild(d);tb.appendChild(tr);
  });
  $('cnt').textContent=rows.length?`عدد الصفوف: ${n} من ${rows.length}`:'الجدول فارغ — ابدأ بالتسجيل الصوتي';
}
$('q').oninput=render;$('sort').onchange=render;
function drawSheets(){const s=$('sheet');s.innerHTML='';store.sheets.forEach((x,i)=>{const o=document.createElement('option');o.value=i;o.textContent=x.name+' ('+x.rows.length+')';s.appendChild(o)});s.value=store.cur;$('sname').value=store.sheets[store.cur].name}
function openSheet(i){store.cur=i;rows=store.sheets[i].rows;save();clr();$('q').value='';render()}
$('sheet').onchange=e=>openSheet(+e.target.value);
$('snew').onclick=()=>{store.sheets.push({name:'كشف '+(store.sheets.length+1),rows:[]});openSheet(store.sheets.length-1);toast('تم إنشاء كشف جديد')};
$('sname').onchange=e=>{store.sheets[store.cur].name=e.target.value.trim()||'كشف';save();render()};
$('sdel').onclick=()=>{const b=$('sdel');if(!b.dataset.s){b.dataset.s=1;b.textContent='اضغط للتأكيد';setTimeout(()=>{delete b.dataset.s;b.textContent='🗑 حذف الكشف'},3000);return}
  delete b.dataset.s;b.textContent='🗑 حذف الكشف';
  if(store.sheets.length===1)store.sheets[0]={name:'كشف 1',rows:[]};else store.sheets.splice(store.cur,1);
  openSheet(Math.min(store.cur,store.sheets.length-1))};

// ---- الحقول
function setActive(f){active=f;F.forEach(k=>$('f_'+k).classList.toggle('act',k===f))}
F.forEach(f=>$('f_'+f).addEventListener('focus',()=>setActive(f)));
setActive('c1');
function addRow(){
  const r={};F.forEach(f=>r[f]=clean(f,$('f_'+f).value));
  if(!F.some(f=>r[f])){toast('الحقول فارغة');return}
  if(dup(r.c2)){warnDup(r.c2);setActive('c2');$('f_c2').focus();return}
  rows.push(r);save();render();clr();toast('تمت الإضافة ✓ تابع بالعميل التالي');
}
$('add').onclick=addRow;
let idle;
const arm=f=>{if(!$('auto').checked||F.indexOf(f)>=F.length-1)return;idle=setTimeout(()=>{if(active!==f)return;if(f==='c2'&&dup($('f_c2').value)){warnDup($('f_c2').value);$('f_c2').value='';return}next();$('f_'+active).focus()},2000)};
F.forEach(f=>{const el=$('f_'+f);
  el.addEventListener('focus',()=>clearTimeout(idle));
  el.addEventListener('input',()=>{
    clearTimeout(idle);
    if(f==='c1'||f==='c2'){
      const g=norm(el.value).replace(/\D+/g,' ').trim().split(' ').filter(Boolean);
      if(f==='c1'&&(g.length>=2||(g[0]||'').length>4)){
        $('f_c1').value=g[0].slice(0,4);
        $('f_c2').value=(g.length>=2?g.slice(1).join(''):g[0].slice(4)).slice(0,8);
        $('f_c2').focus();arm('c2');return}
      el.value=clean(f,el.value);
    }
    el.classList.remove('bad');if(el.value.trim())arm(f);
  });
});
function clr(){$('f_c2').classList.remove('bad');F.forEach(f=>$('f_'+f).value='');setActive('c1')}
$('clr').onclick=clr;

// ---- الصوت
function next(){const i=F.indexOf(active);if(i<F.length-1)setActive(F[i+1]);else if($('autoadd').checked)addRow()}
function onFinal(t){
  t=t.trim();if(!t)return;$('live').textContent='';
  const w=t.replace(/[.,،!؟?]/g,'').trim();
  if(/^(تخطي|تجاوز|التالي|بعده)$/.test(w)){next();return}
  if(/^(إضافة|اضافة|أضف|اضف|حفظ|تم)$/.test(w)){addRow();return}
  if(active==='c1'||active==='c2'){
    const g=norm(t).replace(/\D+/g,' ').trim().split(' ').filter(Boolean);
    if(!g.length){toast('قل أرقام الكود');return}
    let a='',b='';
    if(active==='c2')b=g.join('').slice(0,8);
    else if(g.length>=2){a=g[0].slice(0,4);b=g.slice(1).join('').slice(0,8)}
    else if(g[0].length>4){a=g[0].slice(0,4);b=g[0].slice(4,12)}
    else a=g[0];
    if(a)$('f_c1').value=a;if(b){if(dup(b)){warnDup(b);setActive('c2');return}$('f_c2').value=b}
    if(!$('auto').checked)return;
    setActive(active==='c1'&&!b?'c2':'name');return;
  }
  $('f_'+active).value=clean(active,t);
  if($('auto').checked)next();
}
function onPartial(t){$('live').textContent='… '+t}
function setL(v){listening=v;want=v;$('mic').classList.toggle('on',v);$('mic').textContent=v?'⏹':'🎙️';if(!v)$('live').textContent='اضغط الميكروفون وتكلّم، واختر الحقل المطلوب'}
function kbTip(c){const el=$('f_'+active);el.focus();toast('الميكروفون غير متاح داخل هذه الصفحة'+(c?' ('+c+')':'')+'. استخدم ميكروفون كيبورد الموبايل 🎤 أو افتح الرابط في Chrome',7000)}
function startWebkit(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SR){kbTip('unsupported');return}
  rec=new SR();rec.lang='ar-EG';rec.continuous=true;rec.interimResults=true;
  rec.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++){const t=e.results[i][0].transcript;e.results[i].isFinal?onFinal(t):onPartial(t)}};
  rec.onend=()=>{if(want){try{rec.start();return}catch(e){}}setL(false)};rec.onerror=ev=>{const c=ev&&ev.error;if(c==='no-speech'||c==='aborted')return;setL(false);kbTip(c)};
  try{rec.start();setL(true)}catch(e){setL(false)}
}
$('mic').onclick=()=>{
  if(listening){try{dict&&dict.stop()}catch(e){}try{rec&&rec.stop()}catch(e){}setL(false);return}
  if(dict){dict.start({language:'ar'}).catch(e=>{if(e&&e.code==='not_granted'){kbTip('not_granted');return}startWebkit()})}
  else startWebkit();
};
(async()=>{
  try{
    if(!window.claude)return;
    dict=await claude.use('dictation');
    if(dict){dict.onPartial(({text})=>onPartial(text));dict.onFinal(({text})=>onFinal(text));dict.onState(({state,reason})=>{if(state==='listening')setL(true);else if(state==='idle'){if(want&&!['stopped','viewer_stopped','hidden'].includes(reason))dict.start({language:'ar'}).catch(()=>setL(false));else setL(false)}})}
  }catch(e){dict=null}
})();

// ---- التصدير
const HEAD=['رقم','كود العميل','اسم العميل','المتبقي','تاريخ الحكم الغيابي','ملاحظات'];
const stamp=()=>new Date().toISOString().slice(0,10);
function makeDocx(){
  const W=[600,900,1500,2200,1100,1700,1900];
  const cell=(t,w,h,sp)=>`<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${sp?'<w:gridSpan w:val="'+sp+'"/>':''}${h?'<w:shd w:val="clear" w:color="auto" w:fill="D9D9D9"/>':''}</w:tcPr><w:p><w:pPr><w:bidi/><w:jc w:val="center"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>${h?'<w:b/><w:bCs/>':''}<w:rtl/></w:rPr><w:t xml:space="preserve">${esc(t)}</w:t></w:r></w:p></w:tc>`;
  const tr=a=>`<w:tr>${a.map((t,i)=>cell(t,W[i])).join('')}</w:tr>`;
  const hr=`<w:tr>${cell('رقم',600,1)+cell('كود العميل',2400,1,2)+cell('اسم العميل',2200,1)+cell('المتبقي',1100,1)+cell('تاريخ الحكم الغيابي',1700,1)+cell('ملاحظات',1900,1)}</w:tr>`;
  const bd=['top','left','bottom','right','insideH','insideV'].map(k=>`<w:${k} w:val="single" w:sz="4" w:space="0" w:color="000000"/>`).join('');
  const trow=`<w:tr>${cell('إجمالي المتبقي',5200,1,4)+cell(fmtTotal(),1100,1)+cell('',3600,0,2)}</w:tr>`;
  const body=[hr].concat(view().map((r,i)=>tr([String(i+1),r.c1,r.c2,r.name,r.rem,r.date,r.note]))).concat([trow]).join('');
  const title='';
  const hdr=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:tbl><w:tblPr><w:tblW w:w="9900" w:type="dxa"/><w:bidi/><w:tblBorders>${bd}</w:tblBorders></w:tblPr><w:tblGrid><w:gridCol w:w="6900"/><w:gridCol w:w="3000"/></w:tblGrid><w:tr><w:trPr><w:trHeight w:val="800" w:hRule="atLeast"/></w:trPr><w:tc><w:tcPr><w:tcW w:w="6900" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:bidi/></w:pPr></w:p></w:tc><w:tc><w:tcPr><w:tcW w:w="3000" w:type="dxa"/></w:tcPr><w:p><w:pPr><w:bidi/></w:pPr></w:p></w:tc></w:tr></w:tbl><w:p/></w:hdr>`;
  const xml=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>${title}<w:tbl><w:tblPr><w:tblW w:w="9900" w:type="dxa"/><w:bidi/><w:tblBorders>${bd}</w:tblBorders><w:jc w:val="center"/></w:tblPr><w:tblGrid>${W.map(w=>`<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${body}</w:tbl><w:sectPr><w:headerReference w:type="default" r:id="rId1"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="2300" w:right="900" w:bottom="1000" w:left="900" w:header="500" w:footer="400" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const z=new JSZip();
  z.file('[Content_Types].xml','<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/></Types>');
  z.file('_rels/.rels','<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  z.file('word/document.xml',xml);
  z.file('word/header1.xml',hdr);
  z.file('word/_rels/document.xml.rels','<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/></Relationships>');
  return z.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
}
async function makePDF(){
  const data=view(),per=16,pages=Math.max(1,Math.ceil(data.length/per)),doc=new window.jspdf.jsPDF('p','mm','a4');
  for(let p=0;p<pages;p++){
    const el=document.createElement('div');el.className='pdfpage';
    const rs=data.slice(p*per,(p+1)*per).map((r,i)=>`<tr>${[p*per+i+1,r.c1,r.c2,r.name,r.rem,r.date,r.note].map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('');
    el.innerHTML=`<table><tr><td style="width:70%;height:56px"></td><td style="width:30%"></td></tr></table><div style="height:12px"></div><table><thead><tr><th>رقم</th><th colspan="2">كود العميل</th><th>اسم العميل</th><th>المتبقي</th><th>تاريخ الحكم الغيابي</th><th>ملاحظات</th></tr></thead><tbody>${rs}${p===pages-1?`<tr><td colspan="4"><b>إجمالي المتبقي</b></td><td><b>${esc(fmtTotal())}</b></td><td colspan="2"></td></tr>`:''}</tbody></table>`;
    document.body.appendChild(el);
    const c=await html2canvas(el,{scale:2,backgroundColor:'#fff'});el.remove();
    if(p)doc.addPage();
    doc.addImage(c.toDataURL('image/jpeg',.92),'JPEG',0,0,210,297);
  }
  return doc.output('blob');
}
async function busy(fn){
  if(!rows.length){toast('الجدول فارغ');return}
  try{toast('جاري تجهيز الملف…');await fn()}catch(e){toast('حدث خطأ أثناء التجهيز')}
}
function b64(blob){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]);r.onerror=rej;r.readAsDataURL(blob)})}
async function nativeSave(blob,name){
  const P=window.Capacitor&&window.Capacitor.Plugins;
  if(!P||!P.Filesystem)return false;
  try{
    const data=await b64(blob);let r;
    try{r=await P.Filesystem.writeFile({path:name,data,directory:'DOCUMENTS',recursive:true})}
    catch(e){r=await P.Filesystem.writeFile({path:name,data,directory:'CACHE'})}
    if(P.Share)await P.Share.share({title:'جدول العملاء',url:r.uri,dialogTitle:'حفظ أو إرسال الملف'});
    else toast('تم الحفظ: '+name);
    return true;
  }catch(e){return /cancel/i.test((e&&e.message)||'')}
}
async function dlFile(kind){
  const blob=kind==='docx'?await makeDocx():await makePDF();
  if(await nativeSave(blob,`clients-${stamp()}.${kind}`))return;
  const d=window.claude?await claude.use('downloads'):null;
  if(!d){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`clients-${stamp()}.${kind}`;document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(a.href)},4000);toast('تم التحميل ✓');return}
  try{await d.save({filename:`clients-${stamp()}.${kind}`,data:blob});toast('تم تجهيز الملف ✓')}catch(e){if(!e||e.code!=='declined')toast('تعذّر الحفظ')}
}
async function shareFile(kind){
  const blob=await makePDF(),file=new File([blob],`clients-${stamp()}.pdf`,{type:'application/pdf'});
  if(await nativeSave(blob,file.name))return;
  try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:'جدول العملاء'});return}}catch(e){if(e&&e.name==='AbortError')return}
  const txt=view().map((r,i)=>`${i+1}) ${[[r.c1,r.c2].filter(Boolean).join('-'),r.name,r.rem,r.date,r.note].filter(Boolean).join(' | ')}`).join('\n');
  const url=kind==='wa'?'https://wa.me/?text='+encodeURIComponent('جدول العملاء\n'+txt):'mailto:?subject='+encodeURIComponent('جدول العملاء')+'&body='+encodeURIComponent(txt);
  window.open(url,'_blank');toast('تم فتح التطبيق بنص الجدول. لإرسال الملف نزّل PDF وأرفقه');
}
$('bword').onclick=()=>busy(()=>dlFile('docx'));
$('bpdf').onclick=()=>busy(()=>dlFile('pdf'));
$('bwa').onclick=()=>busy(()=>shareFile('wa'));
$('bmail').onclick=()=>busy(()=>shareFile('mail'));
render();
