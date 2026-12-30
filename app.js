{
// 다은 블로그. 글은 data.json, 주인만 #admin 에서 열쇠를 넣고 글을 쓴다.
const $=i=>document.getElementById(i);
let DATA={line:'',about:'',posts:[],covers:{}};
const KIND={daily:'Daily',thoughts:'Thoughts',career:'Career'},KO={daily:'일상',thoughts:'생각',career:'커리어'};
const esc=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
// 처음부터 있던 사진은 맨 바깥에, 글쓰기로 올린 사진(p-)은 photos/ 에 있다
const at=n=>(/^p-/.test(n)?'photos/':'')+n;
const files={};// 아직 올리지 않은 사진: 이름 -> data URL
const blob=n=>!/^[\w-]+\.jpg$/.test(n||'')?'':files[n]||at(n);
const day=d=>String(d).split('-').join('. ');
const sorted=()=>[...DATA.posts].sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:0);
const pos=p=>p.pos?` style="object-position:${+p.pos[0]}% ${+p.pos[1]}%"`:'';
const pic=p=>blob(p.img)?`<picture>${blob(p.wide)?`<source media="(max-width:759px)" srcset="${blob(p.wide)}">`:''}<img src="${blob(p.img)}" alt="${esc(p.alt)}"${pos(p)}${p.tall?' class="tall"':''}></picture>`:'';
const paras=t=>String(t||'').split(/\n\s*\n/).map(x=>x.trim()).filter(Boolean);
const PHOTO=/^\[사진:([\w-]+\.jpg)\]$/;
const text=t=>paras(t).map(x=>{const m=x.match(PHOTO);return m?`<figure><img src="${blob(m[1])}" alt=""></figure>`:`<p>${esc(x)}</p>`}).join('');
let owner=false,timer;
const say=(t,ms=6000)=>{clearTimeout(timer);$('say').textContent=t;$('say').hidden=!t;if(ms)timer=setTimeout(()=>$('say').hidden=true,ms)};
const mem={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}}};

const show=()=>{
const h=location.hash.slice(1),L=sorted(),i=L.findIndex(p=>p.id===h),p=L[i],k=KIND[h]?h:'';
$('hero').hidden=$('posts').hidden=!!(p||k);$('bar').hidden=!(p||k);$('read').hidden=!p;$('room').hidden=!k;
document.title=p?p.title:k?KIND[k]+', Daeun':'Daeun';
$('line').textContent=DATA.line;$('me').textContent=DATA.about;
$('foot').textContent=DATA.posts.some(x=>x.sample)?'예시 글이 포함되어 있습니다.':'Daeun';
$('own').innerHTML=$('own3').innerHTML=owner?'<button type="button" class="on" data-do="new">글쓰기</button>':'';
$('own2').innerHTML=owner?'<button type="button" data-do="site">소개 수정</button><button type="button" data-do="out">이 브라우저에서 열쇠 지우기</button>':'';
if(p){const S=L.filter(x=>x.kind===p.kind),j=S.indexOf(p),a=S[j-1],b=S[j+1];
$('read').innerHTML=`${pic(p)}<div class="txt"><p class="meta e"><a href="#${esc(p.kind)}">${KIND[p.kind]||''}</a>, ${esc(day(p.date))}</p><h1>${esc(p.title)}</h1>${text(p.text)}${owner?`<div class="own" style="margin-top:40px"><button type="button" data-do="edit" data-id="${esc(p.id)}">이 글 수정</button></div>`:''}<div class="ends">${b?`<a href="#${esc(b.id)}">이전 글: ${esc(b.title)}</a>`:''}${a?`<a href="#${esc(a.id)}">다음 글: ${esc(a.title)}</a>`:''}<a href="#${esc(p.kind)}">${KO[p.kind]||''} 글 목록</a></div></div>`;
return p}
if(k){$('name').textContent=KIND[k];
$('tabs').innerHTML=Object.entries(KIND).map(([v,t])=>`<a href="#${v}"${v===k?' aria-current="true"':''}>${t}</a>`).join('');
$('rows').innerHTML=L.filter(p=>p.kind===k).map(p=>`<a href="#${esc(p.id)}"${blob(p.img)?' class="has"':''}><div><span class="e">${esc(day(p.date))}</span><h2>${esc(p.title)}</h2><p class="cut">${esc(paras(p.text).filter(x=>!PHOTO.test(x)).join(' ').slice(0,200))}</p></div>${pic(p)}</a>`).join('')||'<p>아직 글이 없습니다.</p>';return k}
// 첫 화면: 카테고리 세 개와 사진은 고정. 글은 카테고리를 눌러서 본다.
$('list').innerHTML=Object.keys(KIND).map(v=>`<a href="#${v}">${pic(DATA.covers[v]||{})}<span class="e">${KIND[v]}</span><h2>${KO[v]}</h2></a>`).join('')};
const go=()=>{const p=show(),h=location.hash.slice(1);if(p||h==='top')scrollTo(0,0);else if(h==='posts')$('posts').scrollIntoView();else if(h==='about')$('about').scrollIntoView()};

