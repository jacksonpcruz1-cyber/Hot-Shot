
{
const $=i=>document.getElementById(i);
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,'and').replace(/[^a-z0-9]/g,'');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const FIX={"harold s chicken":"Harold's Chicken","awake ny":"Awake NY","lrg":"LRG","alexander mcqueen":"Alexander McQueen","apc":"A.P.C.","dtlr":"DTLR","jd sports":"JD Sports","g star":"G-Star","k swiss":"K-Swiss","dc":"DC","es":"éS","dvs":"DVS","kd":"KD","acg":"ACG","p 6000":"P-6000","v2k":"V2K","5 0":"5-0","50 50":"50-50","fdr":"FDR","macba":"MACBA","wtaps":"WTAPS","off white":"Off-White","sp5der":"Sp5der","carhartt wip":"Carhartt WIP","ag":"AG","levis":"Levi's","7 for all mankind":"7 For All Mankind","rag and bone":"Rag & Bone","dolce and gabbana":"Dolce & Gabbana","hermes":"Hermès","celine":"Celine","chloe":"Chloé","comme des garcons":"Comme des Garçons","a ma maniere":"A Ma Maniére","rsvp gallery":"RSVP Gallery","sneakersnstuff":"Sneakersnstuff","stockx":"StockX","goat":"GOAT","therealreal":"The RealReal","thredup":"thredUP","ebay":"eBay","air max plus":"Air Max Plus","mother in law":"Mother-in-Law","portillos chocolate cake":"Portillo's Chocolate Cake","10 deep":"10 Deep","la":"LA","hollywood high":"Hollywood High","huf":"HUF","obey":"OBEY","bape":"BAPE","assc":"ASSC","nb numeric":"NB Numeric","new balance numeric":"New Balance Numeric","nike sb":"Nike SB","the dc video":"The DC Video","baker 2g":"Baker 2G","v neck":"V-Neck","t1":"T1"};
Object.assign(FIX,{"y 3":"Y-3","pvc":"PVC","rrl":"RRL","fcrb":"FCRB","dgk":"DGK","n3b":"N-3B","x large":"X-Large","a cold wall":"A-Cold-Wall*","gore tex":"Gore-Tex","411vm":"411VM","mid90s":"Mid90s","snkrs":"SNKRS","ssense":"SSENSE","asos":"ASOS","h and m":"H&M","1stdibs":"1stDibs","2nd street":"2nd Street","3sixteen":"3sixteen","j brand":"J Brand","re done":"RE/DONE","agolde":"AGOLDE","and1":"AND1","la gear":"LA Gear","hi tec":"Hi-Tec","bvlgari":"Bvlgari","jjjjound":"JJJJound","424":"424","5boro":"5Boro","wknd":"WKND","lou malnatis":"Lou Malnati's","giordanos":"Giordano's","pequods":"Pequod's","portillos":"Portillo's","als beef":"Al's Beef","jims original":"Jim's Original","elis cheesecake":"Eli's Cheesecake","dicks":"Dick's","joes jeans":"Joe's Jeans","levis vintage clothing":"Levi's Vintage Clothing","shane oneill":"Shane O'Neill","tyler the creator":"Tyler, The Creator","dc":"DC","3rd and army":"3rd and Army","kulturforum":"Kulturforum","the end":"The End","true":"True","tods":"Tod's","ksubi":"Ksubi","lame":"Lamé","lqqk studio":"LQQK Studio","ftp":"FTP"});
const cap=s=>FIX[s]||s.replace(/\b\w/g,c=>c.toUpperCase()).replace(/\bSb\b/g,'SB').replace(/\bAj\b/g,'AJ');
const NAMES=["Miss","Basic","Fresh","Rare","Grail"],PTS=[0,10,25,50,100],SQ=["⬛","⬜","🟦","🟪","🟧"];
const PER_DAY=5,SECS=20;

