// a few UI pieces of the case in the corner of the hero plate: they fall in once the hero is on screen,
// can be grabbed and thrown, bounce off the plate edges and stay inside it.
// The box physics is the one from the design system hero (dsDrop), without its drop-through loop and theme switch.
// A small hint above the bottom pill says they can be thrown; it goes after the first throw (once per visit)
(function(){
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var KEY='tossed',tossed=false;try{tossed=sessionStorage.getItem(KEY)==='1';}catch(e){}
  var hint=null;
  function showHint(on){
    if(on&&(tossed||reduce))return;
    if(on&&!hint){hint=document.createElement('div');hint.className='toss-hint';hint.setAttribute('aria-hidden','true');hint.textContent='psst, you can throw these';document.body.appendChild(hint);void hint.offsetWidth;}
    if(hint)hint.classList.toggle('on',!!on);
  }
  function thrown(){if(tossed)return;tossed=true;try{sessionStorage.setItem(KEY,'1');}catch(e){}showHint(false);}

  function toss(h){
    var els=[].slice.call(h.querySelectorAll('.tc'));if(!els.length)return;
    var G=2600,DT=1/120,IT=10,MU=.7,BIAS=.2,SLOP=1,E=.45;
    var B=[],walls=[],arbs={},q=[],W=0,H=0,raf=0,last=null,acc=0,t=0,calm=0,drag=null,inView=false,on=false;
    function mk(w,hh,x,y,stat){var m=w*hh*.001;return {hw:w/2,hh:hh/2,x:x,y:y,a:0,c:1,s:0,vx:0,vy:0,av:0,im:stat?0:1/m,iI:stat?0:12/(m*(w*w+hh*hh)),r:Math.sqrt(w*w+hh*hh)/2,id:0};}
    function size(){W=h.clientWidth;H=h.clientHeight;if(!W||!H)return false;
      // floor, ceiling and both sides: the pieces never leave the plate
      walls=[mk(W*3,200,W/2,H+100,1),mk(W*3,200,W/2,-100,1),mk(200,H*3,-100,H/2,1),mk(200,H*3,W+100,H/2,1)];
      walls.forEach(function(w,i){w.id=1000+i;});
      B.forEach(function(b){b.x=Math.max(b.hw,Math.min(W-b.hw,b.x));b.y=Math.max(b.hh,Math.min(H-b.hh,b.y));});return true;}
    // box against box, after Box2D-lite: up to two contact points, normal from a to b
    function clip(v,nx,ny,off){var d0=nx*v[0]+ny*v[1]-off,d1=nx*v[2]+ny*v[3]-off,o=[];
      if(d0<=0)o.push(v[0],v[1]);if(d1<=0)o.push(v[2],v[3]);
      if(d0*d1<0){var f=d0/(d0-d1);o.push(v[0]+f*(v[2]-v[0]),v[1]+f*(v[3]-v[1]));}return o;}
    function inc(b,nx,ny){var x=b.c*nx+b.s*ny,y=-b.s*nx+b.c*ny,ax,ay,bx,by,X=b.hw,Y=b.hh;x=-x;y=-y;
      if(Math.abs(x)>Math.abs(y)){if(x>0){ax=X;ay=-Y;bx=X;by=Y;}else{ax=-X;ay=Y;bx=-X;by=-Y;}}
      else{if(y>0){ax=X;ay=Y;bx=-X;by=Y;}else{ax=-X;ay=-Y;bx=X;by=-Y;}}
      return [b.x+b.c*ax-b.s*ay,b.y+b.s*ax+b.c*ay,b.x+b.c*bx-b.s*by,b.y+b.s*bx+b.c*by];}
    function collide(A,Bb){
      var dx=Bb.x-A.x,dy=Bb.y-A.y,ca=A.c,sa=A.s,cb=Bb.c,sb=Bb.s;
      var dAx=ca*dx+sa*dy,dAy=-sa*dx+ca*dy,dBx=cb*dx+sb*dy,dBy=-sb*dx+cb*dy;
      var c11=Math.abs(ca*cb+sa*sb),c21=Math.abs(-sa*cb+ca*sb),c12=Math.abs(-ca*sb+sa*cb),c22=Math.abs(sa*sb+ca*cb);
      var fAx=Math.abs(dAx)-A.hw-(c11*Bb.hw+c12*Bb.hh),fAy=Math.abs(dAy)-A.hh-(c21*Bb.hw+c22*Bb.hh);if(fAx>0||fAy>0)return null;
      var fBx=Math.abs(dBx)-(c11*A.hw+c21*A.hh)-Bb.hw,fBy=Math.abs(dBy)-(c12*A.hw+c22*A.hh)-Bb.hh;if(fBx>0||fBy>0)return null;
      var ax=0,sep=fAx,nx=dAx>0?ca:-ca,ny=dAx>0?sa:-sa;
      if(fAy>.95*sep+.01*A.hh){ax=1;sep=fAy;nx=dAy>0?-sa:sa;ny=dAy>0?ca:-ca;}
      if(fBx>.95*sep+.01*Bb.hw){ax=2;sep=fBx;nx=dBx>0?cb:-cb;ny=dBx>0?sb:-sb;}
      if(fBy>.95*sep+.01*Bb.hh){ax=3;sep=fBy;nx=dBy>0?-sb:sb;ny=dBy>0?cb:-cb;}
      var fx,fy,front,sx,sy,side,neg,pos,e;
      if(ax<2){var hx=ax?A.hh:A.hw,hy=ax?A.hw:A.hh;fx=nx;fy=ny;front=A.x*fx+A.y*fy+hx;
        if(ax){sx=ca;sy=sa;}else{sx=-sa;sy=ca;}side=A.x*sx+A.y*sy;neg=-side+hy;pos=side+hy;e=inc(Bb,fx,fy);}
      else{var hx2=ax===3?Bb.hh:Bb.hw,hy2=ax===3?Bb.hw:Bb.hh;fx=-nx;fy=-ny;front=Bb.x*fx+Bb.y*fy+hx2;
        if(ax===3){sx=cb;sy=sb;}else{sx=-sb;sy=cb;}side=Bb.x*sx+Bb.y*sy;neg=-side+hy2;pos=side+hy2;e=inc(A,fx,fy);}
      var p1=clip(e,-sx,-sy,neg);if(p1.length<4)return null;var p2=clip(p1,sx,sy,pos);if(p2.length<4)return null;
      var out=[];for(var i=0;i<4;i+=2){var s=fx*p2[i]+fy*p2[i+1]-front;if(s<=0)out.push({x:p2[i]-s*fx,y:p2[i+1]-s*fy,sep:s,pn:0,pt:0});}
      return out.length?{a:A,b:Bb,nx:nx,ny:ny,c:out}:null;}
    function step(){
      var all=B.concat(walls),i,j,n=B.length,nw={};
      for(i=0;i<n;i++){var b=B[i];b.vy+=G*DT;b.av*=drag?.995:.985;}
      if(drag){var d=drag.b,rx=d.c*drag.lx-d.s*drag.ly,ry=d.s*drag.lx+d.c*drag.ly,px=d.x+rx,py=d.y+ry;
        var vax=d.vx-d.av*ry,vay=d.vy+d.av*rx,ex=(drag.tx-px)*20-vax,ey=(drag.ty-py)*20-vay;
        var K11=d.im+d.iI*ry*ry,K12=-d.iI*rx*ry,K22=d.im+d.iI*rx*rx,det=K11*K22-K12*K12;
        if(det){var Px=(K22*ex-K12*ey)/det*.7,Py=(K11*ey-K12*ex)/det*.7;d.vx+=d.im*Px;d.vy+=d.im*Py;d.av+=d.iI*(rx*Py-ry*Px);d.av*=.96;}}
      for(i=0;i<n;i++)for(j=0;j<all.length;j++){if(j<n&&j<=i)continue;var A=B[i],C=all[j];
        if(j<n){var ddx=A.x-C.x,ddy=A.y-C.y,rr=A.r+C.r;if(ddx*ddx+ddy*ddy>rr*rr)continue;}
        var m=collide(A,C);if(!m)continue;var key=A.id+'_'+C.id,old=arbs[key];
        if(old)m.c.forEach(function(c){old.c.forEach(function(p){var qx=c.x-p.x,qy=c.y-p.y;if(qx*qx+qy*qy<9){c.pn=p.pn;c.pt=p.pt;}});});
        nw[key]=m;}
      arbs=nw;var L=Object.keys(arbs).map(function(x){return arbs[x];});
      L.forEach(function(m){var a=m.a,b=m.b,nx=m.nx,ny=m.ny,tx=ny,ty=-nx,wall=!b.im;m.c.forEach(function(c){
        c.r1x=c.x-a.x;c.r1y=c.y-a.y;c.r2x=c.x-b.x;c.r2y=c.y-b.y;
        var rn1=c.r1x*nx+c.r1y*ny,rn2=c.r2x*nx+c.r2y*ny,rt1=c.r1x*tx+c.r1y*ty,rt2=c.r2x*tx+c.r2y*ty;
        var r11=c.r1x*c.r1x+c.r1y*c.r1y,r22=c.r2x*c.r2x+c.r2y*c.r2y;
        c.mn=1/(a.im+b.im+a.iI*(r11-rn1*rn1)+b.iI*(r22-rn2*rn2));c.mt=1/(a.im+b.im+a.iI*(r11-rt1*rt1)+b.iI*(r22-rt2*rt2));
        c.bias=-BIAS/DT*Math.min(0,c.sep+SLOP);
        // a throw (not a fall into the pile) bounces back: hard off the plate edges, softly off another piece
        var dvx=b.vx-b.av*c.r2y-a.vx+a.av*c.r1y,dvy=b.vy+b.av*c.r2x-a.vy-a.av*c.r1x,vn=dvx*nx+dvy*ny;
        c.rest=vn<-700?-(wall?E:.15)*vn:0;
        var Px=c.pn*nx+c.pt*tx,Py=c.pn*ny+c.pt*ty;
        a.vx-=a.im*Px;a.vy-=a.im*Py;a.av-=a.iI*(c.r1x*Py-c.r1y*Px);b.vx+=b.im*Px;b.vy+=b.im*Py;b.av+=b.iI*(c.r2x*Py-c.r2y*Px);});});
      for(var it=0;it<IT;it++)L.forEach(function(m){var a=m.a,b=m.b,nx=m.nx,ny=m.ny,tx=ny,ty=-nx;m.c.forEach(function(c){
        var dvx=b.vx-b.av*c.r2y-a.vx+a.av*c.r1y,dvy=b.vy+b.av*c.r2x-a.vy-a.av*c.r1x;
        var dp=c.mn*(-(dvx*nx+dvy*ny)+Math.max(c.bias,c.rest)),p0=c.pn;c.pn=Math.max(p0+dp,0);dp=c.pn-p0;
        var Px=dp*nx,Py=dp*ny;a.vx-=a.im*Px;a.vy-=a.im*Py;a.av-=a.iI*(c.r1x*Py-c.r1y*Px);b.vx+=b.im*Px;b.vy+=b.im*Py;b.av+=b.iI*(c.r2x*Py-c.r2y*Px);
        dvx=b.vx-b.av*c.r2y-a.vx+a.av*c.r1y;dvy=b.vy+b.av*c.r2x-a.vy-a.av*c.r1x;
        var dt=c.mt*(-(dvx*tx+dvy*ty)),mx=MU*c.pn,t0=c.pt;c.pt=Math.max(-mx,Math.min(mx,t0+dt));dt=c.pt-t0;
        Px=dt*tx;Py=dt*ty;a.vx-=a.im*Px;a.vy-=a.im*Py;a.av-=a.iI*(c.r1x*Py-c.r1y*Px);b.vx+=b.im*Px;b.vy+=b.im*Py;b.av+=b.iI*(c.r2x*Py-c.r2y*Px);});});
      var mv=0;for(i=0;i<n;i++){var b2=B[i],sp=Math.hypot(b2.vx,b2.vy);if(sp>3000){b2.vx*=3000/sp;b2.vy*=3000/sp;}
        b2.x+=b2.vx*DT;b2.y+=b2.vy*DT;b2.a+=b2.av*DT;b2.c=Math.cos(b2.a);b2.s=Math.sin(b2.a);mv=Math.max(mv,sp,Math.abs(b2.av)*b2.r);}
      t+=DT;while(q.length&&q[0].at<=t)spawn(q.shift());
      calm=(mv<12&&!q.length&&!drag)?calm+1:0;}
    // each piece drops a short way onto its own spot: rows from the right edge of the floor, the next row on top,
    // so the pile lies flat in the bottom right corner
    function spawn(p){var b=p.b;b.x=p.x;b.y=p.y-p.d;b.a=p.a;b.c=Math.cos(b.a);b.s=Math.sin(b.a);b.vx=0;b.vy=80;b.av=0;
      B.push(b);b.el.classList.add('on');}
    function draw(){B.forEach(function(b){b.el.style.transform='translate('+(b.x-b.hw).toFixed(2)+'px,'+(b.y-b.hh).toFixed(2)+'px) rotate('+b.a.toFixed(4)+'rad)';});}
    function frame(ts){raf=0;if(last!==null)acc+=Math.min(.05,(ts-last)/1000);last=ts;
      while(acc>=DT){step();acc-=DT;}draw();
      if(calm>90)return;
      if(inView)raf=requestAnimationFrame(frame);}
    function wake(){calm=0;if(!raf&&on&&inView){last=null;raf=requestAnimationFrame(frame);}}
    // only as many pieces as fit in about a seventh of the plate (half that on a phone);
    // a plate narrower than data-min gets none, where the pile would cover the hero itself
    function play(still){if(!size())return;if(W<(+h.getAttribute('data-min')||0)){h.hidden=true;return;}on=true;var area=0,lim=W*H*(W<600?.07:.14),at=.05,id=0,row=W*.46,x=W-8,y=H-2,rh=0,r=0;
      // the first pieces in the markup make the cut; then the widest go to the bottom, so the pile stands steady
      var keep=els.filter(function(e){var w=e.offsetWidth,hh=e.offsetHeight;if(area+w*hh>lim){e.hidden=true;return false;}area+=w*hh;return true;});
      keep.sort(function(a,b){return b.offsetWidth-a.offsetWidth;}).forEach(function(e){var w=e.offsetWidth,hh=e.offsetHeight;
        if(x-w<W-row&&x<W-8){r++;x=W-8-r*18;y-=rh+2;rh=0;}
        var b=mk(w,hh,0,0,0);b.el=e;b.id=++id;q.push({b:b,at:at,x:x-w/2,y:y-hh/2,a:(Math.random()-.5)*.08,d:r?8:28});
        x-=w+4+Math.random()*10;rh=Math.max(rh,hh);at+=.12;});
      if(still){while(q.length||calm<60){step();if(t>12)break;}draw();return;}
      wake();}
    addEventListener('resize',function(){if(on&&size()){draw();wake();}});

    if(reduce){h.classList.add('still');(document.fonts?document.fonts.ready:Promise.resolve()).then(function(){play(true);});return;}

    var z=1;
    function pt(e){var r=h.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};}
    els.forEach(function(el){
      el.addEventListener('pointerdown',function(e){if(e.button>0||!on)return;var b=null;B.forEach(function(x){if(x.el===el)b=x;});if(!b)return;
        e.preventDefault();var p=pt(e),dx=p.x-b.x,dy=p.y-b.y;
        drag={b:b,lx:b.c*dx+b.s*dy,ly:-b.s*dx+b.c*dy,tx:p.x,ty:p.y,x0:e.clientX,y0:e.clientY,id:e.pointerId};
        try{el.setPointerCapture(e.pointerId);}catch(_){}
        el.style.zIndex=++z;h.classList.add('grabbing');wake();});
      el.addEventListener('pointermove',function(e){if(!drag||e.pointerId!==drag.id)return;var p=pt(e);drag.tx=p.x;drag.ty=p.y;wake();});
      var up=function(e){if(!drag||e.pointerId!==drag.id)return;var d=drag;drag=null;h.classList.remove('grabbing');
        if(Math.hypot(e.clientX-d.x0,e.clientY-d.y0)>12)thrown();wake();};
      el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
    });

    // fall in the first time the hero is on screen; run only while it is; the hint shows with it
    var started=false;
    function view(v){inView=v;if(v){if(!started){started=true;play(false);}else wake();}else{cancelAnimationFrame(raf);raf=0;}
      clearTimeout(view.t);if(v)view.t=setTimeout(function(){if(inView&&!h.hidden)showHint(true);},1400);else showHint(false);}
    (document.fonts?document.fonts.ready:Promise.resolve()).then(function(){
      if(!('IntersectionObserver' in window)){view(true);return;}
      new IntersectionObserver(function(es){view(es[0].isIntersecting);},{threshold:.35}).observe(h);});
  }
  document.querySelectorAll('.toss').forEach(toss);
})();
