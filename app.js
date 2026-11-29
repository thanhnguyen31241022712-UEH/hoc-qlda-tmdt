const course=window.COURSE;
const app=document.querySelector('#app');
document.querySelector('#subject').textContent=course.title;
document.title=course.title;
let progress={};
const storageKey='qt-study:'+location.pathname+':'+course.title;
try{progress=JSON.parse(localStorage.getItem(storageKey)||'{}')||{}}catch{}
let timer;
const bookmarkKey=storageKey+':bookmarks';
let bookmarks=[];try{bookmarks=JSON.parse(localStorage.getItem(bookmarkKey)||'[]')}catch{}
const questions=course.chapters.flatMap(c=>c.questions||[]);
function el(tag,text,cls){const item=document.createElement(tag);if(text)item.textContent=text;if(cls)item.className=cls;return item}
function button(label,action,cls='btn'){const b=el('button',label,cls);b.onclick=action;return b}
function page(title){clearInterval(timer);app.replaceChildren(el('h1',title,'page-title'));window.scrollTo(0,0)}
function shuffled(a){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function home(){
 page('Không gian ôn tập');
 const intro=el('section',null,'hero');
 intro.append(el('div','HỌC CÓ LỘ TRÌNH · ÔN CÓ TRỌNG TÂM','eyebrow'),el('h1','Mỗi ngày một chút, tự tin hơn khi đi thi.'),el('p','Học kiến thức nền, làm bài theo chương và luyện lại những câu bạn chưa vững.'),button('Khám phá các chương',()=>document.querySelector('#chapters').scrollIntoView({behavior:'smooth'})));
 app.append(intro);
 const stats=el('div',null,'stats');
 for(const [n,label] of [[course.chapters.length,'chương và chủ đề'],[questions.length,'câu luyện tập'],[Object.keys(progress).length,'câu đã trả lời'],[Object.values(progress).filter(x=>x==='wrong').length,'câu cần ôn lại']]){
  const stat=el('div',null,'stat');stat.append(el('b',String(n)),el('span',label));stats.append(stat);
 }
 app.append(stats);
 const actions=el('div',null,'actions');
 actions.append(button('Ôn các câu từng làm sai',()=>quiz(questions.filter(q=>progress[q.id]==='wrong')),'btn outline'));
 actions.append(button('Sao lưu tiến độ',()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(progress)],{type:'application/json'}));a.download='tien-do-qlda.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)},'btn outline'));
 actions.append(button('Khôi phục tiến độ',()=>{const input=document.createElement('input');input.type='file';input.accept='.json,application/json';input.onchange=async()=>{try{const data=JSON.parse(await input.files[0].text());if(!data||Array.isArray(data)||typeof data!=='object'||Object.values(data).some(x=>!['wrong','correct'].includes(x)))throw Error();progress=data;localStorage.setItem(storageKey,JSON.stringify(progress));home()}catch{alert('Tệp tiến độ không hợp lệ.')}};input.click()},'btn outline'));
 actions.append(button('Câu đã đánh dấu',()=>quiz(questions.filter(q=>bookmarks.includes(q.id))),'btn outline'));
 actions.append(button('Tra cứu kiến thức',searchCourse,'btn outline'));
 app.append(actions);
 const section=el('div',null,'section-head');section.id='chapters';const heading=el('div');heading.append(el('h2','Bắt đầu từ một chương'),el('p','Đọc theo chủ đề, sau đó luyện tập ngay.'));section.append(heading);app.append(section);
 const cards=el('div',null,'grid');
 course.chapters.forEach((chapter,i)=>{
  const card=button('',()=>openChapter(chapter),'card chapter');
  card.append(el('div',['◈','⌘','◫','✦','▧','⬡','⌁','✳'][i%8],'icon'),el('div','CHƯƠNG '+String(i+1).padStart(2,'0'),'tag'),el('h3',chapter.title),el('p',chapter.objectives?.[0]||''));
  const bottom=el('div',null,'card-bottom');bottom.append(el('span',(chapter.units?.length||0)+' mục · '+(chapter.questions?.length||0)+' câu'),el('b','Vào học'));card.append(bottom);cards.append(card);
 });
 app.append(cards);
}function searchCourse(){
 page('Tra cứu kiến thức');
 const input=el('input',null,'search');input.placeholder='Tìm từ khóa, ví dụ: PERT, Scrum, RACI…';input.setAttribute('aria-label','Tìm nội dung');
 const results=el('div');app.append(input,results);
 function update(){
  results.replaceChildren();const term=input.value.trim().toLocaleLowerCase('vi');if(!term){results.append(el('p','Nhập từ khóa để tìm trong bài học và câu hỏi.','muted'));return}
  for(const c of course.chapters){
   const hits=c.units.flatMap(u=>u.sections.map(x=>({...x,unit:u.title}))).filter(x=>(x.heading+' '+x.text).toLocaleLowerCase('vi').includes(term));
   const qs=c.questions.filter(q=>(q.question+' '+q.explain).toLocaleLowerCase('vi').includes(term));
   if(!hits.length&&!qs.length)continue;
   const card=el('section',null,'card');card.append(el('h3',c.title));
   hits.forEach(x=>{const d=el('div',null,'search-hit');d.append(el('strong',x.unit+' · '+x.heading),el('p',x.text));card.append(d)});
   if(qs.length)card.append(button('Luyện '+qs.length+' câu phù hợp',()=>quiz(qs),'btn outline'));
   card.append(button('Mở chương',()=>openChapter(c),'text-btn'));results.append(card);
  }
  if(!results.children.length)results.append(el('p','Không tìm thấy nội dung phù hợp.','muted'));
 }
 input.oninput=update;update();input.focus();
}
function openChapter(chapter){
 page(chapter.title);
 app.append(button('‹ Tất cả chương',home,'back'));
 const content=el('article',null,'card lecture');
 if(chapter.objectives?.length){content.append(el('h2','Mục tiêu'));const list=el('ul');for(const x of chapter.objectives)list.append(el('li',x));content.append(list)}
 const toc=el('nav',null,'lecture-toc');toc.setAttribute('aria-label','Mục lục chương');content.append(toc);
 for(const [i,unit] of (chapter.units||[]).entries()){
  const group=el('section',null,'lecture-unit');group.id='muc-'+(i+1);group.append(el('h3',unit.title));const jump=el('a',unit.title,'soft');jump.href='#'+group.id;toc.append(jump);
  for(const part of unit.sections||[]){const section=el('section',null,'lecture-part');section.append(el('h4',part.heading),el('p',part.text));group.append(section)}
  content.append(group);
 }
 for(const map of chapter.maps||[]){const group=el('section',null,'lecture-unit');const image=el('img',null,'visual-picture');image.src=map.src;image.alt=map.alt||map.title;group.append(el('h3',map.title),image,el('p',map.example));content.append(group)}
 for(const file of chapter.downloads||[]){const link=el('a',file.label,'btn outline');link.href=file.href;link.download='';content.append(link)}
 if(location.protocol==="file:" && chapter.source){const original=el('a','Mở PDF bài giảng gốc','btn outline');original.href='../tai-lieu/'+encodeURIComponent(chapter.source);original.target='_blank';original.rel='noopener';content.append(original)}
 const pool=chapter.questions||[];if(pool.length){const actions=el('div',null,'actions');actions.append(button('Học theo thứ tự',()=>quiz(pool)),button('Trộn câu hỏi',()=>quiz(shuffled(pool)),'btn outline'));content.prepend(actions)}
 app.append(content);
}
function quiz(pool,minutes=0){
 if(!pool.length){page('Chưa có câu hỏi');app.append(button('Về trang chủ',home));return}
 page('Luyện tập');
 let index=0, correct=0, finished=false;
 const missed=[], deadline=Date.now()+minutes*60000;
 const card=el('section',null,'card quiz-card content');app.append(card);
 const clock=el('div');
 function finish(expired=false){
  if(finished)return;finished=true;
  if(expired)for(const q of pool.slice(index+(answered?1:0)))missed.push(q);
  page('Kết quả luyện tập');const result=el('section',null,'card content');
  result.append(el('p',correct+' / '+pool.length+' câu đúng. '+missed.length+' câu cần ôn.'));
  if(missed.length)result.append(button('Làm lại câu cần ôn',()=>quiz(missed)));
  result.append(button('Về trang chủ',home,'btn outline'));app.append(result);
 }
 let answered=false;
 function draw(){
  answered=false;
  const q=pool[index];
  const progressBar=el('div',null,'bar');const fill=el('span');fill.style.width=(100*(index+1)/pool.length)+'%';progressBar.append(fill);
  card.replaceChildren(el('div','Câu '+(index+1)+' / '+pool.length,'quiz-top'),clock,progressBar,el('h2',q.question,'question'));
  const mark=button(bookmarks.includes(q.id)?'★ Đã đánh dấu':'☆ Đánh dấu câu này',()=>{if(bookmarks.includes(q.id))bookmarks=bookmarks.filter(x=>x!==q.id);else bookmarks.push(q.id);try{localStorage.setItem(bookmarkKey,JSON.stringify(bookmarks))}catch{}mark.textContent=bookmarks.includes(q.id)?'★ Đã đánh dấu':'☆ Đánh dấu câu này'},'text-btn');card.append(mark);
  if(q.hint){const hint=el('details');hint.append(el('summary','Xem gợi ý'),el('p',q.hint));card.append(hint)}
  const options=q.options.map((value,i)=>button('ABCD'[i]+'. '+value,()=>{
   if(answered||finished)return;answered=true;
   const right='ABCD'[i]===q.answer;
   if(right)correct++;else missed.push(q);
   progress[q.id]=right?'correct':'wrong';
   try{localStorage.setItem(storageKey,JSON.stringify(progress))}catch{}
   options.forEach((b,j)=>{b.disabled=true;if('ABCD'[j]===q.answer)b.classList.add('correct')});
   if(!right)options[i].classList.add('wrong');
   const feedback=el('div',(right?'Chính xác. ':'Đáp án '+q.answer+'. ')+q.explain,'feedback');feedback.setAttribute('role','status');
   const next=button(index+1===pool.length?'Xem kết quả':'Câu tiếp theo',()=>{index++;if(index===pool.length)finish();else draw()});
   card.append(feedback,next);next.focus();
  },'option'));card.append(...options);
 }
 draw();
 if(minutes){
  const tick=()=>{const left=Math.max(0,Math.ceil((deadline-Date.now())/1000));clock.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');if(!left)finish(true)};
  timer=setInterval(tick,250);tick();
 }
}
const nav=document.querySelector('#nav');
nav.append(button('Tổng quan',home,'active'));
nav.append(button('Học theo chương',()=>{home();document.querySelector('#chapters').scrollIntoView()},''));
nav.append(button('Tra cứu',searchCourse,''));
nav.append(button('Ôn câu sai',()=>quiz(questions.filter(q=>progress[q.id]==='wrong')),''));
const exam=button('Thi thử',()=>quiz(shuffled(questions).slice(0,course.exam.count),course.exam.minutes),'');
exam.disabled=questions.length<course.exam.count;nav.append(exam);
for(const chapter of course.chapters)nav.append(button(chapter.title,()=>openChapter(chapter),''));
home();
