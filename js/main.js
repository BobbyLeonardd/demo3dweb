(function(){
'use strict';
var MOBILE = Math.min(window.innerWidth, window.innerHeight) < 760;
function canvasTex(w,h,draw){
  var c=document.createElement('canvas');c.width=w;c.height=h;
  draw(c.getContext('2d'),w,h);
  var t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t;
}
function skylineTex(top,mid,bot,sil,win){
  return canvasTex(1024,512,function(g,w,h){
    var gr=g.createLinearGradient(0,0,0,h);
    gr.addColorStop(0,top);gr.addColorStop(.55,mid);gr.addColorStop(1,bot);
    g.fillStyle=gr;g.fillRect(0,0,w,h);
    var sun=g.createRadialGradient(w*.72,h*.62,10,w*.72,h*.62,260);
    sun.addColorStop(0,'rgba(255,214,150,.95)');sun.addColorStop(1,'rgba(255,160,90,0)');
    g.fillStyle=sun;g.fillRect(0,0,w,h);
    g.fillStyle='rgba(255,190,160,.35)';
    for(var i=0;i<26;i++){var y=30+Math.random()*h*.4;g.beginPath();
      g.ellipse(Math.random()*w,y,60+Math.random()*150,7+Math.random()*12,0,0,7);g.fill();}
    function row(base,minH,maxH,col,alpha){
      g.fillStyle=col;g.globalAlpha=alpha;var x=-20;
      while(x<w+20){var bw=34+Math.random()*80,bh=minH+Math.random()*(maxH-minH);
        g.fillRect(x,base-bh,bw,bh);
        if(win){g.fillStyle='rgba(255,205,130,.85)';
          for(var wy=base-bh+10;wy<base-12;wy+=15)for(var wx=x+6;wx<x+bw-8;wx+=13)
            if(Math.random()<.34)g.fillRect(wx,wy,5,7);
          g.fillStyle=col;}
        x+=bw+4+Math.random()*22;}
      g.globalAlpha=1;}
    row(h*.94,60,190,sil,.45);
    row(h,90,260,sil,.92);
  });
}
function woodTex(){
  var t=canvasTex(512,512,function(g,w,h){
    g.fillStyle='#b98a5e';g.fillRect(0,0,w,h);
    var rows=6,rh=h/rows;
    for(var r=0;r<rows;r++){
      var tone=168+Math.random()*36;
      g.fillStyle='rgb('+(tone+30)+','+Math.round(tone*.72)+','+Math.round(tone*.46)+')';
      g.fillRect(0,r*rh,w,rh-2);
      g.strokeStyle='rgba(90,55,25,.35)';g.lineWidth=2;
      g.beginPath();g.moveTo(0,r*rh+rh-1);g.lineTo(w,r*rh+rh-1);g.stroke();
      var joint=Math.random()*w;
      g.beginPath();g.moveTo(joint,r*rh);g.lineTo(joint,r*rh+rh);g.stroke();
      g.strokeStyle='rgba(120,75,35,.16)';g.lineWidth=1;
      for(var i=0;i<9;i++){var y=r*rh+Math.random()*rh;g.beginPath();g.moveTo(0,y);
        g.bezierCurveTo(w*.3,y+4,w*.6,y-4,w,y+2);g.stroke();}
    }
  });
  t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;
}
function marbleTex(){
  return canvasTex(512,512,function(g,w,h){
    g.fillStyle='#f2ece2';g.fillRect(0,0,w,h);
    for(var i=0;i<26;i++){
      g.strokeStyle='rgba(150,130,105,'+(0.12+Math.random()*.3)+')';
      g.lineWidth=.6+Math.random()*2.2;g.beginPath();
      var x=Math.random()*w,y=0;g.moveTo(x,y);
      while(y<h){x+=(Math.random()-.5)*70;y+=34+Math.random()*50;g.lineTo(x,y);}
      g.stroke();}
  });
}
function artTex(hue){
  return canvasTex(256,320,function(g,w,h){
    g.fillStyle='#efe6d8';g.fillRect(0,0,w,h);
    g.fillStyle=hue;g.beginPath();g.arc(w*.62,h*.36,w*.3,0,7);g.fill();
    g.strokeStyle='#2b2118';g.lineWidth=7;g.beginPath();
    g.moveTo(20,h*.85);g.bezierCurveTo(w*.4,h*.3,w*.6,h*.95,w-20,h*.45);g.stroke();
    g.fillStyle='rgba(43,33,24,.85)';g.fillRect(24,24,54,10);
  });
}
function mat(color,rough,metal){return new THREE.MeshStandardMaterial({color:color,roughness:rough==null?.85:rough,metalness:metal||0});}
function box(parent,w,h,d,x,y,z,m,ry){
  var o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);
  o.position.set(x,y,z);if(ry)o.rotation.y=ry;
  o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;
}
function cyl(parent,rt,rb,h,x,y,z,m,seg){
  var o=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg||24),m);
  o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;
}
function sph(parent,r,x,y,z,m,sx,sy,sz){
  var o=new THREE.Mesh(new THREE.SphereGeometry(r,24,18),m);
  o.position.set(x,y,z);o.scale.set(sx||1,sy||1,sz||1);
  o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;
}
function rounded(parent,w,h,d,x,y,z,m,ry){
  var g=new THREE.Group();g.position.set(x,y,z);if(ry)g.rotation.y=ry;parent.add(g);
  var r=Math.min(h,d)/2;
  box(g,w,h-r*1.2,d,0,0,0,m);
  var c1=cyl(g,r,r,w,0,h/2-r*.6,0,m,18);c1.rotation.z=Math.PI/2;
  sph(g,r,-w/2,h/2-r*.6,0,m);sph(g,r,w/2,h/2-r*.6,0,m);
  return g;
}

