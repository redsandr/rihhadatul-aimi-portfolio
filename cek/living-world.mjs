// Run with node cek/living-world.mjs. Uses a disposable Chrome profile.
import assert from "node:assert/strict";
import { createServer } from "vite";
import { open, nap } from "./chrome.mjs";

const server = await createServer({ server: { host: "127.0.0.1", port: 5377 } });
await server.listen();
const url = server.resolvedUrls.local[0] + "game/";
const b = await open(Number(process.argv[2]) || 9411, { w: 960, h: 540 });
try {
  await b.go(url);
  await b.until("document.readyState==='complete'", 60000);
  await b.ev(`
    const m = await import('/src/game/uji/langkah.js');
    const s = m.stateAt('r1',0).state;
    s.flags = [...new Set([...s.flags,'pro','pk','met-cook','came-archivist'])];
    localStorage.setItem('audit-progress-v1', JSON.stringify(s));
  `);
  await b.go(url);
  await b.until("window.__town && __town.w && document.querySelector('.btn-big:not(:disabled)')");
  await b.ev("document.querySelector('.btn-big:not(:disabled)').click()");
  await b.until("__town.mode==='play'");
  await nap(500);
  const run = (code) => b.ev("const t=__town; " + code);
  await run("t.swap('street');t.nextBubble=999;t.hearWait=999;");
  await nap(400);
  const paint = async (walkAway) =>
    run(`
    const m=await import('/src/game/town/benang.js');
    t.hearWait=999;t.nextBubble=999;
    Object.assign(t.me,{x:408,y:268});t.snap();t.gather();
    m.stage(t,'tile',1);
    const before=t.vars.benang.tile.saw;
    if (${walkAway}) { Object.assign(t.me,{x:1000,y:300});t.snap(); }
    t.place();
    for(let i=0;i<1600 && t.way?.thread==='tile';i++) t.update(1/30);
    return [before,t.vars.benang.tile.saw,t.vars.benang.tile.owe,!!t.way?.thread];
  `);
  assert.deepEqual(await paint(true), [[0], [0], 1, false]);
  assert.deepEqual(await paint(false), [[0], [0, 1], null, false]);
  console.log("White line: walk away vs witness OK");
  const cat = await run(`
    const {canSeeCat}=await import('/src/game/townMemory.js');
    const {two}=await import('/src/game/awal.js');
    const {parse}=await import('/src/game/talk.js');
    const p=t.speaker('cook');
    t.on.flag("s-cat"); t.on.flag("cook-search"); t.set("cat","with");
    Object.assign(t.me,{x:687,y:395});t.snap();t.place();
    Object.assign(t.stray,{x:690,y:384,inside:null});
    const visible=canSeeCat(t,p);
    const flags=()=>parse(two(t.flags,canSeeCat(t,p),t.catHome).hello).filter(l=>l.flag).map(l=>l.flag);
    const seen=flags();
    t.set('cat','home');
    return [visible,seen,flags()];
  `);
  assert.deepEqual(cat, [true, ["cook-saw-cat"], ["cook-told-cat"]]);
  console.log("Stall: line of sight and spoken update OK");
  await run("t.swap('archive');t.hearWait=999;t.nextBubble=999");
  await nap(350);
  const book =
    "const p=t.scene.props.find(p=>p.id==='daybook');if(p.gone(t.scene.state,t))throw Error('daybook locked');p.act(t.scene.state,t)";
  await run("t.set('benang',{tile:{n:3,at:0,saw:[],owe:2}});" + book);
  const buttons = "Array.from(document.querySelectorAll('.panel button'))";
  async function click(label) {
    const find = buttons + ".find(p=>p.textContent.includes(" + JSON.stringify(label) + "))";
    await b.until(find, 4000);
    await b.ev(find + ".click()");
    await nap(180);
  }
  await click("Close");
  const state = () => run("return [t.vars.benang.tile.saw,t.vars.benang.tile.owe]");
  assert.deepEqual(await state(), [[], 2]);
  await run(book);
  await click("The loose tile");
  assert.deepEqual(await state(), [[0], 2]);
  await click("Close");
  await run(book);
  await click("Continue at the ribbon");
  assert.deepEqual(await state(), [[0, 1], 2]);
  await click("Next entry");
  await click("Previous entry");
  assert.deepEqual(await state(), [[0, 1, 2], null]);
  await click("Close");
  assert.deepEqual(await run("return Object.values(t.vars.benang.tile.sources)"), ["read", "read", "read"]);
  await nap(500);
  const saved = await run("return JSON.parse(localStorage.getItem('audit-progress-v1')).vars.benang.tile");
  assert.deepEqual(saved.saw, [0, 1, 2]);
  assert.equal(saved.owe, null);
  await nap(150);
  const props = await run(`
    const prop=id=>t.scenes.street.props.find(p=>p.id===id);
    const rod=prop("own-rod"), photo=prop("own-photo");
    const fisher={id:"fisher",x:308,y:413};
    let trips=0;
    const x={vars:{},set(k,v){this.vars[k]=v},got:new Set(),
      flags:new Set(["came-fisher","came-photographer"]),bike:{on:false},
      company:()=>null,people:()=>[fisher],outing:()=>trips++,
      lost(){return this.got.has("a")?[]:[{id:"a",scene:"archive"}]}};
    const visible=!rod.gone(null,x);
    fisher.trek=true;
    rod.act(null,x);
    const hint=photo.act(null,x)[1];
    x.got.add("a");
    const memory=photo.act(null,x)[1];
    return [visible,trips,rod.gone(null,x),hint.includes("green lamps"),memory.includes("smiling")];
  `);
  assert.deepEqual(props, [true, 0, true, true, true]);
  console.log("Usman and Laila: check again after the target changes OK");
  const failures = await run(`
    const {THREADS}=await import('/src/game/benang.js');
    const {stage,spotOf}=await import('/src/game/town/benang.js');
    const {wayside}=await import('/src/game/town/road.js');
    const failed=[];
    for (const [key,story] of Object.entries(THREADS)) {
      if(t.sceneId!==story.at) t.swap(story.at);
      t.wayHop=t.hop;
      for(let n=0;n<story.parts.length;n++) {
        const spot=spotOf(key,n);
        Object.assign(t.me,t.free(spot.x+35,spot.y+20)); t.snap(); t.place(); t.gather();
        t.hush();stage(t,key,n);
        for(let i=0;i<2500 && t.way?.thread===key;i++) wayside(t,1/30);
        if (t.way?.thread || t.vars.benang[key].sources?.[n]!=="seen")
          failed.push([key,n,!!t.way,t.onScreen(spot),!!t.cut]);
      }
    }
    return failed;
  `);
  assert.deepEqual(failures, []);
  console.log("24 staged story checkpoints OK");
  const waterfront = await run(`
    t.swap("street");
    t.hush();
    t.way=null;
    t.duos.water={on:true,until:t.time+120};
    Object.assign(t.me,{x:288,y:380});
    t.snap();t.place();t.gather();
    const setPhase=n=>t.set("benang",{...t.vars.benang,ride:{n,saw:[]}});
    setPhase(2);
    const actors=["driver","fisher"].map(id=>t.speaker(id));
    if(actors.some(p=>!p)) return ["missing"];
    for(const p of actors) Object.assign(p,{trek:null,act:null,job:null,led:false});
    const say=()=>{t.nextBubble=0;t.chatter(0.1)};
    say();
    if(t.script?.phase!==2) return ["start",t.wetness,t.mode,actors.map(p=>[p.x,p.y,t.onScreen(p)])];
    t.me.x=620;
    say();
    const interrupted=!t.script?.phase && !t.vars.pairHeard?.water;
    t.hush();
    t.me.x=288;
    t.hop++;
    for(let i=0;i<4;i++) say();
    const heard=t.vars.pairHeard?.water;
    t.hush();
    t.hop++;
    const repeated=!!t.pickScript()?.phase;
    setPhase(3);
    const next=t.pickScript()?.phase;
    return [interrupted,heard,repeated,next,t.vars.benang.ride.saw];
  `);
  assert.deepEqual(waterfront,[true,2,false,3,[]]);
  console.log("Waterfront: walk away, retry, no repeat or false witness OK");
  const post = await run(`
    const {doors}=await import('/src/game/pace.js');
    const {wayside}=await import('/src/game/town/road.js');
    const {calm}=await import('/src/game/town/visitors.js');
    t.swap("home");
    for(const f of ["came-rider","pk","met-barista","met-archivist","name-barista","name-archivist"]) t.flags.add(f);
    t.set("letters",["barista","archivist"]);
    t.set("mail",0);
    const paper=t.scene.props.find(p=>p.id==="reply");
    if(paper.gone(null,t)) return ["missing",calm(t),!!t.cut,!!t.caller];
    paper.act(null,t);
    paper.act(null,t);
    if(!paper.gone(null,t)) return ["duplicate"];
    const result=[];
    for (const frames of [40,700,700]){
      t.set("paw",{...t.vars.paw,doors:doors(t.vars)+2});
      t.swap("street");
      t.hush();
      if(t.come?.id!=="rider") return [["unexpected visitor",t.come?.id,calm(t),t.wetness,t.vars.again]];
      let x;
      for(let i=0;i<frames;i++){
        wayside(t,1/30);
        const p=t.stage.find(p=>p.id==="rider");
        if(p) x=Math.round(p.x);
        if(!t.way) break;
      }
      result.push([t.vars.replies.barista,t.vars.replies.archivist,x]);
      t.swap("home");
    }
    return result;
  `);
  assert.deepEqual(post.map(row=>row.slice(0,2)), [
    ["waiting","waiting"], ["delivered","waiting"], ["delivered","delivered"],
  ], JSON.stringify(post));
  assert.ok(post[0][2]>544 && post[0][2]<928);
  assert.ok(Math.abs(post[1][2]-928)<20 && Math.abs(post[2][2]-184)<20);
  console.log("Karim: interruption, retry, warung and archive OK");
  const follow = await run(`
    const goal={scene:"street",npc:"fisher"};
    t.setGoal(goal);
    t.swap("street");
    t.way=null;
    t.hush();
    t.duos={water:{on:true,until:9999},sea:{on:false,until:9999}};
    const first=t.here()?.who===t.speaker("fisher") && t.here()?.who?.id==="fisher";
    const visit=t.visit;
    // Swap the active visit between choosing a target and arriving.
    t.visit=(_,arrive)=>{
      t.duos.water.on=false;
      t.duos.sea.on=true;
      Object.assign(t.me,{x:450,y:380});
      arrive();
    };
    try { t.lead(goal); } finally { t.visit=visit; }
    const target=t.here()?.who;
    const end=t.path?.at(-1);
    const count=t.people().filter(p=>p.id==="fisher").length;
    const near=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
    const reachable=!!end && near(target,end)<=34 && near(t.speaker("nenek"),end)>near(target,end);
    const guest=t.actor("fisher",500,350,{mute:true});
    const silent=t.spotOf(goal)===null;
    guest.mute=false;
    const live=t.spotOf(goal)?.who===guest;
    return [first,target?.x,count,reachable,silent,live,end];
  `);
  assert.deepEqual(follow.slice(0,6),[true,366,1,true,true,true],JSON.stringify(follow));
  console.log("Follow: changed seat, reachable path, one Usman and live actor OK");
  const interruptions = await run(`
    const {meanwhile,feud}=await import('/src/game/town/benang.js');
    const {arriving}=await import('/src/game/town/datang.js');
    const {pairTalk}=await import('/src/game/pairTalk.js');
    const checks=[];
    for(const phase of [1,2,3]){
      const vars={benang:{ride:{n:phase}}};
      checks.push(feud(vars,["driver","cook"]));
    }
    for(const flag of ["r4-met","posted","friday","clear"]){
      const x=Object.create(t);
      x.flags=new Set(["pro",flag]);
      x.vars={paw:{doors:100},fri:flag==="friday"?1:0};
      x.sceneId="home";
      x.set=(k,v)=>x.vars[k]=v;
      meanwhile(x);
      if(flag==="clear") { checks.push(!!x.vars.benang); continue; }
      x.come={id:"fisher"};
      arriving(x,"street");
      checks.push(!x.vars.benang && !x.come && !x.vars.mail);
    }
    const rainy={mode:"play",duos:{water:{on:true}},wetness:1};
    checks.push(pairTalk(rainy,"water")===null);
    return checks;
  `);
  assert.deepEqual(interruptions,[true,true,false,true,true,true,true,true]);
  console.log("Feud, rain, emergencies, post and Friday checks OK");
  assert.deepEqual(b.errors, []);
  console.log("Daybook: close, resume, back, source and pending news OK");
} catch (e) {
  console.error(b.errors.slice(0, 4), e);
  process.exitCode = 1;
} finally {
  await b.close();
  await server.close();
}
