const fs = require('node:fs')
const read = file => fs.readFileSync(file, 'utf8')
const source = read('tree.html')
const offline=process.argv.includes('--offline')
let page = source.replace('<script src="three.min.js"></script>', () => '<script>/*'+read('THREE-LICENSE.txt')+'*/\n'+read('three.min.js')+'</script>')
page = page.replace('<script src="card.js"></script>', () => '<script>\n'+read('card.js')+'\n</script>')
for (const file of ['lake.webp', 'GreatVibes.ttf','theatre.webp','cast.webp','village.webp','express.webp']) {
  const type = file.endsWith('webp') ? 'image/webp' : 'font/ttf'
  const preview=file.replace('.webp','-small.webp')
  page = page.replace(preview, 'data:' + type + ';base64,' + fs.readFileSync(offline?file:preview).toString('base64'))
}
// 上一版保留在首页，第二版独立发布。
fs.writeFileSync(offline?'offline.html':'v2.html', page.replace('/* license */', () => '/*' + read('OFL.txt') + '*/'))