/* ============ HERO : tower at sunset ============ */
var heroCanvas=document.getElementById('heroCanvas');
var hRen=new THREE.WebGLRenderer({canvas:heroCanvas,antialias:true});
hRen.setPixelRatio(Math.min(devicePixelRatio,MOBILE?1.8:2));
hRen.outputEncoding=THREE.sRGBEncoding;hRen.toneMapping=THREE.ACESFilmicToneMapping;
hRen.toneMappingExposure=1.12;hRen.shadowMap.enabled=true;hRen.shadowMap.type=THREE.PCFSoftShadowMap;
var hScene=new THREE.Scene();
hScene.fog=new THREE.Fog(0xd98a63,60,190);
var hCam=new THREE.PerspectiveCamera(42,1,.1,400);
var sky=new THREE.Mesh(new THREE.PlaneGeometry(420,190),
  new THREE.MeshBasicMaterial({map:skylineTex('#5d6fa8','#e08a6d','#f7c489','#3a2c33',true),fog:false}));
sky.position.set(0,42,-95);hScene.add(sky);
hScene.add(new THREE.HemisphereLight(0xffd9b0,0x4a3428,.75));
var sunL=new THREE.DirectionalLight(0xffb877,1.5);
sunL.position.set(38,26,-30);sunL.castShadow=true;
sunL.shadow.mapSize.set(1024,1024);hScene.add(sunL);
var fill=new THREE.DirectionalLight(0x9db4e8,.35);fill.position.set(-30,20,40);hScene.add(fill);

var facadeTex=canvasTex(256,1024,function(g,w,h){
  g.fillStyle='#5d4838';g.fillRect(0,0,w,h);
  var cols=11,rows=44,cw=w/cols,rh=h/rows;
  for(var r=0;r<rows;r++)for(var c=0;c<cols;c++){
    var lit=Math.random();
    if(lit<.3){var gr=g.createLinearGradient(0,r*rh,0,r*rh+rh);
      gr.addColorStop(0,'#ffd9a0');gr.addColorStop(1,'#e08a4e');g.fillStyle=gr;}
    else if(lit<.6)g.fillStyle='#7d93b8';
    else g.fillStyle='#2e3444';
    g.fillRect(c*cw+5,r*rh+4,cw-10,rh-8);
  }
  g.fillStyle='rgba(217,188,138,.9)';
  for(var i=0;i<=rows;i+=7)g.fillRect(0,i*rh-1,w,2);
});
var tower=new THREE.Group();hScene.add(tower);
var facadeMat=new THREE.MeshStandardMaterial({map:facadeTex,roughness:.35,metalness:.25,
  emissive:0xffffff,emissiveMap:facadeTex,emissiveIntensity:.16});
