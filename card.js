(()=>{
const dialog=$('#card'), stage=$('#stage'), hint=$('#hint')
const red='#94132a', gold='#ffd47c', ivory='#fff1d0'
const scene=new T.Scene(), cam=new T.PerspectiveCamera(32,1,.1,100)
const book=groupAt(scene,0,0,0)
let engine, progress=0, target=0, last=0, yaw=0, pitch=0, drag=null
const ease=(a,b)=>T.MathUtils.smoothstep(progress,a,b)
function sheet(parent,w,h,x,y,z,paint){
  const paper=document.createElement('canvas')
  paper.width=Math.round(w*160)
  paper.height=Math.round(h*160)
  const c=paper.getContext('2d')
  c.scale(1.6,1.6)
  const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  const path=(d,color,line,width=2)=>{
    const p=new Path2D(d)
    if(color){c.fillStyle=color;c.fill(p)}
    if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(p)}
  }
  const dot=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
  const label=(txt,x,y,font,color)=>{c.font=font;c.fillStyle=color;c.textAlign='center';c.fillText(txt,x,y)}
  const gradient=(x,y,X,Y,...colors)=>{
    const g=c.createLinearGradient(x,y,X,Y)
    colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s))
    return g
  }
  const foil=gradient(0,0,w*100,h*100,'#b36822','#fff3a7','#d88c27','#fff4bc','#c8882c')
  paint({c,box,path,dot,label,gradient,foil})
  const tex=new T.CanvasTexture(paper)
  tex.colorSpace=T.SRGBColorSpace
  tex.anisotropy=4
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,alphaTest:.35}))
  m.position.set(x,y,z)
  parent.add(m)
  return m
}
const cover=groupAt(book,0,-2.5,.04)
const front=sheet(cover,8,5,0,2.5,.025,({c,box,path,dot,label,gradient,foil})=>{
  box(0,0,800,500,gradient(0,0,0,500,'#fff6dc','#e4ba83'))
  for(let i=-20;i<810;i+=48){
    for(const y of [5,479])path('M'+i+' '+y+'h22l-10 16h-22z',i%96===-20?red:'#17415a')
  }
  path('M0 478L400 166L800 478',ivory,'#c19465')
  c.shadowColor='#4f160570';c.shadowBlur=22;c.shadowOffsetY=9
  path('M0 0H800L430 286Q400 306 370 286Z',gradient(0,0,0,300,'#fffbeb','#f5d9ae'),'#c1905e')
  c.shadowBlur=c.shadowOffsetY=0
  label('N O R T H   P O L E   •   2 5   D E C',400,72,'20px Georgia',red)
  label('A Christmas Letter',400,151,'58px Script',red)
  dot(400,282,68,'#771020')
  dot(400,277,64,gradient(360,220,440,335,'#ff5540','#ac0c20','#630b1c'))
  dot(400,277,53,foil);dot(400,277,51,red)
  label('❄',400,302,'70px serif',gold)
  label('致  ·  在 星 光 下 的 你',400,418,'30px SimSun,serif',red)
})
const inside=sheet(cover,8,5,0,2.5,-.025,({c,box,label,gradient,foil})=>{
  c.translate(0,500);c.scale(1,-1)
  box(0,0,800,500,gradient(0,0,0,500,'#470315','#a11326','#65031b'))
  c.strokeStyle=foil
  for(const n of [9,17])c.strokeRect(n,n,800-2*n,500-2*n)
  label('Merry Christmas',400,292,'89px Script',foil)
  label('愿每个冬夜，都有一盏灯为你而亮。',400,375,'38px SimSun,serif',ivory)
  label('✦    ──────    ❄    ──────    ✦',400,445,'23px serif',gold)
})
const back=groupAt(book,0,-2.5,0)
part(back,cube,0x7e1120,0,2.5,-.06,8,5,.11)
const sky=new T.Mesh(new T.PlaneGeometry(7.96,4.95),new T.MeshBasicMaterial({map:lake.clone()}))
sky.material.map.repeat.set(1,1)
sky.material.map.needsUpdate=true
sky.position.y=2.5
back.add(sky)
const northernLights=sheet(back,7.8,2.6,0,3.6,.025,({c,gradient,box})=>{
  for(let x=0;x<780;x+=2){
    const y=135+40*Math.sin(x*.011)+22*Math.cos(x*.017)
    c.globalAlpha=.38+.24*Math.sin(x*.23)
    box(x,0,2,y,gradient(x,0,x,y,'#0088ff00','#1efab455','#8dfccc','#37ffcb00'))
  }
})
northernLights.material.alphaTest=0
northernLights.material.transparent=true
northernLights.material.blending=T.AdditiveBlending
northernLights.material.depthWrite=false
const pop=groupAt(back,0,0,.01)
const layers=[]
function fold(depth,height,paint,width=8,x=0){
  const pivot=groupAt(pop,x,0,depth)
  pivot.userData.depth=depth
  layers.push(pivot)
  return sheet(pivot,width,height,0,height/2,0,paint)
}
fold(.32,2.8,({c,path,box,dot})=>{
  path('M0 232 Q170 90 390 225 Q610 120 800 196V280H0Z','#bfd8eb')
  for(const x of [122,220,500,594]){
    c.save();c.translate(x,175+Math.sin(x)*20)
    box(0,0,62,52,'#963f27')
    path('M-9 3L31 -38L71 3Z','#572428',ivory,9)
    for(const a of [8,39]){c.shadowColor='orange';c.shadowBlur=15;box(a,12,14,20,'#ffdb69')}
    c.restore()
  }
  path('M0 212 Q280 246 520 211 T800 218 V280H0Z','#edf8ff')
})
function pine({c,path,dot,label,gradient},x,y,k){
  c.save();c.translate(x,y);c.scale(k,k)
  for(let i=4;i>=0;i--){
    const r=48+24*i,b=-245+56*i
    c.save();c.translate(0,b);c.scale(r/110,1)
    const d='M0 -113Q-52 -26 -110 -3Q-92 18 -61 8Q-32 36 0 14Q36 36 61 8Q94 18 110 -3Q50 -26 0 -113'
    c.shadowBlur=11;c.shadowColor='#05172888';c.shadowOffsetY=6
    path(d,gradient(-110,0,110,0,'#003b39','#21765b','#003531'),gold,1.4)
    c.shadowBlur=c.shadowOffsetY=0
    path('M-95 -18Q0 28 95 -18',null,gold,2)
    for(let n=-3;n<=3;n++){
      const h=2-n*n*2
      dot(n*27,h,7,n%2?gold:red);dot(n*27-2,h-2,2,ivory)
    }
    c.restore()
  }
  c.shadowColor='#ffa41b';c.shadowBlur=25
  label('★',0,-318,'80px serif',gold)
  c.restore()
}
fold(.6,3.2,o=>{for(const x of [152,644,240,550])pine(o,x,307,x%3?.54:.68)})
const evergreen=fold(.94,4.1,o=>pine(o,180,394,.94),3.6)
const curtains=[]
for(const sign of [-1,1]){
  const hinge=groupAt(pop,sign*3.84,0,1.13)
  curtains.push(hinge)
  const cloth=sheet(hinge,3.87,4.84,-sign*1.935,2.42,0,({c,path,gradient})=>{
    for(let i=0;i<7;i++){
      const x=i*55
      c.save();c.translate(x,0)
      path('M0 0H59V460Q28 490 0 460Z',gradient(0,0,57,0,'#55051e','#bd1531','#e63539','#7c001b','#44041b'),null)
      path('M0 450Q28 480 59 450',null,gold,6)
      c.restore()
    }
  })
  cloth.geometry.dispose()
  const vertices=cloth.geometry=new T.PlaneGeometry(3.87,4.84,70,8)
  const v=vertices.attributes.position
  for(let i=0;i<v.count;i++){
    v.setZ(i,.066*Math.sin(v.getX(i)*11.35))
    v.setX(i,v.getX(i)+sign*.62*Math.exp(-((v.getY(i)+.8)**2)))
  }
}
fold(1.28,5.38,({c,box,path,dot,label,foil,gradient})=>{
  for(const x of [0,722]){
    box(x,44,78,494,gradient(x,0,x+78,0,'#60051c','#b7162b','#540019'))
    for(const d of [5,19,59,71])box(x+d,52,3,475,foil)
    for(const y of [60,94,449,517])box(x,y,78,11,foil)
    for(const y of [138,253,369])label('✦',x+39,y,'32px serif',gold)
  }
  path('M0 40H800V140Q650 13 400 102Q150 13 0 140Z',red,foil,6)
  for(let i=0;i<5;i++){
    c.save();c.translate(65+i*134,45)
    path('M0 0Q67 127 134 0Z',gradient(0,0,0,64,'#6d0316','#ce2331','#76001e'),foil,4)
    c.restore()
  }
  for(let i=0;i<26;i++)dot(12+i*31,52,4,ivory)
  dot(400,64,57,foil);dot(400,64,51,red)
  label('★',400,92,'82px serif',foil)
})
for(const side of [-1,1]){
  fold(1.45,2.3,({box,dot,path,label,foil})=>{
    box(23,136,54,84,'#142238')
    box(25,83,50,74,red)
    box(46,85,7,138,foil)
    dot(50,69,29,'#ffc997')
    box(19,10,62,45,'#101628')
    box(17,46,66,8,foil)
    label('★',50,41,'31px serif',gold)
    for(const i of [-1,1]){
      dot(50+i*12,66,3,'#152437')
      box(42+i*32,92,16,52,red)
      dot(50+i*32,145,9,ivory)
      dot(50+i*12,80,8,'#32202a')
    }
    for(let i=0;i<3;i++)box(29,104+i*16,42,4,foil)
    box(17,213,66,13,foil)
  },1,side*2.47)
}
const santa=fold(1.6,1.8,({dot,box,path,foil,label})=>{
  for(const x of [52,99]){dot(x,161,17,'#221328');dot(x,167,12,'#211420')}
  dot(75,118,48,red);box(30,130,90,10,'#321522');box(65,126,20,17,foil)
  path('M38 51Q55 -24 120 27L96 28L109 52Z','#e22329')
  dot(121,26,11,ivory);dot(75,76,42,ivory);dot(75,66,30,'#ffbd88')
  box(34,44,82,13,ivory)
  for(const x of [64,86]){dot(x,69,4,'#291822');dot(x,86,13,'white')}
  dot(75,78,8,'#fd6951');dot(31,122,13,ivory)
  path('M101 104L132 76',null,red,19)
  dot(133,75,14,ivory)
},1.5,-.8)
const flakes=new Float32Array(540)
for(let i=0;i<flakes.length;i+=3){
  flakes[i]=rand()*6-3
  flakes[i+1]=rand()*4.2
  flakes[i+2]=rand()*.88+.1
}
const snowfield=new T.BufferGeometry()
snowfield.setAttribute('position',new T.BufferAttribute(flakes,3))
pop.add(new T.Points(snowfield,new T.PointsMaterial({color:0xfff6d5,size:.032})))
scene.add(new T.AmbientLight(0xffffff,2))
function fitCard(){
  if(!engine)return
  cam.aspect=innerWidth/innerHeight
  cam.position.z=Math.max(21,17.3/cam.aspect+4.3)
  cam.updateProjectionMatrix()
  engine.setSize(innerWidth,innerHeight)
}
window.addEventListener('resize',fitCard)
function animate(now){
  const dt=Math.min(.1,(now-last)/1000)
  last=now
  progress=target ? Math.min(target,progress+dt*.47) : Math.max(0,progress-dt*.82)
  const enter=ease(0,.28),open=ease(.32,.73),reveal=ease(.65,1)
  const w=cam.position.z*Math.tan(cam.fov*Math.PI/360)
  book.position.set((1-enter)*w*cam.aspect*.82,(enter-1)*w*.79+open*1.46,0)
  book.rotation.set(.2*open+pitch*open,yaw*open+.08*Math.sin(now*.001)*open,(enter-1)*.32)
  book.scale.setScalar(.1+.9*enter)
  cover.rotation.x=open*1.92
  front.material.side=T.FrontSide
  inside.material.side=T.BackSide
  pop.visible=open>.05
  for(const [i,pivot] of layers.entries()){
    const k=ease(.4+i*.023,.7+i*.024)
    pivot.scale.y=Math.max(.001,k)
    pivot.rotation.x=(1-k)*1.15
    pivot.position.z=pivot.userData.depth*open
  }
  for(const curtain of curtains)curtain.scale.set(1-.62*reveal,open,1)
  northernLights.position.y=3.56+.08*Math.sin(now*.001)
  northernLights.material.opacity=.65+.34*Math.sin(now*.0016)
  santa.rotation.z=.06*Math.sin(now*.004)
  evergreen.material.color.setScalar(.93+.07*Math.sin(now*.003))
  for(let i=1;i<flakes.length;i+=3)flakes[i]=(flakes[i]+4.2-dt*(.29+i%7*.06))%4.2
  snowfield.attributes.position.needsUpdate=true
  engine.render(scene,cam)
  if(!target && progress===0){
    dialog.close()
    $('#mail').focus()
    return
  }
  requestAnimationFrame(animate)
}
$('#mail').onclick=()=>{
  if(!engine){
    engine=new T.WebGLRenderer({canvas:stage,alpha:true,antialias:true})
    engine.setPixelRatio(Math.min(2,devicePixelRatio))
  }
  fitCard()
  dialog.showModal()
  stage.focus()
  yaw=pitch=0
  target=.3
  last=performance.now()
  hint.textContent='轻触火漆，打开来信'
  chime([72,79])
  requestAnimationFrame(animate)
}
function unseal(){
  if(target!==.3)return
  target=1
  hint.textContent='拖动欣赏立体贺卡'
  chime([72,76,79,84,88,91],.19)
}
function close(){
  target=0
  drag=null
  hint.textContent=''
}
$('#shut').onclick=close
dialog.oncancel=e=>{e.preventDefault();close()}
stage.onpointerdown=e=>{
  stage.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY}
}
stage.onpointermove=e=>{
  if(!drag||target!==1)return
  yaw=T.MathUtils.clamp(yaw+(e.clientX-drag.x)*.005,-.42,.42)
  pitch=T.MathUtils.clamp(pitch+(e.clientY-drag.y)*.004,-.1,.13)
  drag={x:e.clientX,y:e.clientY}
}
stage.onpointerup=()=>{drag=null;unseal()}
stage.onpointercancel=()=>drag=null
stage.tabIndex=0
stage.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')unseal()}
})()

