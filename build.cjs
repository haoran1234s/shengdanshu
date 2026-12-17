const fs = require('node:fs')
const read = file => fs.readFileSync(file, 'utf8')
const source = read('tree.html')
const offline=process.argv.includes('--offline')
let page = source.replace('<script src="three.min.js"></script>', () => '<script>/*'+read('THREE-LICENSE.txt')+'*/\n'+read('three.min.js')+'</script>')
page = page.replace('/* card-entry */', () => ';\n'+read('qrcode.js')+'\n;'+read('share.js')+'\n;'+read('card.js'))
const assets=['lake','theatre','cast','village','express'].map(name=>{
  const file=name+'-q90.webp'
  const data=fs.readFileSync(file)
  return [offline?'data:image/webp;base64,'+data.toString('base64'):file,data.length]
})
if(!offline){
  // 首屏只预加载背景图，避免 4 张贺卡大图抢占首屏带宽。
  page=page.replace('<title>',`<link rel="preload" as="fetch" crossorigin fetchpriority="high" href="${assets[0][0]}">\n<title>`)
}
page=page.replace('/* assets */[]',()=>JSON.stringify(assets))
page=page.replace('GreatVibes-title.ttf','data:font/ttf;base64,'+fs.readFileSync('GreatVibes-title.ttf').toString('base64'))
// 上一版保留在首页，第二版独立发布。
fs.writeFileSync(offline?'offline.html':'v2.html', page.replace('/* license */', () => '/*' + read('OFL.txt') + '*/'))