var towerBody=new THREE.Mesh(new THREE.BoxGeometry(13,46,12),
  [facadeMat,facadeMat,mat(0x3a2c24,.9),mat(0x3a2c24,.9),facadeMat,facadeMat]);
towerBody.position.y=23;towerBody.castShadow=true;tower.add(towerBody);
box(tower,14.4,1.1,13.4,0,46.5,0,mat(0xd9bc8a,.4,.6));
box(tower,3.4,2.6,3.4,0,48.2,0,mat(0x4c3a30,.7));
var crown=cyl(tower,.06,.06,7,0,52.8,0,mat(0xd9bc8a,.3,.8),8);
sph(tower,.32,0,56.4,0,new THREE.MeshBasicMaterial({color:0xffd9a0}));
/* podium + park */
box(hScene,26,3.2,20,0,1.6,2,mat(0x6b5340,.8));
var ground=new THREE.Mesh(new THREE.PlaneGeometry(340,180),mat(0x44513c,1));
ground.rotation.x=-Math.PI/2;ground.position.set(0,-.02,30);ground.receiveShadow=true;hScene.add(ground);
var trunkM=mat(0x4a3524,1),leafM=mat(0x39503a,1),leafM2=mat(0x4d6a45,1);
for(var i=0;i<(MOBILE?26:44);i++){
  var tx=(Math.random()-.5)*120,tz=8+Math.random()*46;
  if(Math.abs(tx)<17&&tz<16)continue;
  cyl(hScene,.14,.2,1.6,tx,.8,tz,trunkM,7);
  sph(hScene,1.1+Math.random()*1.1,tx,2.4+Math.random(),tz,Math.random()<.5?leafM:leafM2);
}
/* neighbour silhouettes */
for(var j=0;j<14;j++){
  var bx=(Math.random()-.5)*170;if(bx>-58&&bx<30)bx=34+Math.random()*46;
  var bh=8+Math.random()*26;
  box(hScene,7+Math.random()*8,bh,8,bx,bh/2,-46-Math.random()*26,mat(0x3d2f38,.95));
}
/* selected-floor glow band */
var band=new THREE.Mesh(new THREE.BoxGeometry(13.35,1.5,12.35),
  new THREE.MeshBasicMaterial({color:0xffcf8f,transparent:true,opacity:.5}));
band.position.y=29.5;tower.add(band);
var floorRange=document.getElementById('floorRange'),
    floorNum=document.getElementById('floorNum'),
    floorPrice=document.getElementById('floorPrice');
function setFloor(f){
  floorNum.textContent=f;
  band.position.y=2.2+f*1.52;
  var price=(2.1+(f-6)*.17).toFixed(1).replace('.',',');
  floorPrice.textContent='Rp '+price+' M';
}
floorRange.addEventListener('input',function(){setFloor(+floorRange.value);});
setFloor(18);
tower.position.set(10.5,0,-8);tower.rotation.y=-0.16;

/* ============ TOUR : dollhouse apartment ============ */
var tourCanvas=document.getElementById('tourCanvas');
var tRen=new THREE.WebGLRenderer({canvas:tourCanvas,antialias:true});
tRen.setPixelRatio(Math.min(devicePixelRatio,MOBILE?1.8:2));
tRen.outputEncoding=THREE.sRGBEncoding;tRen.toneMapping=THREE.ACESFilmicToneMapping;
tRen.toneMappingExposure=0.94;tRen.shadowMap.enabled=true;tRen.shadowMap.type=THREE.PCFSoftShadowMap;
var tScene=new THREE.Scene();
tScene.background=new THREE.Color(0xe9dfcd);
tScene.fog=new THREE.Fog(0xe9dfcd,34,90);
var tCam=new THREE.PerspectiveCamera(46,1,.1,200);
tScene.add(new THREE.HemisphereLight(0xfff2dd,0x8a6f52,.6));
var tSun=new THREE.DirectionalLight(0xffc38a,1.3);
tSun.position.set(-14,12,18);tSun.castShadow=true;
tSun.shadow.mapSize.set(MOBILE?1024:2048,MOBILE?1024:2048);
tSun.shadow.camera.left=-14;tSun.shadow.camera.right=14;
tSun.shadow.camera.top=14;tSun.shadow.camera.bottom=-14;
tSun.shadow.bias=-0.0004;tScene.add(tSun);
var tFill=new THREE.DirectionalLight(0xdfe8ff,.3);tFill.position.set(10,9,-8);tScene.add(tFill);

