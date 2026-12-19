/* Compound Interest & FIRE Calculator — client-side engine + UI.
 * No dependencies, no network requests; every number stays in the browser.
 *
 * Model
 *  - FIRE number (today's $) = max(0, annual spending − other income) ÷ withdrawal rate
 *  - Portfolio compounds monthly at the annual return; contributions are added monthly
 *  - The FIRE target grows with inflation each year, so the crossing point is compared in nominal dollars
 *  - Coast FIRE number today = FIRE number ÷ (1 + real return)^(years to retirement)
 *  - Real return = (1 + nominal return) ÷ (1 + inflation) − 1
 */
(function () {
  "use strict";

  var MAX_AGE = 100;
  var RULE_RATES = [3, 3.5, 4, 4.5, 5, 6];
  var CANONICAL_URL = "https://dealbaek89.github.io/compound-interest-fire-calculator/";

  var DEFAULTS = {
    age: 28,
    retAge: 60,
    savings: 50000,
    monthly: 1500,
    rate: 7,
    inflation: 2.5,
    withdraw: 4,
    spending: 40000,
    other: 0
  };

  /* key, label, element id, kind, min, max */
  var FIELD_DEFS = [
    ["age", "Current age", "age", "int", 16, 90],
    ["retAge", "Target retirement age", "ret-age", "int", 17, MAX_AGE],
    ["savings", "Invested today", "savings", "money", 0, 1e10],
    ["monthly", "Monthly contribution", "monthly", "money", 0, 1e8],
    ["rate", "Expected annual return", "rate", "dec", 0, 20],
    ["inflation", "Inflation", "inflation", "dec", 0, 12],
    ["withdraw", "Withdrawal rate", "withdraw", "dec", 0.5, 20],
    ["spending", "Retirement spending", "spending", "money", 0, 1e9],
    ["other", "Other retirement income", "other", "money", 0, 1e9]
  ];

  /* ───────────────────────── helpers ───────────────────────── */

  function isNum(v) {
    return typeof v === "number" && isFinite(v);
  }

  function toNumber(x) {
    if (typeof x === "number") return isFinite(x) ? x : NaN;
    if (x === null || x === undefined) return NaN;
    var s = String(x).trim();
    if (s === "") return NaN;
    s = s.replace(/[$,\s]/g, "").replace(/%$/, "");
    if (s === "" || s === "-" || s === "." || s === "-.") return NaN;
    if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(s)) return NaN;
    var n = Number(s);
    return isFinite(n) ? n : NaN;
  }

  function group(whole) {
    return String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function fmtNumber(n, digits) {
    if (!isNum(n)) return "—";
    var d = digits === undefined || digits === null ? 0 : digits;
    var fixed = Math.abs(n).toFixed(d);
    var parts = fixed.split(".");
    var out = group(parts[0]);
    if (parts.length > 1 && d > 0) out += "." + parts[1];
    var negative = n < 0 && Number(fixed) !== 0;
    return (negative ? "−" : "") + out;
  }

  function usd(n, digits) {
    if (!isNum(n)) return "—";
    var d = digits === undefined || digits === null ? 0 : digits;
    var s = fmtNumber(Math.abs(n), d);
    return (n < 0 && s !== "0" && Number(Math.abs(n).toFixed(d)) !== 0 ? "−$" : "$") + s;
  }

  function compactUsd(n) {
    if (!isNum(n)) return "—";
    var a = Math.abs(n);
    var sign = n < 0 ? "−$" : "$";
    if (a >= 1e9) return sign + fmtNumber(a / 1e9, a >= 1e10 ? 0 : 1) + "B";
    if (a >= 1e6) return sign + fmtNumber(a / 1e6, a >= 1e7 ? 0 : 1) + "M";
    if (a >= 1e3) {
      var kd = a < 1e5 && a % 1000 !== 0 ? 1 : 0;
      return sign + fmtNumber(a / 1e3, kd) + "k";
    }
    return sign + fmtNumber(a, 0);
  }

  /* trims trailing zeros: 7.00 → 7, 2.50 → 2.5, 33.33 → 33.33 */
  function trimNum(n) {
    if (!isNum(n)) return "—";
    var s = Math.abs(n).toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
    var parts = s.split(".");
    var out = group(parts[0]) + (parts[1] ? "." + parts[1] : "");
    return (n < 0 && Number(s) !== 0 ? "−" : "") + out;
  }

  function multLabel(multiple) {
    var rounded = Math.round(multiple);
    if (Math.abs(multiple - rounded) < 0.005) return fmtNumber(rounded, 0) + "×";
    return fmtNumber(multiple, 1) + "×";
  }

  function niceCeil(v) {
    if (!(v > 0)) return 0;
    var p = Math.pow(10, Math.floor(Math.log(v) / Math.LN10));
    var n = v / p;
    var m = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
    return m * p;
  }

  /* ───────────────────────── validation ───────────────────────── */

  function normalize(raw) {
    var errors = [];
    var out = {};
    for (var i = 0; i < FIELD_DEFS.length; i++) {
      var def = FIELD_DEFS[i];
      var key = def[0];
      var label = def[1];
      var kind = def[3];
      var lo = def[4];
      var hi = def[5];
      var value = toNumber(raw ? raw[key] : NaN);
      if (!isNum(value)) {
        errors.push(label + ": enter a number.");
        continue;
      }
      if (kind === "int") value = Math.round(value);
      if (value < lo || value > hi) {
        errors.push(label + " must be between " + lo + " and " + hi + ".");
        continue;
      }
      out[key] = value;
    }
    if (errors.length === 0 && out.retAge <= out.age) {
      errors.push("Target retirement age must be greater than your current age.");
    }
    return { errors: errors, values: out };
  }

  /* ───────────────────────── core projection ───────────────────────── */

  function project(v) {
    var age = v.age;
    var retAge = v.retAge;
    var savings = v.savings;
    var monthly = v.monthly;
    var rate = v.rate / 100;
    var infl = v.inflation / 100;
    var wr = v.withdraw / 100;

    var netSpending = Math.max(0, v.spending - v.other);
    var multiple = 1 / wr;
    var fireToday = netSpending * multiple;
    var yearsToRet = retAge - age;
    var realReturn = (1 + rate) / (1 + infl) - 1;
    var rM = rate / 12;

    var bal = savings;
    var contributed = savings;
    var fiAge = null;
    var coastAge = null;
    var alreadyFi = fireToday <= 0 || savings >= fireToday;
    var coastingNow = fireToday <= 0 || savings >= fireToday / Math.pow(1 + realReturn, yearsToRet);

    if (alreadyFi) fiAge = age;
    if (coastingNow) coastAge = age;

    var schedule = [{
      age: age,
      nominal: savings,
      real: savings,
      contributed: savings,
      growth: 0,
      target: fireToday,
      pct: fireToday > 0 ? (savings / fireToday) * 100 : 100
    }];

    var totalMonths = (MAX_AGE - age) * 12;
    for (var m = 1; m <= totalMonths; m++) {
      bal = bal * (1 + rM) + monthly;
      contributed += monthly;
      var tYears = m / 12;
      var targetNow = fireToday * Math.pow(1 + infl, tYears);

      if (fiAge === null && bal >= targetNow) fiAge = age + tYears;

      if (coastAge === null && tYears <= yearsToRet) {
        var balRealNow = bal / Math.pow(1 + infl, tYears);
        if (balRealNow * Math.pow(1 + realReturn, yearsToRet - tYears) >= fireToday) {
          coastAge = age + tYears;
        }
      }

      if (m % 12 === 0) {
        var y = m / 12;
        schedule.push({
          age: age + y,
          nominal: bal,
          real: bal / Math.pow(1 + infl, y),
          contributed: contributed,
          growth: bal - contributed,
          target: targetNow,
          pct: targetNow > 0 ? (bal / targetNow) * 100 : 100
        });
      }
    }

    var atRet = schedule[retAge - age];
    var targetAtRet = fireToday * Math.pow(1 + infl, yearsToRet);
    var balanceAtRet = atRet.nominal;
    var balanceAtRetReal = atRet.real;
    var fundedPct = targetAtRet > 0 ? (balanceAtRet / targetAtRet) * 100 : 100;
    var gapAtRet = balanceAtRet - targetAtRet;

    var requiredMonthly = monthly;
    if (targetAtRet > 0 && balanceAtRet < targetAtRet) {
      var nMonths = yearsToRet * 12;
      var growthFactor = Math.pow(1 + rM, nMonths);
      var fvSavings = savings * growthFactor;
      var annuity = rM > 0 ? (growthFactor - 1) / rM : nMonths;
      var needed = Math.max(0, targetAtRet - fvSavings);
      requiredMonthly = annuity > 0 ? needed / annuity : needed;
      if (requiredMonthly < monthly) requiredMonthly = monthly;
    }
    var extraMonthly = Math.max(0, requiredMonthly - monthly);

    var deflator = Math.pow(1 + infl, yearsToRet);
    var withdrawalAnnual = balanceAtRet * wr;
    var withdrawalMonthly = withdrawalAnnual / 12;
    var withdrawalAnnualReal = withdrawalAnnual / deflator;
    var withdrawalMonthlyReal = withdrawalMonthly / deflator;

    var totalContributed = savings + monthly * 12 * yearsToRet;
    var growth = balanceAtRet - totalContributed;
    var growthPct = balanceAtRet > 0 ? (growth / balanceAtRet) * 100 : 0;

    var coastToday = fireToday / Math.pow(1 + realReturn, yearsToRet);
    var coastGap = coastToday - savings;

    var chartEndAge = Math.min(MAX_AGE, Math.max(
      retAge,
      fiAge !== null ? Math.ceil(fiAge) + 2 : retAge + 5,
      age + 5
    ));

    var milestoneAges = [age];
    for (var ma = Math.ceil((age + 1) / 5) * 5; ma < retAge; ma += 5) milestoneAges.push(ma);
    if (milestoneAges[milestoneAges.length - 1] !== retAge) milestoneAges.push(retAge);
    var milestones = [];
    for (var mi = 0; mi < milestoneAges.length; mi++) {
      milestones.push(schedule[milestoneAges[mi] - age]);
    }

    var ruleRows = [];
    for (var ri = 0; ri < RULE_RATES.length; ri++) {
      var rr = RULE_RATES[ri];
      var mult = 100 / rr;
      ruleRows.push({
        rate: rr,
        multiple: mult,
        nest: netSpending * mult,
        income: balanceAtRetReal * rr / 100
      });
    }

    return {
      input: v,
      netSpending: netSpending,
      multiple: multiple,
      fireToday: fireToday,
      realReturn: realReturn,
      yearsToRet: yearsToRet,
      targetAtRet: targetAtRet,
      balanceAtRet: balanceAtRet,
      balanceAtRetReal: balanceAtRetReal,
      fundedPct: fundedPct,
      gapAtRet: gapAtRet,
      requiredMonthly: requiredMonthly,
      extraMonthly: extraMonthly,
      alreadyFi: alreadyFi,
      fiAge: fiAge,
      fiYears: fiAge !== null ? fiAge - age : null,
      coastToday: coastToday,
      coastGap: coastGap,
      coastingNow: coastingNow,
      coastAge: coastAge,
      withdrawalAnnual: withdrawalAnnual,
      withdrawalMonthly: withdrawalMonthly,
      withdrawalAnnualReal: withdrawalAnnualReal,
      withdrawalMonthlyReal: withdrawalMonthlyReal,
      totalContributed: totalContributed,
      growth: growth,
      growthPct: growthPct,
      chartEndAge: chartEndAge,
      milestones: milestones,
      ruleRows: ruleRows,
      schedule: schedule
    };
  }

  function computeFire(raw) {
    var norm = normalize(raw);
    if (norm.errors.length) return { ok: false, errors: norm.errors };
    return { ok: true, result: project(norm.values) };
  }

  /* ───────────────────────── DOM helpers ───────────────────────── */

  function $(id) {
    if (typeof document === "undefined" || !document.getElementById) return null;
    return document.getElementById(id);
  }

  function setText(id, text) {
    var el = $(id);
    if (el) el.textContent = text;
  }

  function setStyle(id, prop, value) {
    var el = $(id);
    if (el && el.style) el.style[prop] = value;
  }

  function setHidden(id, hidden) {
    var el = $(id);
    if (el) el.hidden = !!hidden;
  }

  function getVal(id) {
    var el = $(id);
    return el && el.value !== undefined ? el.value : "";
  }

  function on(id, evt, fn) {
    var el = $(id);
    if (el && el.addEventListener) el.addEventListener(evt, fn);
  }

  var lastResult = null;

  function readInputs() {
    var raw = {};
    for (var i = 0; i < FIELD_DEFS.length; i++) {
      raw[FIELD_DEFS[i][0]] = getVal(FIELD_DEFS[i][2]);
    }
    return raw;
  }

  /* ───────────────────────── chart (canvas 2D, no libraries) ───────────────────────── */

  function drawChart(r) {
    var canvas = $("chart");
    if (!canvas || typeof canvas.getContext !== "function") return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var cssW = canvas.clientWidth || 640;
    var cssH = canvas.clientHeight || 280;
    var dpr = 1;
    if (typeof window !== "undefined" && window.devicePixelRatio) {
      dpr = Math.min(2, window.devicePixelRatio);
    }
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    if (typeof ctx.setTransform === "function") ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    var startAge = r.input.age;
    var endAge = r.chartEndAge;
    var pts = r.schedule.slice(0, endAge - startAge + 1);
    if (pts.length < 2) return;

    var padL = 56, padR = 14, padT = 16, padB = 28;
    var plotW = Math.max(60, cssW - padL - padR);
    var plotH = Math.max(60, cssH - padT - padB);
    var span = Math.max(1, endAge - startAge);

    var maxV = 0;
    for (var i = 0; i < pts.length; i++) {
      if (pts[i].nominal > maxV) maxV = pts[i].nominal;
      if (pts[i].target > maxV) maxV = pts[i].target;
    }
    var yMax = niceCeil(maxV * 1.06) || 1;

    function X(a) { return padL + ((a - startAge) / span) * plotW; }
    function Y(v) { return padT + plotH * (1 - Math.max(0, Math.min(1, v / yMax))); }

    var fontStack = "system-ui, -apple-system, 'Segoe UI', sans-serif";

    /* horizontal grid + y labels */
    ctx.font = "11px " + fontStack;
    ctx.textBaseline = "middle";
    ctx.textAlign = "right";
    for (var g = 0; g <= 4; g++) {
      var gv = yMax * g / 4;
      var gy = Y(gv);
      ctx.strokeStyle = g === 0 ? "#9fb3bf" : "#e1eaee";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padL, gy);
      ctx.lineTo(padL + plotW, gy);
      ctx.stroke();
      ctx.fillStyle = "#647787";
      ctx.fillText(compactUsd(gv), padL - 8, gy);
    }

    /* x labels */
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    var tickStep = span <= 12 ? 2 : span <= 25 ? 5 : 10;
    var firstTick = Math.ceil(startAge / tickStep) * tickStep;
    if (firstTick - startAge >= tickStep / 2) {
      ctx.fillStyle = "#647787";
      ctx.fillText(String(startAge), X(startAge), padT + plotH + 8);
    }
    for (var ta = firstTick; ta <= endAge; ta += tickStep) {
      ctx.fillStyle = "#647787";
      ctx.fillText(String(ta), X(ta), padT + plotH + 8);
    }

    /* FIRE target line (dashed gold, rises with inflation) */
    ctx.save();
    ctx.setLineDash([6, 5]);
    ctx.strokeStyle = "#c2740a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (var t = 0; t < pts.length; t++) {
      var tx = X(pts[t].age);
      var ty = Y(pts[t].target);
      if (t === 0) ctx.moveTo(tx, ty); else ctx.lineTo(tx, ty);
    }
    ctx.stroke();
    ctx.restore();

    /* portfolio area + line */
    ctx.beginPath();
    ctx.moveTo(X(pts[0].age), Y(0));
    for (var a = 0; a < pts.length; a++) ctx.lineTo(X(pts[a].age), Y(pts[a].nominal));
    ctx.lineTo(X(pts[pts.length - 1].age), Y(0));
    ctx.closePath();
    var grad = null;
    if (typeof ctx.createLinearGradient === "function") {
      grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
      grad.addColorStop(0, "rgba(15, 157, 122, 0.30)");
      grad.addColorStop(1, "rgba(15, 157, 122, 0.02)");
    }
    ctx.fillStyle = grad || "rgba(15, 157, 122, 0.15)";
    ctx.fill();

    ctx.strokeStyle = "#0d7a5f";
    ctx.lineWidth = 2.5;
    ctx.lineJoin = "round";
    ctx.beginPath();
    for (var b = 0; b < pts.length; b++) {
      var bx = X(pts[b].age);
      var by = Y(pts[b].nominal);
      if (b === 0) ctx.moveTo(bx, by); else ctx.lineTo(bx, by);
    }
    ctx.stroke();

    /* retirement age marker */
    if (r.input.retAge <= endAge && r.input.retAge > startAge) {
      var rx = X(r.input.retAge);
      ctx.save();
      ctx.setLineDash([2, 4]);
      ctx.strokeStyle = "rgba(13, 122, 95, 0.5)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(rx, padT);
      ctx.lineTo(rx, padT + plotH);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = "#0d7a5f";
      ctx.font = "11px " + fontStack;
      ctx.textAlign = "right";
      ctx.textBaseline = "top";
      ctx.fillText("Retire " + r.input.retAge, rx - 4, padT);
    }

    /* FI crossing marker */
    if (r.fiAge !== null && r.fiAge <= endAge) {
      var fx = X(r.fiAge);
      var fv = r.fireToday * Math.pow(1 + r.input.inflation / 100, r.fiAge - startAge);
      var fy = Y(fv);
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "#c2740a";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx, padT + plotH);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = "#c2740a";
      ctx.beginPath();
      ctx.arc(fx, fy, 4.5, 0, Math.PI * 2);
      ctx.fill();
      var leftSide = fx > padL + plotW * 0.72;
      ctx.fillStyle = "#8a5308";
      ctx.font = "bold 11px " + fontStack;
      ctx.textAlign = leftSide ? "right" : "left";
      ctx.textBaseline = "bottom";
      ctx.fillText("FI at " + fmtNumber(r.fiAge, 1), fx + (leftSide ? -6 : 6), Math.max(padT + 12, fy - 8));
    }
  }

  /* ───────────────────────── paint the results ───────────────────────── */

  function paint(r) {
    var inp = r.input;

    setText("result-sub", usd(inp.monthly) + "/mo at " + trimNum(inp.rate) + "% · retire at " + inp.retAge);

    /* headline */
    setText("fire-number", usd(r.fireToday));
    setText("fire-sub", trimNum(r.multiple) + "× " + usd(r.netSpending) + " net annual spending" +
      (inp.other > 0 ? " (after " + usd(inp.other) + " other income)" : ""));

    var savePct = r.fireToday > 0 ? (inp.savings / r.fireToday) * 100 : 100;
    setStyle("prog-fill", "width", Math.max(0, Math.min(100, savePct)).toFixed(1) + "%");
    setText("progress-pct", "You already have " + usd(inp.savings) + " invested — " +
      fmtNumber(savePct, savePct >= 99.95 ? 0 : 1) + "% of the way to your FIRE number.");

    /* three stat tiles */
    if (r.alreadyFi) {
      setText("stat-fi-age", "FI now");
      setText("stat-fi-sub", "At " + inp.age + ", your portfolio already covers your spending at " + trimNum(inp.withdraw) + "%.");
    } else if (r.fiAge !== null) {
      setText("stat-fi-age", "Age " + fmtNumber(r.fiAge, 1));
      setText("stat-fi-sub", fmtNumber(r.fiYears, 1) + " years from today at the current pace.");
    } else {
      setText("stat-fi-age", "Not by " + MAX_AGE);
      setText("stat-fi-sub", "Try a larger monthly contribution or a higher return.");
    }

    setText("stat-ret-balance", usd(r.balanceAtRetReal));
    setText("stat-ret-sub", "in today's dollars at age " + inp.retAge + " (" + compactUsd(r.balanceAtRet) + " nominal)");

    setText("stat-monthly", usd(r.withdrawalMonthlyReal) + "/mo");
    setText("stat-monthly-sub", "in today's dollars at a " + trimNum(inp.withdraw) + "% withdrawal rate");

    /* funded bar */
    setStyle("funded-fill", "width", Math.max(0, Math.min(100, r.fundedPct)).toFixed(1) + "%");
    setText("funded-pct", fmtNumber(r.fundedPct, 0) + "% funded");

    /* contributions vs growth */
    var contribShare = 100;
    if (r.balanceAtRet > 0) {
      contribShare = (r.totalContributed / r.balanceAtRet) * 100;
      if (!isNum(contribShare)) contribShare = 100;
    }
    contribShare = Math.max(0, Math.min(100, contribShare));
    setStyle("contrib-fill", "width", contribShare.toFixed(1) + "%");
    setStyle("growth-fill", "width", (100 - contribShare).toFixed(1) + "%");
    setText("lg-contrib", usd(r.totalContributed));
    setText("lg-growth", usd(r.growth));
    setText("growth-pct", fmtNumber(r.growthPct, 0) + "% from growth");

    /* detail rows */
    setText("r-real", usd(r.balanceAtRetReal));
    setText("r-nominal", usd(r.balanceAtRet));
    setText("r-target", usd(r.targetAtRet));
    setText("r-funded", fmtNumber(r.fundedPct, 0) + "%");

    if (r.gapAtRet >= 0) {
      setText("gap-label", "Surplus over target");
      setText("r-gap", "+" + usd(r.gapAtRet));
    } else {
      setText("gap-label", "Shortfall to target");
      setText("r-gap", usd(r.gapAtRet));
    }

    if (r.extraMonthly > 0.5) {
      setHidden("row-extra", false);
      setText("extra-label", "Extra monthly contribution needed");
      setText("r-extra", usd(r.extraMonthly) + "/mo");
      setText("extra-note", "That is " + usd(r.requiredMonthly) + " a month in total instead of " + usd(inp.monthly) +
        " — put the difference on an automatic transfer and the gap closes by age " + inp.retAge + ".");
    } else {
      setHidden("row-extra", true);
      setText("extra-note", "");
    }

    setText("r-contrib", usd(r.totalContributed));
    setText("r-growth", usd(r.growth) + " (" + fmtNumber(r.growthPct, 0) + "%)");

    /* Coast FIRE */
    setText("coast-number", usd(r.coastToday));
    if (r.coastingNow) {
      setText("coast-status", "You're already Coast FI at age " + inp.age + ".");
      setText("coast-detail", "If you stopped contributing today, your " + usd(inp.savings) + " would grow to cover your " +
        usd(r.fireToday) + " FIRE number (in today's dollars) by age " + inp.retAge + " at your " +
        fmtNumber(r.realReturn * 100, 1) + "% real return. Every dollar you add now only moves independence earlier.");
    } else if (r.coastAge !== null) {
      setText("coast-status", "Coast FI age: " + fmtNumber(r.coastAge, 1));
      setText("coast-detail", "At age " + fmtNumber(r.coastAge, 1) + " (" + fmtNumber(r.coastAge - inp.age, 1) +
        " years from now) you could stop contributing — the portfolio alone would compound to your FIRE number by age " +
        inp.retAge + ". You have " + usd(inp.savings) + " today, which is " + usd(Math.max(0, r.coastGap)) +
        " short of today's Coast FIRE number.");
    } else {
      setText("coast-status", "No Coast FI point before age " + inp.retAge + " with these numbers.");
      setText("coast-detail", "Today's Coast FIRE number is " + usd(r.coastToday) +
        ", and your current contributions would not get the portfolio there by age " + inp.retAge +
        " on their own. Close the monthly gap above first — Coast FI follows.");
    }

    /* withdrawal-rate table */
    var ruleHtml = "";
    for (var i = 0; i < r.ruleRows.length; i++) {
      var row = r.ruleRows[i];
      var cls = Math.abs(row.rate - inp.withdraw) < 0.001 ? ' class="row-hi"' : "";
      ruleHtml += "<tr" + cls + "><td>" + trimNum(row.rate) + "%</td><td>" + multLabel(row.multiple) +
        "</td><td>" + usd(row.nest) + "</td><td>" + usd(row.income) + "</td></tr>";
    }
    var ruleBody = $("rule-body");
    if (ruleBody) ruleBody.innerHTML = ruleHtml;

    /* milestone table */
    var mileHtml = "";
    for (var j = 0; j < r.milestones.length; j++) {
      var ms = r.milestones[j];
      mileHtml += "<tr><td>" + ms.age + "</td><td>" + usd(ms.nominal) + "</td><td>" + usd(ms.real) +
        "</td><td>" + usd(ms.contributed) + "</td><td>" + usd(ms.growth) + "</td><td>" +
        fmtNumber(ms.pct, 0) + "%</td></tr>";
    }
    var mileBody = $("mile-body");
    if (mileBody) mileBody.innerHTML = mileHtml;

    setText("chart-caption", "Nominal portfolio value compounded monthly at " + trimNum(inp.rate) +
      "% a year. Dashed gold line: the FIRE target, rising with " + trimNum(inp.inflation) + "% inflation.");

    drawChart(r);
  }

  /* ───────────────────────── form flow ───────────────────────── */

  function render() {
    var out = computeFire(readInputs());
    var errBox = $("form-errors");
    if (!out.ok) {
      if (errBox) {
        errBox.textContent = out.errors.join(" ");
        errBox.hidden = false;
      }
      return;
    }
    if (errBox) {
      errBox.textContent = "";
      errBox.hidden = true;
    }
    lastResult = out.result;
    paint(out.result);
  }

  function applyDefaults() {
    for (var i = 0; i < FIELD_DEFS.length; i++) {
      var def = FIELD_DEFS[i];
      var el = $(def[2]);
      if (!el) continue;
      var v = DEFAULTS[def[0]];
      el.value = def[3] === "money" ? fmtNumber(v, 0) : trimNum(v);
    }
    render();
  }

  function readUrlParams() {
    try {
      if (typeof location === "undefined" || !location.search) return;
      var map = { a: "age", r: "retAge", s: "savings", m: "monthly", rr: "rate", i: "inflation", w: "withdraw", sp: "spending", o: "other" };
      var pairs = location.search.replace(/^\?/, "").split("&");
      for (var k = 0; k < pairs.length; k++) {
        if (!pairs[k]) continue;
        var eq = pairs[k].indexOf("=");
        if (eq < 0) continue;
        var key = decodeURIComponent(pairs[k].slice(0, eq));
        var rawVal = decodeURIComponent(pairs[k].slice(eq + 1));
        var field = map[key];
        if (!field) continue;
        var val = toNumber(rawVal);
        if (!isNum(val)) continue;
        var el = $(field);
        if (el) el.value = rawVal;
      }
    } catch (e) {
      /* malformed query string — ignore */
    }
  }

  function buildShareUrl() {
    var map = [["a", "age"], ["r", "retAge"], ["s", "savings"], ["m", "monthly"], ["rr", "rate"], ["i", "inflation"], ["w", "withdraw"], ["sp", "spending"], ["o", "other"]];
    var src = lastResult ? lastResult.input : null;
    if (!src) {
      var check = computeFire(readInputs());
      if (!check.ok) return "";
      src = check.result.input;
    }
    var parts = [];
    for (var i = 0; i < map.length; i++) parts.push(map[i][0] + "=" + encodeURIComponent(String(src[map[i][1]])));
    var base = CANONICAL_URL;
    if (typeof location !== "undefined" && location.origin && location.origin !== "null") {
      base = location.origin + location.pathname;
    }
    return base + "?" + parts.join("&");
  }

  function copyShareLink() {
    var url = buildShareUrl();
    if (!url) return;
    var status = $("copy-status");
    var done = function (ok) {
      if (!status) return;
      status.textContent = ok ? "Link copied — open it to rebuild this exact scenario." : "Copy this link: " + url;
    };
    if (typeof navigator !== "undefined" && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(url).then(function () { done(true); }, function () { done(false); });
      return;
    }
    try {
      var ta = document.createElement("textarea");
      ta.value = url;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      var ok = !!(document.execCommand && document.execCommand("copy"));
      document.body.removeChild(ta);
      done(ok);
    } catch (e) {
      done(false);
    }
  }

  function bindPresets() {
    if (typeof document.querySelectorAll !== "function") return;
    var btns = document.querySelectorAll("[data-preset]");
    for (var i = 0; i < btns.length; i++) {
      (function (btn) {
        if (!btn.addEventListener) return;
        btn.addEventListener("click", function () {
          var targetId = btn.getAttribute("data-target");
          var el = targetId ? $(targetId) : null;
          if (!el) return;
          var raw = btn.getAttribute("data-preset");
          var val = toNumber(raw);
          el.value = isNum(val) ? fmtNumber(val, 0) : raw;
          render();
        });
      })(btns[i]);
    }
  }

  function bindEvents() {
    for (var i = 0; i < FIELD_DEFS.length; i++) {
      var el = $(FIELD_DEFS[i][2]);
      if (el && el.addEventListener) {
        el.addEventListener("input", render);
        el.addEventListener("change", render);
      }
    }
    bindPresets();
    on("btn-reset", "click", applyDefaults);
    on("btn-copy", "click", copyShareLink);
    if (typeof window !== "undefined" && window.addEventListener) {
      window.addEventListener("resize", function () {
        if (lastResult) drawChart(lastResult);
      });
    }
  }

  function init() {
    readUrlParams();
    bindEvents();
    render();
  }

  /* exposed for local tests */
  if (typeof window !== "undefined") {
    window.__fire = {
      DEFAULTS: DEFAULTS,
      RULE_RATES: RULE_RATES,
      MAX_AGE: MAX_AGE,
      FIELD_DEFS: FIELD_DEFS,
      toNumber: toNumber,
      fmtNumber: fmtNumber,
      usd: usd,
      compactUsd: compactUsd,
      trimNum: trimNum,
      niceCeil: niceCeil,
      normalize: normalize,
      project: project,
      computeFire: computeFire,
      buildShareUrl: buildShareUrl,
      render: render,
      paint: paint,
      applyDefaults: applyDefaults
    };
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading" && document.addEventListener) {
      document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  }
})();
