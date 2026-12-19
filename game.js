/* Sky Post • based on gamelabz Aim Trainer. MIT license in LICENSE. */
(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const {round,field,position,DURATION}=SkyRules;
  const canvas=$('game'), ctx=canvas.getContext('2d'), sky=$('sky'), bg=sky.getContext('2d');
  const sheet=$('sheet'), bestKey='skypost.v1.best';
  let mode='menu', game, playback=false, saved, index=0, startAt, pauseAt, best=0;
  let W,H,f,scene,particles=[],labels=[],lastSky=-100,clock=0,muted=false,audio;
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  try { best=Math.max(0,Number(localStorage.getItem(bestKey))||0); } catch {}
  $('best').textContent=best;
  document.querySelectorAll('[data-pic]').forEach(i=>{
    const a=Art[i.dataset.pic],el=document.createElement('canvas');
    el.width=a.width;el.height=a.height;
    el.getContext('2d').drawImage(a,0,0);i.appendChild(el);
  });
  function sound(notes,kind='triangle'){
    if(muted || !window.AudioContext) return;
    try{
      audio??=new AudioContext();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
      notes.forEach((n,i)=>{
        const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.068;
        o.type=kind;o.frequency.value=n;
        g.gain.setValueAtTime(.055,t);g.gain.exponentialRampToValueAtTime(.0001,t+.17);
        o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.19);
      });
    }catch{}
  }
  function resize(){
    const scale=Math.max(1.5,Math.min(5,innerWidth/240,innerHeight/190));
    sky.width=Math.round(innerWidth/scale);sky.height=Math.round(innerHeight/scale);
    scene=Art.background(sky.width,sky.height,mode!=='menu');
    bg.imageSmoothingEnabled=false;lastSky=-100;
    const dpr=Math.min(window.devicePixelRatio||1,2);
    W=canvas.clientWidth;H=canvas.clientHeight;
    canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=false;
    f=field(W,H);particles=[];labels=[];
    paintSky(performance.now());
    if(mode==='playing'||mode==='paused')render();
  }
  function paintSky(now){
    const t=still?0:now;
    bg.drawImage(scene.el,0,0);
    if(mode!=='menu')return;
    const w=sky.width,h=sky.height;
    Art.blades(bg,scene.right,scene.wy,t);
    bg.drawImage(Art.balloon,Math.round(w*.786+Math.sin(t/4800)*6),Math.round(h*.25+Math.sin(t/1200)*3));
    for(let i=0;i<7;i++){
      const x=Math.round((w*.12+i*9+t*.004)%(w+40))-20;
      const y=Math.round(h*.25+Math.sin(i*5+t/1500)*6-i);
      bg.fillStyle='#305787';
      bg.fillRect(x,y,1,1);
      const dy=Math.sin(t/190+i)>0?1:-1;
      bg.fillRect(x-2,y+dy,2,1);bg.fillRect(x+1,y+dy,2,1);
    }
    for(let i=0;i<9;i++){
      const a=(t*.003+i*3)%6;
      const x=Math.round(w*(i%2?.66:.34)+Math.sin(i*7)*w*.11);
      const y=Math.round(h*(.16+i*.06));
      bg.fillStyle='#fffdd5';
      bg.fillRect(x,y,1,1);
      if(a>2){bg.fillRect(x-1,y,3,1);bg.fillRect(x,y-2,1,5)}
    }
  }

  function dialog(name,title){
    sheet.querySelectorAll('section').forEach(s=>s.hidden=s.id!==name);
    $('heading').textContent=title;
    if(!sheet.open)sheet.showModal();
    sheet.scrollTop=0;
  }
  function menu(){
    mode='menu';playback=false;sheet.close();
    $('menu').hidden=$('help').hidden=false;
    $('hud').hidden=canvas.hidden=$('pause').hidden=true;
    resize();
  }
  function start(code,replay=false){
    sheet.close();game=round(code);mode='playing';playback=replay;index=0;
    $('menu').hidden=$('help').hidden=true;
    $('hud').hidden=canvas.hidden=$('pause').hidden=false;
    clock=-1800;
    resize();
    startAt=performance.now()+1800;
    render();sound([392,523,784]);
  }
  function playRandom(){start(String(Math.floor(Math.random()*1e6)).padStart(6,'0'))}
  function finish(){
    mode='ended';
    labels=[];particles=[];render();
    const s=game.summary();
    if(!playback){
      const record=s.score>best;
      saved={code:game.code,shots:game.shots,stats:s,record};
      if(record){
        best=s.score;$('best').textContent=best;
        try{localStorage.setItem(bestKey,String(best))}catch{}
      }
    }
    $('total').textContent=s.score.toLocaleString()+' 分';
    $('record').textContent=playback?'回放结束 · 本次不计入纪录':saved.record?'刷新最高分！':'本机最高分 '+best;
    $('stats').replaceChildren();
    for(const [name,value] of [
      ['已收信件',s.hits+'/30'],['命中率',s.accuracy+'%'],['最高连击',s.bestCombo],
      ['漏接',s.expired],['触雷',s.bombs],['平均反应',s.avg===null?'—':s.avg+'ms']
    ]){
      const cell=document.createElement('div'),b=document.createElement('b');
      cell.textContent=name;b.textContent=value;cell.appendChild(b);$('stats').appendChild(cell);
    }
    $('used').textContent=game.code;
    dialog('results',s.hits===30?'全信送达':'航程结算');sound([523,659,784,1046]);
  }
  function pause(){
    if(mode!=='playing')return;
    pauseAt=performance.now();
    advance(pauseAt);
    if(mode==='ended')return;
    mode='paused';
    $('pauseInfo').textContent='航线 '+game.code+' · 剩余 '+Math.ceil((DURATION-game.time)/1000)+' 秒';
    $('resume').textContent=playback?'继续回放':'继续收信';
    $('leave').textContent=playback?'返回结算':'返回首页';
    dialog('break',playback?'回放暂停':'航程暂停');
  }
  function resume(){
    if(mode!=='paused')return;
    sheet.close();startAt+=performance.now()-pauseAt;mode='playing';
  }
  function dismiss(){
    if(mode==='paused')resume();
    else if(mode==='ended')menu();
    else sheet.close();
  }
  function feedback(x,y,event){
    const {kind,points}=event;
    const hit=kind==='gold'||kind==='mail';
    const color=hit?(kind==='gold'?'#ffdf38':'#fff8ee'):'#f34e41';
    labels.push({x,y,spawn:clock,hit,text:hit?'+'+points:kind==='bomb'?'触雷 '+points:'点空'});
    if(!playback){
      if(hit)sound(kind==='gold'?[784,988,1318]:[523,659+game.summary().combo*14]);
      else sound(kind==='bomb'?[175,110,65]:[160],'sawtooth');
    }
    if(still)return;
    for(let i=0;i<18;i++){
      const a=(Math.PI*2*i)/18+Math.random()*.3,sp=2+Math.random()*4;
      particles.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,spawn:clock,
        life:260+Math.random()*230,r:2+Math.random()*4,color:i%3?color:'#24345a'});
    }
  }
  function advance(now){
    clock=now-startAt;
    if(clock<0)return;
    if(playback){
      while(index<saved.shots.length && saved.shots[index].time<=clock){
        const shot=saved.shots[index++];
        const x=Math.max(0,Math.min(W,f.left+shot.u*f.width));
        const y=Math.max(0,Math.min(H,f.top+shot.v*f.height));
        feedback(x,y,game.replay(shot));
      }
    }
    const old=game.summary().expired;
    game.advance(clock);
    if(clock>=DURATION){finish();return}
    if(game.summary().expired>old)labels.push({x:W/2,y:H-52,spawn:clock,hit:false,text:'漏接'});
  }
  function onCanvasClick(e){
    if(mode!=='playing'||playback||e.button!==0||!e.isPrimary)return;
    advance(performance.now());
    if(mode!=='playing'||clock<0)return;
    const rect=canvas.getBoundingClientRect();
    const x=(e.clientX-rect.left)*W/rect.width;
    const y=(e.clientY-rect.top)*H/rect.height;
    feedback(x,y,game.shoot(clock,x,y,f));render();
  }
  function lettering(text,x,y,size,fill='#fff8d9'){
    ctx.font='900 '+size+'px "Microsoft YaHei", sans-serif';
    ctx.lineJoin='round';ctx.lineWidth=Math.max(4,size*.12);ctx.textAlign='center';
    ctx.strokeStyle='#233358';ctx.strokeText(text,x,y);
    ctx.fillStyle=fill;ctx.fillText(text,x,y);
  }
  function target(t){
    const {x,y,r}=position(t,game.time,f),a=Art[t.kind];
    const width=Math.round(r*1.96),height=Math.round(width*a.height/a.width);
    const left=Math.round(x-width/2),top=Math.round(y-height/2);
    ctx.fillStyle='#357fa25e';
    if(t.kind==='bomb'){
      ctx.beginPath();ctx.ellipse(x-2,y+r*.33,r*.8,r*.72,0,0,2*Math.PI);ctx.fill();
    }else ctx.fillRect(left+3,top+6,width-6,height);
    if(t.kind==='gold'){
      ctx.fillStyle='#fff778';
      for(const side of [-1,1]){
        const sx=x+side*(r+4),sy=y+side*r*.42+Math.sin(game.time/120)*4;
        ctx.fillRect(sx-2,sy-7,4,14);ctx.fillRect(sx-6,sy-2,12,4);
      }
    }
    ctx.drawImage(a,left,top,width,height);
    if(t.kind!=='bomb'){
      const fraction=(t.end-game.time)/(t.end-t.spawn);
      ctx.fillStyle='#24345a';ctx.fillRect(left,top+height+4,width,7);
      ctx.fillStyle=fraction<.25?'#ff6441':'#fff495';ctx.fillRect(left+2,top+height+6,(width-4)*fraction,3);
    }
  }
  function render(){
    const s=game.summary(),wave=Math.min(3,1+Math.floor(game.time/10000));
    $('wave').textContent=playback?'回放':'第 '+wave+' 站';
    $('combo').textContent=s.combo>1?s.combo+' 连击':'';
    $('score').textContent=s.score;
    $('time').textContent=Math.ceil((DURATION-game.time)/1000);
    $('progress').style.transform='scaleX('+(1-game.time/DURATION)+')';
    $('hint').textContent=playback?'回放中  ·  '+game.code:clock<3500?'点信封，金信双倍，避开炸弹':'第 '+wave+' 站  ·  已收 '+s.hits+'/30  ·  航线 '+game.code;
    ctx.clearRect(0,0,W,H);
    if(clock<0){
      lettering(String(Math.ceil(-clock/600)),W/2,H/2,76);
      lettering(playback?'操作回放':'点信封，避开炸弹',W/2,H/2+46,23);
      return;
    }
    for(const t of game.live())target(t);
    particles=particles.filter(p=>clock-p.spawn<p.life);
    for(const p of particles){
      const dt=(clock-p.spawn)/16,d=(1-Math.pow(.94,dt))/.06;
      ctx.globalAlpha=1-(clock-p.spawn)/p.life;ctx.fillStyle=p.color;
      ctx.fillRect(p.x+p.vx*d,p.y+p.vy*d+.03*dt*dt,p.r,p.r);
    }
    labels=labels.filter(p=>clock-p.spawn<530);
    for(const p of labels){
      const u=(clock-p.spawn)/530;
      ctx.globalAlpha=1-u*u;
      lettering(p.text,Math.max(48,Math.min(W-48,p.x)),Math.max(24,p.y-u*42),22,p.hit?'#fff476':'#ffac97');
      if(playback){
        ctx.beginPath();ctx.arc(p.x,p.y,10+u*24,0,Math.PI*2);ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.stroke();
      }
    }
    ctx.globalAlpha=1;
  }
  function loop(now){
    if(!still && now-lastSky>65 && mode==='menu'){paintSky(now);lastSky=now}
    if(mode==='playing'){advance(performance.now());if(mode==='playing')render()}
    requestAnimationFrame(loop);
  }
  function download(){
    const a=document.createElement('a');
    const blob=new Blob([JSON.stringify({version:1,durationMs:DURATION,code:saved.code,stats:saved.stats,shots:saved.shots},null,2)],{type:'application/json'});
    a.href=URL.createObjectURL(blob);a.download='SkyPost-'+saved.code+'.json';a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  }
  $('start').onclick=$('go').onclick=playRandom;
  $('help').onclick=()=>dialog('guide','收信指南');
  $('about').onclick=()=>dialog('credits','关于作品');
  $('route').onclick=()=>{
    $('code').value=saved?.code||String(Math.floor(Math.random()*1e6)).padStart(6,'0');
    $('error').textContent='';dialog('codes','航线挑战');$('code').select();
  };
  $('challenge').onclick=()=>{
    const code=$('code').value;
    if(!/^[0-9]{6}$/.test(code)){$('error').textContent='请输入 6 位数字';return}
    start(code);
  };
  $('code').onkeydown=e=>{if(e.key==='Enter'){$('challenge').click();e.preventDefault()}};
  $('sound').onclick=()=>{
    muted=!muted;$('sound').classList.toggle('off',muted);
    $('sound').setAttribute('aria-label',muted?'打开音效':'关闭音效');
    if(!muted)sound([784]);
  };
  $('pause').onclick=pause;$('resume').onclick=resume;
  $('leave').onclick=()=>{
    if(!playback){menu();return}
    mode='ended';dialog('results',saved.stats.hits===30?'全信送达':'航程结算');
  };
  $('retry').onclick=()=>start(saved.code);
  $('watch').onclick=()=>start(saved.code,true);
  $('home').onclick=menu;$('save').onclick=download;
  sheet.oncancel=sheet.onsubmit=e=>{e.preventDefault();dismiss()};
  canvas.addEventListener('pointerdown',onCanvasClick);
  canvas.oncontextmenu=e=>e.preventDefault();
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  window.addEventListener('blur',pause);
  window.addEventListener('keydown',e=>{
    if(e.repeat)return;
    if((e.code==='Space'||e.key==='Escape')&&mode==='playing'){e.preventDefault();pause()}
    else if(e.code==='Space'&&mode==='paused'){e.preventDefault();resume()}
  });
  menu();requestAnimationFrame(loop);
})();
