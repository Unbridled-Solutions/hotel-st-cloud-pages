/*
 * Screen tables carry the shared table look. Run with:   node tests/tables.test.js
 * 2.20.1: the Project drafts list and the Invoice trace were built with class="p2-table" alone,
 * so they had no padding, no full width and centred headers (the "squished" drafts screen).
 * Every <table> drawn on screen by preview/*.js must include fmp1-table. Printed documents
 * (doc-lines, cert-table) have their own styles in fm-phase1-print.css and are allowed.
 */
var isNode = typeof require === 'function' && typeof module === 'object' && typeof readFile === 'undefined';
var results = [], failed = 0;
function test(name, fn) {
  try { fn(); results.push('  ok   ' + name); }
  catch (e) { failed++; results.push('  FAIL ' + name + '\n         ' + e.message); }
}
var FILES = ['phase2-app.js', 'phase2-flows.js', 'phase2-invoicing.js', 'phase2-measure.js', 'phase2-group3.js', 'phase2-shipping.js', 'phase2-estimate.js',
  'phase2-contract.js', 'phase2-pricebook.js', 'phase2-sign.js', 'phase2-designs.js', 'phase2-customers.js', 'phase2-reports.js', 'phase2-company.js',
  'phase2-emails.js', 'phase2-colors.js', 'phase2-mailin.js', 'phase2-elevations.js', 'phase2-requests.js', 'phase2-search.js'];
var PRINT_ONLY = /\b(doc-lines|cert-table)\b/;
function load(name) {
  var p = __dirname + '/../preview/' + name;
  return isNode ? require('fs').readFileSync(p, 'utf8') : readFile(p);
}
FILES.forEach(function (name) {
  test(name + ': every screen table includes fmp1-table', function () {
    var src = load(name), bad = [], re = /<table\b[^>]*>/g, m;
    while ((m = re.exec(src))) {
      var cls = (m[0].match(/class="([^"]*)"/) || [, ''])[1];
      if (PRINT_ONLY.test(cls)) continue;
      if (!/\bfmp1-table\b/.test(cls)) bad.push(m[0]);
    }
    if (bad.length) throw new Error('missing fmp1-table: ' + bad.join(' | '));
  });
});
test('drafts list sits in a scrolling table wrap', function () {
  var src = load('phase2-flows.js');
  if (src.indexOf('<div class="fmp1-card fmp1-table-wrap"><table class="fmp1-table p2-table p2-drafts">') < 0) throw new Error('drafts table wrapper/classes not found');
});

var summary = 'Screen tables (2.20.1)\n' + results.join('\n') + '\n' + (results.length - failed) + ' passed, ' + failed + ' failed';
if (isNode) { console.log(summary); if (failed) process.exitCode = 1; } else { print(summary); }
summary;
