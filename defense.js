/* Dedicated final-report defense guide. Loaded before app.js, rendered by its route. */
let defendTab="study", defendTopic="all", defendTerm="", defendScenario="January";
let defendMock=[], defendIndex=0, defendShown=false, defendRatings={};
let defendMaster={};
try { defendMaster=JSON.parse(localStorage.getItem("opstudy:defenseMaster")||"{}")||{} } catch {}
const defenseQuestions=defenseSections.flatMap(s=>s.questions.map((q,i)=>({...q,key:s.id+"-"+(i+1),topic:s.id,section:s})));
const tableNames=[
 ["بناء سيناريوهات التغير","Construction of shift scenarios"],
 ["التقسيم المعتمد","Approved data splits"],
 ["Baseline على Validation (التقرير)","Validation baselines (report)"],
 ["مقارنة optimizers","Training optimizer comparison"],
 ["مقارنة GA / PSO / SA","Feature-search benchmark"],
 ["حدود البحث وأفضل معاملات","Search bounds and selected parameters"],
 ["مقاييس تاريخ يناير","January historical metrics"],
 ["Precision / Recall لكل فئة وسيناريو","Per-class precision/recall by scenario"],
 ["إعادة التدريب بعد label swaps","Drift adaptation outcomes"],
 ["تحديث النموذج إلى ست فئات","Six-class update"],
 ["Macro-F1 والانخفاض من يناير","Macro-F1 and drop from January"],
 ["DoS: المقارنة الموزونة المعتمدة","DoS: approved weighted comparison"]
];
const dTitle=(a,e)=>'<span class="d-heading">'+bi(a,e)+'</span>';
const dSafe=(a)=>safe(a);
function dStat(n,a,e){return '<div class="stat"><strong dir="ltr">'+safe(n)+'</strong><span>'+bi(a,e)+'</span></div>'}
function dMiniNav(){return '<div class="d-tabs" role="group" aria-label="Defense views">'+[["study","مراجعة التقرير","Study report"],["qa","بنك الأسئلة","Viva bank"],["mock","محاكاة الدكتور","Mock defense"],["evidence","جداول وأرقام","Evidence"]].map(([id,a,e])=>'<button class="'+(defendTab===id?"active":"")+'" data-d-tab="'+id+'" aria-pressed="'+(defendTab===id)+'">'+bi(a,e)+'</button>').join("")+'</div>'}
function dTable(i){
 let t=defenseTables[i];
 let heading=tableNames[i];
 if(i===7){
  const scenarios=[...new Set(t.rows.map(r=>r[0]))];
  const rows=t.rows.filter(r=>r[0]===defendScenario);
  return '<section class="d-tablebox"><h3>'+dTitle(...heading)+'</h3>'+pair("اختاري سيناريوًا من التقرير؛ كل خلية تعرض Precision / Recall (%)، وليس F1. A = جميع الخصائص؛ B = GA12؛ C = GA+PSO؛ D = SHAP؛ E = SHAP+PSO. Reconnaissance قبل التحديث 0% في كل النماذج.","Choose a report scenario. Each cell shows precision / recall (%), not F1. A = all inputs; B = GA12; C = GA+PSO; D = SHAP; E = SHAP+PSO. Reconnaissance is 0% before update.")+'<label for="d-scenario">'+text("السيناريو","Scenario")+'</label><select class="filter" id="d-scenario">'+scenarios.map(x=>'<option value="'+safe(x)+'" '+(x===defendScenario?'selected':'')+'>'+safe(x)+'</option>').join("")+'</select><div id="d-perclass-table">'+table({headers:t.headers,rows})+'</div></section>';
 }
 return '<section class="d-tablebox"><h3>'+dTitle(...heading)+'</h3>'+table(t)+'</section>';
}
const defenseModels=[["All 41",.7202],["GA 12",.7090],["GA + PSO",.7321],["SHAP",.7253],["SHAP + PSO",.7301]];
function dChart(){
 return '<figure class="diagram d-model-chart" dir="ltr"><h3>Historical macro-F1 · canonical report</h3><div class="chart">'+defenseModels.map(([name,v])=>'<div class="barrow"><span>'+safe(name)+'</span><div class="bartrack"><i style="width:'+v*100+'%;background:'+(name==="GA + PSO"?"var(--mint)":"#9c86db")+'"></i></div><span class="barvalue">'+v.toFixed(4)+'</span></div>').join("")+'</div><figcaption class="figcap">'+bi("المقياس من 0 إلى 1؛ GA + PSO أعلى التاريخ بين النماذج الخمسة المطلوبة.","Zero-based scale. GA + PSO leads the five required models on historical F1.")+'</figcaption></figure>';
}
function dVersions(){
 return '<div class="d-versions"><div class="d-version original"><span class="d-tag">'+text("معتمد","Canonical")+'</span><strong>GA + PSO</strong><b dir="ltr">0.7321</b>'+pair("12 خاصية · نموذج التقرير الأساسي","12 features · main report model")+'</div><div class="d-version"><span class="d-tag">'+text("إضافي في التقرير","Report extension")+'</span><strong>Frozen weighted</strong><b dir="ltr">0.7326</b>'+pair("16 خاصية · α=.492 · أُعيد تقييمه","16 features · α=.492 · reevaluated")+'</div><div class="d-version extra"><span class="d-tag">'+text("تشغيل منفصل","Separate run")+'</span><strong>Joint PSO</strong><b dir="ltr">0.7375</b>'+pair("12 خاصية · α=.814 · ليس في الملفين المعتمدين","12 features · α=.814 · not in attached approved files")+'</div></div>';
}
const dDrills=[
 ["عقوبة GA","GA penalty","F1=0.8188, k=12, λ=0.05, total=41","0.8188 − 0.05×12/41 ≈ 0.80417. القيمة في الملف 0.8041 بالتقريب.","0.8188 − 0.05×12/41 ≈ 0.80417; saved rounded fitness is 0.8041."],
 ["ميزانية PSO","PSO budget","10 particles, 15 update rounds","10×(1+15)=160 nominal calls. قد يحذف cache التقييم المكرر.","10×(1+15)=160 nominal calls; caching may avoid duplicate fits."],
 ["تحسن التاريخ","Historical improvement","0.7321 − 0.7202","0.0119 = 1.19 نقاط مئوية، أو 1.65% تحسن نسبي.","0.0119 = 1.19 percentage points, or 1.65% relative improvement."],
 ["Recall لفئة DoS","DoS recall","TP=22, FN=65; TP / (TP+FN)","22/87=25.29%. النموذج يفشل في 65 من 87 DoS.","22/87=25.29%. The model misses 65 of 87 DoS."],
 ["تبديل الفئات","Label swap","100 attacks in 1,000 records, swap 45% of attacks","45 Attack +45 Normal =90 صف تغيرت labels؛ 9% من الجميع. الحصص ثابتة.","45 attacks +45 Normal =90 relabeled rows, 9% overall; class shares fixed."],
 ["SHAP dimensions","SHAP dimensions","12 raw features × 5 class margins","60 attribution columns + original y. لا تدخل y في X.","60 attribution columns plus original target. Never include y in X."],
 ["تغير التوزيع","Distribution shift drop","January 0.7321; swap45 0.5018","(0.7321−0.5018)×100=23.03 pp drop.","(0.7321−0.5018)×100=23.03 pp drop."]
];
function dStudy(){
 return '<div class="d-section-links">'+defenseSections.map((s,i)=>'<a href="#defense~def-'+s.id+'" class="roadcard"><span class="d-no">'+String(i+1).padStart(2,"0")+'</span><h3>'+dTitle(s.ar,s.en)+'</h3><span class="source-note" dir="ltr">'+safe(s.ref)+'</span></a>').join("")+'</div>'+defenseSections.map((s,i)=>'<section id="def-'+s.id+'" class="block d-unit"><header><div class="d-unitnum">'+String(i+1).padStart(2,"0")+'</div><div><h2>'+dTitle(s.ar,s.en)+'</h2><span class="source-note" dir="ltr">'+safe(s.ref)+'</span></div></header>'+pair(s.summaryAr,s.summaryEn)+s.items.map(([a,e,pa,pe])=>'<article class="d-note"><h3>'+dTitle(a,e)+'</h3>'+pair(pa,pe)+'</article>').join("")+(s.id==="story"?dChart():"")+(s.id==="weighted"?dVersions():"")+(s.tableIds.length?'<details class="d-exhibit"><summary>'+text("اعرض جداول الدليل من التقرير","Show report evidence tables")+'</summary>'+s.tableIds.filter(n=>n!==7).map(dTable).join("")+(s.tableIds.includes(7)?'<p>'+text("جدول Precision / Recall الكامل في تبويب الجداول والأرقام.","The complete precision/recall table is in the Evidence tab.")+'</p><button class="secondary" data-d-tab="evidence">'+text("افتح الأرقام","Open evidence")+'</button>':"")+'</details>':"")+'<div class="actions"><button class="primary" data-d-topic="'+s.id+'">'+text("تدرب على أسئلة هذا الجزء","Practice this section")+'</button><a href="#'+safe(s.lesson)+'" class="secondary">'+text("ارجع للدرس التفاعلي","Open interactive lesson")+'</a></div></section>').join("")+'<section class="block"><h2>'+dTitle("احسبي بنفسك قبل كشف الحل","Calculate before revealing")+'</h2><div class="grid2">'+dDrills.map(d=>'<details class="qcard"><summary>'+bi(d[0],d[1])+'<div class="formula" dir="ltr">'+safe(d[2])+'</div></summary><div class="answer">'+pair(d[3],d[4])+'</div></details>').join("")+'</div></section>';
}
function dQList(){
 const term=defendTerm.trim().toLowerCase();
 const items=defenseQuestions.filter(q=>(defendTopic==="all"||q.topic===defendTopic)&&(!term||[q.ar,q.en,q.a,q.e,q.trapAr,q.trapEn].join(" ").toLowerCase().includes(term)));
 return items.length===0?'<p>'+text("لا توجد أسئلة مطابقة.","No matching questions.")+'</p>':'<div class="d-count">'+items.length+' '+text("سؤال مطابق","matching questions")+'</div>'+items.map(q=>'<details class="qcard d-question" data-def-question="'+q.key+'"><summary><span class="d-tag">'+safe(lang==="en"?q.section.en:q.section.ar)+'</span>'+bi(q.ar,q.en)+'</summary><div class="answer"><h4>'+text("إجابة مقترحة","Suggested answer")+'</h4>'+pair(q.a,q.e)+'</div><div class="callout warn"><h4>'+text("فخ محتمل في المناقشة","Examiner's trap")+'</h4>'+pair(q.trapAr,q.trapEn)+'</div><div class="actions"><button class="secondary d-mark" data-d-mark="'+q.key+'" aria-pressed="'+Boolean(defendMaster[q.key])+'">'+text(defendMaster[q.key]?"✓ أتقنتها — إلغاء":"علّمي كمتقنة",defendMaster[q.key]?"✓ Mastered — undo":"Mark mastered")+'</button><a class="plain" href="#'+q.section.lesson+'">'+text("الدرس المرتبط","Related lesson")+'</a></div><small dir="ltr">'+safe(q.section.ref)+'</small></details>').join("")||'<p>'+text("لا توجد أسئلة مطابقة.","No matching questions.")+'</p>';
}
function dQA(){
 return '<div class="card"><h2>'+dTitle("تدريب سؤال ← جواب ← فخ","Question → answer → trap")+'</h2>'+pair("اختاري موضوعًا. حاولي الإجابة بصوتك قبل فتح البطاقة، ثم قارني بالإجابة الثنائية. احفظي إتقانك في المتصفح.","Choose a topic. Answer aloud before opening a card, then compare with the bilingual answer. Your mastery is stored in this browser.")+'<div class="grid2"><div><label for="d-topic">'+text("الموضوع","Topic")+'</label><select class="filter" id="d-topic"><option value="all">'+text("كل المواضيع","All topics")+'</option>'+defenseSections.map(s=>'<option value="'+s.id+'" '+(defendTopic===s.id?'selected':'')+'>'+rich(lang==="en"?s.en:s.ar,lang!=="en").replace(/<[^>]*>/g,"")+'</option>').join("")+'</select></div><div><label for="d-query">'+text("ابحثي في الأسئلة والإجابات","Search questions & answers")+'</label><input class="filter" type="search" id="d-query" value="'+safe(defendTerm)+'" placeholder="DoS, SHAP, PSO, تسرب…"></div></div><div class="d-progress" id="d-mastery"></div></div><div id="d-q-list">'+dQList()+'</div>';
}
function dShuffle(xs){let a=xs.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function dStartMock(){
 // Mix topics; weak cards favored, while keeping every question distinct.
 const sections=dShuffle(defenseSections).slice(0,8);
 defendMock=sections.map(s=>{const xs=defenseQuestions.filter(q=>q.topic===s.id);return dShuffle(xs.filter(q=>!defendMaster[q.key]).length?xs.filter(q=>!defendMaster[q.key]):xs)[0]});
 defendIndex=0;defendShown=false;defendRatings={};
}
function dMock(){
 if(!defendMock.length)dStartMock();
 const q=defendMock[defendIndex],rated=Object.keys(defendRatings).length,good=Object.values(defendRatings).filter(Boolean).length,finished=rated===defendMock.length;
 return '<div class="card d-mock"><div class="d-count">'+text("سؤال","Question")+' '+(defendIndex+1)+' / '+defendMock.length+' · '+text("قيّمتِ","Rated")+' '+rated+'</div><div class="d-tag">'+safe(lang==="en"?q.section.en:q.section.ar)+'</div><h2>'+dTitle(q.ar,q.en)+'</h2>'+pair("تخيلي الدكتور أمامك: جاوبي خلال 45–60 ثانية، ثم اكشفي الإجابة. حاولي ذكر السبب والنتيجة والحدود.","Imagine the examiner: answer in 45–60 seconds, then reveal the answer. State reason, evidence and limitations.")+(defendShown?'<div class="answer">'+pair(q.a,q.e)+'</div><div class="callout warn">'+pair(q.trapAr,q.trapEn)+'</div><div class="actions"><button class="plain" data-d-rate="0">'+text("احتاج مراجعة","Needs review")+'</button><button class="primary" data-d-rate="1">'+text("أجبت بشكل جيد","Answered well")+'</button></div>':'<button class="primary" data-d-reveal>'+text("أظهر الإجابة","Reveal answer")+'</button>')+'<div class="actions"><button class="secondary" data-d-step="-1" '+(defendIndex===0?"disabled":"")+'>'+text("السابق","Previous")+'</button><button class="secondary" data-d-step="1" '+(defendIndex===defendMock.length-1?"disabled":"")+'>'+text("التالي","Next")+'</button><button class="plain" data-d-new>'+text("أسئلة جديدة","New round")+'</button></div></div>'+(finished?'<div class="callout good"><h3>'+text("أنهيتِ الجولة","Round complete")+' · '+good+'/'+rated+'</h3>'+pair("هذا تقييم ذاتي وليس تصحيحًا تلقائيًا. راجعي الفخاخ في الإجابات التي لم تتقنيها.","This is self-assessment, not automatic grading. Revisit the traps on questions you could not answer.")+'</div>':'');
}
function dEvidence(){
 return dVersions()+dChart()+'<div class="callout warn">'+pair("كل الجداول التالية من UNSW_NB15_Final_Aligned.docx؛ التقرير يقرّب بعض القيم. عمود Weighted هو إعداد 16 خاصية، وليس Joint PSO المنفصل. الأرقام المشابهة لا تجعل التجربتين متطابقتين.","The following tables come from UNSW_NB15_Final_Aligned.docx; some values are rounded. Weighted is the 16-feature configuration, not the separate Joint PSO run.")+'</div>'+defenseTables.map((_,i)=>dTable(i)).join("")+'<details class="d-exhibit"><summary>'+text("الملحق: تشغيل Joint PSO المنفصل من سجل المحادثة","Supplement: separate Joint PSO run from supplied logs")+'</summary>'+scenarioChart()+'</details>';
}
function defensePage(){
 const mastered=defenseQuestions.filter(q=>defendMaster[q.key]).length;
 return '<div class="defense-page">'+titlePanel("مختبر المناقشة النهائية","Final report defense studio","الملفات المعتمدة هي المرجع الأول: مراجعة دقيقة للشرح والنتائج، أسئلة الدكتور المحتملة، فخاخ المناقشة والحسابات. كل جزء مرتبط بموضعه في التقرير والنوتبوك.","The approved files are the primary reference: detailed explanations, likely examiner questions, traps, and calculations. Every topic links to its report section and notebook cells.")+'<div class="d-source"><div><span class="d-tag">'+text("المرجع المعتمد","Approved evidence")+'</span><p dir="ltr">UNSW_NB15_Final_Aligned.docx<br>Project_aligned_latest_work(1).ipynb</p></div><div class="source-note">'+pair("أرقام الجداول من التقرير المرفق، التفاصيل من النوتبوك المتوافق. ملحق Joint PSO منفصل وليس بديلًا رسميًا. لا ننشر الملفات الأصلية أو أرقام الطلاب.","Tables follow the supplied report and details follow the aligned notebook. Joint PSO is supplementary, not a replacement. Original private files and student IDs are not published.")+'</div></div><div class="stats d-stats">'+dStat(defenseSections.length,"موضوعًا رئيسيًا","Core topics")+dStat(defenseQuestions.length,"سؤال مناقشة","Oral questions")+dStat("0.7321","أفضل F1 تاريخي (الخمسة)","Best canonical historical F1")+dStat(mastered+"/"+defenseQuestions.length,"سؤال متقن","Mastered questions")+'</div>'+dMiniNav()+'<div id="d-view">'+(defendTab==="study"?dStudy():defendTab==="qa"?dQA():defendTab==="mock"?dMock():dEvidence())+'</div></div>';
}
function dUpdateMaster(){
 const el=document.getElementById("d-mastery");if(!el)return;
 const count=defenseQuestions.filter(q=>defendMaster[q.key]).length;
 el.innerHTML='<div class="progress"><i style="width:'+count/defenseQuestions.length*100+'%"></i></div><p>'+count+' / '+defenseQuestions.length+' '+text("متقنة","mastered")+'</p>';
}
function dRefresh({scroll=true}={}){
 const content=document.getElementById("content");
 if(!content||!content.querySelector(".defense-page"))return;
 content.innerHTML=defensePage(); dUpdateMaster();
 if(scroll)document.querySelector(".d-tabs")?.scrollIntoView({block:"start",behavior:"smooth"});
}
function dSaveMaster(){try{localStorage.setItem("opstudy:defenseMaster",JSON.stringify(defendMaster))}catch{}}
document.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b||!b.closest(".defense-page"))return;
 if(b.dataset.dTab){defendTab=b.dataset.dTab;dRefresh();return}
 if(b.dataset.dTopic){defendTopic=b.dataset.dTopic;defendTerm="";defendTab="qa";dRefresh();return}
 if(b.dataset.dMark){const k=b.dataset.dMark;defendMaster[k]=!defendMaster[k];dSaveMaster();b.setAttribute("aria-pressed",String(Boolean(defendMaster[k])));b.textContent=text(defendMaster[k]?"✓ أتقنتها — إلغاء":"علّمي كمتقنة",defendMaster[k]?"✓ Mastered — undo":"Mark mastered");dUpdateMaster();return}
 if("dReveal" in b.dataset){defendShown=true;dRefresh({scroll:false});return}
 if("dRate" in b.dataset){let q=defendMock[defendIndex];let good=b.dataset.dRate==="1";defendRatings[q.key]=good;defendMaster[q.key]=good;dSaveMaster();defendIndex=Math.min(defendIndex+1,defendMock.length-1);defendShown=false;dRefresh({scroll:false});return}
 if(b.dataset.dStep){defendIndex=Math.min(defendMock.length-1,Math.max(0,defendIndex+Number(b.dataset.dStep)));defendShown=false;dRefresh({scroll:false});return}
 if("dNew" in b.dataset){dStartMock();dRefresh({scroll:false});return}
});
document.addEventListener("change",e=>{
 if(e.target.id==="d-topic"){defendTopic=e.target.value;document.getElementById("d-q-list").innerHTML=dQList();dUpdateMaster()}
 if(e.target.id==="d-scenario"){defendScenario=e.target.value;let t=defenseTables[7];document.getElementById("d-perclass-table").innerHTML=table({headers:t.headers,rows:t.rows.filter(r=>r[0]===defendScenario)})}
});
document.addEventListener("input",e=>{if(e.target.id==="d-query"){defendTerm=e.target.value;document.getElementById("d-q-list").innerHTML=dQList();dUpdateMaster()}});
