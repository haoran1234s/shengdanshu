(async()=>{
const mail=$('#mail')
const dialog=$('#card'), stage=$('#stage'), hint=$('#hint')
const tools=$('#tools')
let loading,requestId=0,prepared=0
function prepare(){
  return loading??=initialize().catch(error=>{
    loading=null
    console.error('贺卡加载失败',error)
    return null
  })
}
mail.onclick=async()=>{
  const id=++requestId
  dialog.showModal()
  stage.focus()
  hint.textContent='正在准备圣诞剧场 · '+prepared+' / 4'
  const openCard=await prepare()
  if(!dialog.open||id!==requestId)return
  if(openCard)openCard()
  else hint.textContent='加载失败，请关闭后重试'
}
$('#shut').onclick=()=>dialog.close()
// 优先完成主场景，再在空闲时预取插画。
function preload(){
  if(window.requestIdleCallback)requestIdleCallback(prepare,{timeout:1600})
  else setTimeout(prepare,350)
}
if(document.readyState==='complete')preload()
else window.addEventListener('load',preload,{once:true})
async function initialize(){
async function artwork(src,preview=false){
  const img=new Image()
  img.fetchPriority=preview?'high':'low'
  img.src=src
  await img.decode()
  if(preview){
    prepared++
    if(dialog.open)hint.textContent='正在准备圣诞剧场 · '+prepared+' / 4'
  }
  return img
}
prepared=0
let [arch,cast,village,express]=await Promise.all([
  artwork('theatre-small.webp',true),artwork('cast-small.webp',true),artwork('village-small.webp',true),artwork('express-small.webp',true)
])
const redraw=[]
// 纸偶共用印刷图版，沿角色之间的空白裁出独立纸片。
function print(c,index,x,y,w,h,mask){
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
  if(mask)c.clip(new Path2D(mask),'evenodd')
  c.drawImage(cast,0,0,1536,1024)
  c.restore()
}
const red='#94132a', gold='#ffd47c', ivory='#fff1d0'
const scene=new T.Scene(), cam=new T.PerspectiveCamera(32,1,.1,100)
const book=groupAt(scene,0,0,0)
let engine, progress=0, target=0, last=0, yaw=0, pitch=0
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
  const tex=new T.CanvasTexture(paper)
  function renderPaper(){
    c.clearRect(0,0,w*100,h*100)
    c.save()
    paint({c,box,path,dot,label,gradient,foil})
    c.restore()
    tex.needsUpdate=true
  }
  renderPaper()
  redraw.push(renderPaper)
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
  for(const [x,y,r] of [[213,165,86],[400,101,126],[589,187,106]]){
    c.save()
    c.translate(x,y)
    c.scale(1,.25)
    const shadow=c.createRadialGradient(0,0,0,0,0,r)
    shadow.addColorStop(0,'#230010ae')
    shadow.addColorStop(1,'#23001000')
    box(-r,-r,2*r,2*r,shadow)
    c.restore()
  }
  label('✦    ──────    ❄    ──────    ✦',400,445,'23px serif',gold)
})
const words=sheet(cover,8,5,0,2.5,-.035,({c,label,foil})=>{
  c.translate(0,500);c.scale(1,-1)
  const [to,text,from]=draft??received??['','圣诞快乐，今天记得吃点好吃的！','']
  label('Merry Christmas',400,270,'75px Script',foil)
  c.font='27px SimSun,serif'
  c.fillStyle=ivory
  if(to){c.textAlign='left';c.fillText('致 '+to,72,225,171)}
  if(from){c.textAlign='right';c.fillText('— '+from,728,442,175)}
  const chars=Array.from(text.replace(/\s+/g,' '))
  const rows=Math.ceil(chars.length/16)
  const length=Math.ceil(chars.length/rows)
  c.textAlign='center'
  c.font=(rows===3?34:38)+'px SimSun,serif'
  for(let i=0;i<rows;i++){
    c.fillText(chars.slice(i*length,(i+1)*length).join(''),400,354+(i-(rows-1)/2)*42,650)
  }
})
const renderGreeting=redraw[redraw.length-1]
words.material.side=T.BackSide
words.material.alphaTest=.01
words.material.transparent=true
words.material.depthWrite=false
const ink={value:0}
words.material.onBeforeCompile=shader=>{
  shader.uniforms.ink=ink
  shader.fragmentShader='uniform float ink;\n'+shader.fragmentShader.replace('#include <map_fragment>',
    '#include <map_fragment>\nif(vMapUv.x + step(.65,vMapUv.y)*.8 > ink) discard;')
}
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
function fold(depth,height,paint,width=8,x=0){
  const pivot=groupAt(pop,x,0,depth)
  pivot.userData.depth=depth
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
const frame=fold(1.28,5.45,({c})=>c.drawImage(arch,0,0,800,545))
// 沿袖口与围巾留出搭接边，纸偶转动时不露出底图。
const glove='M0 20H168V118L133 151Q99 218 23 200L0 178Z'
const head='M990 286H1290V453L1202 462L1156 504L1120 528Q1066 577 990 566Z'
const outside='M0 0H1536V1024H0Z'
const santa=fold(1.56,2.64,({c})=>print(c,0,0,0,142,264,outside+'M0 20H168V118L132 150Q92 185 0 162Z'),1.42,-1.88)
const deer=fold(1.74,2.18,({c})=>print(c,2,0,0,204,218,outside+'M990 286H1290V453L1202 462L1156 504L1120 515L990 530Z'),2.04,1.89)
const lamps=[-3.05,3.05].map(x=>fold(1.48,2.85,({c})=>{
  c.drawImage(express,0,0,296*express.width/1536,express.height,0,0,82,285)
},.82,x))
const train=fold(2.06,.79,({c})=>{
  const sx=express.width/1536,sy=express.height/1024
  c.drawImage(express,366*sx,280*sy,1150*sx,510*sy,0,0,180,79)
},1.8,-.12)
for(const mesh of [santa,deer,evergreen,...lamps,train]){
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
function hinge(body,index,x,y,mask){
  const {width,height}=body.geometry.parameters
  const joint=groupAt(body,x,y,.012)
  const piece=sheet(joint,width,height,-x,-y,0,({c})=>print(c,index,0,0,width*100,height*100,mask))
  piece.material.alphaTest=body.material.alphaTest
  return joint
}
const wrist=hinge(santa,0,-.49,.92,glove)
const neck=hinge(deer,2,-.63,.19,head)
const nose=glow.clone()
nose.material=glow.material.clone()
nose.material.color.set(0xff3317)
nose.position.set(-.29,.245,.035)
neck.add(nose)
function greet(seconds){
  const t=Math.max(0,seconds)
  const amount=T.MathUtils.smoothstep(t,0,.45)*ease(.83,1)
  // 两个纸偶各自变速，避免长时间同步摆动。
  const wave=t*4.35+.52*Math.sin(t*1.62)
  const reach=.23+.09*Math.cos(t*1.29)
  wrist.rotation.z=amount*(.22-reach*Math.cos(wave))
  wrist.rotation.y=amount*.11*Math.sin(wave)
  const nod=t*2.17+.38*Math.sin(t*1.17)
  neck.rotation.z=amount*(.045-.125*Math.cos(nod)+.035*Math.sin(t*3.71))
  nose.material.opacity=amount*(.36-.18*Math.cos(nod-.5))
  nose.scale.setScalar(.43+.23*nose.material.opacity)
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
const duration=3.6
const finale=.76
const layers=[...lamps,evergreen,santa,deer,train]
const cues=[[.16,[67,72]],[.46,[72,76,79]],[finale,[84,88,91,96]]]
const foilColors=[0xffcf54,0xffe9ab,0xe02a43,0x40cba5,0xffaa33]
const pieces=Array.from({length:220},(_,i)=>({
  side:i%2?1:-1,delay:rand()*.22,vx:rand()*9-5,vy:7+rand()*7,
  vz:rand()*2.1,spin:rand()*13+5,s:rand()*.07+.055
}))
const confetti=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({side:T.DoubleSide}),pieces.length)
const scrap=new T.Object3D()
pieces.forEach((p,i)=>confetti.setColorAt(i,new T.Color(foilColors[i%foilColors.length])))
confetti.frustumCulled=false
book.add(confetti)
const rays=new Float32Array(3*48*6)
const fireworks=new T.BufferGeometry()
fireworks.setAttribute('position',new T.BufferAttribute(rays,3))
const sparks=new T.LineSegments(fireworks,new T.LineBasicMaterial({color:0xffd47a,transparent:true,blending:T.AdditiveBlending}))
sparks.frustumCulled=false
book.add(sparks)
let elapsed=0
function celebrate(time){
  confetti.visible=target===1 && time>0 && time<3.4
  sparks.visible=confetti.visible && time<2
  if(sparks.visible){
    for(let i=0;i<144;i++){
      const burst=Math.floor(i/48)
      const age=T.MathUtils.clamp(time-burst*.34,0,1)
      const a=i*tau/48
      const radius=(1.2+.42*Math.sin(i*37))*(1-(1-age)**3)
      for(let end=0;end<2;end++){
        const r=radius*(1-end*.38*(1-age))
        const j=i*6+end*3
        rays[j]=[-4.1,4.1,0][burst]+Math.cos(a)*r
        rays[j+1]=[1.86,1.56,3.05][burst]+Math.sin(a)*r-.52*age*age
        rays[j+2]=-.58
      }
    }
    fireworks.attributes.position.needsUpdate=true
  }
  if(!confetti.visible)return
  pieces.forEach(({side,delay,vx,vy,vz,spin,s},i)=>{
    const t=Math.max(0,time-delay),f=spin*t+i
    // 水平阻力让纸屑逐渐减速，下落时轻摆。
    const drift=(1-Math.exp(-2*t))*.5
    scrap.position.set(side*(3.12+vx*drift)+.18*Math.sin(f*.5),-1.8+vy*t-5.7*t*t,1.9+vz*drift)
    scrap.rotation.set(f,f*.36,f*.65)
    const size=t>0?s*(1-T.MathUtils.smoothstep(t,1.5,2.8)):0
    scrap.scale.set(size,size*(i%3?1.85:1),1)
    scrap.updateMatrix()
    confetti.setMatrixAt(i,scrap.matrix)
  })
  confetti.instanceMatrix.needsUpdate=true
}
const touches=new Map()
let panX=0,panY=0
function view(scale,x=0,y=0,dx=0,dy=0){
  const next=T.MathUtils.clamp(scale,.75,3)
  const ratio=next/cam.zoom
  const limit=(next-1)*.5
  panX=next<=1?0:T.MathUtils.clamp(x+(panX-x)*ratio+dx,-innerWidth*limit,innerWidth*limit)
  panY=next<=1?0:T.MathUtils.clamp(y+(panY-y)*ratio+dy,-innerHeight*limit,innerHeight*limit)
  cam.zoom=next
  cam.updateProjectionMatrix()
  $('#reset').textContent=Math.round(next*100)+'%'
  const greeting=draft??received
  $('#caption').textContent=next<=1 && progress===1 && greeting
    ? [greeting[1],greeting[2]?'— '+greeting[2]:''].filter(Boolean).join('\n') : ''
  const tip=next>1?'拖动查看细节 · 点百分比复原':'拖动旋转 · 双指或滚轮缩放'
  if(progress===1 && hint.textContent!==tip)hint.textContent=tip
}
function reset(){
  yaw=pitch=0
  view(1)
}
function fitCard(){
  if(!engine)return
  cam.aspect=innerWidth/innerHeight
  cam.position.z=Math.max(21,17.3/cam.aspect+4.3)
  view(cam.zoom)
  engine.setSize(innerWidth,innerHeight)
}
window.addEventListener('resize',fitCard)
function animate(now){
  const dt=Math.min(.1,(now-last)/1000)
  last=now
  const previous=progress
  if(target)elapsed+=dt
  progress=target ? Math.min(1,elapsed/duration) : Math.max(0,progress-dt*.85)
  const enter=ease(0,.11),open=ease(.15,.355),reveal=ease(.34,.5)
  for(const [cue,notes] of cues){
    if(previous<cue && progress>=cue)chime(notes,.095)
  }
  if(previous<1 && progress===1){
    tools.hidden=false
    view(cam.zoom)
  }
  ink.value=1.82*ease(finale,1)
  celebrate(elapsed-duration*finale)
  const w=cam.position.z*Math.tan(cam.fov*Math.PI/360)
  const units=2*w/(innerHeight*cam.zoom)
  book.position.set((1-enter)*w*cam.aspect*.82+panX*units,(enter-1)*w*.79+open*1.46-panY*units,0)
  book.rotation.set(.31*(1-open)+(.2+pitch)*open,-.14*(1-open)+yaw*open+.08*Math.sin(now*.001), (enter-1)*.32+.08*(1-open))
  book.scale.setScalar(.1+.9*enter+.1*enter*(1-open))
  cover.rotation.x=open*1.92
  front.material.side=T.FrontSide
  inside.material.side=T.BackSide
  pop.visible=open>.05
  // 台口从后页向前移动，纸偶从前页的折痕翻起，略微回弹。
  frame.parent.position.z=1.28*open
  const k=ease(.46,finale)
  for(const mesh of layers){
    const pivot=mesh.parent
    pivot.visible=k>0
    pivot.position.y=-Math.tan(1.92-Math.PI/2)*pivot.userData.depth+.03
    pivot.rotation.x=(1-k)*1.91-.11*Math.sin(k*Math.PI*2)**2*k
  }
  for(const curtain of curtains){
    curtain.position.z=1.13*open
    curtain.scale.set(1-.84*reveal,1,1)
  }
  northernLights.position.y=3.56+.08*Math.sin(now*.001)
  northernLights.material.opacity=.65+.34*Math.sin(now*.0016)
  greet(elapsed-duration)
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
function openCard(){
  renderGreeting()
  if(!engine){
    engine=new T.WebGLRenderer({canvas:stage,alpha:true,antialias:true})
    engine.setPixelRatio(Math.min(2,devicePixelRatio))
  }
  fitCard()
  reset()
  target=1
  elapsed=0
  last=performance.now()
  hint.textContent=''
  chime([72,79])
  requestAnimationFrame(animate)
}
function close(){
  target=0
  touches.clear()
  tools.hidden=true
  reset()
  hint.textContent=''
}
$('#shut').onclick=close
dialog.oncancel=e=>{e.preventDefault();close()}
stage.onpointerdown=e=>{
  stage.setPointerCapture(e.pointerId)
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY})
}
stage.onpointermove=e=>{
  const point=touches.get(e.pointerId)
  if(!point||!target)return
  const dx=e.clientX-point.x,dy=e.clientY-point.y
  if(touches.size===2 && progress===1){
    const other=Array.from(touches.values()).find(p=>p!==point)
    const distance=Math.max(1,Math.hypot(point.x-other.x,point.y-other.y))
    const ratio=Math.hypot(e.clientX-other.x,e.clientY-other.y)/distance
    view(cam.zoom*ratio,(point.x+other.x-innerWidth)/2,(point.y+other.y-innerHeight)/2,dx/2,dy/2)
  }else if(touches.size===1){
    if(cam.zoom>1)view(cam.zoom,0,0,dx,dy)
    else{
      yaw=T.MathUtils.clamp(yaw+dx*.005,-.42,.42)
      pitch=T.MathUtils.clamp(pitch+dy*.004,-.1,.13)
    }
  }
  point.x=e.clientX
  point.y=e.clientY
}
stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=e=>touches.delete(e.pointerId)
stage.onwheel=e=>{
  e.preventDefault()
  if(progress===1)view(cam.zoom*Math.exp(-e.deltaY*.0015),e.clientX-innerWidth/2,e.clientY-innerHeight/2)
}
$('#plus').onclick=()=>view(cam.zoom+.25)
$('#minus').onclick=()=>view(cam.zoom-.25)
$('#reset').onclick=reset
stage.tabIndex=0
// 预览与原图沿用同一组纸张和关节，替换纹理不重播动画。
async function refresh(){
  for(const draw of redraw){
    draw()
    await new Promise(resolve=>requestAnimationFrame(resolve))
  }
}
if(!document.fonts.check('58px Script'))document.fonts.load('58px Script').then(refresh).catch(()=>{})
if(location.protocol.startsWith('http')){
  Promise.allSettled(['theatre.webp','cast.webp','village.webp','express.webp'].map(src=>artwork(src))).then(results=>{
    arch=results[0].value??arch
    cast=results[1].value??cast
    village=results[2].value??village
    express=results[3].value??express
    sky.material.map.dispose()
    sky.material.map.image=village
    sky.material.map.needsUpdate=true
    refresh()
  })
}
return openCard
}
})()