var apt=new THREE.Group();tScene.add(apt);
/* palette */
var wallM=mat(0xe9dbc4,.95),wallWarm=mat(0xdbc39e,.95),oakM=mat(0xa97c50,.7),
    walnutM=mat(0x6e4a30,.65),creamM=mat(0xeadfc9,.95),boucleM=mat(0xe2d2b8,1),
    sandM=mat(0xc9ab84,1),terraM=mat(0xb4713f,.8),sageM=mat(0x8a9a7b,.9),
    blackM=mat(0x2b2118,.6),brassM=mat(0xb08a4f,.35,.75),whiteM=mat(0xfbf7ee,.5),
    marbleM=new THREE.MeshStandardMaterial({map:marbleTex(),roughness:.28}),
    glassM=new THREE.MeshPhysicalMaterial({color:0xcfe0e8,transparent:true,opacity:.16,roughness:.08,metalness:0});
var wood=woodTex();wood.repeat.set(3.2,2.1);
var floor=new THREE.Mesh(new THREE.BoxGeometry(14.6,.24,9.6),
  new THREE.MeshStandardMaterial({map:wood,roughness:.55}));
floor.position.y=-.12;floor.receiveShadow=true;apt.add(floor);
box(apt,15.4,.5,10.4,0,-.5,0,mat(0xd9c9ae,.9)); /* dollhouse plinth */
var base=new THREE.Mesh(new THREE.CircleGeometry(17,48),mat(0xe2d4ba,1));
base.rotation.x=-Math.PI/2;base.position.y=-.76;base.receiveShadow=true;tScene.add(base);

/* sunset city outside the glass (front + left) */
var cityTex=skylineTex('#7d8fc0','#e89a72','#f9cd92','#57424a',true);
var cityFront=new THREE.Mesh(new THREE.PlaneGeometry(90,30),new THREE.MeshBasicMaterial({map:cityTex,fog:false}));
cityFront.position.set(0,6.5,31);cityFront.rotation.y=Math.PI;apt.add(cityFront);
var cityLeft=new THREE.Mesh(new THREE.PlaneGeometry(90,30),new THREE.MeshBasicMaterial({map:cityTex,fog:false}));
cityLeft.position.set(-32,6.5,0);cityLeft.rotation.y=Math.PI/2;apt.add(cityLeft);

/* walls : back + right solid, front + left glass, partitions with gaps */
var H=2.85;
box(apt,14.6,H,.18,0,H/2,-4.71,wallM);            /* back */
box(apt,.18,H,9.6,7.31,H/2,0,wallM);              /* right */
function glassWall(len,x,z,ry){
  var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;apt.add(g);
  var pane=new THREE.Mesh(new THREE.PlaneGeometry(len,H),glassM);
  pane.position.y=H/2;g.add(pane);
  var n=Math.round(len/1.75);
  for(var i=0;i<=n;i++)box(g,.07,H,.07,-len/2+len*i/n,H/2,0,blackM);
  box(g,len,.09,.09,0,H-.04,0,blackM);box(g,len,.07,.07,0,.04,0,blackM);
  box(g,len,.05,.05,0,1.05,0,blackM);
}
glassWall(14.6,0,4.71,0);
glassWall(9.6,-7.31,0,Math.PI/2);
/* partitions */
box(apt,.14,H,4.4,2.0,H/2,-2.5,wallWarm);         /* bedroom/bath divider back part */
box(apt,.14,H,2.2,2.0,H/2,3.6,wallWarm);
box(apt,3.85,H,.14,5.32,H/2,0,wallWarm);           /* bed/bath horizontal, gap at x 2..2.1 handled by cam path */
box(apt,1.2,H,.14,-1.45,H/2,0.4,wallWarm);         /* kitchen/dining */
box(apt,.14,H,2.6,-2.0,H/2,-3.3,wallWarm);
/* slat wood feature wall in living */
for(var s=0;s<16;s++)box(apt,.09,H,.06,-1.9+s*.17,H/2,-0.55,oakM);
box(apt,2.9,H,.05,-0.62,H/2,-0.62,walnutM);

