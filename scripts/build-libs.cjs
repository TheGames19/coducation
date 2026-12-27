// Rebuilds www/js/lib from npm packages: node scripts/build-libs.cjs <folder with node_modules>
const fs = require('fs'), path = require('path');
const from = path.resolve(process.argv[2] || '.', 'node_modules'), to = path.join(__dirname, '../www/js/lib');
const read = f => fs.readFileSync(path.join(from, f), 'utf8');
fs.writeFileSync(path.join(to, 'blockly.js'), read('blockly/blockly_compressed.js').replace(/\n\/\/# sourceMappingURL.*/, '') + '\n;' + read('blockly/msg/en.js'));
fs.copyFileSync(path.join(from, 'blockly/LICENSE'), path.join(to, 'blockly.LICENSE.txt'));
for (const f of ['sprites.svg', 'delete-icon.svg', 'dropdown-arrow.svg', 'foldout-icon.svg', 'resize-handle.svg', '1x1.gif', 'handopen.cur', 'handclosed.cur', 'handdelete.cur']) fs.copyFileSync(path.join(from, 'blockly/media', f), path.join(to, 'media', f));
// Python: kept as text, because it's loaded inside the sandbox and not in the page
const lib = read('skulpt/dist/skulpt-stdlib.js'), files = JSON.parse(lib.slice(lib.indexOf('=') + 1).trim().replace(/;\s*$/, '')).files;
const keep = Object.fromEntries(Object.entries(files).filter(([k]) => /^src\/(builtin\/|builtin\.|lib\/(math|random|string|time|types|operator|itertools|collections|keyword|functools)\.)/.test(k)));
fs.writeFileSync(path.join(to, 'skulpt.js'), 'window.SKULPT_SRC = ' + JSON.stringify(read('skulpt/dist/skulpt.min.js').replace(/\n\/\/# sourceMappingURL.*/, '') + '\n;Sk.builtinFiles=' + JSON.stringify({ files: keep }) + ';') + ';\n');
fs.copyFileSync(path.join(from, 'skulpt/LICENSE'), path.join(to, 'skulpt.LICENSE.txt'));
console.log(Object.keys(keep).join(' '));
