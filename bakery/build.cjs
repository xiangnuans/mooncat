const fs = require('node:fs');
const read = (p) => fs.readFileSync(__dirname + '/' + p, 'utf8');
const assets = ['table', 'dough']
  .map(
    (k) =>
      'const ' +
      k +
      '=new Image();' +
      k +
      '.src="data:image/png;base64,' +
      fs.readFileSync(__dirname + '/' + k + '.png').toString('base64') +
      '";\n',
  )
  .join('');
const protocol = read('../engine.js')
  .split('function readWio(s) {')[1]
  .split('if (typeof module')[0];
fs.writeFileSync(
  __dirname + '/../bakery.html',
  read('index.tpl') +
    '/*\n' +
    read('../LICENSE') +
    '\n*/\n' +
    assets +
    'function readWio(s) {' +
    protocol +
    read('game.js') +
    '\n</script></html>\n',
);