/* ---- LIVING ---- */
var living=new THREE.Group();apt.add(living);
var rug=new THREE.Mesh(new THREE.BoxGeometry(4.6,.035,3.1),mat(0xe4d6bd,1));
rug.position.set(-4.4,.02,2.1);rug.receiveShadow=true;living.add(rug);
function sofa(parent,x,z,ry,m){
  var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
  rounded(g,2.9,.62,1.05,0,.42,0,m);
  rounded(g,2.9,.85,.3,0,.78,-.42,m);
  rounded(g,.34,.72,1.05,-1.45,.6,0,m);rounded(g,.34,.72,1.05,1.45,.6,0,m);
  rounded(g,1.25,.22,.8,-.68,.78,.05,creamM);rounded(g,1.25,.22,.8,.68,.78,.05,creamM);
  rounded(g,.5,.5,.18,-1.05,.95,-.28,terraM);rounded(g,.5,.5,.18,1.05,.95,-.28,sandM);
  return g;
}
sofa(living,-4.4,1.15,0,boucleM);
sofa(living,-6.15,2.9,Math.PI/2.25,sandM);
var arm=sofa(living,-2.5,3.35,-Math.PI/3.4,creamM);arm.scale.set(.52,.92,.92);
cyl(living,.62,.62,.07,-4.4,.42,2.35,marbleM,32);
cyl(living,.07,.09,.4,-4.4,.2,2.35,brassM,14);
sph(living,.17,-4.65,.58,2.25,terraM);cyl(living,.09,.13,.3,-4.1,.6,2.5,whiteM,16);
box(living,2.2,.5,.45,-0.62,.42,-0.28,walnutM);                 /* media console */
var tv=box(living,1.7,1.0,.06,-0.62,1.55,-0.5,blackM);
var tvScreen=new THREE.Mesh(new THREE.PlaneGeometry(1.58,.9),
  new THREE.MeshBasicMaterial({map:artTex('#c7512c')}));
tvScreen.position.set(-0.62,1.55,-0.46);living.add(tvScreen);
function plant(parent,x,z,sc){
  var g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(sc||1);parent.add(g);
  cyl(g,.24,.19,.5,0,.25,0,mat(0xcbb59a,.9),18);
  cyl(g,.035,.05,1.1,0,1.0,0,mat(0x5d4630,1),8);
  for(var i=0;i<9;i++){
    var a=i/9*Math.PI*2;
    var leaf=sph(g,.34,Math.cos(a)*.34,1.65+Math.random()*.55,Math.sin(a)*.34,
      i%2?sageM:mat(0x6d8261,.95),1.5,.42,.7);
    leaf.rotation.y=-a;leaf.rotation.z=.5;
  }
  return g;
}
plant(living,-6.7,4.05,1.15);plant(living,-1.9,-0.1,.8);
cyl(living,.16,.22,.06,-2.0,.03,0.55,blackM,18);
cyl(living,.03,.03,1.55,-2.0,.8,0.55,blackM,8);
cyl(living,.24,.32,.42,-2.0,1.72,0.55,creamM,20);
sph(living,.09,-2.0,1.6,0.55,new THREE.MeshBasicMaterial({color:0xffd9a0}));

/* ---- DINING ---- */
var dining=new THREE.Group();apt.add(dining);
box(dining,2.9,.09,1.25,0.35,0.76,2.55,walnutM);
[[-.95,-.45],[1.65,-.45],[-.95,.45],[1.65,.45]].forEach(function(p){
  box(dining,.09,.74,.09,p[0]+.35,.37,p[1]+2.55,walnutM);});
