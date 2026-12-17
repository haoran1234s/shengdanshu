const fs = require('node:fs')
const read = file => fs.readFileSync(file, 'utf8')
let page = read('tree.html').replace('<script src="three.min.js"></script>', () => '<script>/*'+read('THREE-LICENSE.txt')+'*/\n'+read('three.min.js')+'</script>')
page = page.replace('<script src="card.js"></script>', () => '<script>\n'+read('card.js')+'\n</script>')
for (const file of ['lake.png', 'GreatVibes.ttf','theatre.png','cast.png','village.png','express.png']) {
  const type = file.endsWith('png') ? 'image/png' : 'font/ttf'
  page = page.replace(file, 'data:' + type + ';base64,' + fs.readFileSync(file).toString('base64'))
}
// 上一版保留在首页，第二版独立发布。
fs.writeFileSync('v2.html', page.replace('/* license */', () => '/*' + read('OFL.txt') + '*/'))