/* answer bank: starter tiers 1 to 5 fold into 4 tiers */
const BANK=PROMPTS.map(p=>{const map=new Map(),list=[];(p.a+(DEEP[p.q]?','+DEEP[p.q]:'')).split(',').forEach(e=>{const [names,t]=e.split('/');const al=names.split('|');const show=cap(al[0]);if(list.some(x=>x.show===show))return;const o={show,raw:+t,tier:0};list.push(o);al.forEach(x=>{const k=norm(x);if(k&&!map.has(k))map.set(k,o)})});
 /* rarity: rank every answer from most common to rarest. Grail is always the 2 rarest, Rare is only the next 4.5% of answers,
    Basic is the answers almost everyone says, and every other real answer is Fresh. */
 const ord=list.map((_,i)=>i).sort((a,b)=>list[b].raw-list[a].raw||b-a);
 const N=list.length,nRare=Math.max(1,Math.round(N*.045));
 ord.forEach((i,r)=>{const o=list[i];o.tier=r<2?4:r<2+nRare?3:o.raw<=2?1:2});
 /* starter estimate of how many players say each answer, until real answers are counted */
 const W=[0,30,6,1,.5,.25,.2];const tot=list.reduce((s,o)=>s+W[Math.min(6,o.raw)||3],0);
 list.forEach(o=>o.pct=Math.max(.01,100*W[Math.min(6,o.raw)||3]/tot)*(o.tier===4?.5:1));
 return{q:p.q,map,list}});
function lev(a,b){/* edits between two words, a swapped pair of letters counts as one */const m=a.length,n=b.length;if(Math.abs(m-n)>3)return 9;const d=[];for(let i=0;i<=m;i++){d[i]=[i];for(let j=1;j<=n;j++)d[i][j]=i?0:j}for(let i=1;i<=m;i++)for(let j=1;j<=n;j++){const c=a[i-1]===b[j-1]?0:1;d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+c);if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}return d[m][n]}
function judge(pi,raw){const k=norm(raw);if(!k)return null;const m=BANK[pi].map;if(m.has(k))return m.get(k);
 /* close spellings */
 const lim=k.length>=12?3:k.length>=7?2:k.length>=4?1:0;if(lim){let best=null,bd=9;for(const [key,v] of m){const d=lev(k,key);if(d<bd){bd=d;best=v}}if(bd<=lim)return best}
 /* answer said inside a longer phrase, like "the supreme brand" */
 let hit=null,hl=0;for(const [key,v] of m){if(key.length>=4&&k.includes(key)&&key.length>hl){hit=v;hl=key.length}}if(hit)return hit;
 /* start of a longer answer, like "cactus plant" */
 if(k.length>=5){const s=[...new Set([...m].filter(([key])=>key.startsWith(k)).map(([,v])=>v))];if(s.length===1)return s[0]}
 return null}

