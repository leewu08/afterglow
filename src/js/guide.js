const actions = {
  chill: "잔 칠링",
  ice: "얼음 넣기",
  prep: "잔 준비",
  rim: "테두리 준비",
  rinse: "잔 헹구기",
  mint: "민트 섞기",
  muddle: "재료 으깨기",
  sugar: "각설탕 적시기",
  crush: "으깨고 얼음 채우기",
  load: "셰이커에 담기",
  shake: "셰이킹",
  mix: "믹싱 글라스 준비",
  stir: "젓기",
  strain: "걸러 따르기",
  add: "재료 붓기",
  fill: "잔 채우기",
  top: "마무리 붓기",
  finish: "마무리",
  garnish: "장식하기",
  layer: "층 만들기",
  soft: "가볍게 젓기",
  herb: "얼음 채우기",
  blendprep: "블렌더 준비",
  blend: "블렌딩",
  reserve: "따로 준비하기",
  dry: "얼음 없이 흔들기",
  steam: "커피 붓기",
  cream: "크림 띄우기",
  spoon: "시럽 섞기",
  ginger: "재료 으깨기",
  float: "위에 띄우기",
  soda: "탄산수 더하기",
  extra: "얼음 더하기",
  serve: "잔에 옮기기",
};
const plans = D.map(() => ["load", "shake", "strain"]);
function assignStages(ids, seq) {
  for (const n of ids) plans[n] = seq.split(" ");
}
assignStages([0, 4, 5, 6], "chill load shake+strain");
assignStages([1], "mint herb top");
assignStages([2, 3, 14, 20, 29, 38, 61, 62], "ice fill soft");
assignStages([7, 8, 59, 90], "ice add top");
assignStages([9, 27, 31, 71], "add fill soft");
assignStages([10, 23, 88], "shake strain top");
assignStages(
  [12, 13, 16, 17, 36, 41, 45, 46, 51, 73, 96, 98],
  "mix stir strain",
);
assignStages([15], "sugar crush fill+soft");
assignStages([18, 49, 72], "load shake+strain garnish");
assignStages([19, 35, 54], "muddle fill soft");
assignStages([28], "ice fill layer");
assignStages([32, 37], "ice fill garnish");
assignStages([34, 60, 95], "blendprep blend+serve garnish");
assignStages([42], "chill add top");
assignStages([48], "spoon shake strain");
assignStages([52], "shake strain layer");
assignStages([53], "rim stir strain");
assignStages([55], "sugar fill garnish");
assignStages([56], "fill soft extra");
assignStages([64], "rim shake strain");
assignStages([66], "ginger shake strain");
assignStages([68], "steam soft cream");
assignStages([75], "blendprep blend serve");
assignStages([77, 78], "reserve shake+strain layer");
assignStages([79, 80], "ginger shake+strain float");
assignStages([82], "prep fill finish");
assignStages([83], "reserve shake+strain garnish");
assignStages([85], "add soft garnish");
assignStages([86], "shake dry strain+soda");
assignStages([87, 89], "rinse stir strain");
assignStages([91], "load shake strain");
assignStages([94], "shake serve top");
assignStages([101], "reserve blend serve");
plans[59][2] = "layer";
plans[78][2] = "top";
plans[80][2] = "top";
plans[60][2] = plans[95][2] = "extra";
// Carbonated water is a distinct pour, not just a rising liquid level.
// Keep the existing recipe steps and the order described in their guide.
plans[1]=["mint","soda+herb","add+soda+soft"];
plans[3][1]="fill+soda";
plans[7][2]="soda+soft";
plans[10][2]="soda";
plans[14][1]="fill+soda";
plans[27][1]="ice+soda";
const stageName = (x) =>
  x
    .split("+")
    .map((y) => actions[y])
    .join(" · ");
let frameHandle = 0;
Promise.all([finishedDrink.ready,guideTools.ready]).then(()=>{if(page===5&&$("#bench"))playStep();});
const garnishes = {};
function trimFor(keys, ...types) {
  for (const k of keys) garnishes[k] = types;
}
trimFor([1], "mint", "lime");
trimFor([2, 90], "half");
trimFor([3, 28, 96], "orange");
trimFor([7], "half", "zest");
trimFor([8, 26, 27, 31, 54, 59, 64], "lime");
trimFor([9, 16, 46, 58, 82, 85], "peel");
trimFor([10, 71], "lemon");
trimFor([12], "olive");
trimFor([13, 20, 33, 38, 48, 53, 73, 87, 89, 100], "zest");
trimFor([14], "lemon", "cherry");
trimFor([15, 32, 45, 55, 77], "peel", "cherry");
trimFor([17, 24], "cherry");
trimFor([18], "half", "cherry");
trimFor([19, 47, 78, 94, 101], "mint");
trimFor([30], "bean1", "bean2", "bean3");
trimFor([34], "straw", "pine", "cherry");
trimFor([37], "orange");
trimFor([39, 84], "spice");
trimFor([40, 41], "leaf");
trimFor([49, 98], "zest", "cherry");
trimFor([51], "celery");
trimFor([56], "mint", "spice");
trimFor([57], "berry");
trimFor([60, 83], "passion");
trimFor([63], "oil");
trimFor([66], "orange", "pine");
trimFor([69], "pine");
trimFor([72], "mint", "pine", "green");
trimFor([75], "mint", "pine");
trimFor([79], "ginger");
trimFor([81], "drops");
trimFor([88], "black");
trimFor([91], "straw", "orange");
trimFor([92], "pine", "cherry");
trimFor([93], "chili");
trimFor([95], "pine", "trio");
trimFor([99], "zest", "grape");

