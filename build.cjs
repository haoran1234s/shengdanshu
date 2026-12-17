const fs = require('node:fs')
const read = file => fs.readFileSync(file, 'utf8')
const source = read('tree.html')
// 线上资源独立缓存，保留单文件离线构建选项。
if (!process.argv.includes('--offline')) {
  const version = require('node:crypto').createHash('sha256').update(read('card.js')).digest('hex').slice(0,10)
  fs.writeFileSync('v2.html',source.replace('src="card.js"', 'src="card.js?v='+version+'"'))
  process.exit(0)
}
let page = source.replace('<script src="three.min.js"></script>', () => '<script>/*'+read('THREE-LICENSE.txt')+'*/\n'+read('three.min.js')+'</script>')
page = page.replace('<script src="card.js"></script>', () => '<script>\n'+read('card.js')+'\n</script>')
for (const file of ['lake.webp', 'GreatVibes.ttf','theatre.webp','cast.webp','village.webp','express.webp']) {
  const type = file.endsWith('webp') ? 'image/webp' : 'font/ttf'
  page = page.replace(file, 'data:' + type + ';base64,' + fs.readFileSync(file).toString('base64'))
}
// 上一版保留在首页，第二版独立发布。
fs.writeFileSync('offline.html', page.replace('/* license */', () => '/*' + read('OFL.txt') + '*/'))