function chair(parent,x,z,ry){
  var g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;parent.add(g);
  rounded(g,.52,.09,.5,0,.47,0,boucleM);
  rounded(g,.52,.62,.09,0,.82,-.24,boucleM);
  [[-.2,-.18],[.2,-.18],[-.2,.18],[.2,.18]].forEach(function(p){
    cyl(g,.025,.025,.47,p[0],.23,p[1],oakM,8);});
}
for(var ci=0;ci<4;ci++){
  chair(dining,-0.75+ci*.74,1.72,0);
  chair(dining,-0.75+ci*.74,3.42,Math.PI);
}
cyl(dining,.16,.2,.34,0.1,.98,2.55,whiteM,16);
cyl(dining,.12,.16,.26,0.62,.94,2.5,sandM,16);
plant(dining,1.72,4.15,1.0);
[-0.35,0.35,1.05].forEach(function(x){
  cyl(dining,.012,.012,1.0,x,2.35,2.55,blackM,6);
  sph(dining,.11,x,1.82,2.55,new THREE.MeshBasicMaterial({color:0xffe2b0}));
  cyl(dining,.16,.2,.14,x,1.95,2.55,brassM,18);
});

/* ---- KITCHEN ---- */
var kitchen=new THREE.Group();apt.add(kitchen);
box(kitchen,3.4,.92,.68,-0.2,.46,-4.28,walnutM);
box(kitchen,3.5,.07,.76,-0.2,.96,-4.28,marbleM);
for(var k=0;k<4;k++)box(kitchen,.02,.7,.03,-1.45+k*.85,.46,-3.93,brassM);
box(kitchen,3.4,1.05,.42,-0.2,2.25,-4.42,oakM);
box(kitchen,.78,.6,.04,0.75,1.5,-4.35,blackM);       /* oven */
box(kitchen,.9,.5,.05,-1.05,1.52,-4.55,mat(0x9db4c0,.3,.4));
box(kitchen,2.5,.92,1.05,-0.2,.46,-2.15,creamM);     /* island */
box(kitchen,2.66,.08,1.2,-0.2,.97,-2.15,marbleM);
[-1.05,-0.2,0.65].forEach(function(x){
  cyl(kitchen,.21,.21,.07,x,.68,-1.32,oakM,20);
  cyl(kitchen,.03,.03,.66,x,.34,-1.32,blackM,8);
  cyl(kitchen,.012,.012,.85,x,2.42,-2.15,blackM,6);
  sph(kitchen,.1,x,1.95,-2.15,new THREE.MeshBasicMaterial({color:0xffe2b0}));
});
cyl(kitchen,.2,.14,.12,-0.75,1.07,-2.2,terraM,18);
sph(kitchen,.09,-0.85,1.16,-2.25,mat(0xe08a4e,.7));
sph(kitchen,.09,-0.66,1.16,-2.12,mat(0xc7512c,.7));
box(kitchen,.85,1.95,.72,1.62,.98,-4.22,mat(0xd8d2c6,.4,.3)); /* fridge */

/* ---- BEDROOM ---- */
var bed=new THREE.Group();apt.add(bed);
var rug2=new THREE.Mesh(new THREE.BoxGeometry(3.6,.035,3.4),mat(0xe8dcc6,1));
rug2.position.set(4.7,.02,2.3);rug2.receiveShadow=true;bed.add(rug2);
box(bed,2.0,.34,2.5,5.35,.28,2.45,oakM);
rounded(bed,1.9,.34,2.35,5.35,.6,2.45,creamM);
rounded(bed,1.94,.2,1.5,5.35,.72,2.85,sandM);
rounded(bed,.78,.2,.5,4.92,.82,1.55,whiteM);
rounded(bed,.78,.2,.5,5.8,.82,1.55,whiteM);
rounded(bed,.6,.16,.4,5.35,.86,1.95,terraM);
box(bed,2.1,1.25,.12,5.35,.85,1.12,walnutM);          /* headboard */
box(bed,.55,.5,.42,4.05,.25,1.3,walnutM);
box(bed,.55,.5,.42,6.68,.25,1.3,walnutM);
[4.05,6.68].forEach(function(x){
  cyl(bed,.03,.03,.42,x,.72,1.3,brassM,8);
  cyl(bed,.17,.23,.3,x,1.02,1.3,creamM,18);
  sph(bed,.07,x,.95,1.3,new THREE.MeshBasicMaterial({color:0xffd9a0}));
});
var art=new THREE.Mesh(new THREE.PlaneGeometry(1.15,1.45),
  new THREE.MeshStandardMaterial({map:artTex('#2b2118'),roughness:.9}));
