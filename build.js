// Builds the static site into docs/. Usage: node build.js
var fs = require('fs'), path = require('path'), crypto = require('crypto');
var OUT = path.join(__dirname, 'docs'), SRC = path.join(__dirname, 'src');
var IMG = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/';
var PER_PAGE = 6;
var ROOMY = 150; // characters
var list = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'pokemon.json'), 'utf8'))
  .sort(function (a, b) { return a.id - b.id; });

list.forEach(function (p) {
  ['name', 'story'].forEach(function (k) {
    if (!p[k]) throw new Error('#' + p.id + ' is missing "' + k + '"');
  });
  if (!p.types) throw new Error('#' + p.id + ' has no facts yet. Run: node add-facts.js');
});

function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function pad(n) { return ('00' + n).slice(-Math.max(3, String(n).length)); }
function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function btn(href, text, main) {
  return href ? '<a class="btn' + (main ? ' main' : '') + '" href="' + href + '">' + text + '</a>'
    : '<span class="btn off">&nbsp;</span>';
}
function rows(cells, cols) {
  var h = '<table>', i, j;
  for (i = 0; i < cells.length; i += cols) {
    h += '<tr>';
    for (j = 0; j < cols; j++) h += '<td>' + (cells[i + j] || '') + '</td>';
    h += '</tr>\n';
  }
  return h + '</table>\n';
}
function page(file, title, body, root, cls) {
  var f = path.join(OUT, file);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, '<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8">\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
    '<meta name="robots" content="noindex">\n<title>' + esc(title) + '</title>\n' +
    '<link rel="stylesheet" href="' + (root || '') + 'style.css">\n</head><body' + (cls ? ' class="' + cls + '"' : '') + '>\n' + body + '</body></html>\n');
}
function tile(p) {
  return '<a class="tile" href="p/' + pad(p.id) + '.html"><img src="' + IMG + p.id + '.png" width="60" height="60" alt="">' +
    pad(p.id) + " " + esc(p.name) + '</a>';
}
// One list, split over as many pages as needed. first = name of page 1 without ".html"
function listPages(first, title, items, back, note) {
  var n = Math.ceil(items.length / PER_PAGE), i;
  function name(k) { return first + (k ? '-' + (k + 1) : '') + '.html'; }
  for (i = 0; i < n; i++) {
    page(name(i), title, '<h1>' + title + ' <small>' + (i + 1) + '/' + n + '</small></h1>\n' +
      rows(items.slice(i * PER_PAGE, (i + 1) * PER_PAGE).map(tile), 2) +
      rows([btn(i > 0 && name(i - 1), '&lt; Prev'), btn(back[0], back[1]), btn(i < n - 1 && name(i + 1), 'Next &gt;')], 3) +
      (i === 0 && note || ''));
  }
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT);
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
fs.copyFileSync(path.join(SRC, 'style.css'), path.join(OUT, 'style.css'));
var greys = '<table class="g"><tr>';
for (var g = 0; g < 16; g++) greys += '<td style="background:rgb(' + [g * 17, g * 17, g * 17] + ')"></td>';
fs.writeFileSync(path.join(OUT, 'test.html'),
  fs.readFileSync(path.join(SRC, 'test.html'), 'utf8').replace('<!--GREYS-->', greys + '</tr></table>'));
fs.writeFileSync(path.join(OUT, 'test-sw.js'), '// Empty on purpose: only used by test.html\n');

listPages('index', 'Card Dex', list, ['find.html', 'Find'],
  '<p class="note">Unofficial fan project, made only to help children practise reading English. Non-commercial. ' +
  'Pokémon and Pokémon character names are trademarks of Nintendo. Pokémon names and images © Nintendo, Creatures Inc. and GAME FREAK inc. ' +
  'Not affiliated with or endorsed by these companies or The Pokémon Company. Data and images: PokeAPI. <a href="test.html">Device test</a></p>\n');

