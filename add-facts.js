// Fills in types, height (m) and weight (kg) in data/pokemon.json.
// Source: the CSV files PokeAPI publishes on GitHub. Usage: node add-facts.js
var fs = require('fs'), https = require('https'), path = require('path');
var BASE = 'https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv/';
var FILE = path.join(__dirname, 'data', 'pokemon.json');

function csv(name) {
  return new Promise(function (ok, fail) {
    https.get(BASE + name + '.csv', function (res) {
      if (res.statusCode !== 200) { res.resume(); return fail(new Error(name + '.csv: HTTP ' + res.statusCode)); }
      var body = '';
      res.setEncoding('utf8');
      res.on('data', function (d) { body += d; });
      res.on('end', function () {
        var rows = body.trim().split(/\r?\n/).map(function (l) { return l.split(','); });
        var head = rows.shift();
        ok(rows.map(function (r) {
          var o = {}; head.forEach(function (h, i) { o[h] = r[i]; }); return o;
        }));
      });
    }).on('error', fail);
  });
}

Promise.all([csv('pokemon'), csv('pokemon_types'), csv('types')]).then(function (t) {
  var typeName = {};
  t[2].forEach(function (r) { typeName[r.id] = r.identifier; });
  var list = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  list.forEach(function (p) {
    var row = t[0].filter(function (r) { return +r.id === p.id; })[0];
    if (!row) throw new Error('No data for id ' + p.id);
    p.types = t[1].filter(function (r) { return +r.pokemon_id === p.id; })
      .sort(function (a, b) { return a.slot - b.slot; })
      .map(function (r) { return typeName[r.type_id]; });
    p.height = +row.height / 10; // decimetres -> metres
    p.weight = +row.weight / 10; // hectograms -> kilograms
  });
  fs.writeFileSync(FILE, '[\n' + list.map(function (p) { return JSON.stringify(p); }).join(',\n') + '\n]\n');
  console.log('Updated ' + list.length + ' Pokémon');
}).catch(function (e) { console.error(e.message); process.exit(1); });