/* daily set: same five for everyone, by Pacific date */
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
/* the first 34 prompts are shuffled once. Prompts added later go to the end in the order they were added, so days already scheduled never change */
const BASE=34;const R=mulberry(20261219);const ORDER=BANK.map((_,i)=>i).slice(0,BASE);for(let i=ORDER.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[ORDER[i],ORDER[j]]=[ORDER[j],ORDER[i]]}for(let i=BASE;i<BANK.length;i++)ORDER.push(i);
function chiDate(d=new Date()){return new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles'}).format(d)}
function dayNum(){const [y,m,d]=chiDate().split('-').map(Number);return Math.max(1,Math.round((Date.UTC(y,m-1,d)-Date.UTC(2026,11,19))/864e5)+1)}
function dailyList(n){return Array.from({length:PER_DAY},(_,i)=>ORDER[((n-1)*PER_DAY+i)%ORDER.length])}

/* saved progress, this browser only */
function load(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
let DAYS=load('dc_days',{});

let G=null,timer=null;
function show(id){['home','play','done'].forEach(s=>$(s).hidden=s!==id);window.scrollTo(0,0)}

function stats(){
 const done=Object.keys(DAYS).filter(k=>DAYS[k].done).map(Number).sort((a,b)=>a-b);
 const n=dayNum();let streak=0;for(let d=DAYS[n]?.done?n:n-1;DAYS[d]?.done;d--)streak++;
 let bestS=0,run=0,prev=null;for(const d of done){run=prev===d-1?run+1:1;bestS=Math.max(bestS,run);prev=d}
 const avg=done.length?Math.round(done.reduce((s,d)=>s+DAYS[d].tiers.reduce((a,t)=>a+PTS[t],0),0)/done.length):0;
 return{played:done.length,streak,bestS,avg}
}
function home(){
 clearInterval(timer);const s=stats(),n=dayNum();
 $('stats').innerHTML=[["Played",s.played],["Streak",s.streak],["Best streak",s.bestS],["Avg score",s.avg]].map(([l,v])=>`<div><b>${v}</b>${l}</div>`).join('');
 $('dailyBtn').textContent=DAYS[n]?.done?`Today's results.`:DAYS[n]?.tiers?.length?`Finish today's five.`:`Play today's five.`;
 $('topR').textContent=`Daily #${n}`;show('home');
}

function startDaily(){
 const n=dayNum();const rec=DAYS[n]||(DAYS[n]={tiers:[],answers:[],done:false});
 if(rec.done)return doneDaily();
 G={mode:'daily',n,list:dailyList(n),i:rec.tiers.length,tiers:rec.tiers,answers:rec.answers};ask();
}
function startUnl(){
 const pool=BANK.map((_,i)=>i);for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
 G={mode:'unl',list:pool.slice(0,PER_DAY),i:0,tiers:[],answers:[],score:0};ask();
}
function bar(){
 if(G.mode==='daily'){$('prog').innerHTML=G.list.map((_,i)=>`<i class="${i<G.tiers.length?'t'+G.tiers[i]:i===G.i?'now':''}"></i>`).join('');$('lives').innerHTML='';$('qNum').textContent=`Daily #${G.n} · Prompt ${G.i+1} of ${PER_DAY}`}
 else{$('prog').innerHTML=G.list.map((_,i)=>`<i class="${i<G.tiers.length?'t'+G.tiers[i]:i===G.i?'now':''}"></i>`).join('');$('lives').innerHTML=`<span></span><span>Score ${G.score}</span>`;$('qNum').textContent=`Unlimited · Prompt ${G.i+1} of ${PER_DAY}`}
 $('topR').textContent=G.mode==='daily'?`Daily #${G.n}`:`Unlimited`;
}
function ask(){
 if(G.mode==='unl'&&G.i>=G.list.length){G.list=G.list.concat(G.list);}
 const pi=G.list[G.i];bar();$('qText').textContent=BANK[pi].q;
 let t0=Date.now();
 if(G.mode==='daily'){const rec=DAYS[G.n];if(rec.at&&rec.atI===G.i)t0=rec.at;else{rec.at=t0;rec.atI=G.i;save('dc_days',DAYS)}}
 $('askBox').hidden=false;$('res').hidden=true;$('ansI').value='';$('ansI').disabled=false;$('tryMsg').textContent='';G.tries=0;show('play');
 setTimeout(()=>$('ansI').focus(),40);
 clearInterval(timer);G.locked=false;
 timer=setInterval(()=>{const left=SECS-(Date.now()-t0)/1000;$('tbar').style.width=Math.max(0,left/SECS*100)+'%';if(left<=0)lock('',null)},100);
}
function tryAns(raw){
 if(!G||G.locked)return;const pi=G.list[G.i],r=judge(pi,raw),k=norm(raw);
 if(!k)return;
 if(r)return lock(raw,r);
 G.tries=(G.tries||0)+1;const f=$('ansF');f.classList.remove('nope');void f.offsetWidth;f.classList.add('nope');
 $('tryMsg').innerHTML=`<b>${esc(raw.trim())}</b> isn\u2019t on the list. Keep digging. Tries: ${G.tries}`;$('ansI').value='';$('ansI').focus();
}
function lock(raw,r){
 if(!G||G.locked)return;G.locked=true;clearInterval(timer);
 const pi=G.list[G.i],B=BANK[pi],tier=r?r.tier:0;
 G.tiers.push(tier);G.answers.push(raw.trim());
 if(G.mode==='daily'){if(G.tiers.length>=PER_DAY)DAYS[G.n].done=true;save('dc_days',DAYS)}
 else{G.score+=PTS[tier]}
 const pick=(t,n)=>B.list.filter(x=>x.tier===t).sort(()=>Math.random()-.5).slice(0,n).map(x=>esc(x.show)).join(', ');
 const grails=pick(4,3),basics=pick(1,2);
 const groups=[4,3,2,1].map(t=>{const l=B.list.filter(x=>x.tier===t).map(x=>esc(x.show));return l.length?`<p><b class="c${t}">${NAMES[t]}</b> ${l.join(', ')}</p>`:''}).join('');
 const last=G.tiers.length>=PER_DAY;
 $('askBox').hidden=true;$('ansI').disabled=true;
 $('res').innerHTML=`<div class="big c${tier}">${NAMES[tier]}</div><div class="pts">${tier?`+${PTS[tier]}`:'+0'}${r?` <span class="peek">· about ${r.pct<1?r.pct.toFixed(2):Math.round(r.pct)}% of players say this</span>`:''}</div>${tier===4?`<p class="wow">${rnd(WOW1)}</p>`:''}
 <p>${r?`You said <b>${esc(raw.trim())}</b>${norm(r.show)!==norm(raw)?`, autocorrected to <b>${esc(r.show)}</b>`:''}.`:`Time ran out${G.tries?` after ${G.tries} tr${G.tries===1?'y':'ies'}`:''}.`}</p>
 ${G.mode==='unl'&&basics?`<p class="peek">Everyone says: <b>${basics}</b></p>`:''}
 ${G.mode==='unl'?`<details><summary>See every answer</summary><div class="all">${groups}</div></details>`:''}
 <button class="box on" id="nextBtn">${last?'See results':'Next prompt'}</button>`;
 $('res').hidden=false;bar();$('nextBtn').focus();
 $('nextBtn').addEventListener('click',()=>{G.i++;if(last)return G.mode==='daily'?doneDaily():doneUnl();ask()});
}

/* end of round lines, picked at random by score */
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const LINES=[
 [0,["Zero. Did you even open your eyes?","Not one answer. The timer won that one.","0 points. Impressive in its own way.","You played five rounds and said nothing. Respect the silence I guess."]],
 [1,["Basic all the way down. You shop at the mall huh.","That was a Nike, Supreme, Vans kind of run.","Your answers have been seen on every kid in the food court.","You named what everyone named. Bold of you to be that normal."]],
 [75,["Mid. Like store brand cereal.","You know the brands from the mall window.","Lukewarm. Somebody tell this person about thrift stores.","Not bad, not good. Very beige of you."]],
 [150,["Okay you're getting somewhere. Keep digging.","Decent. You've at least been inside a skate shop.","Half the time you went deep. The other half, Nike.","You're warm. Not hot. Warm."]],
 [200,["Solid dig. You know a little too much.","Now we're talking. You've definitely watched a skate video start to finish.","Respectable. Your closet probably has a story.","You went past the front page. Good look."]],
 [300,["Deep cuts. Who raised you?","You don't shop, you hunt.","That's a crate digger score right there.","Your answers made the group chat go quiet."]],
 [400,["Wow. Okay. Are you the plug?","Insane. You've been in archive sales since middle school.","Certified hot shot. This is scary.","Somebody check this person's browser history for Grailed tabs."]],
 [500,["PERFECT. Who are you and what do you sell?","500?? That's not a score, that's a lifestyle.","Flawless. Screenshot this and frame it.","Max points. You are the final boss of the skate shop."]]];
function verdict(sc){let l=LINES[0][1];LINES.forEach(([min,arr])=>{if(sc>=min)l=arr});return rnd(l)}
const WOW1=["WOW. Nobody says that.","Where did you even dig that up?","Grail. You're actually crazy.","Okay that's a deep cut.","The people are not ready for that answer.","Certified crate digger move.","That's going straight to the hall of fame."];
function countdown(){const now=new Date();const t=chiDate(now);let ms=0;for(let m=1;m<=26*60;m++){if(chiDate(new Date(now.getTime()+m*60000))!==t){ms=m*60000;break}}const h=Math.floor(ms/36e5),m=Math.round(ms%36e5/6e4);return `${h}h ${m}m`}
function doneDaily(){
 clearInterval(timer);const n=dayNum(),rec=DAYS[n],list=dailyList(n);const score=rec.tiers.reduce((a,t)=>a+PTS[t],0);
 const grid=rec.tiers.map(t=>SQ[t]).join('');const share=`Hot Shot #${n} ${score}/${PER_DAY*100}\n${grid}\nplay.burntla.com`;
 $('done').innerHTML=`<p class="k">Daily #${n}</p><h2>${verdict(score)}</h2><div class="score">${score}</div><p class="k">out of ${PER_DAY*100}</p><div class="grid">${grid}</div>
 <div class="row2"><button class="box on" id="copyBtn">Copy result</button><button class="box" id="goUnl">Play unlimited</button></div>
 <p class="note" id="copyMsg">Next daily in ${countdown()}</p>
 <div class="recap">${list.map((pi,i)=>{const mine=judge(pi,rec.answers[i]||'');const all=[4,3,2,1].map(t=>{const l=BANK[pi].list.filter(x=>x.tier===t).map(x=>`<span class="${mine&&mine.show===x.show?'you':''}">${esc(x.show)}</span>`);return l.length?`<span class="rk"><b class="c${t}">${NAMES[t]}</b> ${l.join(', ')}</span>`:''}).join('');return `<div><span>${esc(BANK[pi].q)}<br><span class="k">${esc(rec.answers[i]||'no answer')}</span><span class="ansAll" hidden>${all}</span></span><b class="c${rec.tiers[i]}">${NAMES[rec.tiers[i]]}</b></div>`}).join('')}</div>
 <div class="row2"><button class="box" id="showAll">See all answers</button><button class="box" id="goHome">Home</button></div>`;
 $('topR').textContent=`Daily #${n}`;show('done');
 $('copyBtn').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(share);$('copyMsg').textContent='Copied. Paste it in the group chat.'}catch(e){$('copyMsg').textContent='Copy was blocked here. Screenshot it instead.'}});
 $('goUnl').addEventListener('click',startUnl);$('goHome').addEventListener('click',home);
 $('showAll').addEventListener('click',e=>{const on=e.currentTarget.classList.toggle('on');document.querySelectorAll('.ansAll').forEach(x=>x.hidden=!on);e.currentTarget.textContent=on?'Hide answers':'See all answers'});
}
function doneUnl(){
 clearInterval(timer);const best=Math.max(load('dc_unl_best',0),G.score);save('dc_unl_best',best);
 const grails=G.tiers.filter(t=>t===4).length;
 $('done').innerHTML=`<p class="k">Unlimited</p><h2>${verdict(G.score)}</h2><div class="score">${G.score}</div><p class="k">out of ${PER_DAY*100} · ${grails} grail${grails===1?'':'s'} · best ${best}</p><div class="grid">${G.tiers.map(t=>SQ[t]).join('')}</div>
 <div class="row2"><button class="box on" id="again">Run it back</button><button class="box" id="goHome">Home</button></div>`;
 show('done');$('again').addEventListener('click',startUnl);$('goHome').addEventListener('click',home);
}
$('ansF').addEventListener('submit',e=>{e.preventDefault();tryAns($('ansI').value)});
$('dailyBtn').addEventListener('click',startDaily);
$('unlBtn').addEventListener('click',startUnl);
$('homeLink').addEventListener('click',e=>{e.preventDefault();home()});
home();
}
/* came from the locked password page: send every store link back to it */
(function(){let pw=false;try{const q=new URLSearchParams(location.search);if(q.get('from')==='password'){sessionStorage.setItem('hs_pw','1');history.replaceState(null,'',location.pathname)}pw=sessionStorage.getItem('hs_pw')==='1'||/burntla\.com\/password/.test(document.referrer)}catch(e){}
 if(!pw)return;
 document.querySelectorAll('a[href^="https://burntla.com"]').forEach(a=>{a.href='https://burntla.com/password';
  if(a.classList.contains('nav'))a.textContent='Back.';
  else if(!/^burntla\.com/i.test(a.textContent.trim()))a.hidden=true})})();