art.position.set(4.55,1.72,0.09);bed.add(art);
box(bed,1.27,1.57,.05,4.55,1.72,0.05,blackM);
box(bed,1.7,.07,.6,3.05,.76,4.25,oakM);               /* desk at window */
box(bed,.07,.74,.55,2.28,.37,4.25,oakM);box(bed,.07,.74,.55,3.82,.37,4.25,oakM);
chair(bed,3.05,3.62,Math.PI);
box(bed,.52,.36,.03,3.05,1.02,4.32,blackM);
plant(bed,6.75,4.15,.95);
box(bed,2.6,2.5,.55,5.9,1.25,0.42,oakM);              /* wardrobe */
for(var wd=0;wd<3;wd++)box(bed,.03,2.2,.03,5.05+wd*.85,1.25,0.71,brassM);

/* ---- BATH ---- */
var bath=new THREE.Group();apt.add(bath);
var bathFloor=new THREE.Mesh(new THREE.BoxGeometry(5.1,.05,4.5),marbleM);
bathFloor.position.set(4.65,.03,-2.35);bathFloor.receiveShadow=true;bath.add(bathFloor);
var tub=cyl(bath,.62,.5,.62,5.9,.34,-3.55,whiteM,28);tub.scale.set(1.45,1,1);
var water=cyl(bath,.55,.55,.05,5.9,.6,-3.55,mat(0x9fc4cc,.15),28);water.scale.set(1.42,1,1);
cyl(bath,.035,.035,.95,6.85,.48,-3.55,brassM,10);
box(bath,1.9,.62,.55,3.35,.62,-4.3,oakM);             /* vanity */
box(bath,2.0,.06,.62,3.35,.96,-4.3,marbleM);
cyl(bath,.24,.18,.16,2.95,1.06,-4.3,whiteM,20);
cyl(bath,.24,.18,.16,3.78,1.06,-4.3,whiteM,20);
var mirror=box(bath,1.7,1.05,.05,3.35,1.78,-4.58,mat(0xcfe0e8,.08,.7));
box(bath,1.8,.05,.06,3.35,2.34,-4.58,new THREE.MeshBasicMaterial({color:0xffe2b0}));
box(bath,.06,2.2,1.7,2.35,1.1,-1.5,glassM);           /* shower glass */
cyl(bath,.16,.16,.05,2.75,2.25,-2.1,brassM,18);
plant(bath,6.8,-1.15,.85);
box(bath,.5,.08,.34,4.9,.55,-4.35,creamM);
box(bath,.44,.08,.3,4.9,.64,-4.35,sandM);

/* hall console + art */
box(apt,1.5,.85,.4,-4.6,.43,-4.35,walnutM);
var art2=new THREE.Mesh(new THREE.PlaneGeometry(.95,1.25),
  new THREE.MeshStandardMaterial({map:artTex('#b4713f'),roughness:.9}));
art2.position.set(-4.6,1.85,-4.6);apt.add(art2);
box(apt,1.07,1.37,.05,-4.6,1.85,-4.64,blackM);
plant(apt,-6.6,-4.0,.9);

