/* sitelevo.com: forsidens dybdefelt (3. dec 2026).
   Små billeder af hjemmesider, SiteLevo har lavet, flyder mod den besøgende bag teksten.
   Indstillinger svarer til prototypen "SiteLevo hero dybdefelt", som Hesam godkendte. */
(function(){
  var canvas=document.querySelector('.felt__canvas');
  if(!canvas||!canvas.getContext)return;
  var S={speed:5,entryBurst:70,entryDuration:2.8,scrollBoost:31,rotationSpeed:11,dir:-1,spread:12,depth:129,count:36,imageSize:4.4};
  var ctx=canvas.getContext('2d'),hero=canvas.parentNode;
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var phone=function(){return matchMedia('(max-width: 700px)').matches;};
  var base=(canvas.getAttribute('data-img')||'assets/img/felt/')+(phone()?'m/':'');
  var SITES=[['alservice-0','alserviceogbrolægning.dk'],['hbn-0','hbnkommunikation.dk'],['charlies-0','charlies burger joint'],['studio8-0','studio no. 8'],
             ['alservice-2','alserviceogbrolægning.dk'],['hbn-1','hbnkommunikation.dk'],['charlies-2','charlies burger joint'],['studio8-2','studio no. 8']];
  var W=0,H=0,DPR=1,items=[],sprites=[],ready=false,nextS=0,t0=0,last=0,angle=0,boost=0,onScreen=true,running=false;

  function rr(g,x,y,w,h,r){g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);}
  function sprite(img,dom){
    var cw=phone()?420:640,ih=Math.round(cw*img.naturalHeight/img.naturalWidth),bar=26,pad=16;
    var c=document.createElement('canvas');c.width=cw+pad*2;c.height=ih+bar+pad*2;
    var g=c.getContext('2d');g.translate(pad,pad);
    g.shadowColor='rgba(0,0,0,.16)';g.shadowBlur=16;g.shadowOffsetY=5;
    g.fillStyle='#fff';g.fillRect(0,0,cw,ih+bar);g.shadowColor='transparent';
    g.fillStyle='#F3F4F3';g.fillRect(0,0,cw,bar);
    for(var k=0;k<3;k++){g.fillStyle='#D9DDDA';g.beginPath();g.arc(15+k*14,bar/2,4,0,7);g.fill();}
    g.fillStyle='#E6E9E7';rr(g,cw/2-130,6,260,bar-12,7);g.fill();
    g.fillStyle='#7A807C';g.font='600 11px "Plus Jakarta Sans",system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(dom,cw/2,bar/2+0.5);
    g.drawImage(img,0,bar,cw,ih);
    g.strokeStyle='#E2E6E3';g.lineWidth=1.5;g.strokeRect(.75,.75,cw-1.5,ih+bar-1.5);
    return {c:c,ar:(ih+bar)/cw,pad:pad,cw:cw};
  }
  function count(){return phone()?Math.max(6,Math.round(S.count*0.6)):S.count;}
  function spawn(fill){
    var r=S.spread*Math.sqrt(0.06+0.94*Math.random()),a=Math.random()*Math.PI*2;
    return {x:Math.cos(a)*r,y:Math.sin(a)*r*0.72,z:fill?2+Math.random()*(S.depth-2):S.depth*(0.9+Math.random()*0.1),s:nextS++,j:0.85+Math.random()*0.3};
  }
  function fit(){var n=count();while(items.length<n)items.push(spawn(true));items.length=n;}
  function resize(){
    var b=canvas.getBoundingClientRect();DPR=Math.min(2,window.devicePixelRatio||1);
    W=b.width;H=b.height;canvas.width=Math.round(W*DPR);canvas.height=Math.round(H*DPR);ctx.setTransform(DPR,0,0,DPR,0,0);
  }
  function smooth(a,b,x){var t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);}
  function draw(){
    ctx.clearRect(0,0,W,H);
    if(!ready||!sprites.length)return;
    var F=(Math.min(W,H*1.4)/2)*(S.depth*0.25)/S.spread,cx=W/2,cy=H*(phone()?0.27:0.5),ca=Math.cos(angle),sa=Math.sin(angle);
    var order=items.slice().sort(function(a,b){return b.z-a.z;});
    for(var i=0;i<order.length;i++){
      var it=order[i],x=it.x*ca-it.y*sa,y=it.x*sa+it.y*ca,sp=sprites[it.s%sprites.length];
      var k=F/it.z,sw=S.imageSize*(phone()?1.5:1)*k,sh=sw*sp.ar,px=cx+x*k,py=cy+y*k;
      if(px+sw<0||px-sw>W||py+sh<0||py-sh>H)continue;
      var al=smooth(S.depth,S.depth*0.72,it.z)*smooth(1.2,7,it.z);
      if(al<=0.01)continue;
      ctx.globalAlpha=al;var pd=sp.pad*sw/sp.cw;
      ctx.drawImage(sp.c,px-sw/2-pd,py-sh/2-pd,sw+pd*2,sh+pd*2);
    }
    ctx.globalAlpha=1;
  }
  function active(){return onScreen&&!document.hidden;}
  function frame(now){
    var dt=Math.min(0.05,(now-last)/1000);last=now;
    if(ready&&!reduce){
      var e=Math.min(1,((now-t0)/1000)/S.entryDuration),entry=1+(S.entryBurst/10)*Math.pow(1-e,3);
      boost*=Math.pow(0.04,dt);
      var v=S.speed*1.6*(entry+boost);
      for(var i=0;i<items.length;i++){var it=items[i];it.z-=v*dt*it.j;if(it.z<1.2){var n=spawn(false);it.x=n.x;it.y=n.y;it.z=n.z;it.s=n.s;it.j=n.j;}}
      angle+=S.dir*S.rotationSpeed*0.6*Math.PI/180*dt;
    }
    draw();
    if(active()&&!reduce)requestAnimationFrame(frame);else running=false;
  }
  function wake(){if(!running&&active()){running=true;requestAnimationFrame(function(t){last=t;frame(t);});}}
  function start(list){
    if(ready)return;
    if(list&&list.length){sprites=list;items.forEach(function(it,i){it.s=i;});nextS=items.length;}
    ready=true;t0=performance.now();hero.classList.add('felt--klar');
    if(reduce)draw();else wake();
  }

  resize();items=[];fit();
  Promise.all(SITES.map(function(d){return new Promise(function(res){
    var im=new Image();im.decoding='async';
    im.onload=function(){try{res(sprite(im,d[1]));}catch(e){res(null);}};im.onerror=function(){res(null);};
    im.src=base+d[0]+'.webp';
  });})).then(function(a){start(a.filter(Boolean));});

  window.addEventListener('resize',function(){resize();fit();if(reduce)draw();else wake();});
  if('IntersectionObserver' in window){new IntersectionObserver(function(es){onScreen=es[0].isIntersecting;wake();}).observe(hero);}
  document.addEventListener('visibilitychange',wake);
  var lastY=window.scrollY;
  window.addEventListener('scroll',function(){var d=Math.abs(window.scrollY-lastY);lastY=window.scrollY;boost=Math.min(6,boost+d*S.scrollBoost*0.0004);},{passive:true});
  window.addEventListener('wheel',function(e){boost=Math.min(6,boost+Math.abs(e.deltaY)*S.scrollBoost*0.0006);},{passive:true});

  /* Måling: klik på knapperne i toppen sendes til Google Analytics som cta_click */
  [].forEach.call(hero.querySelectorAll('[data-cta]'),function(a){
    a.addEventListener('click',function(){try{if(typeof window.gtag==='function')window.gtag('event','cta_click',{cta:a.getAttribute('data-cta'),placement:'hero'});}catch(e){}});
  });
})();