function finishDrink() {
  if (page !== 5 || step !== 2 || $(".handoff")) return;
  const d = D[idx],
    repeat = S.log.includes(idx);
  if (!repeat) {
    S.log.push(idx);
    save();
  }
  const modal = document.createElement("dialog");
  modal.className = "handoff";
  modal.innerHTML = view("views/finish", {
    name: d.n,
    english: d.e,
    message: repeat ? "내 기록에 있는 메뉴" : "제작 기록에 추가했어",
    price: won(sale(d)),
  });
  document.body.append(modal);
  modal.onclose = () => {
    cancelAnimationFrame(frameHandle);
    modal.remove();
    page = 4;
    render();
    scrollTo(0, 0);
  };
  modal.querySelector("#closeService").onclick = () => modal.close();
  modal.querySelector("#again").onclick = () => playStep(false, true);
  modal.showModal();
  playStep(false, true);
}
function deliver(glass, d) {
  const out = $("#service"),
    c = out.getContext("2d"),
    start = performance.now(),
    still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  c.imageSmoothingEnabled = false;
  const R = (x, y, w, h, fill) => {
    c.fillStyle = fill;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  const oval = (x, y, w, h, color) => {
    for (let j = -h; j <= h; j++) {
      let dx = Math.round(w * Math.sqrt(1 - (j / h) ** 2));
      R(x - dx, y + j, dx * 2, 1, color);
    }
  };
  const sparkle = (x, y, v, tone) => {
    if (v < 1) return;
    R(x - v, y, v * 2 + 1, 1, tone);
    R(x, y - v, 1, v * 2 + 1, tone);
    R(x - 1, y - 1, 3, 3, "#fff");
  };
  const clamp = (t) => Math.max(0, Math.min(t, 1));
  function slide(now) {
    if (!out.isConnected) return;
    const sec = still ? 2.05 : (now - start) / 1000,
      u = clamp((sec - 0.16) / 1.1),
      p = 1 - (1 - u) ** 2.55;
    const bg = c.createLinearGradient(0, 0, 0, 164);
    bg.addColorStop(0, "#191329");
    bg.addColorStop(0.46, "#542252");
    bg.addColorStop(0.47, "#20162e");
    bg.addColorStop(1, "#49243f");
    R(0, 0, 280, 164, bg);
    for (let col = 0; col < 2; col++) {
      const x = col ? 210 : 0;
      for (let j = 0; j < 2; j++) {
        const y = 34 + j * 33;
        R(x, y, 70, 3, "#22152e");
        R(x, y, 70, 1, "#af5287");
        for (let k = 0; k < 5; k++) {
          const xx = x + 4 + 13 * k,
            h = 11 + ((k * 3 + j * 4 + col * 3) % 7),
            v = ["#633863", "#395369", "#913e63", "#4f3870"][(j + k + col) % 4];
          R(xx + 2, y - h - 7, 4, 8, v);
          R(xx, y - h, 8, h, v);
          R(xx + 1, y - h + 4, 6, 5, "#f6b59855");
          R(xx + 1, y - h + 1, 1, h - 3, "#fff3");
        }
      }
    }
    for (let j = 0; j < 6; j++) {
      let y = 78 + 3 * j * j;
      R(0, y, 280, 1, "#a9547844");
      R((j * 53) % 220, y + 2, 50, 1, "#ffa37522");
    }
    R(0, 77, 280, 2, "#e879ae");
    R(0, 80, 280, 1, "#7c356d");
    for (let j = 0; j < 18; j++)
      R((j * 37) % 278, 84 + j * 4, 9 + (j % 9), 1, "#f379ac27");
    const handoff = clamp(sec / 0.42),
      co = 140 + Math.round(195 * (1 - handoff) ** 3);
    oval(co, 142, 62, 13, "#150f23");
    oval(co, 139, 60, 12, "#c48a69");
    oval(co, 138, 57, 11, "#322039");
    oval(co, 138, 51, 9, "#875065");
    oval(co, 138, 49, 8, "#372240");
    const x = Math.round(-42 + 182 * p),
      y = Math.round(88 + 49 * p),
      z = 0.58 + 0.61 * p;
    oval(x, y + 2, Math.round(34 * z), Math.round(5 * z), "#110d20ad");
    if (u > 0 && u < 0.87)
      for (let j = 0; j < 3; j++)
        R(
          x - 54 - j * 8,
          y - 4 - j * 7,
          Math.ceil(27 * (1 - u)),
          1,
          "#ffdfb699",
        );
    c.drawImage(
      glass,
      Math.round(x - 110 * z),
      Math.round(y - 112 * z),
      Math.round(220 * z),
      Math.round(126 * z),
    );
    if (sec > 1.02) {
      for (let j = 0; j < 6; j++) {
        const v = clamp((sec - 1.02 - j * 0.09) / 0.54),
          r = still ? 3 : Math.round(5 * Math.sin(Math.PI * v));
        sparkle(
          140 + (j % 2 ? 1 : -1) * (57 + j * 5),
          [54, 87, 104, 43, 76, 61][j] - v * 12,
          r,
          j % 2 ? "#ff96d3" : "#70fff2",
        );
      }
    }
    if (sec < 2.05) frameHandle = requestAnimationFrame(slide);
  }
  slide(start);
}

// Guide states are reconstructed from previous recipe actions, so direct
// step navigation and replay do not reset a filled glass to empty.
const guideToolActions=new Set(["load","shake","dry","ginger","spoon","mix","stir","blendprep","blend","reserve"]);
const guidePourActions=new Set(["add","fill","top","strain","serve","steam","soda","float","layer","cream"]);
// Keep the three recipe steps, but serialize their visual sub-actions.
// Auto-insert serving ice before a pour only when no explicit ice step exists.
function guideSequence(d){
  const stages=plans[d.i].map(stage=>stage.split("+").flatMap(a=>a==="crush"?["muddle","ice"]:[a]));
  if(finishedDrink.effects(d).ice!==null&&!stages.flat().some(a=>["ice","herb"].includes(a))){
    const stage=stages.find(seq=>seq.some(a=>["fill","strain","serve","top","soda","add"].includes(a)));
    if(stage)stage.splice(stage.findIndex(a=>["fill","strain","serve","top","soda","add"].includes(a)),0,"ice");
  }
  return stages;
}
function guideDuration(a){
  if(a==="ice"||a==="herb"||a==="extra")return 530;
  if(a==="soda")return 2700;
  if(a==="strain")return 3500;
  if(guidePourActions.has(a))return 2600;
  if(a==="garnish"||a==="finish")return 0;
  if(["shake","dry","stir","soft","blend"].includes(a))return 880;
  return 760;
}
// Place the serving glass only when entering a glass scene. Do not
// re-place it between adjacent pouring, ice and garnish actions.
function guidePlacement(d,stageIndex){
  const stages=guideSequence(d),seq=stages[stageIndex];
  let prior=stages.slice(0,stageIndex).flat().at(-1);
  return seq.map(a=>{
    const place=!guideToolActions.has(a)&&(!prior||guideToolActions.has(prior));
    prior=a;return place?320:0;
  });
}
function guideFrame(seq,elapsed,placement=[]){
  let remaining=Math.max(0,elapsed),index=0;
  const duration=i=>guideDuration(seq[i])+(placement[i]??0);
  const total=seq.reduce((sum,a,i)=>sum+duration(i),0);
  for(;index<seq.length-1;index++){
    if(remaining<duration(index))break;
    remaining-=duration(index);
  }
  const settle=placement[index]??0;
  if(remaining<settle){
    const progress=remaining/settle;
    return {index,t:0,total,placing:true,glassOffset:-12*(1-progress)**2};
  }
  return {index,t:guideDuration(seq[index])===0?1:Math.min(1,(remaining-settle)/guideDuration(seq[index])),
    total,placing:false,glassOffset:0};
}
function guideGlassState(d,stageIndex,actionIndex,t,final){
  const stages=guideSequence(d),plan=stages.flat();
  const at=stages.slice(0,stageIndex).flat().length+actionIndex;
  const action=plan[at],iceAllowed=finishedDrink.effects(d).ice!==null;
  const state={fill:0,ice:false,rim:false,garnish:false,details:false};
  const fillFor={mint:.12,muddle:.12,rinse:.06,add:.36,fill:.85,steam:.78,
    strain:.8,serve:.8,top:1,soda:1,float:1,layer:1,cream:1};
  const clamp=n=>Math.max(0,Math.min(1,n));
  function apply(a,u,index){
    if(["ice","crush","herb","extra"].includes(a)&&iceAllowed){state.ice=true;state.iceProgress=u;}
    if(a==="rim"||a==="chill"&&d.i===0){state.rim=u>.45;}
    if(a==="garnish"){state.garnish=u>0;state.garnishProgress=u;}
    if(a in fillFor){
      const lastPour=guidePourActions.has(a)&&!plan.slice(index+1).some(next=>guidePourActions.has(next));
      const target=lastPour?1:d.i===1&&a==="soda"?.24:
        d.i===1&&a==="add"?.60:fillFor[a];
      state.fill=state.fill+(Math.max(state.fill,target)-state.fill)*u;
    }
  }
  plan.slice(0,at).forEach((a,i)=>apply(a,1,i));
  // Rise only while the stream is active, never during stirring/garnishing.
  const u=guidePourActions.has(action)?guidePourProgress(t,action):1-(1-clamp(t))**3;
  apply(action,u,at);
  if(["soft","stir"].includes(action)&&state.ice){
    const envelope=Math.max(0,Math.min(1,t/.18,(1-t)/.2));
    state.iceAgitation=Math.sin(t*15)*envelope;
  }
  if(final&&!guideToolActions.has(action)&&!["ice","chill","prep","rim"].includes(action)){
    state.rim=state.rim||t>=1;
    state.garnish=t>=1;state.garnishProgress=t>=1?1:0;
    state.details=t>=1;
  }
  return state;
}

function playStep(only = false, serving = false) {
  cancelAnimationFrame(frameHandle);
  const el = serving ? document.createElement("canvas") : $("#bench");
  if (!el) return;
  if (serving) {
    el.width = 220;
    el.height = 126;
  }
  const ctx = el.getContext("2d"),
    d = D[idx],
    i = d.i,
    s = step,
    seq = guideSequence(d)[s],
    placement = guidePlacement(d,s),
    start = performance.now(),
    reduce = !only && matchMedia("(prefers-reduced-motion:reduce)").matches;
  const r = (x, y, w, h, c) => {
    ctx.fillStyle = c;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  const dot = (x, y, a, c) => {
    for (let j = -a; j <= a; j++) {
      let w = Math.round(Math.sqrt(a * a - j * j));
      r(x - w, y + j, w * 2 + 1, 1, c);
    }
  };
  const ice = (x, y) => {
    r(x, y, 10, 10, "#b5eaffaa");
    r(x + 1, y + 1, 7, 7, "#98abd999");
    r(x, y, 9, 2, "#faffff");
    r(x, y, 2, 9, "#eafaff");
    r(x + 6, y + 6, 3, 3, "#c6eaff");
  };
  const leaf = (x, y) => {
    dot(x - 4, y - 4, 5, "#4aab5e");
    dot(x + 3, y - 6, 4, "#c0ef68");
    r(x - 1, y - 3, 2, 6, "#70c664");
  };
  const star = (x, y, c) => {
    r(x - 3, y, 7, 1, c);
    r(x, y - 3, 1, 7, c);
    r(x - 1, y - 1, 3, 3, c);
  };
  const decor = s === 2 ? garnishes[i] || [] : [];
  const delay = decor[0] === "bean1" ? 180 : 340;
  const garnishCount=s===2?Math.max(decor.length,finishedDrink.decorations(d).length):0;
  const drawTime = garnishCount ? 440 + (garnishCount - 1) * delay : 0;
  function line(x, y, u, v, c, w = 1) {
    const n = Math.ceil(Math.max(Math.abs(u - x), Math.abs(v - y), 1));
    for (let j = 0; j <= n; j++)
      r(x + ((u - x) * j) / n, y + ((v - y) * j) / n, w, w, c);
  }
  function garnish(time, rim, level, width) {
    decor.forEach((a, h) => {
      const u = Math.min(1, (time - h * delay) / 880);
      if (u <= 0) return;
      const l = Math.min(1, u / 0.79),
        fall = l * l * (3 - 2 * l),
        rest = u > 0.79 ? Math.sin(((u - 0.79) * Math.PI) / 0.21) : 0;
      let side =
        ["mint", "straw", "celery", "green"].includes(a) ||
        (i === 66 && a === "orange") ||
        (i === 7 && a === "zest")
          ? -1
          : 1;
      const pick = ["cherry", "olive", "trio", "grape", "ginger"].includes(a),
        bean = a.startsWith("bean"),
        spray = ["oil", "drops", "spice"].includes(a);
      const endX = bean
        ? 110 + 6 * (h - 1)
        : pick
          ? 107
          : spray || ["passion", "leaf", "berry", "black"].includes(a)
            ? 110
            : 110 + side * (width - (a === "mint" ? 8 : 2));
      const endY = bean
        ? level - 2
        : h === 1 && i === 66
          ? rim
          : pick
            ? rim - 2
            : ({
                mint: rim + 2,
                leaf: level - 1,
                straw: rim + 2,
                celery: rim + 4,
                berry: level - 3,
                black: level - 3,
                passion: level - 4,
                half: rim - 1,
              }[a] ?? rim);
      if (spray) {
        if (a === "oil" && u < 0.85) {
          let x = 109 + 15 * Math.sin(u * 5);
          for (let k = -10; k < 10; k++)
            r(
              x + k,
              rim - 16 + Math.sin(k * 0.24 + u * 6) * 3,
              2,
              4,
              "#ffde53",
            );
        }
        for (let j = 0; j < (a === "drops" ? 3 : 17); j++) {
          const t = Math.min(1, Math.max(0, (u - (j % 5) * 0.065) * 1.6));
          if (!t || (a === "oil" && t === 1)) continue;
          let x = 110 + (a === "drops" ? 6 * (j - 1) : ((j * 13) % 23) - 11),
            y = level - 4 - (1 - t * t) * 31;
          if (a === "drops") dot(x, y, 1, "#aa3931");
          else r(x, y, 1, 2, a === "oil" ? "#ffed82" : "#945133");
        }
        return;
      }
      const x = Math.round(endX + side * (1 - fall) * 22),
        y = Math.round(endY - (1 - fall) * (endY + 12) + rest * 1.6);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(side * ((1 - fall) * 0.38 - rest * 0.06));
      if (pick) {
        let w = width + 8;
        line(-w, 3, w, -4, "#ae6849", 2);
        line(-w, 3, w, -4, "#ffda86");
        dot(-w, 3, 2, "#ffcf72");
        for (let j = 0; j < (a === "trio" ? 3 : 1); j++) {
          let xx = a === "trio" ? (j - 1) * 11 : 0,
            yy = -Math.round((xx * 3) / w);
          if (a === "ginger") {
            r(-7, -4, 14, 9, "#f3b94a");
            r(-5, -5, 8, 2, "#ffeca5");
            return;
          }
          const fruit = a === "olive" || a === "grape";
          dot(xx, yy, 6, fruit ? "#576a34" : "#94163c");
          dot(xx, yy - 1, 5, fruit ? "#a7c64c" : "#f63961");
          dot(xx - 2, yy - 3, 1, "#fff2cc");
          if (a === "olive") dot(2, 0, 2, "#e5512b");
        }
      } else if (["orange", "half", "lemon", "lime"].includes(a)) {
        const colors =
          a === "lime"
            ? ["#5bbb47", "#c1eb69"]
            : a === "lemon"
              ? ["#f9cd34", "#ffee82"]
              : ["#ff862d", "#ffbc46"];
        ctx.rotate(a === "half" ? -0.47 : 0.16);
        for (let j = -12; j <= (a === "half" ? 0 : 12); j++) {
          let w = Math.floor(Math.sqrt(144 - j * j));
          for (let k = -w; k <= w; k++) {
            let m = Math.hypot(k, j);
            if (j >= 0 && Math.abs(k) < 1 && a !== "half") continue;
            r(
              k,
              j,
              1,
              1,
              m > 10
                ? colors[0]
                : m > 9 ||
                    Math.abs(k) < 1 ||
                    Math.abs(j) < 1 ||
                    Math.abs(k) === Math.abs(j)
                  ? "#fff4be"
                  : colors[1],
            );
          }
        }
      } else if (a === "mint" || a === "leaf") {
        if (a === "mint") line(0, 8, -2, -10, "#80bf42", 2);
        for (const [vx, vy] of a === "mint"
          ? [
              [-12, -11],
              [0, -19],
              [10, -12],
              [-8, -5],
            ]
          : [
              [8, -5],
              [-6, -6],
            ]) {
          for (let j = 0; j < 11; j++) {
            let k = j / 10,
              b = Math.round(Math.sin(k * Math.PI) * 4);
            line(
              vx * k - (b * vy) / 16,
              vy * k + (b * vx) / 16,
              vx * k + (b * vy) / 16,
              vy * k - (b * vx) / 16,
              vx > 0 ? "#3db278" : "#81d845",
              2,
            );
          }
          line(0, 0, vx * 0.82, vy * 0.82, "#d3f686");
        }
      } else if (a === "straw" || a === "celery") {
        line(3, 10, -6, -21, a === "celery" ? "#a2d853" : "#ff82aa", 3);
        if (a === "celery") leaf(-6, -16);
        else
          for (let j = 0; j < 5; j++)
            line(3 - j * 2, 9 - j * 7, 5 - j * 2, 8 - j * 7, "white");
      } else if (a === "pine") {
        for (let j = -10; j <= 8; j++) {
          let w = Math.floor((j + 10) * 0.56);
          r(-w, j, 2 * w + 1, 1, j > 5 ? "#c68132" : "#ffdc5a");
        }
        for (let j = -6; j <= 6; j += 4) r(j, 6, 2, 2, "#776129");
      } else if (a === "passion") {
        dot(0, 0, 10, "#822356");
        dot(0, -1, 8, "#fff4c2");
        dot(0, -1, 7, "#ffad28");
        for (let j = 0; j < 8; j++)
          r(4 * Math.cos(j * 2.4), 4 * Math.sin(j * 2.4) - 1, 2, 1, "#572033");
      } else if (a === "berry" || a === "black") {
        for (let j = 0; j < 9; j++)
          dot(
            ((j % 3) - 1) * 3,
            Math.floor(j / 3) * 3 - 4,
            2,
            a === "black" ? "#59407c" : "#ed3168",
          );
        r(-4, -6, 2, 2, "#ffbbcc");
      } else if (a === "chili") {
        line(-8, -14, -3, -10, "#7bcd55", 2);
        for (let j = 0; j < 19; j++)
          r(
            -4 + 6 * Math.sin(j * 0.13),
            j - 10,
            Math.ceil((19 - j) / 3),
            1,
            "#ff4146",
          );
      } else if (bean) {
        dot(0, 0, 2, "#552e20");
        line(-1, 1, 1, -1, "#af7955");
      } else {
        for (let j = -9; j < 12; j++) {
          let v = Math.sin(j * 0.43);
          r(v * 6, j, 4, 1, v < 0 ? "#e8a244" : "#fff0b1");
          r(
            v * 6,
            j,
            2,
            1,
            a === "green" ? "#a0cc58" : a === "peel" ? "#ff8434" : "#ffdf52",
          );
        }
      }
      ctx.restore();
      if (!bean && u < 0.86) {
        const lift = Math.max(0, (u - 0.71) * 240),
          gap = 2 + lift / 6,
          tip = y - (pick ? 3 : 7) - lift;
        for (let k of [-1, 1]) {
          line(x + gap * k, tip, x + side * 10 + k * 2, tip - 32, "#967fa9", 2);
          line(x + gap * k, tip, x + side * 10 + k * 2, tip - 32, "#f6e2ff");
        }
      }
      if (u > 0.83 && u < 0.98) star(endX + side * 13, endY - 10, "#fff6bf");
    });
  }

  function scene(a, t, final, elapsed, actionIndex=0, glassOffset=0) {
    const p = Math.min(1, t * 1.4),
      wave = Math.sin(25 * t),
      ease = 1 - (1 - p) ** 3;
    ctx.clearRect(0, 0, 220, 126);
    if (!serving) {
      for (let f of [0, 1]) {
        ctx.save();
        if (f) {
          ctx.translate(220, 0);
          ctx.scale(-1, 1);
        }
        for (let j = 0; j < 3; j++) {
          let y = 33 + 31 * j;
          r(0, y, 38, 2, "#6d4476");
          r(0, y + 2, 38, 1, "#33203f");
          for (let k = 0; k < 3; k++) {
            let x = 2 + k * 12,
              h = 9 + ((k + j + f) % 3) * 3,
              c = ["#613659", "#305067", "#56416c"][(k + j + f) % 3];
            r(x + 2, y - h - 6, 4, 6, c);
            r(x, y - h, 8, h, c);
            r(x + 1, y - h + 3, 6, 5, "#181831");
            r(x + 2, y - h + 4, 4, 1, "#fff4");
          }
        }
        ctx.restore();
      }
      r(0, 107, 220, 19, "#291939");
      r(0, 107, 220, 1, "#b05b99");
      r(0, 109, 220, 2, "#5a305a");
      r(66, 113, 88, 2, "#100d20");
      r(83, 116, 54, 1, d.c + "88");
    }
    if(!serving&&!only&&guideTools.scene(ctx,a,t,d.c))return;
    // Render drinking glasses from the
    // approved shared art rather than the old generic geometric glass.
    if(!serving&&!guideToolActions.has(a)){
      const visual=only?{fill:1,ice:true,rim:true,details:true,garnish:t>0,garnishProgress:t}:
        guideGlassState(d,s,actionIndex,t,final);
      const box=finishedDrink.glassLayout(d);
      if(box){
        const z=Math.min(1.45,82/box.h,105/box.w);
        const left=110-box.x*z,top=111-box.bottom*z+glassOffset;
        if(final&&drawTime){
          const progress=only?t:Math.max(0,Math.min(1,elapsed/drawTime));
          visual.garnish=progress>0;visual.garnishProgress=progress;
        }
        const model=finishedDrink.guideLayout(d,visual);
        const g={x:left+model.x*z,glassTop:top+model.glassTop*z,rim:top+model.rim*z,surface:top+model.surface*z,
          halfWidth:model.halfWidth*z,rimHalfWidth:model.rimHalfWidth*z,height:model.height*z,ice:model.ice};
        // Stream and submerged tool tips are behind the actual glass/ice.
        if(!only)guideTools.overlay(ctx,a,t,g.rim,g.height,d.c,g,"stream");
        ctx.save();ctx.translate(left,top);ctx.scale(z,z);
        const rendered=finishedDrink.paint(ctx,d,visual);ctx.restore();
        if(rendered){
          if(!only)guideTools.overlay(ctx,a,t,g.rim,g.height,d.c,g,"tool");
          return;
        }
      }
    }
    const mixer = ["load", "shake", "dry", "ginger", "spoon"].includes(a),
      mix = ["mix", "stir"].includes(a),
      blend = a.startsWith("blend"),
      shaking = ["shake", "dry"].includes(a);
    const glass = d.g[0],
      type = mixer
        ? "shaker"
        : blend
          ? "blend"
          : mix
            ? "mix"
            : /록스|패션드|뮬 컵/.test(glass)
              ? "short"
              : /플루트/.test(glass)
                ? "thin"
                : /와인|고블릿|허리케인/.test(glass)
                  ? "wine"
                  : /마티니|칵테일|쿠페/.test(glass)
                    ? "v"
                    : "tall";
    const stem = ["v", "thin", "wine"].includes(type),
      y0 = {
        shaker: 49,
        blend: 34,
        mix: 44,
        short: 67,
        tall: 41,
        thin: 33,
        wine: 40,
        v: 46,
      }[type],
      base = stem ? 82 : blend ? 92 : 111;
    const half = (y) => {
      let u = (y - y0) / (base - y0);
      return Math.round(
        {
          shaker: 22 - 6 * u,
          blend: 25 - 9 * u,
          mix: 23 - 4 * u,
          short: 25 - 3 * u,
          tall: 17 - 2 * u,
          thin: 11 - 6 * u,
          wine: 19 + 8 * Math.sin(Math.PI * u) - 13 * u,
          v: 37 - 35 * u,
        }[type],
      );
    };
    const blank = [
      "prep",
      "chill",
      "rim",
      "ice",
      "sugar",
      "crush",
      "reserve",
    ].includes(a);
    let fill = blank
      ? 0
      : ({
          mint: 0.15,
          herb: 0.35,
          muddle: 0.14,
          ginger: 0.1,
          spoon: 0.18,
          rinse: 0.08,
          load: 0.44,
          add: 0.32,
          mix: 0.6,
          stir: 0.66,
          shake: 0.55,
          dry: 0.55,
          steam: 0.65,
          blendprep: 0.5,
          blend: 0.75,
        }[a] ?? (final ? 0.88 : 0.72));
    if (s === 1 && [10, 23, 78, 80, 88, 94].includes(i)) fill = 0.54;
    const pouring = [
      "load",
      "add",
      "fill",
      "top",
      "mix",
      "strain",
      "serve",
      "steam",
      "soda",
      "float",
      "layer",
      "cream",
    ].includes(a);
    let prior = ["top", "soda", "cream", "float", "layer"].includes(a)
      ? 0.55
      : a === "fill" && plans[i][0] === "add"
        ? 0.27
        : 0;
    if (pouring) fill = prior + (fill - prior) * guidePourProgress(t,a);
    let liquid = d.c;
    if (i === 28) liquid = "#ffb13e";
    if (i === 8 && s === 1) liquid = "#deecaa";
    if (i === 59) liquid = "#e6be64";
    if (i === 77) liquid = "#edc378";
    if (i === 52) liquid = "#f2e399";
    if (a === "herb") liquid = "#acdfdf";
    if (a === "reserve") {
      liquid = i === 77 ? "#931947" : "#f3ce74";
      fill = 0.5;
    }
    const surface = base - Math.round((base - y0) * fill);
    ctx.save();
    if (shaking) {
      let speed = t < 0.85 ? 1 : 0;
      ctx.translate(110 + wave * 12 * speed, 73 + wave * 5 * speed);
      ctx.rotate((0.35 + wave * 0.18) * speed);
      ctx.translate(-110, -73);
    }
    if (stem) {
      r(108, 81, 4, 28, "#a495c9");
      r(109, 81, 1, 29, "#fff");
      r(94, 110, 32, 2, "#cac4fa");
      r(103, 108, 14, 2, "#b59bdd");
    }
    if (blend) {
      r(91, 92, 38, 20, "#725993");
      r(95, 95, 30, 13, "#352b56");
      r(103, 99, 14, 4, a === "blend" ? "#7af4db" : "#ee8bbf");
    }
    if (i === 68) {
      r(125, 55, 15, 3, "#b0b7cd");
      r(137, 57, 3, 25, "#b0b7cd");
      r(125, 82, 14, 3, "#b0b7cd");
    }
    for (let y = y0; y <= base; y++) {
      let w = half(y),
        x = 110 - w;
      r(x, y, w * 2, 1, mixer ? "#716e95" : "#a7caff24");
      if (y >= surface && fill) {
        let color = liquid;
        if (a === "layer" && i === 28 && y > base - 25 * p) color = "#e94747";
        if (a === "layer" && i !== 28 && y < surface + 10 * p)
          color = i === 77 ? "#971c48" : i === 59 ? "#713523" : "#933465";
        if (a === "cream" && y < surface + 13 * p) color = "#fbe8cd";
        if (a === "float" && y < surface + 6 * p) color = "#ad7635";
        r(x, y, w * 2, 1, color);
        r(x, y, w * 2, 1, "#2c112d35");
        if (y === surface) r(x, y, w * 2, 1, "#fff9");
      }
      r(x, y, 2, 1, "#e1e4ff");
      r(108 + w, y, 2, 1, "#b3a2d8");
      if (w > 6) {
        r(x + 4, y, 2, 1, "#fff6");
        r(105 + w, y, 3, 1, "#25164344");
      }
      if (y === y0 || y === base) r(x, y, w * 2, 2, "#efe4ff");
    }
    if (a === "sugar") {
      r(105, 100, 10, 10, "#ffefd9");
      r(107, 100, 6, 3, "#c57543");
    }
    if (
      (a === "mint" || a === "muddle" || i === 1 || i === 35) &&
      type !== "v"
    ) {
      leaf(106, 106);
      dot(116, 103, 5, "#c1dd54");
    }
    if (["muddle", "ginger", "crush"].includes(a)) {
      let y = base - 5 + Math.min(0, wave * 7);
      r(103, y - 66, 8, 64, "#d3935e");
      r(102, y - 6, 11, 7, "#996440");
    }
    const cubes =
      a === "ice" ||
      a === "crush" ||
      a === "herb" ||
      (a === "rim" && i === 64) ||
      (!blank &&
        !mixer &&
        !blend &&
        !stem &&
        !["mint", "muddle", "ginger", "rinse", "steam"].includes(a) &&
        !d.g[1].includes("없") &&
        i !== 68 &&
        i !== 86 &&
        i !== 51 &&
        i !== 89 &&
        !(s === 0 && [27, 31, 85].includes(i)) &&
        guideGlassState(d,s,actionIndex,t,final).ice);
    if (cubes)
      for (let k = 0; k < 3; k++) {
        let q = ["ice", "crush", "herb"].includes(a)
          ? Math.min(1, Math.max(0, (t - k * 0.15) * 2.4))
          : 1;
        ice(99 + (k % 2) * 12, (base - 13 - k * 10) * q * q + 10 * (1 - q * q));
      }
    if (!serving && (a === "stir" || a === "soft" || a === "spoon")) {
      let x = 110 + Math.round(Math.sin(t * 14) * Math.min(10, half(y0) - 3));
      r(x, y0 - 23, 2, base - y0 + 13, "#e9d8ff");
      dot(x + 1, y0 - 23, 3, "#ecc99b");
      r(x - 3, Math.max(surface, y0) + 2, 7, 1, "white");
    }
    if (a === "dry") {
      r(93, surface - 4, 34, 6, "#fff4dc");
      for (let j = 0; j < 10; j++)
        dot(95 + 3 * j, surface - 4 - (j % 3), 2, "#fff4dc");
    }
    if (shaking) {
      r(87, 45, 46, 5, "#e0d8fb");
      r(91, 39, 38, 6, "#a5a5ce");
      r(96, 33, 28, 6, "#8482ac");
      r(101, 24, 18, 10, "#d7d3fb");
      r(99, 22, 22, 3, "#fdf5ff");
      r(99, 61, 22, 23, "#282543");
      r(102, 64, 16, 16, a === "dry" ? "#fff3da" : d.c);
      star(110, 72, "white");
    }
    if (a === "blend") {
      r(82, 29, 56, 6, "#9991ba");
      r(103, 24, 14, 5, "#ded5f9");
      for (let k = 0; k < 24; k++)
        r(110 + Math.sin(t * 30 + k) * 14, 58 + k, 3, 2, "#fff9");
    }
    ctx.restore();
    if (pouring && !serving && !guideTools.pour(ctx,a,t,y0,liquid) && t>.20 && t<.80) {
      let x = 110,
        y = y0 - 14;
      r(
        x - 1,
        y,
        3,
        Math.max(1, surface - y),
        a === "cream" ? "#fff6db" : liquid,
      );
      r(x - 1, y, 1, surface - y, "#fff8");
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.65);
      r(-6, -5, 13, 5, "#fce3fd");
      r(-7, -15, 14, 11, "#b4abdb");
      r(-13, -37, 26, 24, "#74658f");
      r(-10, -34, 4, 19, "#d8cdff");
      r(-12, -18, 24, 3, liquid);
      ctx.restore();
    }
    if (i === 83 && final) {
      r(156, 72, 12, 2, "#faf4ff");
      r(157, 74, 10, 20, "#f5d679");
      r(161, 94, 2, 16, "white");
      r(155, 110, 14, 2, "#f5eeff");
    }
    if (a === "rim" || (i === 0 && a === "chill"))
      for (let k = 0; k < half(y0); k++) r(110 - k, y0 - (k % 3), 1, 3, "#fff");
    if (final && p > 0.6) {
      if (i === 30 || i === 81 || i === 86 || i === 57) {
        let w = half(surface) - 2;
        r(110 - w, surface - 3, 2 * w, 5, i === 30 ? "#e3b48e" : "#fff4da");
      }

      if (i === 0 || i === 64)
        for (let k = 0; k < half(y0); k++)
          r(110 - k, y0 - (k % 3), 1, 3, "#fff");
    }
    if (d.v[4] && final)
      for (let k = 0; k < 10; k++)
        r(
          106 + ((k * 7) % 9),
          surface +
            3 +
            ((k * 5 + Math.round(15 * (1 - t))) %
              Math.max(4, base - surface - 9)),
          1,
          2,
          "#fffc",
        );
    if (final) garnish(elapsed, y0, surface, half(y0));
    if (!serving && (final || a === "chill")) {
      star(64, 41, "#ffbce3");
      star(157, 60, "#77eadc");
      star(143, 21, "#fff");
    }
  }
  function tick(now) {
    if (!el.isConnected) return;
    const total=guideFrame(seq,0,placement).total;
    const wait=only?0:total;
    const dt=reduce?wait+drawTime:Math.max(0,now-start);
    const frame=guideFrame(seq,dt,placement);
    const n=only?seq.length-1:frame.index;
    scene(seq[n],only?Math.min(1,dt/Math.max(1,drawTime)):frame.t,
      s===2&&n===seq.length-1,dt-wait,n,only?0:frame.glassOffset);
    if(dt<wait+drawTime)frameHandle=requestAnimationFrame(tick);
  }
  if (serving) {
    scene(seq.at(-1), 1, true, drawTime + 100);
    const completed=document.createElement("canvas");
    completed.width=110;completed.height=92;completed.dataset.art=d.i;
    paintRecipeCard(completed,true);
    ctx.clearRect(0,0,220,126);ctx.drawImage(completed,34,0,152,126);
    deliver(el, d);
    return;
  }
  tick(start);
}
function setStage(n) {
  step = n;
  render();
  const top = $(".workbench").getBoundingClientRect().top;
  if (top < 0) scrollBy(0, top - 8);
}
function guide(d) {
  const plan = guideSequence(d).map(seq=>seq.join("+"));
  return view("views/guide", {
    step: step + 1,
    servings,
    name: d.n,
    stage: stageName(plan[step]),
    garnish:
      step === 2 && garnishes[d.i]
        ? '<button class="trimReplay" onclick="playStep(true)">✦　가니시만 다시 보기　↻</button>'
        : "",
    steps: plan
      .map(
        (a, n) =>
          `<button class="${n === step ? "current" : n < step ? "done" : ""}" onclick="setStage(${n})" aria-current="${step === n ? "step" : "false"}"><span>${n < step ? "✓" : "0" + (n + 1)}</span>${stageName(a)}</button>`,
      )
      .join(""),
    instruction: d.g[step + 2],
    disabled: step ? "" : "disabled",
    next:
      step < 2
        ? "다음 단계 →"
        : S.log.includes(idx)
          ? "기록됨 · 서빙하기"
          : "기록하고 서빙하기",
    glass: d.g[0],
    ice: d.g[1],
    ingredients: ingredients(d),
  });
}
