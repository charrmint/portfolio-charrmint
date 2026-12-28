const portfolio = window.MINTVALE_CONTENT;
const content = window.ContentRenderer;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const classes = {
 explorer:{name:'Explorer',subtitle:'+20% speed · faster fishing',gear:'notebook',hint:'Scout perk: +20% walk speed, faster fishing bites & wider radar.',tool:'▤'},
 engineer:{name:'Engineer',subtitle:'2× Gold · −55 Boss CRIT',gear:'caliper',hint:'Tinker perk: 2× Gold from boulders/games, wider Hammer smash & −55 Boss CRIT!',tool:'⊣'},
 developer:{name:'Developer',subtitle:'Smart hints · bright light',gear:'terminal',hint:'Arcane perk: 1 Orrery ring pre-aligned, Tavern/Forge insight & 1.5× light radius.',tool:'⌘'}
};
const places = {
 about:{name:'About Me',place:'The cottage',title:'Come in. The kettle’s on.',intro:'A little introduction before the paths begin.',xy:[24,46],mobile:[26,32]},
 education:{name:'Education',place:'The academy',title:'Open a page. Follow an idea.',intro:'Foundations matter most when you put them to work.',xy:[61,32],mobile:[73,25]},
 projects:{name:'Projects',place:'The workshop',title:'A little world, built by hand.',intro:'Inspect Mintvale: an interactive portfolio made with HTML, CSS, JavaScript, and original artwork.',xy:[34,72],mobile:[27,61]},
 experience:{name:'Experience',place:'The guild hall',title:'Good work is a shared quest.',intro:'Choose a commission to see the story behind the work.',xy:[71,50],mobile:[72,51]},
 activities:{name:'Teams & interests',place:'The campfire',title:'The side quests matter, too.',intro:'There’s more to a person than a résumé.',xy:[17,79],mobile:[27,82]},
 contact:{name:'Contact',place:'The post office',title:'The next chapter starts here.',intro:'For a collaboration, a new opportunity, or a shared curiosity.',xy:[67,79],mobile:[73,82]}
};
for(const [key,copy] of Object.entries(portfolio.sections))Object.assign(places[key],copy);
const keys=Object.keys(places), completed=new Set();
let traveler='Wandering visitor', chosenClass='explorer',gear='notebook',playerHat='none',playerAddon='slime',free=false,currentPlace=null,travelTimer=null,rewardTimer=null,rollTarget=null;
let roamX=0,roamY=0,roamVx=0,roamVy=0,roamTarget=null,roamActive=false,roamRaf=null,roamWalkPhase=0,roamDir=1;
let petX=0,petY=0,nearPlace=null,worldToastTimer=null,worldFlyerTimer=null,worldFlyerIdx=0,meadowSlimes=[];
const cloakPalette={fern:'#386248',clay:'#b56e53',iris:'#7b75a5',cobalt:'#466b8a',ochre:'#b88a3e',charcoal:'#3e4944'};
const cloakToAvatar={fern:'Boy',cobalt:'Knight',iris:'SorcererOrange',clay:'Hunter',ochre:'Noble',charcoal:'Inspector'};
let playerCloak='fern';
function renderTravelerSvg(hat=playerHat,addon=playerAddon){
 const sheet=cloakToAvatar[playerCloak]||'Boy';
 const petFile=['slime','cat','dog','frog'].includes(addon)?addon:'slime';
 const petBg=petFile==='slime'?'background-size:400% 400%':'background-size:200% 100%';
 return `<div class="hero-cc0-preview"><span class="hero-cc0-sprite" style="background-image:url('assets/na/chars/${sheet}.png')"></span><span class="hero-cc0-pet" style="background-image:url('assets/na/animals/${petFile}.png');${petBg}"></span></div>`;
}
function renderNpcSvg(key){
 const palettes={
  about:{cloak:'#8c6b4f',hat:'',prop:'<g class="npc-prop"><rect x="39" y="37" width="8" height="9" rx="2" fill="#f5e6be" stroke="#7a5e44" stroke-width="1.3"/><path d="M47 39c3 0 3 5 0 5" fill="none" stroke="#7a5e44" stroke-width="1.3"/><path class="npc-steam" d="M42 34q-2-3 0-6m3 6q-2-3 0-6" fill="none" stroke="#fffdf6" stroke-width="1.4" stroke-linecap="round"/></g>'},
  education:{cloak:'#5b768c',hat:'<path d="M16 15c8-2 20-2 28 0-3 3-8 4-14 4s-11-1-14-4Z" fill="#3b536b" stroke="#1e2e3d" stroke-width="1.3"/><path d="M22 14L30-2l8 16Z" fill="#4a6985" stroke="#1e2e3d" stroke-width="1.3"/><path d="M23 11h14" stroke="#e6b84c" stroke-width="2"/>',prop:'<g class="npc-prop npc-float"><rect x="41" y="29" width="11" height="13" rx="1.8" fill="#7c4738" stroke="#3f1e15" stroke-width="1.2"/><rect x="43" y="31" width="7" height="9" fill="#f7ebd0"/></g>'},
  projects:{cloak:'#9b6d5d',hat:'<rect x="21" y="11" width="18" height="5" rx="2.2" fill="#b98156" stroke="#5b3d24" stroke-width="1.1"/><circle cx="26" cy="13.5" r="2.6" fill="#8ef0dc" stroke="#5b3d24" stroke-width="1.1"/><circle cx="34" cy="13.5" r="2.6" fill="#8ef0dc" stroke="#5b3d24" stroke-width="1.1"/>',prop:'<g class="npc-prop npc-tap"><line x1="40" y1="44" x2="49" y2="27" stroke="#7a5838" stroke-width="2.2" stroke-linecap="round"/><rect x="45" y="21" width="10" height="6" rx="1.4" transform="rotate(24 50 24)" fill="#9fb2ba" stroke="#374850" stroke-width="1.2"/></g>'},
  experience:{cloak:'#626d82',hat:'<path d="M21 15c2-6 16-6 18 0Z" fill="#d9b264" stroke="#7c5b22" stroke-width="1.2"/>',prop:'<g class="npc-prop"><path d="M10 34h12v9c0 5-6 9-6 9s-6-4-6-9Z" fill="#446b5c" stroke="#d9b264" stroke-width="1.6"/><path d="M16 37v10M12 41h8" stroke="#ffe28a" stroke-width="1.4"/></g>'},
  activities:{cloak:'#4e7356',hat:'<path d="M18 16c4-9 20-9 24 0-5-2-19-2-24 0Z" fill="#3a5942" stroke="#1f3626" stroke-width="1.3"/>',prop:'<g class="npc-prop"><line x1="42" y1="54" x2="46" y2="18" stroke="#6d533c" stroke-width="2.2" stroke-linecap="round"/><circle class="lantern-halo" cx="49" cy="25" r="7" fill="rgba(255,214,102,.42)"/><rect x="46" y="21" width="6" height="8" rx="1.6" fill="#ffe494" stroke="#8a631f" stroke-width="1.1"/></g>'},
  contact:{cloak:'#927548',hat:'<path d="M20 15c2-6 18-6 20 0Z" fill="#ad6b57" stroke="#5e3326" stroke-width="1.2"/><path d="M35 14h8l-2 2.5h-7Z" fill="#8f513e"/>',prop:'<g class="npc-prop"><rect x="39" y="36" width="13" height="9" rx="1.5" fill="#fffdf3" stroke="#8c785b" stroke-width="1.2"/><path d="M39 37l6.5 5 6.5-5" fill="none" stroke="#b85443" stroke-width="1.2"/></g>'}
 };
 const p=palettes[key]||palettes.about;
 return `<svg class="npc-svg" viewBox="6 -4 52 72" aria-hidden="true"><ellipse cx="30" cy="63" rx="14" ry="3.2" fill="rgba(25,40,30,.22)"/><g class="npc-bob-rig"><rect x="23" y="47" width="5.5" height="14" rx="2.5" fill="#3a4c40"/><rect x="31.5" y="47" width="5.5" height="14" rx="2.5" fill="#2c3c32"/><path d="M21 29h18l3 21c-7 2-17 2-24 0Z" fill="${p.cloak}" stroke="#232c26" stroke-width="1.4" stroke-linejoin="round"/><rect x="21.5" y="42" width="17" height="3" rx="1" fill="#5e4630"/><circle cx="30" cy="20" r="8.8" fill="#f3cfa8" stroke="#6d533c" stroke-width="1.3"/><path d="M21 19c1-8 17-8 18 0-4-3-14-3-18 0Z" fill="#4b392b"/><circle cx="27.5" cy="20.5" r="1.2" fill="#1e3128"/><circle cx="33" cy="20.5" r="1.2" fill="#1e3128"/><path d="M29 23.8q1.5 1.4 3 0" fill="none" stroke="#7a543c" stroke-width="1.2" stroke-linecap="round"/>${p.hat}${p.prop}</g></svg>`;
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const hosts={
 about:{name:portfolio.site.name,role:'Your host',color:'#8c6b4f'},
 education:{name:'The Scholar',role:'Academy guide',color:'#687d91'},
 projects:{name:'The Maker',role:'Workshop keeper',color:'#9b6d5d'},
 experience:{name:'The Steward',role:'Guild hall guide',color:'#7b7694'},
 activities:{name:'The Wanderer',role:'Campfire storyteller',color:'#597659'},
 contact:{name:'The Postkeeper',role:'A friendly face at the post office',color:'#927548'}
};
const storyKeys=keys.filter(k=>k!=='contact');
const skills={about:['Find Common Ground','Discover the person behind the work.'],education:['Connect the Dots','See how learning becomes practice.'],projects:['Bring Ideas to Life','Follow an idea through to implementation.'],experience:['Build Together','Understand a contribution to a team.'],activities:['Follow Your Curiosity','Discover what matters beyond work.']};
const flavor={explorer:[['Curiosity','99'],['Preparedness','42'],['Unread tabs','128']],engineer:[['Precision','95'],['Prototype patience','80'],['Safety factor','2']],developer:[['Logic','90'],['Debugging persistence','99'],['Open terminals','12']]};
const equipment={explorer:'Field notebook',engineer:'Caliper',developer:'Pocket terminal'};
const classRoutes={
 explorer:['about','education','experience','projects','activities'],
 engineer:['about','experience','projects','education','activities'],
 developer:['about','projects','experience','education','activities']
};
const levelRemarks={
 explorer:['Every expedition starts by meeting someone.','Another piece of the map makes sense.','There’s a story behind every milestone.','Curiosity has a way of finding the interesting details.','A full journal, and still more to discover.'],
 engineer:['First, understand who’s behind the work.','Good systems start with understanding the process.','Constraints make the design interesting.','Another connection between theory and practice.','Time to put the tools down and join the campfire.'],
 developer:['Getting to know the person behind the commits.','From an idea to something you can run.','The interesting work often happens behind the scenes.','Another foundation for the next thing you build.','Exploration complete. Time for a well-earned break.']
};
let atlasSeen=false,celebrationPending=false,newAdventure=false,enteringMintvale=false;
const encountered=new Set();
function announce(s){$('#announcement').textContent=s;}
function level(){return 1+completed.size;}
function title(){return completed.size===5?'Fellow Builder':completed.size>=2?'Curious Traveler':'New Arrival';}
function contactUnlocked(){return storyKeys.every(k=>completed.has(k));}
function revealed(k){return k!=='contact'||contactUnlocked();}
function nextStop(){return classRoutes[chosenClass].find(k=>!completed.has(k))||null;}
function setClass(k){chosenClass=k;gear=classes[k].gear;renderCharacter();$('#dialog-classes [aria-pressed=true]').focus();announce(`${classes[k].name} selected. ${equipment[k]} equipped.`);}
function renderCharacter(){
 $('#dialog-classes').innerHTML=Object.entries(classes).map(([k,c])=>`<button type="button" data-class="${k}" aria-pressed="${k===chosenClass}"><b aria-hidden="true">${c.tool}</b><strong>${c.name}</strong><small>${c.subtitle}</small></button>`).join('');
 $$('[data-class]').forEach(b=>b.onclick=()=>setClass(b.dataset.class));
 $('#class-hint').textContent='Suggested route: '+classRoutes[chosenClass].map(k=>places[k].name).join(' → ')+'. You can visit story locations in any order; changing class keeps your progress.';
 $('#creator-class').textContent=classes[chosenClass].name;
 $('#creator-equipment').textContent=`Equipment: ${equipment[chosenClass]} · assigned by class`;
 $('#creator-level').textContent=`Level ${level()} · ${title()}`;
 $('#flavor-stats').innerHTML=flavor[chosenClass].map(([name,value])=>`<div><span>${name}</span><strong>${value}</strong></div>`).join('');
 $('#earned-skills').innerHTML=completed.size?storyKeys.filter(k=>completed.has(k)).map(k=>`<div class="skill-badge"><span aria-hidden="true">✦</span><div><strong>${skills[k][0]}</strong><p>${skills[k][1]}</p></div></div>`).join(''):'<p>Your first skill awaits at the cottage. Finish a story location to discover one.</p>';
 $$('.avatar').forEach(a=>{a.dataset.gear=gear;a.innerHTML=renderTravelerSvg();});
 $('.map-player').dataset.gear=gear;
 $('.map-player').setAttribute('aria-label',`${classes[chosenClass].name} carrying ${equipment[chosenClass]}`);
 const pet=$('#map-pet');if(pet)pet.hidden=playerAddon!=='slime';
 const guideNpc=$('.guide-identity .npc-sprite');if(guideNpc)guideNpc.innerHTML='';
 $('#level-label').textContent=`LV. ${String(level()).padStart(2,'0')} · ${title().toUpperCase()}`;
 $('#player-name').textContent=traveler;$('#entry-name').textContent=traveler;$('#entry-class').textContent=`${classes[chosenClass].name} · ${equipment[chosenClass]}`;
}
function guide(){const n=nextStop(),done=contactUnlocked();
 $('#guide').classList.add('compact');
 $('#world').classList.toggle('has-started',completed.has('about')||free);
 $('#guide-kicker').textContent=done?'ALL FIVE STORIES COMPLETE':free?'FREE EXPLORATION':classes[chosenClass].name.toUpperCase()+' ROUTE';
 $('#guide-title').textContent=done?'The post office is now open.':free?'Choose any story location.':`Next stop: ${places[n].name}.`;
 $('#guide-copy').textContent=done?'All five stories explored.':'Follow the route, or explore in any order.';
 $('#class-route').innerHTML=classRoutes[chosenClass].map(k=>`<span class="route-step${completed.has(k)?' route-complete':''}"${k===n?' aria-current="step"':''}>${completed.has(k)?'✓ ':''}${content.escape(places[k].name)}</span>`).join(' <span aria-hidden="true">→</span> ');
 $('#guide-go').hidden=free&&!done;
 $('#guide-go').textContent=done?'Visit the postkeeper →':'Take me there →';
 $('#guide-go').onclick=()=>travel(done?'contact':n);
 $('#discovery-count').textContent=`Level ${level()} · ${completed.size} / 5 stories discovered`;
 const hudProg=$('#hud-progress'),hudNext=$('#hud-next-btn');
 if(hudProg)hudProg.textContent=`LV. ${String(level()).padStart(2,'0')} · ${completed.size} / 5`;
 if(hudNext){
  hudNext.textContent=done?'Post Office Open →':`Next: ${places[n].name} →`;
  hudNext.onclick=()=>travel(done?'contact':n);
 }
}
function update(){
 $('#replay-prompt').hidden=!contactUnlocked();
 $$('.guide-meta [data-restart]').forEach(b=>b.hidden=!contactUnlocked());
 $('#mode-toggle').textContent=free?'Return to guided journey':'Explore freely';
 $('#atlas-badge').textContent=completed.size===5?(atlasSeen?'READY':'NEW'):'LV. 6';$('#atlas-button').classList.toggle('atlas-new',completed.size===5&&!atlasSeen);
 $('#atlas-button').setAttribute('aria-label',completed.size===5?(atlasSeen?'Atlas':'Atlas, newly unlocked'):`Atlas, unlocks at Level 6. ${completed.size} of 5 stories complete`);
 $('#progress').value=completed.size;$('#progress-text').textContent=`${completed.size} / 5`;
 if(!$('#world').hidden)Village.layout();
 const n=nextStop();
 $$('[data-section]').forEach(b=>{const k=b.dataset.section,open=revealed(k),seen=encountered.has(k)||completed.has(k);b.classList.toggle('unrevealed',!seen);b.classList.toggle('visited',completed.has(k));b.classList.toggle('suggested',!free&&k===n);if(k==='contact'&&!open)b.setAttribute('aria-disabled','true');else b.removeAttribute('aria-disabled');b.setAttribute('aria-label',places[k].name+(k===n&&!free?', recommended next stop':'')+(seen?', visited':', not yet visited')+(k==='contact'&&!open?', unlocks after all five story visits':''));b.querySelector('.quest-mark').textContent=completed.has(k)?'✓':k===n&&!free?'':seen?'Visited':k==='contact'&&!open?'Visit all 5 places first':'Unexplored';b.querySelector('.quest-mark').setAttribute('aria-hidden','true');const building=$('#building-'+k);if(building){building.classList.toggle('mist',!seen);building.classList.toggle('restored',completed.has(k));building.classList.remove('destination-glow');}});
 renderCharacter();guide();if(!$('#world').hidden){drawRoutes();renderResidents();}
}
function anchor(k){return Village.anchor(k);}
function drawRoutes(){
 const svg=$('#route-overlay');if(svg)svg.innerHTML='';
}
function renderResidents(){
 // RpgEngine renders and animates patrolling pixel NPCs when active.
 if(window.RpgEngine)return;
}
function placePlayer(k,animate=false){
 if(window.RpgEngine){window.RpgEngine.paintPlayer();return 0;}
 const p=$('.map-player'),pos=anchor(k);p.style.left=(pos[0]-24)+'px';p.style.top=(pos[1]-54)+'px';
 return 0;
}
function cancelTravel(){clearTimeout(travelTimer);travelTimer=null;$('#skip-travel').hidden=true;$('#travel-status').textContent='';}
function arrive(k){cancelTravel();location.hash=k;}
function travel(k){
 if(!k)return;
 if(k==='contact'&&!(window.RpgEngine?.hasItem('lantern')||contactUnlocked())){showWorldToast('🔒 Complete the Guild Hall challenge to earn the 🏮 Guild Lantern and unlock The Post Office!');return;}
 encountered.add(k);
 if(window.RpgEngine&&!$('#world').hidden){
  if(k==='activities'){window.RpgEngine.openCampfireChallenge();return;}
  window.RpgEngine.enterScene(k);
  return;
 }
 location.hash=k;
}
const encounters=Object.fromEntries(keys.map(k=>[k,()=>content.section(k)]));
const encounterDialogue={
 about:{
  explorer:'Welcome in! Kettle’s warm—curious how someone goes from Mechanical Engineering at Unilever to CS at UBC? Pull up a chair.',
  engineer:'Welcome in! You’ll probably appreciate how supply-chain constraints and physical engineering shaped the way I build software.',
  developer:'Hey, welcome to the cottage! Here’s the quick story behind the commits—what I’m studying, building, and optimizing right now.'
 },
 education:{
  explorer:'Every path leaves footprints. Here’s how two degrees—Mechanical Engineering and Computer Science—connect together.',
  engineer:'Theory only gets interesting when it meets real constraints. Take a look at the foundations across UBC and UP Diliman.',
  developer:'Algorithms, systems, OS, and networking—here’s the academic foundation behind the backend work.'
 },
 projects:{
  explorer:'Look around the workshop! Each build started as a real problem worth solving—click any card to see how it came together.',
  engineer:'Everything in here was built around real constraints, deterministic logic, and careful tradeoffs. Inspect any build below.',
  developer:'Welcome under the hood! From deterministic workout progression engines to full-stack hackathon platforms—dig into the architecture.'
 },
 experience:{
  explorer:'Good work is always a team quest. Here are the commissions I’ve contributed to—from Vancouver startups to global supply chains.',
  engineer:'Every commission here came down to bottlenecks, reliability, and measurable outcomes. Expand any role for the full breakdown.',
  developer:'Production services, −80.4% memory optimizations, −99% DB query reductions, and AWS failover—browse the engineering log below.'
 },
 activities:{
  explorer:'Pull up a log by the fire! Beyond internships, here are the student engineering teams and side quests that keep me curious.',
  engineer:'From brain-computer interfaces to C++ hull design with OpenCascade—these student teams are where we build wild things together.',
  developer:'Rust signal pipelines, Qt6/C++ 3D editors, and distributed network monitors—here’s what I build with UBC engineering teams.'
 },
 contact:{
  explorer:'You made it all the way around Mintvale! If you’d like to collaborate, chat about projects, or swap MMO stories, send a letter.',
  engineer:'Thanks for inspecting the whole village. Always happy to talk systems, roles, or interesting engineering problems.',
  developer:'Quest log complete! Reach out anytime via email, LinkedIn, or GitHub—always down to build something great.'
 }
};
let dialogueTimer=null;
function renderEncounter(k){
 const p=places[k];
 const line=(encounterDialogue[k]&&encounterDialogue[k][chosenClass])||p.intro||'';
 $('#encounter-location').textContent=p.place;
 $('#chapter').innerHTML=`<span class="eyebrow">${p.place.toUpperCase()} · ${completed.has(k)?'DISCOVERED':k==='contact'?'UNLOCKED':'A STORY TO DISCOVER'}</span><h1>${content.escape(p.title)}</h1><div class="encounter-host rpg-dialogue" style="--cloak:${hosts[k].color}"><div class="npc-portrait" aria-hidden="true"><span class="npc-sprite npc-${k}"></span></div><div class="dialogue-body"><div class="dialogue-head"><span class="eyebrow">${hosts[k].role} · ${classes[chosenClass].name.toUpperCase()} DIALOGUE</span><h2>${content.escape(hosts[k].name)}</h2></div><p class="dialogue-text" id="dialogue-text"></p><button type="button" class="dialogue-skip" id="dialogue-skip" hidden>Skip ▸</button></div></div>${encounters[k]()}<div class="chapter-actions"><button id="complete-encounter" class="primary">${k==='contact'||completed.has(k)?'Return to village':`Finish visiting ${p.place.toLowerCase()}`} →</button></div>`;
 content.bind($('#chapter'),k);
 clearInterval(dialogueTimer);
 const textEl=$('#dialogue-text'),skipEl=$('#dialogue-skip');
 if(reduced.matches||!line){textEl.textContent=line;}
 else{
  let idx=0;textEl.textContent='';skipEl.hidden=false;
  const finish=()=>{clearInterval(dialogueTimer);textEl.textContent=line;skipEl.hidden=true;};
  skipEl.onclick=finish;
  dialogueTimer=setInterval(()=>{idx+=2;textEl.textContent=line.slice(0,idx);if(idx>=line.length)finish();},18);
 }
 if(k!=='contact'&&!completed.has(k)){completed.add(k);update();}
 $('#complete-encounter').textContent='Return to Mintvale →';
 $('#complete-encounter').onclick=()=>{clearInterval(dialogueTimer);location.hash='world';};
}
let rewardRemaining=6000,rewardStarted=0;
function pauseReward(){if(rewardTimer!==null){clearTimeout(rewardTimer);rewardTimer=null;rewardRemaining=Math.max(0,rewardRemaining-(performance.now()-rewardStarted));}}
function resumeReward(){
 if($('#reward').hidden||$('#reward').matches(':hover')||$('#reward').contains(document.activeElement)||document.hidden)return;
 clearTimeout(rewardTimer);rewardStarted=performance.now();rewardTimer=setTimeout(()=>dismissReward(),rewardRemaining);
}
function dismissReward(){
 clearTimeout(rewardTimer);rewardTimer=null;
 const hadFocus=$('#reward').contains(document.activeElement);
 $('#reward').hidden=true;
 if(hadFocus)$('#main').focus({preventScroll:true});
 if(celebrationPending&&location.hash==='#world'){celebrationPending=false;$('#celebration-dialog').showModal();}
}
function showReward(k,before){
 clearTimeout(rewardTimer);rewardTimer=null;rewardRemaining=6000;
 $('#reward-title').textContent=`Level ${before} → ${level()}`;
 $('#reward-skill').textContent=`${skills[k][0]} unlocked`;
 $('#reward-flavor').textContent=classes[chosenClass].name+' · '+levelRemarks[chosenClass][completed.size-1];
 $('#reward').hidden=false;
 resumeReward();
}
const atlasOrder=['about','experience','projects','activities','education','contact'];
const creatureIds=['creature-dragon','creature-birds','creature-owl','creature-airship'];
let atlasRendered=false,atlasObserver=null,creatureTimer=null,creatureIndex=0;
let scrollTargetP=0,scrollSmoothP=0,walkPhase=0,walkDir=1,scrollRaf=null,scrollWired=false,lastTier=0;
function scrollProgress(){
 const max=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
 return Math.min(1,Math.max(0,window.scrollY/max));
}
function journeyTier(p){
 if(p>=.86)return 5;
 if(p>=.68)return 4;
 if(p>=.48)return 3;
 if(p>=.28)return 2;
 if(p>=.12)return 1;
 return 0;
}
const tierLabels=['✦ Novice Traveler','✦ Guild Knight · Shield & Armor','✦ Master Artificer · Cog & Forge','✦ Party Leader · Lantern & Slime Pet','✦ Arcane Scholar · Wizard Hat & Tome','✦ Max Level · Radiant Wings'];
function paintJourney(p,velocity=0){
 const atlas=$('#atlas');
 if(!atlas||atlas.hidden)return;
 atlas.style.setProperty('--scroll-p',p.toFixed(4));
 const trav=$('#trail-traveler'),legL=$('#trav-leg-l'),legR=$('#trav-leg-r'),armL=$('#trav-arm-l'),armR=$('#trav-arm-r'),rig=$('#trav-rig'),dust=$('#hero-dust');
 if(trav){
  const speed=Math.abs(velocity);
  const walking=speed>0.0005&&!reduced.matches;
  if(walking){walkDir=velocity>=0?1:-1;walkPhase+=Math.min(0.22,speed*58);}
  const bob=walking?Math.abs(Math.sin(walkPhase))*-3.5:0;
  const stride=walking?Math.sin(walkPhase)*18:0;
  const armSwing=walking?Math.sin(walkPhase)*13:0;
  if(rig)rig.style.transform=`translateY(${bob.toFixed(1)}px) scaleX(${walkDir})`;
  if(legL)legL.style.transform=`rotate(${stride.toFixed(1)}deg)`;
  if(legR)legR.style.transform=`rotate(${(-stride).toFixed(1)}deg)`;
  if(armL)armL.style.transform=`rotate(${(-armSwing).toFixed(1)}deg)`;
  if(armR)armR.style.transform=`rotate(${(armSwing*.65).toFixed(1)}deg)`;
  if(dust)dust.style.opacity=walking?String(Math.min(.75,speed*48)):'0';
  trav.classList.toggle('is-walking',walking);
 }
 const tier=journeyTier(p);
 if(tier!==lastTier){
  const prev=lastTier;
  lastTier=tier;
  const burst=$('#traveler-burst');
  if(prev!==0||tier>0){
   if(burst&&!reduced.matches){burst.classList.remove('pop');void burst.offsetWidth;burst.classList.add('pop');}
  }
 }
 $('#gear-pauldrons')?.classList.toggle('unlocked',tier>=1);
 $('#gear-shield')?.classList.toggle('unlocked',tier>=1);
 $('#gear-goggles')?.classList.toggle('unlocked',tier>=2&&tier<4);
 $('#gear-cog')?.classList.toggle('unlocked',tier>=2&&tier<5);
 $('#gear-hammer')?.classList.toggle('unlocked',tier===2);
 $('#gear-lantern')?.classList.toggle('unlocked',tier>=3);
 $('#gear-slime')?.classList.toggle('unlocked',tier>=3);
 $('#gear-hat')?.classList.toggle('unlocked',tier>=4);
 $('#gear-scarf')?.classList.toggle('unlocked',tier>=4);
 $('#gear-tome')?.classList.toggle('unlocked',tier>=4);
 $('#gear-runes')?.classList.toggle('unlocked',tier>=4);
 $('#gear-wings')?.classList.toggle('unlocked',tier>=5);
 $('#traveler-aura')?.classList.toggle('glowing',tier>=3);
 const stg=$('#journey-stage');
 if(stg)stg.textContent=tierLabels[tier];
}
function tickJourney(){
 const diff=scrollTargetP-scrollSmoothP;
 if(reduced.matches||Math.abs(diff)<0.0005){
  scrollSmoothP=scrollTargetP;
  paintJourney(scrollSmoothP,0);
  scrollRaf=null;
  return;
 }
 scrollSmoothP+=diff*0.12;
 paintJourney(scrollSmoothP,diff);
 scrollRaf=requestAnimationFrame(tickJourney);
}
function onAtlasScroll(){
 if($('#atlas').hidden)return;
 scrollTargetP=scrollProgress();
 if(!scrollRaf)scrollRaf=requestAnimationFrame(tickJourney);
}
function triggerCreature(){
 if(reduced.matches||document.hidden||$('#atlas').hidden)return;
 const id=creatureIds[creatureIndex%creatureIds.length];
 creatureIndex++;
 const el=$('#'+id);
 if(!el)return;
 el.style.setProperty('--creature-y',(10+Math.floor(Math.random()*42))+'vh');
 el.classList.remove('flying');
 void el.offsetWidth;
 el.classList.add('flying');
}
function setActiveAtlasNav(key){
 const nav=$('#atlas-nav');
 $$('#atlas-nav a').forEach(a=>{
  const active=a.dataset.atlasKey===key;
  if(active){
   a.setAttribute('aria-current','page');
   if(nav&&window.innerWidth<=860&&nav.scrollWidth>nav.clientWidth){
    nav.scrollTo({left:Math.max(0,a.offsetLeft-nav.clientWidth/2+a.clientWidth/2),behavior:reduced.matches?'instant':'smooth'});
   }
  }else a.removeAttribute('aria-current');
 });
}
function renderAtlas(selected){
 const hasResume=portfolio.resume.enabled;
 const atlasKeys=hasResume?[...atlasOrder,'resume']:atlasOrder;
 const key=selected==='resume'&&hasResume?'resume':places[selected]?selected:'about';
 const label=k=>k==='resume'?portfolio.resume.title:k==='contact'?'Contact':places[k].name;
 if(!atlasRendered){
  $('#atlas-nav').innerHTML=atlasKeys.map((k,i)=>`<a href="#chapter-${k}" data-atlas-key="${k}"><span class="nav-line" aria-hidden="true"></span><span class="nav-num">${String(i+1).padStart(2,'0')}</span><span class="nav-text">${content.escape(label(k))}</span></a>`).join('');
  $$('#atlas-nav a').forEach(a=>a.addEventListener('click',e=>{
   e.preventDefault();
   const k=a.dataset.atlasKey;
   setActiveAtlasNav(k);
   const target=$('#chapter-'+k);
   if(target)target.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
  }));
  $('#atlas-content').innerHTML=atlasKeys.map((k,i)=>`<section class="atlas-chapter" id="chapter-${k}" data-chapter="${k}"><header class="chapter-divider"><span class="chapter-tag">${String(i+1).padStart(2,'0')}</span><h2>${content.escape(label(k))}</h2><span class="chapter-rule" aria-hidden="true"></span></header>${k==='resume'?content.resume():content.section(k,true)}</section>`).join('');
  atlasRendered=true;
  if(atlasObserver)atlasObserver.disconnect();
  atlasObserver=new IntersectionObserver(entries=>{
   const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top);
   if(visible.length)setActiveAtlasNav(visible[0].target.dataset.chapter);
  },{rootMargin:'-18% 0px -65% 0px',threshold:0});
  $$('.atlas-chapter').forEach(sec=>atlasObserver.observe(sec));
  if(!scrollWired){
   window.addEventListener('scroll',onAtlasScroll,{passive:true});
   window.addEventListener('resize',onAtlasScroll,{passive:true});
   scrollWired=true;
  }
  if(!creatureTimer){
   setTimeout(triggerCreature,2600);
   creatureTimer=setInterval(triggerCreature,16500);
  }
 }
 scrollTargetP=scrollSmoothP=scrollProgress();
 paintJourney(scrollSmoothP,0);
 setActiveAtlasNav(key);
 if(selected){
  const target=$('#chapter-'+key);
  if(target)requestAnimationFrame(()=>target.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'}));
 }
 if(completed.size===5){atlasSeen=true;$('#atlas-button').classList.remove('atlas-new');$('#atlas-badge').textContent='READY';$('#atlas-button').setAttribute('aria-label','Atlas');}
 document.title='Rutherford Calawagan';
}
function goHome(sectionKey){
 if(location.hash){history.pushState(null,'',location.pathname+location.search);}
 route(sectionKey);
 if(!sectionKey)window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'});
}
function route(sectionOverride){if(location.hash==='#login')history.replaceState(null,'',location.pathname+location.search);if(location.hash==='#contact'&&!contactUnlocked()){location.hash='world';announce('The post office opens after you finish visiting all five story locations.');return;}cancelTravel();const k=location.hash.slice(1),isAtlas=!k||k==='atlas'||k.startsWith('atlas/'),view=isAtlas?'atlas':places[k]?'journal':k==='world'?'world':'atlas';
 $$('.screen').forEach(s=>s.hidden=(view==='journal'?(s.id!=='journal'&&s.id!=='world'):s.id!==view));
 $('#action-bar').hidden=true;
 $('.top-right .portfolio-nav').hidden=view==='atlas';
 $('#journal-toggle').textContent=view==='atlas'?'View portfolio ↗':'Back to portfolio ←';
 document.body.classList.toggle('in-adventure',view==='world'||view==='journal');
 document.body.classList.toggle('in-encounter',view==='journal');
 document.body.classList.toggle('reading-atlas',view==='atlas');
 document.querySelector('.contact-nav a').href=view==='atlas'?'#chapter-contact':'#contact';

 if(view==='world'||view==='journal'){update();placePlayer(currentPlace);if(!roamRaf)startWorldRoam();}
 if(places[k]){currentPlace=k;encountered.add(k);renderEncounter(k);}
 document.title='Rutherford Calawagan';
 if(view!=='world'){clearTimeout(rewardTimer);rewardTimer=null;$('#reward').hidden=true;}
 if(view==='atlas'){renderAtlas(sectionOverride||(k.startsWith('atlas/')?k.split('/')[1]:''));}
 else if(view==='journal'){$('#chapter').scrollTop=0;$('#chapter').focus({preventScroll:true});}
 else{window.scrollTo(0,0);$('#main').focus({preventScroll:true});}
 if(view==='world'&&celebrationPending&&$('#reward').hidden){celebrationPending=false;$('#celebration-dialog').showModal();}
}
function openAtlas(){if(completed.size===5){goHome();}else{$('#atlas-info-copy').textContent=`You’re Level ${level()}, with ${completed.size} of 5 skills discovered.`;$('#atlas-info').showModal();}}
function roll(){const pool=storyKeys.filter(k=>!completed.has(k));const choices=pool.length?pool:storyKeys;const face=1+Math.floor(Math.random()*6);rollTarget=choices[(face-1)%choices.length];$('#dice-face').textContent=String(face);$('#dice-result').textContent=`You rolled ${face}. Your suggested side quest: ${places[rollTarget].place} — ${places[rollTarget].name}. Travel there, roll again, or keep your own course.`;}
function openCharacter(){$('#traveler-name').value=traveler==='Wandering visitor'?'':traveler;$('#character-title').textContent=newAdventure||enteringMintvale?'Create your traveler':'Edit your traveler';$('#save-character').textContent=newAdventure||enteringMintvale?'Enter Mintvale →':'Save character →';renderCharacter();$('#character-dialog').showModal();}
function openJourney(){if(location.hash==='#world'){$('#guide-title').focus();$('#guide').scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'});}else location.hash='world';}
$('#login-form').onsubmit=e=>{e.preventDefault();newAdventure=false;location.hash='world';};
$('#mintvale-entry').onclick=e=>{e.preventDefault();enteringMintvale=true;openCharacter();};
const mobileMintvale=$('#mobile-mintvale');if(mobileMintvale)mobileMintvale.onclick=e=>{e.preventDefault();enteringMintvale=true;openCharacter();};
$('#journal-toggle').onclick=()=>goHome();
$$('.brand, .hud-back, .hud-back-mobile, .direct-portfolio').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();goHome();}));
document.querySelector('.contact-nav a')?.addEventListener('click',e=>{if(document.body.classList.contains('reading-atlas')){e.preventDefault();renderAtlas('contact');}});
$('#mode-toggle').onclick=()=>{free=!free;update();announce(free?'Explore in any order. Places gain color when visited. The post office opens after all five story visits.':'Your suggested route is highlighted again.');};
$('#journey-button').onclick=openJourney;$('#atlas-button').onclick=openAtlas;$('#character-button').onclick=openCharacter;
$('#leave-world').onclick=()=>goHome();$$('[data-section]').forEach(b=>b.onclick=()=>travel(b.dataset.section));
$('#customize').onclick=$('#edit-traveler').onclick=openCharacter;
$('#traveler-name').addEventListener('input',()=>{traveler=$('#traveler-name').value.trim()||'Wandering visitor';$('#entry-name').textContent=traveler;$('#player-name').textContent=traveler;});
$$('[data-color]').forEach(b=>b.onclick=()=>{playerCloak=b.dataset.color;document.documentElement.style.setProperty('--cloak',cloakPalette[b.dataset.color]||'#386248');$$('[data-color]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderCharacter();});
$$('[data-hat]').forEach(b=>b.onclick=()=>{playerHat=b.dataset.hat;$$('[data-hat]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderCharacter();});
$$('[data-addon]').forEach(b=>b.onclick=()=>{playerAddon=b.dataset.addon;$$('[data-addon]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderCharacter();});
$('#save-character').onclick=()=>{const entering=enteringMintvale||newAdventure,restarting=newAdventure;enteringMintvale=false;newAdventure=false;$('#character-dialog').close();update();if(entering){location.hash='world';announce((restarting?'New adventure started. ':'Entering Mintvale. ')+`Level ${level()}, ${classes[chosenClass].name} route.`);}else announce(classes[chosenClass].name+' route selected. Your completed visits are kept.');};
$('#character-dialog').addEventListener('close',()=>{enteringMintvale=false;newAdventure=false;});
$('#direction-button').onclick=()=>$('#direction-dialog').showModal();
$('#roll-dice').onclick=()=>{roll();$('#dice-dialog').showModal();};$('#reroll').onclick=roll;$('#accept-roll').onclick=()=>{$('#dice-dialog').close();travel(rollTarget);};
$('#join-campfire').onclick=()=>$('#celebration-dialog').close();
$('#celebration-dialog').addEventListener('close',()=>{if(location.hash==='#world'&&currentPlace==='activities')$('.map-player').scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'});});
$('#celebration-atlas').onclick=()=>{$('#celebration-dialog').close();openAtlas();};$('#celebration-contact').onclick=()=>$('#celebration-dialog').close();
$('.skip').onclick=e=>{e.preventDefault();$('#main').focus();};
window.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.repeat||$('dialog[open]')||$('#action-bar').hidden||e.target.closest('input,textarea,select,[contenteditable]'))return;const actions={'1':openJourney,'2':openCharacter,'3':()=>$('#roll-dice').click(),'4':openAtlas};if(actions[e.key]){e.preventDefault();actions[e.key]();}});
window.addEventListener('hashchange',()=>route());window.addEventListener('popstate',()=>route());window.addEventListener('resize',()=>{if(!$('#world').hidden){const wasTraveling=travelTimer!==null,target=currentPlace;cancelTravel();Village.layout();update();placePlayer(currentPlace);if(wasTraveling)arrive(target);}});
// Personal identity comes from content/site.json; the adventure design stays in code.
$('.brand-world').textContent=portfolio.site.name;
$('.brand-name').textContent='Portfolio';
$('.guide-identity>span:not(.npc-sprite)').firstChild.textContent=portfolio.site.name.toUpperCase();
const atlasEyebrow=$('.atlas-heading .eyebrow');if(atlasEyebrow)atlasEyebrow.textContent=portfolio.site.name.toUpperCase()+' / PORTFOLIO';
$('.world-top h1').textContent='Welcome to '+portfolio.site.worldName+'.';
$('.map-label strong').textContent=portfolio.site.worldName+' Village';
update();route();

// Dismiss the navigation hint without moving keyboard focus.
$$('.portfolio-nav').forEach(nav=>{
 nav.addEventListener('keydown',e=>{if(e.key==='Escape')nav.classList.add('hint-dismissed');});
 nav.addEventListener('pointerleave',()=>nav.classList.remove('hint-dismissed'));
 nav.addEventListener('focusout',()=>nav.classList.remove('hint-dismissed'));
});

$('#dismiss-reward').onclick=dismissReward;
$('#reward').addEventListener('pointerenter',pauseReward);
$('#reward').addEventListener('pointerleave',resumeReward);
$('#reward').addEventListener('focusin',pauseReward);
$('#reward').addEventListener('focusout',()=>setTimeout(resumeReward,0));
$('#reward').addEventListener('keydown',e=>{if(e.key==='Escape')dismissReward();});
document.addEventListener('visibilitychange',()=>document.hidden?pauseReward():resumeReward());

function restartAdventure(){
 cancelTravel();clearTimeout(rewardTimer);rewardTimer=null;
 completed.clear();encountered.clear();free=false;currentPlace=null;rollTarget=null;
 atlasSeen=false;celebrationPending=false;rewardRemaining=6000;rewardStarted=0;
 traveler='Wandering visitor';newAdventure=true;
 $('#reward').hidden=true;$('#reward-title').textContent='';$('#reward-skill').textContent='';$('#reward-flavor').textContent='';
 document.documentElement.style.setProperty('--cloak','#527f64');
 $$('[data-color]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.color==='fern')));
 $$('dialog[open]').forEach(dialog=>dialog.close());
 location.hash='world';update();openCharacter();
 announce('New adventure ready. Choose your class and cloak. Your level and visits have been reset.');
}
$$('[data-restart]').forEach(button=>button.onclick=restartAdventure);

// Time-of-day theme switcher (persisted locally, applies to both portfolio and Mintvale).
function applyTheme(theme){
 const next=['morning','sunset','night'].includes(theme)?theme:'night';
 document.documentElement.dataset.theme=next;
 const tc=document.querySelector('meta[name="theme-color"]');
 if(tc)tc.setAttribute('content',next==='night'?'#101a16':next==='sunset'?'#f7ede0':'#f5f0df');
 $$('[data-theme-set]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.themeSet===next)));
 try{localStorage.setItem('mintvale-theme',next);}catch{}
}
applyTheme((()=>{try{return localStorage.getItem('mintvale-theme')||'night';}catch{return 'night';}})());
$$('[data-theme-set]').forEach(b=>b.onclick=()=>applyTheme(b.dataset.themeSet));

// Photo print lightbox for team and internship photos.
document.addEventListener('click',e=>{
 const trigger=e.target.closest('[data-photo-src]');
 if(!trigger)return;
 const dialog=$('#photo-lightbox');
 if(!dialog)return;
 $('#lightbox-img').src=trigger.dataset.photoSrc;
 $('#lightbox-img').alt=trigger.dataset.photoAlt||'';
 $('#lightbox-caption').textContent=trigger.dataset.photoCaption||'';
 dialog.showModal();
});
$('#photo-lightbox')?.addEventListener('click',e=>{if(e.target===$('#photo-lightbox'))$('#photo-lightbox').close();});

// ==========================================================================
// Phase 2C: Connect RpgEngine (Overworld + Playable Interior Instances)
// ==========================================================================
const worldFlyerIds=['wf-dragon','wf-birds','wf-airship'];
const fountainFortunes=[
 '✦ A coin splashes! Fortune: Your next deploy will pass on the first try.',
 '✦ Ripples shimmer! Fortune: Zero N+1 queries lie ahead on your path.',
 '✦ The water glows! Fortune: An unexpected side quest will become your favorite build.',
 '✦ Clink! Fortune: May your cache hit rate stay above 99% today.',
 '✦ A gentle chime! Fortune: Take a breath—even heroes rest by the campfire.'
];
function showWorldToast(msg){
 const t=$('#world-toast');if(!t)return;
 clearTimeout(worldToastTimer);
 t.textContent=msg;t.hidden=false;
 worldToastTimer=setTimeout(()=>{t.hidden=true;},3600);
}
function triggerWorldFlyer(){
 if(reduced.matches||document.hidden||$('#world').hidden||(window.RpgEngine&&window.RpgEngine.getScene()!=='overworld'))return;
 const id=worldFlyerIds[worldFlyerIdx%worldFlyerIds.length];
 worldFlyerIdx++;
 const el=$('#'+id);if(!el)return;
 el.style.setProperty('--wf-y',(8+Math.floor(Math.random()*36))+'%');
 el.classList.remove('flying');void el.offsetWidth;el.classList.add('flying');
}
function startWorldRoam(){
 if(window.RpgEngine){
  window.RpgEngine.setCallbacks({
   onVisit:id=>{
    if(id!=='contact'&&!completed.has(id)){
     completed.add(id);
     update();
    }
   },
   onQuickRead:id=>{location.hash=id;},
   isContactOpen:()=>contactUnlocked(),
   getCloak:()=>playerCloak,
   getHat:()=>playerHat,
   getAddon:()=>playerAddon,
   getClass:()=>chosenClass,
   onToast:showWorldToast,
   onSummonDragon:()=>{
    const d=$('#wf-dragon');if(!d)return;
    d.style.setProperty('--wf-y','18%');
    d.classList.remove('flying');void d.offsetWidth;d.classList.add('flying');
   }
  });
  window.RpgEngine.start('overworld');
 }
 if(!worldFlyerTimer){
  setTimeout(triggerWorldFlyer,1800);
  worldFlyerTimer=setInterval(triggerWorldFlyer,14000);
 }
}
$('#fountain-btn')?.addEventListener('click',e=>{
 e.stopPropagation();
 showWorldToast(fountainFortunes[Math.floor(Math.random()*fountainFortunes.length)]);
});
$('#hud-char-btn')?.addEventListener('click',openCharacter);
$('#journal')?.addEventListener('click',e=>{if(e.target===$('#journal'))location.hash='world';});
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#journal').hidden&&!$('dialog[open]'))location.hash='world';});
window.addEventListener('hashchange',()=>{if(location.hash==='#world'&&window.RpgEngine&&!$('#world').hidden){window.RpgEngine.paintPlayer();}});
// Copy email to clipboard instead of launching Gmail / mail client on any mailto: link
document.addEventListener('click', e => {
 const link = e.target.closest('a[href^="mailto:"]');
 if (!link) return;
 e.preventDefault();
 const email = link.getAttribute('href').replace(/^mailto:/i, '').split('?')[0].trim();
 if (!email) return;
 const done = () => {
  const orig = link.dataset.origLabel || link.textContent;
  link.dataset.origLabel = orig;
  link.textContent = `Copied! (${email})`;
  clearTimeout(link._copyTimer);
  link._copyTimer = setTimeout(() => { link.textContent = orig; }, 2400);
  announce(`Copied ${email} to clipboard.`);
  if (typeof showWorldToast === 'function' && !$('#world')?.hidden) showWorldToast(`📋 Copied ${email} to clipboard!`);
 };
 if (navigator.clipboard && navigator.clipboard.writeText) {
  navigator.clipboard.writeText(email).then(done).catch(() => {
   const ta = document.createElement('textarea');
   ta.value = email; ta.style.cssText = 'position:fixed;opacity:0';
   document.body.appendChild(ta); ta.select();
   try { document.execCommand('copy'); } catch {}
   ta.remove(); done();
  });
 } else {
  const ta = document.createElement('textarea');
  ta.value = email; ta.style.cssText = 'position:fixed;opacity:0';
  document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); } catch {}
  ta.remove(); done();
 }
});

if(location.hash==='#world')startWorldRoam();
