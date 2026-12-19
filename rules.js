/* Sky Post • adapted from gamelabz Aim Trainer. See LICENSE. */
(function (root) {
  "use strict";
  const DURATION = 30000;
  const clamp = (v,lo,hi) => v < lo ? lo : v > hi ? hi : v;
  const lerp = (a,b,t) => a + (b-a)*t;
  function multiplier(combo) {
    return Math.min(5, 1 + Math.floor(combo / 4) * 0.25);
  }

  // Only the route uses this seed. Clouds and particles cannot change a run.
  function route(code) {
    if (!/^[0-9]{6}$/.test(code)) throw Error("请输入六位航线码");
    let seed = Number(code);
    function random() {
      seed = (Math.imul(1664525,seed)+1013904223) >>> 0;
      return seed / 4294967296;
    }
    const list = [];
    let last = -1;
    function place(spawn,life,kind) {
      const cells = Array.from({length:9},(_,n)=>n).filter(c=>
        c!==last && !list.some(t=>t.cell===c && t.end>spawn));
      last = cells[Math.floor(random()*cells.length)];
      list.push({id:list.length,cell:last,kind,spawn,end:Math.min(DURATION,spawn+life),phase:random()*6.28});
    }
    // Each wave has exactly two gold letters, with more decoys as speed rises.
    for (let wave=0;wave<3;wave++) {
      const count = 7+3*wave;
      for (let i=0;i<count;i++) {
        const t = wave*10000 + Math.floor(i*9800/count);
        const life = Math.round(lerp(2100,1250,t/DURATION));
        place(t,life,i===2||i===count-2?'gold':'mail');
        if (i%3===1) place(t+105,life-105,'bomb');
      }
    }
    return list;
  }

  function field(w,h) {
    const width = Math.min(w, h*1.95, 1060);
    const height = Math.min(h, w*1.42, 610);
    const radius = clamp(Math.min(width,height)/9.3,19,51);
    return {width,height,left:(w-width)/2,top:(h-height)/2,radius};
  }
  function position(t,time,f) {
    const angle=(time-t.spawn)/460+t.phase;
    const x = (t.cell%3 + .5 + .12*Math.sin(angle))/3;
    const y = (Math.floor(t.cell/3) + .5 + .08*Math.cos(angle))/3;
    return {x:x*f.width+f.left,y:y*f.height+f.top,r:f.radius};
  }
  function round(code) {
    const targets=route(code);
    const stats={clicks:0,hits:0,misses:0,bombs:0,gold:0,expired:0,score:0,combo:0,bestCombo:0,rtSum:0};
    const shots=[];
    let time=0;
    function advance(ms) {
      time=clamp(ms,time,DURATION);
      for(const t of targets) {
        if (!t.done && time>=t.end) {
          t.done=true;
          if (t.kind!=='bomb') {
            stats.expired++;
            stats.combo=0;
          }
        }
      }
    }
    function live() {return targets.filter(t=>!t.done && time>=t.spawn)}
    function shoot(ms,x,y,f) {
      advance(ms);
      if(time>=DURATION) return;
      const target=live().find(t=>{
        const p=position(t,time,f);
        return Math.abs(x-p.x)<=p.r && Math.abs(y-p.y)<=p.r;
      });
      const id=target?.id??-1;
      shots.push({time,id,u:(x-f.left)/f.width,v:(y-f.top)/f.height});
      return resolve(id);
    }
    function resolve(id) {
      const t=targets[id];
      stats.clicks++;
      if(t) t.done=true;
      if(!t || t.kind==='bomb'){
        stats.combo=0;
        if(!t){stats.misses++;return {kind:'miss',points:0}}
        stats.bombs++;
        const cost=Math.min(200,stats.score);
        stats.score-=cost;
        return {kind:'bomb',points:cost===0?0:-cost};
      }
      // Keep the original reaction bonus and combo curve. Round per letter.
      const rt=time-t.spawn;
      stats.hits++;
      stats.rtSum+=rt;
      stats.combo++;
      stats.bestCombo=Math.max(stats.combo,stats.bestCombo);
      const speed=clamp(1-(rt-300)/1400,.1,1);
      if(t.kind==='gold') stats.gold++;
      const points=Math.round(100*multiplier(stats.combo)*(.5+speed)*(t.kind==='gold'?2:1));
      stats.score+=points;
      return {kind:t.kind,points};
    }
    function replay(shot) {
      advance(shot.time);
      return resolve(shot.id);
    }
    function summary() {
      return {...stats,accuracy:stats.clicks?Math.round(100*stats.hits/stats.clicks):0,
        avg:stats.hits?Math.round(stats.rtSum/stats.hits):null};
    }
    return {get time(){return time},live,summary,advance,shoot,shots,replay,code};
  }
  const api={round,route,field,position,multiplier,DURATION};
  if(typeof module!=='undefined') module.exports=api;
  else root.SkyRules=api;
})(globalThis);
