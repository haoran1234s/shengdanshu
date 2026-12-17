(async()=>{
const mail=$('#mail')
mail.disabled=true
async function artwork(src){
  const img=new Image()
  img.src=src
  await img.decode()
  return img
}
const [arch,cast,village]=await Promise.all([artwork('theatre.png'),artwork('cast.png'),artwork('village.png'),document.fonts.load('58px Script')])
// 纸偶共用印刷图版，沿角色之间的空白裁出独立纸片。
function print(c,index,x,y,w,h){
  const regions=[
    [0,20,506,1000,'M0 0H500L509 519L438 687V1024H0Z'],
    [440,0,556,1000,'M511 0H995V1024H444V704L510 511Z'],
    [990,286,546,612,'M990 286H1536V900H990Z']
  ]
  const [left,top,width,height,outline]=regions[index]
  c.save()
  c.translate(x,y)
  c.scale(w/width,h/height)
  c.translate(-left,-top)
  c.clip(new Path2D(outline))
  c.drawImage(cast,0,0)
  c.restore()
}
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
// 夹在封面与内页之间的纸芯沿同一折痕翻转。
part(cover,cube,0xf1cf87,0,2.5,0,7.99,4.99,.046)
for(let i=0;i<4;i++){
  part(book,cube,i%2?0x751931:0xffdc88,0,0,-.13-i*.036,7.99,4.99,.035)
}
const front=sheet(cover,8,5,0,2.5,.025,({c,box,path,dot,label,gradient,foil})=>{
  box(0,0,800,500,'#18132e')
  c.drawImage(village,42,34,716,372)
  print(c,1,312,141,159,272)
  print(c,0,196,201,106,209)
  print(c,2,490,244,151,170)
  c.drawImage(arch,28,13,744,403)
  box(19,406,762,76,'#211431')
  for(const n of [7,14,24]){
    c.strokeStyle=foil;c.lineWidth=n===14?4:1;c.strokeRect(n,n,800-n*2,500-n*2)
  }
  label('✦   T H E   C H R I S T M A S   ✦',400,429,'16px Georgia',foil)
  label('S P E C T A C U L A R',400,466,'bold 31px Georgia',foil)
  c.translate(672,390);c.rotate(-.22)
  box(-93,-35,186,70,ivory)
  c.strokeStyle=red;c.strokeRect(-86,-28,172,56)
  label('ADMIT ONE',0,-3,'bold 20px Georgia',red)
  label('N O Ë L    •    1 2 . 2 5',0,18,'12px Georgia',red)
  dot(-90,0,27,red);label('❄',-90,12,'34px serif',gold)
})
const inside=sheet(cover,8,5,0,2.5,-.025,({c,box,label,gradient,foil})=>{
  c.translate(0,500);c.scale(1,-1)
  box(0,0,800,500,gradient(0,0,0,500,'#470315','#a11326','#65031b'))
  c.strokeStyle=foil
  for(const n of [9,17])c.strokeRect(n,n,800-2*n,500-2*n)
  c.globalAlpha=.14
  c.drawImage(village,0,0,800,500)
  c.globalAlpha=1
  for(const x of [48,752]){
    for(let i=0;i<8;i++)label('✦',x,112+i*44,(12+i%3*5)+'px serif',foil)
  }
  label('Merry Christmas',400,292,'89px Script',foil)
  label('愿每个冬夜，都有一盏灯为你而亮。',400,375,'38px SimSun,serif',ivory)
  label('✦    ──────    ❄    ──────    ✦',400,445,'23px serif',gold)
})
const back=groupAt(book,0,-2.5,0)
part(back,cube,0x7e1120,0,2.5,-.06,8,5,.11)
const sky=new T.Mesh(new T.PlaneGeometry(7.96,4.95),new T.MeshBasicMaterial({map:new T.Texture(village)}))
sky.material.map.colorSpace=T.SRGBColorSpace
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
const evergreen=fold(.69,3.64,({c})=>print(c,1,0,0,216,364),2.16)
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
fold(1.28,5.45,({c})=>c.drawImage(arch,0,0,800,545))
const santa=fold(1.56,2.64,({c})=>print(c,0,0,0,142,264),1.42,-1.88)
const deer=fold(1.74,2.18,({c})=>print(c,2,0,0,204,218),2.04,1.89)
for(const mesh of [santa,deer,evergreen]){
  mesh.material.alphaTest=.79
  const shade=mesh.clone()
  shade.material=mesh.material.clone()
  shade.material.color.set(0x210818)
  shade.material.transparent=true
  shade.material.opacity=.36
  shade.material.alphaTest=.29
  shade.position.z=-.056
  shade.position.x+=.045
  mesh.parent.add(shade)
}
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
  book.rotation.set(.31*(1-open)+(.2+pitch)*open,-.14*(1-open)+yaw*open+.08*Math.sin(now*.001), (enter-1)*.32+.08*(1-open))
  book.scale.setScalar(.1+.9*enter+.1*enter*(1-open))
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
  for(const curtain of curtains)curtain.scale.set(1-.84*reveal,open,1)
  northernLights.position.y=3.56+.08*Math.sin(now*.001)
  northernLights.material.opacity=.65+.34*Math.sin(now*.0016)
  santa.parent.rotation.z=.032*Math.sin(now*.004)
  deer.parent.rotation.z=.024*Math.cos(now*.003)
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
mail.disabled=false
mail.onclick=()=>{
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
  hint.textContent='轻触票根，开启圣诞剧场'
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