// Find: by number, letter or type
var letters = {}, types = {};
list.forEach(function (p) {
  var l = p.name.charAt(0).toUpperCase();
  (letters[l] = letters[l] || []).push(p);
  p.types.forEach(function (t) { (types[t] = types[t] || []).push(p); });
});
function group(file, title, cells, cols) { page(file, title, '<h1>' + title + '</h1>\n' + rows(cells, cols) + rows([btn('find.html', 'Back')], 1)); }
page('find.html', 'Find', '<h1>Find</h1>\n' + rows([btn('find-number.html', 'By number'), btn('find-letter.html', 'By letter'),
  btn('find-type.html', 'By type'), btn('offline.html', 'Save offline'), btn('index.html', 'Home')], 1));
var NUM = 20, blocks = Math.ceil(list.length / NUM);
function numFile(k) { return 'find-number' + (k ? '-' + (k + 1) : '') + '.html'; }
for (var b = 0; b < blocks; b++) {
  page(numFile(b), 'By number', '<h1>By number</h1>\n' +
    rows(list.slice(b * NUM, (b + 1) * NUM).map(function (p) { return btn('p/' + pad(p.id) + '.html', p.id); }), 4) +
    rows([btn(b > 0 && numFile(b - 1), '&lt; Prev'), btn('find.html', 'Back'), btn(b < blocks - 1 && numFile(b + 1), 'Next &gt;')], 3));
}
group('find-letter.html', 'By letter', Object.keys(letters).sort().map(function (l) { return btn('letter-' + l.toLowerCase() + '.html', l); }), 4);
group('find-type.html', 'By type', Object.keys(types).sort().map(function (t) { return btn('type-' + t + '.html', cap(t)); }), 2);
Object.keys(letters).forEach(function (l) { listPages('letter-' + l.toLowerCase(), 'Letter ' + l, letters[l], ['find-letter.html', 'Back']); });
Object.keys(types).forEach(function (t) { listPages('type-' + t, cap(t), types[t], ['find-type.html', 'Back']); });

// One page per Pokémon: picture, a few facts, description
list.forEach(function (p, i) {
  var next = list[i + 1], prev = list[i - 1], pg = Math.floor(i / PER_PAGE);
  page('p/' + pad(p.id) + '.html', p.name, '<h1>' + esc(p.name) + ' <small>#' + pad(p.id) + '</small></h1>\n' +
    '<table class="card"><tr><td class="pic"><img src="' + IMG + 'other/official-artwork/' + p.id + '.png" width="140" height="140" alt="' + esc(p.name) + '"></td>\n' +
    '<td class="facts"><b>' + p.types.map(cap).join('<br>') + '</b><br>' + p.height + ' m<br>' + p.weight + ' kg</td></tr></table>\n' +
    '<p class="read">' + esc(p.story.join(' ')) + '</p>\n' +
    rows([btn(prev && pad(prev.id) + '.html', '&lt; Prev'), btn('../index' + (pg ? '-' + (pg + 1) : '') + '.html', 'List'),
      btn(next && pad(next.id) + '.html', 'Next &gt;')], 3), '../',
    // a short description leaves room for a bigger picture and bigger letters
    p.story.join(' ').length <= ROOMY ? 'poke roomy' : 'poke');
});
// Offline: the worker, and a page that saves every file and picture
fs.copyFileSync(path.join(SRC, 'sw.js'), path.join(OUT, 'sw.js'));
var files = ['./'].concat(fs.readdirSync(OUT).filter(function (f) { return /\.(html|css)$/.test(f); }),
  fs.readdirSync(path.join(OUT, 'p')).map(function (f) { return 'p/' + f; }), ['offline.html']);
list.forEach(function (p) { files.push(IMG + p.id + '.png', IMG + 'other/official-artwork/' + p.id + '.png'); });
// a short fingerprint per page, so that a second save skips pages that did not change
var vers = {};
files.forEach(function (f) {
  if (f.indexOf('https:') === 0 || f === 'offline.html') return;
  vers[f] = crypto.createHash('md5').update(fs.readFileSync(path.join(OUT, f === './' ? 'index.html' : f))).digest('hex').slice(0, 8);
});
fs.writeFileSync(path.join(OUT, 'offline.html'),
  fs.readFileSync(path.join(SRC, 'offline.html'), 'utf8').replace('/*FILES*/[]', JSON.stringify(files)).replace('/*VERS*/{}', JSON.stringify(vers)));
console.log('Built ' + list.length + ' Pokémon into docs/');
