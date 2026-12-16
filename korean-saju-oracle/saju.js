/* ==========================================================================
   Korean Saju · Four Pillars engine
   Pure client-side. No tracking, no network calls.
   --------------------------------------------------------------------------
   Conventions used (stated openly on the page):
   - Year pillar turns at 立春 (sun's apparent longitude 315°), not Jan 1.
   - Month pillar turns at the 12 "jeol" solar terms (every 30° of longitude).
   - Day pillar turns at 23:00 local birth time (the Korean 자시 convention).
   - Hour pillar follows the 2-hour double-hour blocks (子 = 23:00–01:00).
   - Element balance counts the eight visible characters, 1 point each.
   Solar longitude uses Meeus low-precision solar theory (~0.01° ≈ 15 min).
   ========================================================================== */
(function (root) {
  'use strict';

  var STEMS = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  var STEMS_EN = ['Jia', 'Yi', 'Bing', 'Ding', 'Wu', 'Ji', 'Geng', 'Xin', 'Ren', 'Gui'];
  var STEMS_RR = ['Gap', 'Eul', 'Byeong', 'Jeong', 'Mu', 'Gi', 'Gyeong', 'Sin', 'Im', 'Gye'];
  var BRANCHES = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  var BRANCHES_EN = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
  var BRANCHES_RR = ['Ja', 'Chuk', 'In', 'Myo', 'Jin', 'Sa', 'O', 'Mi', 'Sin', 'Yu', 'Sul', 'Hae'];

  var ELEMENTS = ['wood', 'fire', 'earth', 'metal', 'water'];
  var ELEM_KR = { wood: '木', fire: '火', earth: '土', metal: '金', water: '水' };

  // Five element of each heavenly stem / earthly branch
  var STEM_ELEM = ['wood', 'wood', 'fire', 'fire', 'earth', 'earth', 'metal', 'metal', 'water', 'water'];
  var BRANCH_ELEM = ['water', 'earth', 'wood', 'wood', 'earth', 'fire', 'fire', 'earth', 'metal', 'metal', 'earth', 'water'];

  var STEM_POLARITY = ['yang', 'yin', 'yang', 'yin', 'yang', 'yin', 'yang', 'yin', 'yang', 'yin'];
  var BRANCH_POLARITY = ['yang', 'yin', 'yang', 'yin', 'yang', 'yin', 'yang', 'yin', 'yang', 'yin', 'yang', 'yin'];

  // Solar-term that opens each month branch (index in BRANCHES)
  var MONTH_TERM = {
    2: 'Ipchun · 立春 Start of Spring', 3: 'Gyeongchip · 驚蟄 Awakening of Insects',
    4: 'Cheongmyeong · 淸明 Clear and Bright', 5: 'Ipha · 立夏 Start of Summer',
    6: 'Mangjong · 芒種 Grain in Ear', 7: 'Soseo · 小暑 Minor Heat',
    8: 'Ipchu · 立秋 Start of Autumn', 9: 'Baengno · 白露 White Dew',
    10: 'Hallo · 寒露 Cold Dew', 11: 'Ipdong · 立冬 Start of Winter',
    0: 'Daeseol · 大雪 Major Snow', 1: 'Sohan · 小寒 Minor Cold'
  };
  var SEASON = { 2: 'spring', 3: 'spring', 4: 'spring', 5: 'summer', 6: 'summer', 7: 'summer', 8: 'autumn', 9: 'autumn', 10: 'autumn', 11: 'winter', 0: 'winter', 1: 'winter' };

  // The element each element produces (generating cycle)
  var PRODUCES = { wood: 'fire', fire: 'earth', earth: 'metal', metal: 'water', water: 'wood' };
  // The element that produces this one (the "resource")
  var PRODUCED_BY = { fire: 'wood', earth: 'fire', metal: 'earth', water: 'metal', wood: 'water' };
  // The element each element controls (overcoming cycle)
  var CONTROLS = { wood: 'earth', earth: 'water', water: 'fire', fire: 'metal', metal: 'wood' };
  var CONTROLLED_BY = { earth: 'wood', water: 'earth', fire: 'water', metal: 'fire', wood: 'metal' };

  var ELEM_META = {
    wood: {
      name: 'Wood', kr: '木', tag: 'growth',
      blurb: 'Wood is the straight-up-and-out of things: plans, beginnings, the nerve to grow toward the light.',
      color: ['emerald', 'moss green', 'teal'],
      hex: '#2ee66b',
      numbers: [3, 8],
      body: 'Wood people are built around direction — they need a horizon to walk at. Give them room and they grow fast; cage them in paperwork and they wilt.'
    },
    fire: {
      name: 'Fire', kr: '火', tag: 'radiance',
      blurb: 'Fire is heat, visibility and momentum — the part of you that wants to be seen and to set the room alight.',
      color: ['scarlet', 'crimson', 'coral'],
      hex: '#ff2e63',
      numbers: [2, 7],
      body: 'Fire people run on enthusiasm and contact. They warm a whole room in minutes and burn out just as fast when nobody feeds the flame.'
    },
    earth: {
      name: 'Earth', kr: '土', tag: 'foundation',
      blurb: 'Earth is the ground: reliability, appetite, the slow accumulation that makes anything last.',
      color: ['ochre', 'terracotta', 'sand'],
      hex: '#e8b33c',
      numbers: [5, 10],
      body: 'Earth people are the ones others build on. Their strength is staying power and steadiness; their trap is carrying more than their share without saying so.'
    },
    metal: {
      name: 'Metal', kr: '金', tag: 'clarity',
      blurb: 'Metal is edge and structure — standards, decisions, the cut that removes what does not belong.',
      color: ['white', 'silver', 'champagne'],
      hex: '#cfd8e3',
      numbers: [4, 9],
      body: 'Metal people think in quality and consequence. They are precise, loyal to a rule, and hardest on themselves when something is not finished properly.'
    },
    water: {
      name: 'Water', kr: '水', tag: 'depth',
      blurb: 'Water is depth and flow: instinct, memory, the strategy that moves under the surface before anyone sees it.',
      color: ['navy', 'midnight blue', 'obsidian'],
      hex: '#3d7bff',
      numbers: [1, 6],
      body: 'Water people read a room before they speak. They are adaptable and quietly ambitious, and they need downtime the way other people need applause.'
    }
  };

  /* ---------------------------------------------------------------- astronomy */

  function rad(d) { return d * Math.PI / 180; }

  // Julian Day from a Gregorian calendar date plus a fractional day (UT)
  function toJD(y, m, d, fracDay) {
    var yy = y, mm = m;
    if (mm <= 2) { yy -= 1; mm += 12; }
    var A = Math.floor(yy / 100);
    var B = 2 - A + Math.floor(A / 4);
    return Math.floor(365.25 * (yy + 4716)) + Math.floor(30.6001 * (mm + 1)) + d + B - 1524.5 + (fracDay || 0);
  }

  // Apparent geocentric longitude of the Sun, degrees 0–360 (Meeus ch. 25)
  function sunLongitude(jd) {
    var T = (jd - 2451545.0) / 36525.0;
    var L0 = 280.46646 + 36000.76983 * T + 0.0003032 * T * T;
    var M = 357.52911 + 35999.05029 * T - 0.0001537 * T * T;
    var Mr = rad(M);
    var C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mr)
          + (0.019993 - 0.000101 * T) * Math.sin(2 * Mr)
          + 0.000289 * Math.sin(3 * Mr);
    var omega = 125.04 - 1934.136 * T;
    var lambda = L0 + C - 0.00569 - 0.00478 * Math.sin(rad(omega));
    return ((lambda % 360) + 360) % 360;
  }

  /* ---------------------------------------------------------------- helpers */

  function mod(n, m) { return ((n % m) + m) % m; }

  // Ten-god relationship of stem X to the day master
  function tenGod(dmStem, otherStem) {
    var dmEl = STEM_ELEM[dmStem], oEl = STEM_ELEM[otherStem];
    var same = STEM_POLARITY[dmStem] === STEM_POLARITY[otherStem];
    if (dmEl === oEl) return same ? 'Bigyeon · Companion (비견)' : 'Geopjae · Rival (겁재)';
    if (PRODUCES[dmEl] === oEl) return same ? 'Siksin · Artist (식신)' : 'Sanggwan · Provocateur (상관)';
    if (PRODUCES[oEl] === dmEl) return same ? 'Pyeongin · Intuition (편인)' : 'Jeongin · Mentor (정인)';
    if (CONTROLS[dmEl] === oEl) return same ? 'Pyeonjae · Opportunist (편재)' : 'Jeongjae · Steward (정재)';
    if (CONTROLS[oEl] === dmEl) return same ? 'Pyeongwan · Challenger (편관)' : 'Jeonggwan · Officer (정관)';
    return '—';
  }

  function pillar(stemIdx, branchIdx, label) {
    return {
      label: label,
      stem: STEMS[stemIdx],
      branch: BRANCHES[branchIdx],
      stemEn: STEMS_EN[stemIdx],
      branchEn: BRANCHES_EN[branchIdx],
      stemRr: STEMS_RR[stemIdx],
      branchRr: BRANCHES_RR[branchIdx],
      stemIdx: stemIdx,
      branchIdx: branchIdx,
      stemElement: STEM_ELEM[stemIdx],
      branchElement: BRANCH_ELEM[branchIdx],
      stemPolarity: STEM_POLARITY[stemIdx],
      animal: BRANCHES_EN[branchIdx]
    };
  }

  /* ------------------------------------------------------------------ core */

  function compute(input) {
    var year = parseInt(input.year, 10);
    var month = parseInt(input.month, 10);
    var day = parseInt(input.day, 10);
    var timeKnown = !!input.timeKnown;
    var hour = timeKnown ? parseInt(input.hour, 10) : 12;
    var minute = timeKnown ? (parseInt(input.minute, 10) || 0) : 0;
    var tz = (input.tzOffset === undefined || input.tzOffset === null) ? 0 : parseFloat(input.tzOffset);

    if (!(year >= 1900 && year <= 2100) || !(month >= 1 && month <= 12) || !(day >= 1 && day <= 31)) {
      return { error: 'Please enter a birth date between 1900 and 2100.' };
    }

    // Birth instant in UT -> the Sun's longitude at that moment
    var jdUT = toJD(year, month, day, (hour - tz) / 24 + minute / 1440);
    var lon = sunLongitude(jdUT);

    // --- Year pillar: turns at 立春 (315°)
    var sajuYear = year;
    if (month === 1) sajuYear = year - 1;
    else if (month === 2 && lon < 315) sajuYear = year - 1;
    var yStem = mod(sajuYear - 4, 10);
    var yBranch = mod(sajuYear - 4, 12);

    // --- Month pillar: 12 solar terms, 30° apart, 寅 begins at 315°
    var k = Math.floor(mod(lon - 315, 360) / 30); // 0 = 寅 month
    var mBranch = mod(2 + k, 12);
    var monthStemBase = [2, 4, 6, 8, 0][yStem % 5]; // 甲/己->丙, 乙/庚->戊, …
    var mStem = mod(monthStemBase + k, 10);

    // --- Day pillar: day changes at 23:00 local time
    var dY = year, dM = month, dD = day;
    if (timeKnown && hour >= 23) {
      var next = new Date(Date.UTC(year, month - 1, day) + 86400000);
      dY = next.getUTCFullYear(); dM = next.getUTCMonth() + 1; dD = next.getUTCDate();
    }
    var jdn = Math.floor(toJD(dY, dM, dD, 0.5)); // integer day number at local noon
    var dIndex = mod(jdn + 49, 60);
    var dStem = dIndex % 10;
    var dBranch = dIndex % 12;

    // --- Hour pillar
    var hBranch = null, hStem = null;
    if (timeKnown) {
      hBranch = Math.floor(mod(hour + 1, 24) / 2);
      var hourStemBase = [0, 2, 4, 6, 8][dStem % 5];
      hStem = mod(hourStemBase + hBranch, 10);
    }

    var pillars = [
      pillar(yStem, yBranch, 'Year'),
      pillar(mStem, mBranch, 'Month'),
      pillar(dStem, dBranch, 'Day')
    ];
    if (timeKnown) pillars.push(pillar(hStem, hBranch, 'Hour'));

    // --- Element balance over the eight visible characters
    var counts = { wood: 0, fire: 0, earth: 0, metal: 0, water: 0 };
    var slots = [];
    pillars.forEach(function (p) {
      counts[p.stemElement] += 1;
      slots.push({ element: p.stemElement, glyph: p.stem, pillar: p.label, part: 'stem' });
      counts[p.branchElement] += 1;
      slots.push({ element: p.branchElement, glyph: p.branch, pillar: p.label, part: 'branch' });
    });
    var total = pillars.length * 2;
    var pct = {};
    ELEMENTS.forEach(function (e) { pct[e] = Math.round((counts[e] / total) * 1000) / 10; });

    var order = ELEMENTS.slice().sort(function (a, b) {
      return counts[a] - counts[b] || ELEMENTS.indexOf(a) - ELEMENTS.indexOf(b);
    });
    var weakest = order[0];
    var strongest = order[order.length - 1];
    var missing = ELEMENTS.filter(function (e) { return counts[e] === 0; });

    var dm = STEMS[dStem];
    var dmEn = STEMS_EN[dStem];
    var dmElem = STEM_ELEM[dStem];
    var dmPol = STEM_POLARITY[dStem];

    // 2027 = 丁未 (Fire Goat)
    var year2027Stem = 3, year2027Branch = 7;
    var god2027 = tenGod(dStem, year2027Stem);

    var luckyElement = weakest;
    var supportElement = PRODUCED_BY[dmElem];
    var challengeElement = CONTROLLED_BY[dmElem];

    return {
      ok: true,
      input: {
        year: year, month: month, day: day,
        hour: hour, minute: minute, timeKnown: timeKnown, tzOffset: tz
      },
      sajuYear: sajuYear,
      sunLongitude: Math.round(lon * 100) / 100,
      monthTerm: MONTH_TERM[mBranch],
      monthSeason: SEASON[mBranch],
      pillars: pillars,
      dayMaster: {
        stem: dm, stemEn: dmEn, stemRr: STEMS_RR[dStem], element: dmElem, polarity: dmPol, index: dStem
      },
      zodiac: { branch: BRANCHES[yBranch], branchEn: BRANCHES_EN[yBranch], rr: BRANCHES_RR[yBranch] },
      elements: { counts: counts, pct: pct, total: total, weakest: weakest, strongest: strongest, missing: missing, order: order, slots: slots },
      year2027: { stem: '丁', branch: '未', stemEn: 'Ding', branchEn: 'Goat', god: god2027 },
      lucky: {
        element: luckyElement,
        color: ELEM_META[luckyElement].color,
        numbers: ELEM_META[luckyElement].numbers,
        support: supportElement,
        supportColor: ELEM_META[supportElement].color,
        challenge: challengeElement
      }
    };
  }

  var api = {
    compute: compute,
    sunLongitude: sunLongitude,
    toJD: toJD,
    tenGod: tenGod,
    STEMS: STEMS, STEMS_EN: STEMS_EN, STEMS_RR: STEMS_RR,
    BRANCHES: BRANCHES, BRANCHES_EN: BRANCHES_EN, BRANCHES_RR: BRANCHES_RR,
    ELEMENTS: ELEMENTS, ELEM_KR: ELEM_KR, ELEM_META: ELEM_META,
    STEM_ELEM: STEM_ELEM, BRANCH_ELEM: BRANCH_ELEM,
    PRODUCES: PRODUCES, PRODUCED_BY: PRODUCED_BY, CONTROLS: CONTROLS, CONTROLLED_BY: CONTROLLED_BY,
    MONTH_TERM: MONTH_TERM
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Saju = api;
  if (typeof globalThis !== 'undefined') globalThis.Saju = api;
})(typeof window !== 'undefined' ? window : this);