// 사진: 크기를 줄이고 흑백으로 바꾼 뒤 새로 저장한다. 새 파일이라 촬영 위치 정보가 남지 않는다.
const toGray=async file=>{
const url=URL.createObjectURL(file),im=new Image();
try{im.src=url;await im.decode()}catch{throw Error(/hei[cf]/i.test(file.type+file.name)?'이 브라우저는 아이폰 HEIC 사진을 열지 못해요. Safari에서 올리거나, JPG로 바꿔서 올려 주세요.':'이 파일은 사진으로 열 수 없어요. JPG나 PNG 사진을 골라 주세요.')}finally{setTimeout(()=>URL.revokeObjectURL(url),1000)}
const s=Math.min(1,2000/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');
c.width=Math.round(im.naturalWidth*s);c.height=Math.round(im.naturalHeight*s);
const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
const d=x.getImageData(0,0,c.width,c.height),a=d.data,n=a.length/4,H=new Uint32Array(256);
for(let i=0;i<a.length;i+=4)H[a[i]=Math.round(.3*a[i]+.55*a[i+1]+.15*a[i+2])]++;
let lo=0,hi=255,q=0;while(lo<254&&(q+=H[lo])<n*.003)lo++;q=0;while(hi>lo+1&&(q+=H[hi])<n*.003)hi--;
if(hi-lo<60){lo=0;hi=255}
for(let i=0;i<a.length;i+=4){const v=((a[i]-lo)/(hi-lo)-.5)*1.08*255+127.5;a[i]=a[i+1]=a[i+2]=v}
x.putImageData(d,0,0);
const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.86));if(!b)throw Error('사진을 바꾸지 못했어요. 다른 사진으로 해 보세요.');
return{blob:b,tall:c.height>c.width}};
const upload=async file=>{
say('사진을 흑백으로 바꾸는 중이에요…',0);
const g=await toGray(file),name='p-'+Date.now().toString(36)+'.jpg';
files[name]=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(g.blob)});
mem.set(PICS,files);say('사진을 넣었어요. 글을 올릴 때 함께 저장돼요.',2500);return{id:name,tall:g.tall}};

