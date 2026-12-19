/* Cost Per Sold Job calculator for roofers. Pure client-side: no dependencies, nothing is sent or stored. */
(function () {
  var root = document.getElementById('cpsj');
  if (!root) return;

  var GAP = "Don't know a number? That's the first gap.";
  var DASH = '\u2014';
  var FIELDS = ['spend', 'leads', 'inspections', 'estimates', 'signed'];
  var STEPS = [
    { key: 'li', from: 'leads', to: 'inspections', a: 'lead', b: 'inspection', label: 'Lead To Inspection' },
    { key: 'ie', from: 'inspections', to: 'estimates', a: 'inspection', b: 'estimate', label: 'Inspection To Estimate' },
    { key: 'es', from: 'estimates', to: 'signed', a: 'estimate', b: 'signed job', label: 'Estimate To Signed' }
  ];
  var usd0 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  var usd2 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function money(v) {
    if (v === null) return DASH;
    return (Math.abs(v) < 100 && Math.round(v * 100) % 100 !== 0) ? usd2.format(v) : usd0.format(Math.round(v));
  }
  function pct(v) { return v === null ? DASH : Math.round(v * 100) + '%'; }
  function ratio(v) { return v === null ? DASH : '$' + v.toFixed(2); }
  function div(a, b) { return (a === null || b === null || b === 0) ? null : a / b; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  // {blank:true} for an empty field, {bad:true} for anything that is not a number >= 0, else {v:number}.
  function read(input) {
    var s = String(input.value || '').replace(/[$,\s]/g, '');
    if (s === '') return { blank: true };
    if (!/^(\d+\.?\d*|\.\d+)$/.test(s)) return { bad: true };
    var v = parseFloat(s);
    return isFinite(v) && v >= 0 ? { v: v } : { bad: true };
  }

  function rows() {
    return Array.prototype.map.call(root.querySelectorAll('.cpsj-src'), function (el, i) {
      var r = { name: (el.querySelector('[data-f="name"]').value || '').trim() || ('Source ' + (i + 1)), used: false, partial: false, bad: false };
      FIELDS.forEach(function (f) {
        var x = read(el.querySelector('[data-f="' + f + '"]'));
        r[f] = x.v !== undefined ? x.v : null;
        if (x.v !== undefined) r.used = true;
        if (x.bad) r.bad = true;
      });
      // A row counts once any of its number fields is filled; rows left empty are ignored.
      r.partial = r.used && FIELDS.some(function (f) { return r[f] === null; });
      return r;
    });
  }

  function metrics(d, jobValue) {
    var m = {
      cpl: div(d.spend, d.leads),
      cpi: div(d.spend, d.inspections),
      cps: div(d.spend, d.signed),
      revenue: (d.signed === null || jobValue === null) ? null : d.signed * jobValue
    };
    m.rpds = div(m.revenue, d.spend);
    STEPS.forEach(function (s) { m[s.key] = div(d[s.to], d[s.from]); });
    return m;
  }

  // Weakest step = lowest conversion rate among the steps that can be computed. Ties are named together.
  function weakest(m) {
    var known = STEPS.filter(function (s) { return m[s.key] !== null; });
    if (!known.length) return null;
    var min = Math.min.apply(null, known.map(function (s) { return m[s.key]; }));
    var low = known.filter(function (s) { return Math.abs(m[s.key] - min) < 1e-9; });
    if (low.length === 3) return 'Your three steps convert at the same rate.';
    return 'Your biggest drop is ' + low.map(function (s) { return 'between ' + s.a + ' and ' + s.b; }).join(' and ') + '.';
  }

  function stepNote(d, s) {
    if (d[s.from] === null || d[s.to] === null || d[s.to] <= d[s.from]) return '';
    return '<span class="cpsj-warn">More ' + esc(s.b) + 's than ' + esc(s.a) + 's. Check these numbers.</span>';
  }

  function block(title, d, jobValue, total) {
    var m = metrics(d, jobValue);
    var w = weakest(m);
    var h = '<article class="cpsj-res' + (total ? ' cpsj-total' : '') + '"><h3>' + esc(title) + '</h3>';
    h += '<dl class="cpsj-kpis">' +
      '<div><dt>Cost Per Lead</dt><dd>' + money(m.cpl) + '</dd></div>' +
      '<div><dt>Cost Per Booked Inspection</dt><dd>' + money(m.cpi) + '</dd></div>' +
      '<div class="cpsj-key"><dt>Cost Per Sold Job</dt><dd>' + money(m.cps) + '</dd></div></dl>';
    h += '<dl class="cpsj-steps">' + STEPS.map(function (s) {
      return '<div><dt>' + s.label + '</dt><dd>' + pct(m[s.key]) + stepNote(d, s) + '</dd></div>';
    }).join('') + '</dl>';
    h += '<p class="cpsj-weak">' + (w ? esc(w) : 'Add leads, inspections, estimates and signed jobs to see your biggest drop.') + '</p>';
    h += '<dl class="cpsj-rev">' +
      '<div><dt>Revenue From Signed Jobs</dt><dd>' + money(m.revenue) + '</dd></div>' +
      '<div><dt>Revenue Per Dollar Spent</dt><dd>' + ratio(m.rpds) + '</dd></div></dl>';
    if (d.partial) h += '<p class="cpsj-gap">' + GAP + '</p>';
    else if (jobValue === null && total) h += '<p class="cpsj-gap">' + GAP + '</p>';
    return h + '</article>';
  }

  function sum(used, f) {
    var t = 0;
    for (var i = 0; i < used.length; i++) { if (used[i][f] === null) return null; t += used[i][f]; }
    return t;
  }

  function render() {
    var all = rows();
    var used = all.filter(function (r) { return r.used; });
    var jv = read(root.querySelector('[data-f="jobvalue"]'));
    var jobValue = jv.v !== undefined ? jv.v : null;
    var html = '';
    if (!used.length) {
      html = '<div class="cpsj-empty"><h3>Your Results</h3><p>Enter monthly spend and your funnel numbers for at least one lead source.</p><p class="cpsj-gap">' + GAP + '</p></div>';
    } else {
      var t = {};
      FIELDS.forEach(function (f) { t[f] = sum(used, f); });
      t.partial = FIELDS.some(function (f) { return t[f] === null; });
      html += block(used.length > 1 ? 'All Sources Combined' : 'Total: ' + used[0].name, t, jobValue, true);
      if (used.length > 1) html += '<div class="cpsj-by"><h3 class="cpsj-by-h">By Lead Source</h3>' + used.map(function (r) { return block(r.name, r, jobValue, false); }).join('') + '</div>';
      if (all.some(function (r) { return r.bad; }) || jv.bad) html += '<p class="cpsj-gap cpsj-bad">Some entries are not numbers of zero or more. Use digits only, for example 3000.</p>';
    }
    root.querySelector('.cpsj-results').innerHTML = html;
  }

  root.addEventListener('input', render);
  root.addEventListener('change', render);
  var reset = root.querySelector('.cpsj-reset');
  if (reset) reset.addEventListener('click', function () {
    Array.prototype.forEach.call(root.querySelectorAll('input[data-f]'), function (i) {
      if (i.getAttribute('data-f') === 'name') i.value = i.getAttribute('data-default') || '';
      else i.value = '';
    });
    render();
    var first = root.querySelector('input[data-f="spend"]');
    if (first) first.focus();
  });
  render();
})();
