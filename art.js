// Original pixel scenery. All coordinates here are logical pixels.
const Art=(()=>{
  const ink='#24345a', shadow='#455581', white='#fffef0', cream='#ffe5ab',
    red='#fc5749', wine='#b0374c', gold='#ffb72d', pine='#175762';
  let c;
  function box(x,y,w,h,color){
    c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  }
  function disk(x,y,r,color,sy=1){
    for(let i=-Math.floor(r*sy);i<=r*sy;i++){
      const dx=Math.round(Math.sqrt(Math.max(0,r*r-(i/sy)**2)));
      box(x-dx,y+i,2*dx+1,1,color);
    }
  }
  function line(x,y,u,v,color,s=1){
    const n=Math.max(1,Math.abs(u-x),Math.abs(v-y));
    for(let i=0;i<=n;i++) box(x+(u-x)*i/n,y+(v-y)*i/n,s,s,color);
  }
  function canvas(w,h){
    const el=document.createElement('canvas');el.width=w;el.height=h;
    c=el.getContext('2d');c.imageSmoothingEnabled=false;return el;
  }
  function sprite(rows,palette){
    const el=canvas(Math.max(...rows.map(row=>row.length)),rows.length);
    rows.forEach((row,y)=>[...row].forEach((k,x)=>{if(palette[k])box(x,y,1,1,palette[k])}));
    return el;
  }
  const pal={X:ink,s:shadow,w:white,c:cream,r:red,b:wine,y:gold,o:'#f07430',l:'#fff477',u:'#a9d8ff',p:'#ff9380'};
  const mail=sprite([
    '.XXXXXXXXXXXXXXXXX.',
    'XwwwwwwwwwwwwwwwwwX',
    'XscwwwwwwwwwwwwwcsX',
    'XwsscwwwwwwwwwcsswX',
    'XwwcsscwwwwwcsscwwX',
    'XwwwwsXXcccXXswwwwX',
    'XwwwwXrrXXXrrXwwwwX',
    'XwwwsXrprrrrrXswwwX',
    'XwwscXrrrrrrrXcswwX',
    'XwscwwXrrrrbXwwcswX',
    'XscwwwwXbrbXwwwwcsX',
    'XcccccccXXXcccccccX',
    '.XXXXXXXXXXXXXXXXX.'
  ],pal);
  const goldMail=sprite([
    '.........X.........',
    '........XlX........',
    '.......XywyX.......',
    '.XXXXXXXXXXXXXXXXX.',
    'XlllllllllllllllllX',
    'XbollllwwwwwllllobX',
    'XybbollwwwllllobbyX',
    'XyyobbolllllobbyyyX',
    'XyyyyobXXlXXboyyyyX',
    'XyyyyXXwwwwwXXyyyyX',
    'XyyobXwwlllwwXboyyX',
    'XyobyyXlllllXyyboyX',
    'XobyyXllXyXllXyyboX',
    'XooooXXXoooXXXooooX',
    '.XXXXXXXXXXXXXXXXX.'
  ],pal);
  const bomb=sprite([
    '.............y.r..',
    '.........XX...y..y',
    '........XccXXrlr..',
    '........XcX..ry.y.',
    '......XXXXXX......',
    '.....XsssssX......',
    '....XXXXXXXXX.....',
    '..XXussssssssXX...',
    '..XuwsssXXXXssX...',
    '.XuwsXXXXXXXXXsX..',
    '.XssXrXrXXXrXrXX..',
    '.XsXXXrXXXXXrXXX..',
    '.XsXXrXrXXXrXrXX..',
    '..XsXXXXXXXXXXX...',
    '..XXssXXXXXXXXX...',
    '....XXssXXXXX.....',
    '......XXXXXX......'
  ],pal);
  const wing=sprite([
    '.XXX........',
    'XwwwXXX.....',
    'XwwwwwwXX...',
    '.XwwwwwwwXX.',
    '..XuuwwwwwwX',
    '.XwwwwwwwwwX',
    '..XwwwuwwwwX',
    '...XXuuwwwX.',
    '...XwwwwwX..',
    '....XuuuX...',
    '.....XXX....'
  ],pal);
  const balloon=sprite([
    '......XXXXX......',
    '....XXwwwwwXX....',
    '...XrrwwwwwrrX...',
    '..XprwwwwwwwrrX..',
    '.XprwwwwwwwwwrrX.',
    '.XprwwwrrrwwwrrX.',
    'XwrwwwrrprrwwwrrX',
    'XwrwwwrrprrwwwrrX',
    'XwrwwwrrrrrwwwrrX',
    'XwrwwwrrrrrwwwrrX',
    'XcrwwwrrrrrwwwrbX',
    '.XrrcwrrrrrwcbrX.',
    '.XbrccrrrrrccrbX.',
    '..XbrccrrrccrbX..',
    '...XbrcrrrcrbX...',
    '....XbcrrrcbX....',
    '.....XbbbbbX.....',
    '.....XXXXXXX.....',
    '.....X.....X.....',
    '......X...X......',
    '.....XXXXXXX.....',
    '.....XyyyyyX.....',
    '.....XoooooX.....',
    '......XXXXX......'
  ],pal);
  const trophy=sprite(['..XXXXXXXXX..','XXXlllyyyyXXX','XyXllyyyyyXyX','XyXlyyyyyyXyX','.XXyyyyyyoXX.','...XyyyyoX...','....XyyoX....','.....XyX.....','....XXyXX....','...XlllloX...','...XXXXXXX...'],pal);
  function title(){
    const face=canvas(73,17);
    function stroke(x,y,a,b,s=2){line(x,y,a,b,'white',s)}
    stroke(2,1,11,1);stroke(0,6,13,6);stroke(6,7,1,13);stroke(1,13,12,12);stroke(10,10,13,14);
    c.translate(19,0);
    stroke(3,0,10,0);stroke(3,0,3,3);stroke(3,3,1,5);stroke(10,1,10,4);stroke(10,4,13,4);
    stroke(0,8,13,8);stroke(6,6,6,14);stroke(5,9,0,13);stroke(8,9,13,13);
    c.translate(19,0);
    stroke(0,3,7,3);stroke(0,8,7,8);stroke(0,13,7,13);
    stroke(0,3,0,14);stroke(4,0,4,14);stroke(7,4,7,13);
    stroke(10,1,10,14);stroke(11,1,14,1);stroke(14,2,12,6);stroke(12,6,14,9);stroke(14,9,14,11);stroke(12,12,13,12);
    c.translate(20,0);
    stroke(2,0,12,0);stroke(2,0,2,11);stroke(2,11,0,14);stroke(12,0,12,4);stroke(2,4,12,4);
    stroke(3,7,13,7);stroke(13,7,13,14);stroke(11,14,13,14);
    stroke(5,10,9,10,1);stroke(5,10,5,13,1);stroke(9,10,9,13,1);stroke(5,13,9,13,1);
    const el=canvas(79,23);
    function stamp(dx,dy,col){
      const old=c,mask=canvas(73,17);
      c.drawImage(face,0,0);c.globalCompositeOperation='source-in';box(0,0,73,17,col);c=old;c.drawImage(mask,3+dx,2+dy);
    }
    for(let y=-1;y<5;y++)for(let x=-1;x<2;x++)stamp(x,y,ink);
    stamp(0,2,'#40749f');stamp(0,1,'#89d6ec');stamp(0,0,white);
    return el;
  }
  const logo=title();
  let seed;
  function rnd(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
  function cloud(x,y,r,sh,lit){
    const p=[];
    for(let i=-4;i<=4;i++){
      const rad=r*(.23+rnd(25)/100 + (4-Math.abs(i))*.15);
      p.push([x+r*i*.42,y-rad*.38,rad]);
    }
    for(const [a,b,d] of p) disk(a,b,d,sh,.82);
    for(const [a,b,d] of p) disk(a-1,b-d*.17,d,lit,.71);
    box(x-r*2,y,4*r,r*.22,sh);
    for(let i=0;i<7;i++) box(x-r*2+rnd(4*r),y+r*.25+rnd(3),rnd(r)+2,1,sh);
  }
  function bush(x,y,r){
    disk(x,y,r,pine);disk(x,y-1,r-1,'#19977a');
    for(let i=0;i<r*1.4;i++){
      const a=rnd(5)*.64;
      disk(x+Math.cos(a)*r*.63,y-Math.sin(a)*r*.65,1+rnd(Math.ceil(r*.42)),['#54bd64','#87d75b','#b1ea67'][rnd(3)]);
    }
  }
  function cliff(x,y,w,h){
    for(let i=0;i<w;i++){
      const k=Math.sin(Math.PI*i/w),d=Math.round((.15+.85*k)*h);
      box(x+i,y,1,d+1,ink);
      box(x+i,y+2,1,d-3,i%17<6?'#565079':'#806080');
      if(i%17>8)box(x+i,y+4,1,d*.53,'#bd7871');
      box(x+i,y+2,1,5+rnd(6),pine);
      box(x+i,y,1,4+rnd(4),'#409657');
      box(x+i,y-1,1,3+rnd(2),'#89cb4c');
      box(x+i,y-2,1,2,'#d0ee68');
      if(rnd(7)===1)box(x+i,y-rnd(4)-2,1,3,'#92d85d');
      if(rnd(7)===0)box(x+i,y-4-rnd(3),2,2,[white,gold,'#ff8991'][rnd(3)]);
    }
    for(let i=0;i<w/9;i++){
      const a=x+rnd(w-4);
      for(let j=0,n=3+rnd(h*.23);j<n;j++)box(a+rnd(3),y+3+j,2,2,j%3?'#227563':'#55af57');
    }
  }
  function house(x,y){
    c.save();c.translate(x,y);
    box(24,-46,7,18,ink);box(25,-45,5,17,wine);box(23,-46,9,4,ink);box(24,-45,7,2,red);
    box(0,-25,41,26,ink);box(1,-24,38,23,cream);box(24,-24,16,23,'#db9564');
    for(let i=0;i<4;i++)box(1,-6*i-2,38,1,'#bd785e');
    for(let i=0;i<=17;i++){
      box(11-i,-43+i,21+2*i,1,ink);
      box(12-i,-43+i,19+2*i,1,i===0?ink:i%4===3?wine:red);
      for(let j=0;j<4;j++)box(14+j*5+i,-43+i,1,1,'#d93b43');
      box(12-i,-43+i,2,1,'#ffb461');
      if(i>1)box(14-i,-43+i,2*i-3,1,ink);
      if(i>3)box(16-i,-43+i,2*i-7,1,white);
    }
    box(-5,-25,35,2,ink);box(1,-23,22,20,'#fff3ca');
    box(5,-31,15,10,ink);box(6,-30,13,8,red);
    box(8,-29,9,6,white);line(8,-29,12,-26,wine);line(12,-26,16,-29,wine);
    box(7,-17,11,17,ink);box(8,-16,9,15,red);box(9,-15,7,6,ink);box(10,-14,5,4,'#7be3e9');box(14,-7,2,2,gold);
    box(4,-2,17,2,shadow);box(5,-2,15,1,white);
    for (const a of [26,34]) {
      box(a,-18,5,9,ink);box(a+1,-17,3,6,'#76cded');box(a,-14,5,1,ink);box(a-1,-10,7,1,white);
    }
    box(-12,-16,2,16,ink);box(-16,-18,10,9,ink);box(-15,-17,8,7,red);box(-14,-15,6,2,ink);
    c.restore();
  }
  function windmill(x,y){
    for(let i=0;i<35;i++){
      const w=7+Math.floor(i/6);
      box(x-w,y+i,w*2,1,ink);box(x-w+1,y+i,w*2-2,1,cream);box(x-w+1,y+i,w,1,white);
    }
    for(let i=0;i<12;i++){
      box(x-i,y-8+i,2*i+1,2,ink);box(x-i+1,y-7+i,Math.max(0,2*i-1),1,red);
    }
    box(x-3,y+24,6,10,ink);box(x-2,y+25,4,8,'#d57a54');
    box(x-2,y+12,4,6,ink);box(x-1,y+13,2,4,'#6fc8f4');
  }
  function background(w,h,quiet){
    const el=canvas(w,h);seed=113;
    const g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#439bea');g.addColorStop(.48,'#80d8fa');g.addColorStop(1,'#ffefc8');
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<w*h/320;i++)box(rnd(w),rnd(h*.72),rnd(3)+1,1,'#ffffff52');
    for(let i=0;i<11;i++)cloud(rnd(w),rnd(h*.60)+8,3+rnd(8),'#a6e5ff','#ccf4ff');
    cloud(0,h*.36,Math.min(w*.1,40),'#b5e9ff',white);
    cloud(w,h*.48,Math.min(w*.105,48),'#b5e9ff',white);
    for(let i=0;i<12;i++)cloud(i*w/10,h*.79+rnd(18),12+rnd(21),'#ace3ff','#fffbea');
    for(let layer=0;layer<3;layer++){
      for(let i=0;i<w;i++){
        const v=i/(23+layer*7);
        const y=h*(.8+layer*.077+.044*Math.sin(v*1.6)+.03*Math.sin(v*3.5+2)+.019*Math.sin(v*7)) +rnd(3);
        box(i,y,1,h,['#a2dceb','#71c5d5','#52b4be'][layer]);
        if(rnd(7)<2)box(i,y+rnd(13),1,3,'#def2de64');
      }
    }
    for(let i=0;i<7;i++)cloud(rnd(w),h*.99,12+rnd(22),'#a7dcfe','#e3f7ff');
    const small=w<280;
    const left=small?Math.floor(w*.09):Math.floor(w*.145);
    const ground=Math.floor(h*(small?.87:.75));
    const right=w-left+1,wy=Math.floor(h*(small?.84:.65));
    if(!quiet){
      cliff(left-55,ground,98,Math.ceil(h*.36));bush(left+14,ground-10,12);bush(left-32,ground-13,15);
      house(left-20,ground-3);
      bush(left+19,ground-5,6);bush(left+28,ground-4,4);
      cliff(right-31,wy+35,70,47);bush(right+16,wy+25,10);
      windmill(right,wy);bush(right-15,wy+30,5);bush(right+12,wy+29,6);
    }
    for(let i=0;i<26;i++){
      const x=rnd(Math.ceil(w*.32)),r=4+rnd(15);
      bush(i%2?w-x:x,h+6-rnd(6),r);
      if(i%3===0)disk(i%2?w-x:x,h-r*.59,1,white);
    }
    return {el,right,wy};
  }
  function blades(ctx,x,y,t){
    c=ctx;
    for(let i=0;i<4;i++){
      const a=t*.0005+i*Math.PI/2,b=Math.cos(a),d=Math.sin(a);
      function ray(j,k,s,col){line(x+b*j-d*k,y+d*j+b*k,x+b*s-d*k,y+d*s+b*k,col,2)}
      for(let k=-1;k<=4;k++)ray(6,k,25,ink);
      for(let k=0;k<=3;k++)ray(7,k,24,k===0?'#b8745b':white);
      for(let j=9;j<=24;j+=5)line(x+b*j,y+d*j,x+b*j-d*4,y+d*j+b*4,'#ce9371');
      ray(0,-1,25,ink);
    }
    disk(x,y,3,ink);disk(x,y,2,red);box(x-1,y-1,2,1,white);
  }
  return {background,blades,wing,mail,gold:goldMail,bomb,logo,balloon,trophy};
})();