// GitHub 저장소에 저장한다. 글과 사진을 한 번에 묶어 올린다.
const KEY='daeun-key',PICS='daeun-pics';let key=mem.get(KEY);
const where=()=>{const h=location.hostname.split('.'),p=location.pathname.split('/')[1];const m=document.querySelector('meta[name=repo]');
if(m)return m.content;return h.slice(1).join('.')==='github.io'?h[0]+'/'+(p&&!/\.html$/.test(p)?p:h[0]+'.github.io'):''};
const REPO=where();
const api=async(path,method='GET',body,raw)=>{let r;
try{r=await fetch('https://api.github.com/repos/'+REPO+path,{method,cache:'no-store',headers:{Authorization:'Bearer '+key,Accept:raw?'application/vnd.github.raw+json':'application/vnd.github+json'},body:body&&JSON.stringify(body)})}
catch{throw Error('GitHub에 연결하지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.')}
if(!r.ok){const e=Error(r.status===401?'열쇠가 맞지 않거나 기간이 끝났어요. 주소 끝에 #admin을 붙여 새 열쇠를 넣어 주세요.':r.status===403||r.status===404?'이 열쇠로는 저장할 수 없어요. 열쇠를 만들 때 블로그 저장소를 골랐는지, Contents를 Read and write로 했는지 확인해 주세요.':'GitHub가 저장을 받지 못했어요('+r.status+'). 잠시 뒤 다시 눌러 주세요.');e.status=r.status;throw e}
return raw?r.text():r.json()};
const used=d=>{const s=new Set();for(const p of[...d.posts,...Object.values(d.covers||{})]){for(const n of[p.img,p.wide])if(n)s.add(n);for(const m of String(p.text||'').matchAll(/\[사진:([\w-]+\.jpg)\]/g))s.add(m[1])}return s};
let branch='';
const latest=async()=>{branch=branch||(await api('')).default_branch;
const head=(await api('/git/ref/heads/'+branch)).object.sha;
return{head,data:JSON.parse(await api('/contents/data.json?ref='+head,'GET',null,true))}};
const save=async(change,note)=>{
say('저장하는 중이에요…',0);
for(let turn=0;;turn++){
const{head,data}=await latest(),before=used(data);change(data);const after=used(data);
const tree=[{path:'data.json',mode:'100644',type:'blob',content:JSON.stringify(data,null,1)}];
for(const n of after)if(!before.has(n)&&files[n])tree.push({path:at(n),mode:'100644',type:'blob',sha:(await api('/git/blobs','POST',{content:files[n].split(',')[1],encoding:'base64'})).sha});
for(const n of before)if(!after.has(n))tree.push({path:at(n),mode:'100644',type:'blob',sha:null});
const base=(await api('/git/commits/'+head)).tree.sha;
const t=await api('/git/trees','POST',{base_tree:base,tree});
const c=await api('/git/commits','POST',{message:note,tree:t.sha,parents:[head]});
try{await api('/git/refs/heads/'+branch,'PATCH',{sha:c.sha})}
catch(e){if((e.status===422||e.status===409)&&turn<2)continue;throw e}
DATA=data;mem.set(PICS,null);return}};

