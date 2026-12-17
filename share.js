const writer=$('#writer'), form=$('#compose'), message=$('#message')
const feedback=$('#feedback'), link=$('#link')
const baseUrl='https://portfolio.horizondream.me/shengdanshu/v2.html'
let draft=null
function encodeGreeting(data){
  const bytes=new TextEncoder().encode(JSON.stringify(data))
  return baseUrl+'#c='+btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
}
function readGreeting(){
  if(!location.hash.startsWith('#c=')||location.hash.length>900)return null
  try{
    const raw=atob(location.hash.slice(3).replaceAll('-','+').replaceAll('_','/'))
    const data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(raw,ch=>ch.charCodeAt(0))))
    if(Array.isArray(data)&&data.length===3&&data.every((s,i)=>typeof s==='string'&&s.length<=[10,48,10][i])&&data[1].trim())return data
  }catch{}
  return null
}
let received=readGreeting()
function updateEnvelope(){
  received=readGreeting()
  $('#mailText').textContent=received?.[0]?'给 '+received[0]+' 的来信':'有一封圣诞来信'
}
updateEnvelope()
window.addEventListener('hashchange',updateEnvelope)
function editGreeting(){
  form.hidden=false
  $('#delivery').hidden=true
  $('#heading').textContent='写一张圣诞贺卡'
  if(!writer.open)writer.showModal()
}
$('#write').onclick=editGreeting
$('#dismiss').onclick=()=>writer.close()
$('#revise').onclick=editGreeting
message.oninput=()=>{
  $('#count').textContent=message.value.length+' / 48'
  message.setCustomValidity(message.value.trim()?'':'写一句想对 TA 说的话吧')
}
message.oninput()
function collectGreeting(){
  return [$('#recipient').value.trim(),message.value.trim(),$('#sender').value.trim()]
}
$('#preview').onclick=()=>{
  if(!form.reportValidity())return
  draft=collectGreeting()
  writer.close()
  $('#card').addEventListener('close',()=>{
    draft=null
    editGreeting()
  },{once:true})
  $('#mail').click()
}
function qrImage(url){
  const qr=qrcode(0,'M')
  qr.addData(url)
  qr.make()
  const n=qr.getModuleCount(),unit=10
  const image=document.createElement('canvas')
  image.width=image.height=(n+8)*unit
  const ctx=image.getContext('2d')
  ctx.fillStyle='#fff'
  ctx.fillRect(0,0,image.width,image.height)
  ctx.fillStyle='#0b1c31'
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    if(qr.isDark(y,x))ctx.fillRect((x+4)*unit,(y+4)*unit,unit,unit)
  }
  return image.toDataURL()
}
form.onsubmit=e=>{
  e.preventDefault()
  link.value=encodeGreeting(collectGreeting())
  $('#qr').src=qrImage(link.value)
  form.hidden=true
  $('#delivery').hidden=false
  $('#heading').textContent='你的贺卡写好了'
  feedback.textContent=''
  $('#nativeShare').hidden=!navigator.share
}
link.onclick=()=>link.select()
$('#copy').onclick=async()=>{
  try{
    await navigator.clipboard.writeText(link.value)
    feedback.textContent='链接已复制'
  }catch{
    link.focus()
    link.select()
    feedback.textContent='请长按选中的链接复制'
  }
}
$('#saveQr').onclick=()=>{
  const a=document.createElement('a')
  a.download='圣诞来信.png'
  a.href=$('#qr').src
  a.click()
  feedback.textContent='也可以长按二维码保存'
}
$('#nativeShare').onclick=async()=>{
  try{await navigator.share({title:'有一封圣诞来信',url:link.value})}
  catch(error){if(error.name!=='AbortError')feedback.textContent='请复制链接分享'}
}
