/* 60-Second Revenue Leak Calculator. Pure client-side, no dependencies, nothing is sent anywhere. */
(function () {
  var form = document.getElementById('leak-calc');
  if (!form) return;

  // Stated assumptions (also shown to the visitor in plain words).
  var RECOVER_SHARE = 0.5;   // share of missed / slow-answered leads we assume can be won back
  var REACT_LOW = 0.05;      // conservative database reactivation rate
  var REACT_HIGH = 0.10;     // upper end, shown as "up to"

  var money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  function $(id) { return document.getElementById(id); }
  function num(id, max) {
    var v = parseFloat($(id).value);
    if (!isFinite(v) || v < 0) v = 0;
    if (max !== undefined && v > max) v = max;
    return v;
  }

  function calc() {
    var leads = num('lc-leads');
    var value = num('lc-value');
    var missed = num('lc-missed', 100) / 100;
    var close = num('lc-close', 100) / 100;
    var unworked = num('lc-unworked');

    // 1) Speed-to-lead and missed-call bleed, per month.
    var missedLeads = leads * missed;
    var speedMonthly = missedLeads * close * value * RECOVER_SHARE;

    // 2) Unworked database: one-time pool, conservative reactivation rate.
    var dbLow = unworked * REACT_LOW * close * value;
    var dbHigh = unworked * REACT_HIGH * close * value;

    // Headline: speed bleed per month plus the database pool spread over 12 months.
    var monthly = speedMonthly + dbLow / 12;
    var annual = speedMonthly * 12 + dbLow;

    $('lc-monthly').textContent = money.format(Math.round(monthly)) + '/mo';
    $('lc-annual').textContent = money.format(Math.round(annual)) + ' a year';
    $('lc-speed').textContent = money.format(Math.round(speedMonthly)) + '/mo';
    $('lc-speed-detail').textContent = Math.round(missedLeads * 10) / 10 + ' leads a month are missed or answered late. At your close rate, and winning back half of them, that is the figure above.';
    $('lc-db').textContent = money.format(Math.round(dbLow));
    $('lc-db-detail').textContent = Math.round(unworked).toLocaleString('en-US') + ' unworked leads x 5% reactivation x your close rate x your job value. Up to ' + money.format(Math.round(dbHigh)) + ' at 10%.';
  }

  form.addEventListener('input', calc);
  form.addEventListener('submit', function (e) { e.preventDefault(); calc(); });
  calc();
})();
