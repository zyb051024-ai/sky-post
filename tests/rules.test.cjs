const test=require('node:test'),assert=require('node:assert/strict');
const {round,route,field,position,multiplier}=require('../rules.js');
const code='082601',f=field(1080,630);
function tap(g,time,kind='mail'){
  g.advance(time);
  const t=g.live().find(t=>t.kind===kind);
  assert.ok(t);
  const {x,y}=position(t,time,f);
  return g.shoot(time,x,y,f);
}
test('六位航线码保留前导零，拒绝无效输入',()=>{
  assert.equal(round('000000').code,'000000');
  for(const value of ['','12.345','12345','1234567','0000ab'])assert.throws(()=>route(value));
});
test('航线可复现且不同种子会变更位置',()=>{
  assert.deepEqual(route(code),route(code));assert.notDeepEqual(route(code),route('082602'));
});
test('1000 条航线的信件总量、金信、时间界限和同格互斥',()=>{
  for(let i=0;i<1000;i++){
    const targets=route(String(i*997).padStart(6,'0'));
    assert.equal(targets.filter(t=>t.kind!=='bomb').length,30);
    assert.equal(targets.filter(t=>t.kind==='gold').length,6);
    const end=Array(9).fill(0);
    for(const t of targets){
      assert.ok(t.spawn>=end[t.cell] && t.end>t.spawn && t.end<=30000);
      end[t.cell]=t.end;
    }
  }
});
test('常见横竖屏的可点区域保持在画布内',()=>{
  for(const [w,h] of [[320,480],[390,760],[844,314],[1366,684],[1920,996]]){
    for(const t of route(code))for(let ms=t.spawn;ms<t.end;ms+=20){
      const {x,y,r}=position(t,ms,field(w,h));
      assert.ok(x>=r && y>=r && x+r<=w && y+r<=h);
    }
  }
});
test('连击倍率在第 4 次增长且有封顶',()=>{
  assert.deepEqual([0,3,4,8,64,65].map(multiplier),[1,1,1.25,1.5,5,5]);
});
test('反应时间奖励与金信双倍',()=>{
  const g=round(code);
  assert.equal(tap(g,300).points,150);assert.equal(tap(g,2400).points,100);
  assert.equal(tap(g,3100,'gold').points,300);
  assert.equal(g.summary().avg,533);
});
test('同一位置连点只收一封，空击清空连击',()=>{
  const g=round(code),p=position(g.live()[0],0,f);
  g.shoot(0,p.x,p.y,f);g.shoot(0,p.x,p.y,f);
  const s=g.summary();assert.deepEqual([s.hits,s.combo,s.misses,s.accuracy],[1,0,1,50]);
});
test('触雷扣 200 并清连击，得分不为负',()=>{
  const g=round(code);tap(g,10);tap(g,1430);tap(g,1700,'bomb');
  assert.equal(g.summary().score,100);assert.equal(g.summary().combo,0);
  tap(g,5900,'bomb');assert.equal(g.summary().score,0);assert.equal(g.summary().bombs,2);
});
test('刚好到期时点击计空击，到期前一毫秒可收信',()=>{
  const a=round(code),b=round(code);tap(a,2099);assert.equal(a.summary().hits,1);
  const p=position(b.live()[0],2100,f);b.shoot(2100,p.x,p.y,f);
  assert.deepEqual([b.summary().expired,b.summary().misses,b.summary().hits],[1,1,0]);
  const c=round(code);c.advance(2101);
  assert.equal(c.summary().expired,1);
});
test('炸弹过期保留连击，漏信会清零',()=>{
  const g=round(code);tap(g,10);tap(g,1500);g.advance(3460);assert.equal(g.summary().combo,2);
  g.advance(4821);assert.equal(g.summary().combo,0);
});
test('无操作结算、末帧输入与重复结算',()=>{
  const g=round(code);g.advance(30000);const s=g.summary();
  assert.deepEqual([s.expired,s.accuracy,s.avg],[30,0,null]);
  g.shoot(30000,12,4,f);g.advance(30500);assert.deepEqual(g.summary(),s);
});
test('跨帧回放保留得分、误触、漏信与反应时间',()=>{
  const a=round(code),b=round(code);
  tap(a,300);a.shoot(620,1,1,f);tap(a,1800,'bomb');tap(a,3210,'gold');a.advance(30000);
  for(const shot of JSON.parse(JSON.stringify(a.shots)))b.replay(shot);
  b.advance(30000);assert.deepEqual(b.summary(),a.summary());
});
test('全收一局，30 连击，100% 命中率',()=>{
  const g=round(code);
  for(const t of route(code))if(t.kind!=='bomb'){
    const time=t.spawn+200,p=position(t,time,f);
    g.shoot(time,p.x,p.y,f);
  }
  g.advance(30000);
  const s=g.summary();assert.deepEqual([s.hits,s.bestCombo,s.accuracy,s.expired,s.gold],[30,30,100,0,6]);
});