const DRAFT='daeun-draft';let cur=null,busy=false;
const today=()=>{const d=new Date();return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const keep=()=>cur&&!cur.login&&mem.set(DRAFT,{...cur,open:true});
const close=()=>{$('edit').hidden=true;$('edit').innerHTML='';document.body.style.overflow='';cur=null};
const bar=(t,b)=>`<div class="bar"><b>${t}</b><button type="button" data-do="cancel">닫기</button><button type="submit" class="on" id="ok">${b}</button></div>`;
const photo=()=>{$('f-pic').innerHTML=blob(cur.img)?`<div class="crop" data-do="point"><img src="${blob(cur.img)}" alt="고른 사진"${pos(cur)}></div><small>목록에서는 이렇게 잘려 보여요. 꼭 보여야 하는 부분을 누르면 그곳을 중심으로 맞춰집니다.</small><div class="own" style="margin-top:10px"><button type="button" data-do="pick">다른 사진</button><button type="button" data-do="nopic">사진 빼기</button></div>`:`<div class="drop" id="drop"><div><button type="button" data-do="pick">사진 고르기</button><small>사진을 여기로 끌어다 놓아도 돼요. 자동으로 흑백이 되고 촬영 위치 정보는 지워집니다.</small></div></div>`};
const open=c=>{cur=c;document.body.style.overflow='hidden';$('edit').hidden=false;
if(c.login){$('edit').innerHTML=`<form>${bar('주인 확인','열기')}<div><label for="f-key">열쇠</label><input id="f-key" type="password" autocomplete="off" spellcheck="false"><small>GitHub에서 만든 열쇠를 붙여 넣으세요. 이 브라우저에만 보관되고, 블로그를 고칠 때 GitHub로만 보내요. 혼자 쓰는 컴퓨터에서만 넣어 주세요.</small></div><div><label>열쇠가 없다면</label><ol><li><a target="_blank" rel="noopener" href="https://github.com/settings/personal-access-tokens/new?name=Daeun+blog&contents=write&expires_in=none">GitHub 열쇠 만들기</a>를 여세요.</li><li>Repository access에서 Only select repositories를 고르고 ${esc(REPO||'블로그 저장소')}만 선택하세요.</li><li>Permissions에 Contents가 Read and write인지 확인하고 Generate token을 누르세요.</li><li>github_pat_ 으로 시작하는 글자를 복사해 위에 붙여 넣으세요.</li></ol></div></form>`}
else if(c.site){$('edit').innerHTML=`<form>${bar('소개 수정','저장')}<div><label for="f-line">첫 화면의 한 줄</label><input id="f-line" maxlength="80" value="${esc(c.line)}"></div><div><label for="f-about">About에 보일 소개</label><textarea id="f-about" style="min-height:180px">${esc(c.about)}</textarea></div></form>`}
else{$('edit').innerHTML=`<form>${bar(c.isNew?'새 글':'글 수정',c.isNew?'올리기':'저장')}
<fieldset><legend>분류</legend><div class="own">${Object.keys(KO).map(k=>`<button type="button" data-do="kind" data-k="${k}" aria-pressed="${k===c.kind}">${KO[k]}</button>`).join('')}</div></fieldset>
<div><label for="f-title">제목</label><input id="f-title" maxlength="120" value="${esc(c.title)}"></div>
<div><label for="f-file">대표 사진</label><input type="file" id="f-file" accept="image/*,.heic,.heif"><div id="f-pic"></div></div>
<div><label for="f-text">내용</label><textarea id="f-text">${esc(c.text)}</textarea><small>한 줄을 비우면 문단이 나뉘어요. 쓰는 동안 이 브라우저에 자동으로 보관됩니다.</small><div class="own" style="margin-top:10px"><button type="button" data-do="inpic">글 사이에 사진 넣기</button></div><input type="file" id="f-file2" accept="image/*,.heic,.heif" aria-label="글 사이에 넣을 사진"></div>
<div><label for="f-date">날짜</label><input type="date" id="f-date" value="${esc(c.date)}"></div>
${c.isNew?'':'<div class="own"><button type="button" data-do="del">이 글 삭제</button></div>'}</form>`;photo()}
$('edit').scrollTop=0;keep()};
const fresh=()=>({isNew:true,id:'post-'+Date.now().toString(36),kind:KIND[location.hash.slice(1)]?location.hash.slice(1):'daily',title:'',text:'',date:today()});
const waiting=()=>{const d=mem.get(DRAFT);if(!d)return null;
Object.assign(files,mem.get(PICS)||{});
// 보관하지 못한 새 사진은 다시 골라야 한다
const has=used(DATA),lost=n=>n&&!files[n]&&!has.has(n);if(lost(d.img))for(const k of['img','wide','tall','pos','alt'])delete d[k];
if(d.text)d.text=d.text.replace(/\[사진:([\w-]+\.jpg)\]/g,(m,n)=>lost(n)?'':m);
return d};
const start=c=>{const d=waiting();if(d&&!!d.site===!!c.site&&(d.isNew?c.isNew:d.id===c.id)){open(d);say('쓰던 내용을 이어서 열었어요.',4000)}else open(c)};
const run=async f=>{if(busy)return;busy=true;const ok=$('ok');if(ok)ok.disabled=true;try{await f()}catch(e){say(e.message||'문제가 생겼어요. 다시 해 주세요.',9000)}finally{busy=false;if($('ok'))$('ok').disabled=false}};

$('edit').addEventListener('input',e=>{const m={'f-title':'title','f-text':'text','f-date':'date','f-line':'line','f-about':'about'}[e.target.id];if(m&&cur){cur[m]=e.target.value;keep()}});
$('edit').addEventListener('change',e=>{const t=e.target,f=t.files&&t.files[0];if(!f)return;t.value='';const mine=cur;
run(async()=>{const r=await upload(f);if(cur!==mine)return;
if(t.id==='f-file'){Object.assign(cur,{img:r.id,tall:r.tall,pos:null,wide:null,alt:''});photo()}
else{const a=$('f-text'),i=a.selectionEnd,h=a.value.slice(0,i).trimEnd(),z=a.value.slice(i).trimStart();a.value=cur.text=(h?h+'\n\n':'')+`[사진:${r.id}]`+'\n\n'+z}
keep()})});
$('edit').addEventListener('dragover',e=>{e.preventDefault();$('drop')?.classList.add('over')});
$('edit').addEventListener('dragleave',()=>$('drop')?.classList.remove('over'));
$('edit').addEventListener('drop',e=>{e.preventDefault();$('drop')?.classList.remove('over');const f=e.dataTransfer.files[0];if(!f||!cur||cur.site)return;const mine=cur;run(async()=>{const r=await upload(f);if(cur!==mine)return;Object.assign(cur,{img:r.id,tall:r.tall,pos:null,wide:null,alt:''});photo();keep()})});
$('edit').addEventListener('submit',e=>{e.preventDefault();run(async()=>{
const c=cur;
if(c.login){key=$('f-key').value.trim();if(!key)throw Error('열쇠를 붙여 넣어 주세요.');if(!REPO)throw Error('이 주소에서는 블로그 저장소를 찾을 수 없어요.');
try{const r=await api('');if(!(r.permissions&&r.permissions.push))throw Error('이 열쇠로는 글을 올릴 수 없어요. 블로그 저장소를 골랐는지, Contents가 Read and write인지 확인해 주세요.');branch=r.default_branch;DATA=(await latest()).data}catch(e){key=null;throw e}
mem.set(KEY,key);owner=true;close();jump('posts');say('열렸어요. 이제 이 브라우저에서는 글쓰기 버튼이 보여요.');return}
if(c.site){await save(d=>{d.line=c.line.trim();d.about=c.about.trim()},'소개 수정');mem.set(DRAFT,null);close();show();say('저장했어요. 방문자에게는 몇 분 뒤에 보여요.');return}
if(!c.title.trim()){$('f-title').focus();throw Error('제목을 적어 주세요.')}
if(!c.text.trim()&&!c.img){$('f-text').focus();throw Error('내용을 적거나 사진을 넣어 주세요.')}
const p={id:c.id,kind:c.kind,date:c.date||today(),title:c.title.trim(),text:c.text.trim()};
for(const k of['img','wide','tall','pos','alt'])if(c[k])p[k]=c[k];
await save(d=>{const i=d.posts.findIndex(x=>x.id===p.id);i<0?d.posts.unshift(p):d.posts[i]=p},(c.isNew?'새 글: ':'글 수정: ')+p.title);
mem.set(DRAFT,null);close();jump(p.id);say('올렸어요. 방문자에게는 몇 분 뒤에 보여요.')})});
const jump=h=>{try{history.replaceState(null,'','#'+h)}catch{}go()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(!b||!(owner||cur&&cur.login))return;const d=b.dataset.do;
if(busy&&d!=='cancel')return;
if(d==='new')start(fresh());
else if(d==='edit'){const p=DATA.posts.find(x=>x.id===b.dataset.id);if(p){const{sample,...c}=JSON.parse(JSON.stringify(p));start(c)}}
else if(d==='site')start({site:true,id:'site',line:DATA.line,about:DATA.about});
else if(d==='out'){if(b.dataset.sure){key=null;mem.set(KEY,null);owner=false;show();say('이 브라우저에서 열쇠를 지웠어요.')}else{b.dataset.sure=1;b.textContent='정말 지울까요? 한 번 더 누르세요'}}
else if(d==='cancel'){if(busy)return;const c=cur;if(c.login){close();jump('top');return}const o=DATA.posts.find(x=>x.id===c.id);
const same=c.site?c.line===DATA.line&&c.about===DATA.about:c.isNew?!c.title&&!c.text&&!c.img:o&&o.title===c.title&&o.text===c.text&&o.img===c.img&&o.kind===c.kind&&o.date===c.date&&String(o.pos)===String(c.pos);
mem.set(DRAFT,same?null:{...c,open:false});close();if(!same)say('쓰던 내용은 이 브라우저에 보관했어요. 다시 열면 이어서 쓸 수 있어요.')}
else if(d==='kind'){cur.kind=b.dataset.k;for(const x of $('edit').querySelectorAll('[data-k]'))x.setAttribute('aria-pressed',x===b);keep()}
else if(d==='pick')$('f-file').click();else if(d==='inpic')$('f-file2').click();
else if(d==='nopic'){for(const k of['img','wide','tall','pos','alt'])delete cur[k];photo();keep()}
else if(d==='point'){const im=b.querySelector('img'),r=b.getBoundingClientRect(),W=im.naturalWidth,H=im.naturalHeight,s=Math.max(r.width/W,r.height/H),q=cur.pos||[50,50];
const f=(c,size,full,o)=>{const over=full*s-size;if(over<1)return o;const at=over*o/100+c;return Math.round(Math.min(100,Math.max(0,(at-size/2)/over*100)))};
cur.pos=[f(e.clientX-r.left,r.width,W,q[0]),f(e.clientY-r.top,r.height,H,q[1])];cur.wide=null;photo();keep()}
else if(d==='del'){if(b.dataset.sure){const c=cur;run(async()=>{await save(d=>{d.posts=d.posts.filter(x=>x.id!==c.id)},'글 삭제');mem.set(DRAFT,null);close();jump(c.kind);say('삭제했어요. 방문자에게는 몇 분 뒤에 사라져요.')})}
else{b.dataset.sure=1;b.classList.add('on');b.textContent='정말 삭제할까요? 한 번 더 누르면 지워져요'}}});
addEventListener('keydown',e=>{if(e.key==='Escape'&&cur&&!busy)$('edit').querySelector('[data-do=cancel]').click()});
// 방금 올린 사진은 사이트에 반영되기 전이라 저장소에서 바로 가져온다
document.addEventListener('error',e=>{const t=e.target,m=t.tagName==='IMG'&&owner&&!t.dataset.r&&(t.getAttribute('src')||'').match(/^photos\/[\w-]+\.jpg$/);if(m){t.dataset.r=1;t.src='https://raw.githubusercontent.com/'+REPO+'/'+branch+'/'+m[0]}},true);
const enter=()=>{if(location.hash==='#admin'&&!owner&&!cur)open({login:true});else go()};
addEventListener('hashchange',enter);
(async()=>{
try{if(key&&REPO){DATA=(await latest()).data;owner=true}}catch(e){say(e.message,9000)}
if(!owner)try{const r=await fetch('data.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw 0;DATA=await r.json()}catch{say('글을 불러오지 못했어요. 새로고침해 주세요.',0)}
enter();
if(owner){const d=waiting();if(d&&d.open){open(d);say('쓰던 내용을 이어서 열었어요.',4000)}}})();
}