/* camera path : dollhouse -> rooms -> dollhouse */
var KEYS=[
  {p:[12.5,10.5,14.5], t:[0,0.2,0],     card:-1},
  {p:[2.0,4.6,11.5],   t:[-2.2,0.6,1],  card:-1},
  {p:[-0.2,1.85,-1.1], t:[-5.6,0.95,3.4],card:0},
  {p:[-3.1,1.75,3.85], t:[-6.9,1.05,0.4],card:0},
  {p:[-2.35,1.8,3.55], t:[0.8,0.95,2.2], card:1},
  {p:[1.6,1.72,1.7],   t:[0.0,1.1,-3.0], card:2},
  {p:[1.7,1.72,-1.15], t:[-0.6,1.1,-4.4],card:2},
  {p:[2.65,1.72,1.25], t:[5.6,1.05,2.9], card:3},
  {p:[3.0,1.75,-0.7],  t:[6.0,0.85,-3.7],card:4},
  {p:[-12.5,10,14],    t:[0,0.2,0],      card:-2}
];
var cards=[].slice.call(document.querySelectorAll('.room-card'));
var tourTitle=document.getElementById('tourTitle');
var tourBar=document.getElementById('tourBar');
var dotsWrap=document.getElementById('tourDots');
cards.forEach(function(){var i=document.createElement('i');dotsWrap.appendChild(i);});
var dots=[].slice.call(dotsWrap.children);
var tourSec=document.getElementById('tur');
var tourProg=0,tourShown=0;
function smooth(x){return x*x*(3-2*x);}
function lerp(a,b,x){return a+(b-a)*x;}
function applyTour(prog){
  var seg=Math.min(KEYS.length-2,Math.floor(prog*(KEYS.length-1)));
  var local=smooth(Math.min(1,Math.max(0,prog*(KEYS.length-1)-seg)));
  var A=KEYS[seg],B=KEYS[seg+1];
  tCam.position.set(lerp(A.p[0],B.p[0],local),lerp(A.p[1],B.p[1],local),lerp(A.p[2],B.p[2],local));
  tCam.lookAt(lerp(A.t[0],B.t[0],local),lerp(A.t[1],B.t[1],local),lerp(A.t[2],B.t[2],local));
  var active=(local<.45?A.card:B.card);
  cards.forEach(function(c,i){c.classList.toggle('on',i===active);});
  dots.forEach(function(d,i){d.classList.toggle('on',i===active);});
  tourTitle.style.opacity=(prog<.07)?'1':'0';
  tourBar.style.width=(prog*100)+'%';
}
function readScroll(){
  var r=tourSec.getBoundingClientRect();
  var total=tourSec.offsetHeight-window.innerHeight;
  tourProg=Math.min(1,Math.max(0,-r.top/total));
}
window.addEventListener('scroll',readScroll,{passive:true});
readScroll();

/* resize */
function resize(){
  var hw=heroCanvas.clientWidth||innerWidth,hh=heroCanvas.clientHeight||innerHeight;
  hRen.setSize(hw,hh,false);hCam.aspect=hw/hh;hCam.updateProjectionMatrix();
  var tw=tourCanvas.clientWidth||innerWidth,th=tourCanvas.clientHeight||innerHeight;
  tRen.setSize(tw,th,false);tCam.aspect=tw/th;tCam.updateProjectionMatrix();
}
window.addEventListener('resize',resize);
resize();

/* render loop : only draw the scene on screen */
var clock=new THREE.Clock();
function frame(){
  requestAnimationFrame(frame);
  var t=clock.getElapsedTime();
  var heroRect=document.getElementById('hero').getBoundingClientRect();
  if(heroRect.bottom>0){
    var sway=Math.sin(t*.16)*2.6;
    var zoom=1+Math.max(0,-heroRect.top)/Math.max(1,heroRect.height)*.35;
    var baseZ=hCam.aspect<0.8?100:(hCam.aspect<1.3?68:58);
    tower.position.x=hCam.aspect<0.8?14:10.5;
    hCam.position.set(sway,18+Math.sin(t*.11)*1.4,baseZ/zoom);
    hCam.lookAt(hCam.aspect<0.8?6:4.5,19,-4);
    band.material.opacity=.38+Math.sin(t*2.4)*.14;
    hRen.render(hScene,hCam);
  }
  var tr=tourSec.getBoundingClientRect();
  if(tr.bottom>0&&tr.top<innerHeight){
    tourShown+=(tourProg-tourShown)*.2;
    if(Math.abs(tourProg-tourShown)<.0004)tourShown=tourProg;
    applyTour(tourShown);
    tRen.render(tScene,tCam);
  }
}
frame();
})();
