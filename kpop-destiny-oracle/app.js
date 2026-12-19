/* K-POP Destiny & Era Oracle — client-side reading engine
   No network, no storage. Everything is derived from the birth date
   (Korean saju: year pillar + day pillar) and the three fan choices. */

(function () {
  "use strict";

  /* ───────────────────────── data ───────────────────────── */

  var ZODIAC = [
    { en: "Rat",     kr: "쥐",       hanja: "子", roman: "ja",   emoji: "🐭", years: "1984, 1996, 2008, 2020",
      fan: "finds the clip before it trends",
      read: "Rat natives are the group’s radar: quick to notice, quicker to pivot, allergic to being the last one to know. In a fandom that moves at clip speed that is a superpower, though it does mean you are bored of an era about three weeks before everyone else." },
    { en: "Ox",      kr: "소",       hanja: "丑", roman: "chuk", emoji: "🐮", years: "1985, 1997, 2009, 2021",
      fan: "learns the full choreo in one night",
      read: "The Ox is slow to start and impossible to stop. You do not post about the practice hours; you simply arrive with the move already clean and let people call it talent. Your weak spot is being talked out of a decision you had already made correctly." },
    { en: "Tiger",   kr: "호랑이",   hanja: "寅", roman: "in",   emoji: "🐯", years: "1986, 1998, 2010, 2022",
      fan: "owns the stage the second the lights go up",
      read: "Tiger energy is unmissable and a little bit dangerous: the member who steps forward when the formation says step back. Charisma was never the problem. Volume control is, and so is the assumption that everyone else is keeping up." },
    { en: "Rabbit",  kr: "토끼",     hanja: "卯", roman: "myo",  emoji: "🐰", years: "1987, 1999, 2011, 2023",
      fan: "the photocard everyone trades for",
      read: "Rabbits read a room like a score. The grace is real, but so is the calculation underneath it: you know who is watching, what they want to feel, and how much of yourself to give them. It makes you very hard to dislike and slightly hard to know." },
    { en: "Dragon",  kr: "용",       hanja: "辰", roman: "jin",  emoji: "🐲", years: "1988, 2000, 2012, 2024",
      fan: "debuts as a center and never explains why",
      read: "Dragons get handed the center and grow into it. The ambition is not hidden, and the strange part is that people forgive it, because a dragon on form usually delivers something worth the confidence." },
    { en: "Snake",   kr: "뱀",       hanja: "巳", roman: "sa",   emoji: "🐍", years: "1989, 2001, 2013, 2025",
      fan: "one line in the bridge, whole fandom shaken",
      read: "Snake natives keep something back. That reserve is why a single low line in a bridge can outweigh the entire chorus, and why nobody can quite describe what it is you do. You will not be the loudest person in the group and you will be the hardest to replace." },
    { en: "Horse",   kr: "말",       hanja: "午", roman: "o",    emoji: "🐴", years: "1990, 2002, 2014, 2026",
      fan: "world tour energy, no off switch",
      read: "Horses run. Give one a schedule, a city, a language they do not speak, and they run at it until it makes sense. The gift is momentum and the homework is the day after the tour ends, when nobody is clapping." },
    { en: "Goat",    kr: "양",       hanja: "未", roman: "mi",   emoji: "🐐", years: "1991, 2003, 2015, 2027",
      fan: "the voice that makes a sad song land",
      read: "The Goat feels the song before learning the choreo. That is why the emotional track on every album ends up sounding personal when you sing it, and why criticism lands harder on you than on anyone else in the room." },
    { en: "Monkey",  kr: "원숭이",   hanja: "申", roman: "sin",  emoji: "🐵", years: "1992, 2004, 2016, 2028",
      fan: "variety show menace, in the best way",
      read: "Monkeys are the reason the group interview is watchable: fast, funny, allergic to dead air, and far more strategic about the group’s image than anyone gives you credit for. The risk is a joke that lands at the wrong moment." },
    { en: "Rooster", kr: "닭",       hanja: "酉", roman: "yu",   emoji: "🐔", years: "1993, 2005, 2017",
      fan: "never off-pitch, never late",
      read: "Roosters are the standard: on time, in tune, dressed correctly, three takes in a row. The world calls that cold until it needs something done properly, and then it calls you first." },
    { en: "Dog",     kr: "개",       hanja: "戌", roman: "sul",  emoji: "🐶", years: "1994, 2006, 2018",
      fan: "the member who keeps the group together",
      read: "Dogs hold the group, and not with speeches. It is the small loyalty of remembering who was struggling last week, covering for them on stage, and never mentioning it afterwards." },
    { en: "Pig",     kr: "돼지",     hanja: "亥", roman: "hae",  emoji: "🐷", years: "1995, 2007, 2019",
      fan: "feeds the whole team, literally and otherwise",
      read: "Pigs gather people. The dorm ends up at your place, the group chat becomes yours to run without anyone deciding that, and generosity turns out to be a form of leadership nobody puts on a CV." }
  ];

  var STEMS = [
    { hanja: "甲", kr: "갑", roman: "gap",    element: "wood",  yang: true },
    { hanja: "乙", kr: "을", roman: "eul",    element: "wood",  yang: false },
    { hanja: "丙", kr: "병", roman: "byeong", element: "fire",  yang: true },
    { hanja: "丁", kr: "정", roman: "jeong",  element: "fire",  yang: false },
    { hanja: "戊", kr: "무", roman: "mu",     element: "earth", yang: true },
    { hanja: "己", kr: "기", roman: "gi",     element: "earth", yang: false },
    { hanja: "庚", kr: "경", roman: "gyeong", element: "metal", yang: true },
    { hanja: "辛", kr: "신", roman: "sin",    element: "metal", yang: false },
    { hanja: "壬", kr: "임", roman: "im",     element: "water", yang: true },
    { hanja: "癸", kr: "계", roman: "gye",    element: "water", yang: false }
  ];

  var ELEMENTS = {
    wood: {
      name: "Wood", kr: "목", hanja: "木", order: 0,
      essence: "growth and reach",
      numbers: [3, 8],
      feeds: "fire", fedBy: "water",
      lightstickFallback: "Moss Green",
      read: "Wood moves outward. It branches into new rooms, new people, new plans, and it keeps the group project alive long past the point where everybody else got bored. You are the one who starts things, which is exactly why you keep outgrowing them.",
      stage: "the member who gets better every era",
      shadow: "you graft onto too many plans at once and end up rootless"
    },
    fire: {
      name: "Fire", kr: "화", hanja: "火", order: 1,
      essence: "brightness and speed",
      numbers: [2, 7],
      feeds: "earth", fedBy: "wood",
      lightstickFallback: "Cherry Ember",
      read: "Fire is brightness and speed. You decide fast, feel fast, and would rather go first and fix it afterwards than watch someone else do it safely. People find their energy by standing near you, and you find out how tired you are only when the lights go off.",
      stage: "the one who goes first and fixes it afterwards",
      shadow: "you burn the fuel that was meant for the second half of the tour"
    },
    earth: {
      name: "Earth", kr: "토", hanja: "土", order: 2,
      essence: "holding and settling",
      numbers: [5, 10],
      feeds: "metal", fedBy: "fire",
      lightstickFallback: "Warm Ochre",
      read: "Earth holds. You are the reason the schedule exists, the harmony sits, and nobody panics when sound check runs late. Most of what you do is invisible until you stop, and then the whole stage sounds thin.",
      stage: "the center the rest of the group quietly leans on",
      shadow: "you carry what nobody asked you to carry and call it being reliable"
    },
    metal: {
      name: "Metal", kr: "금", hanja: "金", order: 3,
      essence: "precision and standards",
      numbers: [4, 9],
      feeds: "water", fedBy: "earth",
      lightstickFallback: "Silver Frost",
      read: "Metal is precision and standards. You hear the half-semitone, you notice the loose thread, and you would take a take nine over a take three that everyone else already approved. That is the whole gift and the whole cost of it.",
      stage: "the standard the rest of the group is measured against",
      shadow: "you cut the thing that was only slightly wrong and lose an hour"
    },
    water: {
      name: "Water", kr: "수", hanja: "水", order: 4,
      essence: "flow and reading",
      numbers: [1, 6],
      feeds: "wood", fedBy: "metal",
      lightstickFallback: "Deep Indigo",
      read: "Water reads and adapts. New city, new language, new concept: you find the shape of the room and fill it, and it looks like you planned it. You will quietly become the person the group sends to talk to people.",
      stage: "the one who adapts mid-song and makes it look planned",
      shadow: "you adapt so well that nobody knows what you actually wanted"
    }
  };

  var POSITIONS = {
    vocal: {
      label: "Vocal", fandom: "the voice people send to their friends",
      demand: "pitch, breath control, and the nerve to stand still and sing",
      roles: {
        wood: "The Growing Note", fire: "Center Stage Ember", earth: "The Steady Voice",
        metal: "Clean Cut Vocal", water: "Tide Vocal"
      },
      lines: {
        wood: "You open a song the way spring opens a year: quietly, then all at once, and the register keeps getting wider.",
        fire: "You are the high note the crowd waits for, and the reason the encore gets one more chorus than planned.",
        earth: "You are the line the chorus rests on. Nobody notices how much weight you are carrying until a stand-in tries it.",
        metal: "Your pitch is so exact that people assume it is edited. The compliment and the insult are the same sentence.",
        water: "Your run goes where the melody should have gone, and the room goes quiet for half a second afterwards."
      }
    },
    dance: {
      label: "Dance", fandom: "the fancam dealer",
      demand: "control, musicality, and a body that does the same thing on take forty",
      roles: {
        wood: "Line Maker", fire: "Stage Bomb", earth: "Groove Anchor",
        metal: "Sharp Sync", water: "Liquid Move"
      },
      lines: {
        wood: "Your arm finishes exactly where the choreography meant it to, and every era you add a move nobody can copy yet.",
        fire: "You are the fancam that breaks the timeline: one expression at the right beat and the clip is everywhere by morning.",
        earth: "You keep the formation on the beat when the monitor fails, the stage is slippery, and half the group is a step behind.",
        metal: "The dance practice gets judged by your version. The angles are the same on every camera, which is rarer than it sounds.",
        water: "The transitions nobody can teach are yours, and the move that was supposed to be a mistake becomes the point."
      }
    },
    rap: {
      label: "Rap", fandom: "the one who writes the good verse",
      demand: "rhythm, writing, and the confidence to own four bars",
      roles: {
        wood: "The Story Rapper", fire: "Fire Verse", earth: "The Low Register",
        metal: "Precision Flow", water: "Wave Flow"
      },
      lines: {
        wood: "Your verses grow into a whole life in sixteen bars: a place, a year, a person, and then the punchline.",
        fire: "You get the part of the song people shout back at the stage, and you deliver it like you knew they would.",
        earth: "You are the bass line of the group’s sound. When the track drops out, it is your voice that holds the floor.",
        metal: "Every syllable lands on the grid, and the flow stays the same live as it does in the studio.",
        water: "You switch cadence mid-bar and get away with it, which is the whole trick and the whole reason people replay the track."
      }
    },
    visual: {
      label: "Visual", fandom: "the photocard pull",
      demand: "presence, angles, and the ability to be looked at without shrinking",
      roles: {
        wood: "The Fresh Face", fire: "Spotlight Visual", earth: "The Quiet Visual",
        metal: "Editorial Visual", water: "Dreamy Visual"
      },
      lines: {
        wood: "You are the first member a new fan notices, and the reason they stay long enough to hear the album tracks.",
        fire: "You are the thumbnail that gets the click, whether or not that was the plan for this era.",
        earth: "You grow on people. By the third era nobody can picture a different lineup, and nobody remembers agreeing to that.",
        metal: "You photograph like a magazine cover without trying, and the stylists keep giving you the difficult silhouette.",
        water: "You are the blurry photo everyone saves: half-lidded, mid-turn, better than the official shot."
      }
    },
    leader: {
      label: "Leader", fandom: "the group’s 4 a.m. phone call",
      demand: "judgement, patience, and taking the blame in public",
      roles: {
        wood: "The Growing Leader", fire: "Fire Captain", earth: "The Ground Leader",
        metal: "The Standards Leader", water: "The Quiet Leader"
      },
      lines: {
        wood: "You build the team’s stamina rather than its image: the members leave every year better than they arrived.",
        fire: "You set the temperature of the room before a show, and the group walks out hotter because of it.",
        earth: "You remember everyone’s water bottle, curfew and bad week. Leadership looks like logistics from the outside and loyalty from the inside.",
        metal: "Practice ends when it is right, not when it is late. The group resents it for a month and thanks you for a decade.",
        water: "You read the mood and redirect it before it breaks, usually without the person who was about to break noticing."
      }
    },
    maknae: {
      label: "Maknae", fandom: "the youngest chaos agent",
      demand: "charm, timing, and knowing exactly how much disrespect the group will allow",
      roles: {
        wood: "The Spring Maknae", fire: "Chaos Maknae", earth: "The Reliable Maknae",
        metal: "The Sharp Maknae", water: "The Soft Maknae"
      },
      lines: {
        wood: "You add a new skill every era, and the group keeps having to renegotiate what the youngest is allowed to do.",
        fire: "You ruin the interview in the best way, and the clip is funnier than anything the writers planned.",
        earth: "You are surprisingly mature at 3 a.m. in the van, and the hyungs know it even if they never say so.",
        metal: "You deliver the savage one-liner that goes viral, then go back to being the responsible one.",
        water: "You are the group’s emotional center. The oldest member cries and you are the one handing out the tissues."
      }
    }
  };

  var CONCEPTS = {
    dark:     { label: "Dark",       era: "Nightfall",  lightstick: { name: "Ash Violet",    hex: "#7B4BD8" } },
    pastel:   { label: "Pastel",     era: "Dewdrop",    lightstick: { name: "Peach Sorbet",  hex: "#FFB3C7" } },
    retro:    { label: "Retro",      era: "Rewind",     lightstick: { name: "Amber Cassette", hex: "#F2A03D" } },
    future:   { label: "Futuristic", era: "Neon Orbit", lightstick: { name: "Cryo Cyan",     hex: "#35E0D0" } },
    royal:    { label: "Royal",      era: "Crown",      lightstick: { name: "Gilt Ivory",    hex: "#EFD9A0" } }
  };

  var MOODS = {
    dreamy: "Dreamy", hype: "Hype", chill: "Chill", fiery: "Fiery", soft: "Soft"
  };

  /* Track titles are listening suggestions only. */
  var TRACKS = [
    ["Spring Day", "BTS", "soft", "dreamy"],
    ["Black Swan", "BTS", "dark", "dreamy"],
    ["Dynamite", "BTS", "hype", "chill"],
    ["Mikrokosmos", "BTS", "dreamy", "soft"],
    ["Life Goes On", "BTS", "chill", "soft"],
    ["Yet To Come", "BTS", "soft", "hype"],
    ["Euphoria", "Jungkook", "dreamy", "hype"],
    ["Serendipity", "Jimin", "dreamy", "soft"],
    ["Epiphany", "Jin", "soft", "dreamy"],
    ["Singularity", "V", "dark", "chill"],
    ["Filter", "Jimin", "hype", "chill"],
    ["Seesaw", "Suga", "chill", "hype"],
    ["Persona", "RM", "hype", "fiery"],
    ["Moon", "Jin", "soft", "dreamy"],
    ["Inner Child", "V", "soft", "dreamy"],
    ["My Time", "Jungkook", "chill", "hype"],
    ["Dis-ease", "BTS", "chill", "hype"],
    ["Telepathy", "BTS", "hype", "chill"],
    ["Butter", "BTS", "hype", "chill"],
    ["Permission to Dance", "BTS", "hype", "soft"],
    ["Run BTS", "BTS", "hype", "fiery"],
    ["Take Two", "BTS", "soft", "chill"],
    ["ON", "BTS", "fiery", "hype"],
    ["IDOL", "BTS", "hype", "fiery"],
    ["Fake Love", "BTS", "dark", "fiery"],
    ["Blood Sweat & Tears", "BTS", "dark", "dreamy"],
    ["Save ME", "BTS", "dark", "fiery"],
    ["I NEED U", "BTS", "dark", "soft"],
    ["DNA", "BTS", "hype", "chill"],
    ["Boy With Luv", "BTS", "hype", "soft"],
    ["Answer: Love Myself", "BTS", "soft", "dreamy"],
    ["Magic Shop", "BTS", "soft", "dreamy"],
    ["Zero O’Clock", "BTS", "chill", "soft"],
    ["Blue & Grey", "BTS", "soft", "chill"],
    ["Film Out", "BTS", "soft", "dreamy"],
    ["Crystal Snow", "BTS", "soft", "dreamy"],
    ["How You Like That", "BLACKPINK", "hype", "fiery"],
    ["Lovesick Girls", "BLACKPINK", "chill", "fiery"],
    ["LOVE DIVE", "IVE", "dreamy", "hype"],
    ["Hype Boy", "NewJeans", "chill", "hype"],
    ["Ditto", "NewJeans", "dreamy", "chill"],
    ["Super Shy", "NewJeans", "hype", "chill"],
    ["ANTIFRAGILE", "LE SSERAFIM", "fiery", "hype"],
    ["Eve, Psyche & The Bluebeard’s Wife", "LE SSERAFIM", "fiery", "hype"],
    ["Next Level", "aespa", "fiery", "hype"],
    ["Supernova", "aespa", "hype", "fiery"],
    ["FANCY", "TWICE", "hype", "chill"],
    ["Feel Special", "TWICE", "soft", "hype"],
    ["God of Music", "SEVENTEEN", "hype", "chill"],
    ["Super", "SEVENTEEN", "fiery", "hype"],
    ["God’s Menu", "Stray Kids", "fiery", "hype"],
    ["S-Class", "Stray Kids", "fiery", "hype"],
    ["Sugar Rush Ride", "TOMORROW X TOGETHER", "dreamy", "hype"],
    ["Deja Vu", "TOMORROW X TOGETHER", "dark", "dreamy"],
    ["Bite Me", "ENHYPEN", "dark", "hype"],
    ["TOMBOY", "(G)I-DLE", "fiery", "hype"],
    ["Queencard", "(G)I-DLE", "hype", "chill"],
    ["Psycho", "Red Velvet", "dark", "dreamy"],
    ["Guerrilla", "ATEEZ", "fiery", "hype"]
  ];

  /* Hour branches in Korea Standard Time, used for the lucky hour. */
  var HOURS = {
    "子": "23:00–01:00", "丑": "01:00–03:00", "寅": "03:00–05:00", "卯": "05:00–07:00",
    "辰": "07:00–09:00", "巳": "09:00–11:00", "午": "11:00–13:00", "未": "13:00–15:00",
    "申": "15:00–17:00", "酉": "17:00–19:00", "戌": "19:00–21:00", "亥": "21:00–23:00"
  };

  var FEEDING_BRANCHES = {
    wood:  [["子", "Rat"], ["亥", "Pig"]],          // water branches feed wood
    fire:  [["寅", "Tiger"], ["卯", "Rabbit"]],     // wood feeds fire
    earth: [["巳", "Snake"], ["午", "Horse"]],      // fire feeds earth
    metal: [["辰", "Dragon"], ["未", "Goat"], ["戌", "Dog"], ["丑", "Ox"]],
    water: [["申", "Monkey"], ["酉", "Rooster"]]
  };

  var MONTHS = ["January", "February", "March", "April", "May", "June",
                "July", "August", "September", "October", "November", "December"];

  var STAGE_PREFIX = {
    wood: ["Hae", "Sol", "Yeon"], fire: ["Hwa", "Byeol", "Chae"],
    earth: ["Dam", "San", "Mi"], metal: ["Seo", "Seol", "Gyeong"],
    water: ["Su", "Ha", "Ryu"]
  };
  var STAGE_SUFFIX = ["i", "un", "an", "eun", "yong", "a", "o", "yang", "min", "yeon", "u", "na"];

  /* Goat year relations: allies (trine), clash (opposition), mirror. */
  var GOAT_ALLY = ["Rabbit", "Pig"];
  var GOAT_CLASH = "Ox";

  var EXAMPLE_DATE = [1995, 6, 13];

  /* ───────────────────────── helpers ───────────────────────── */

  function mod(n, m) { return ((n % m) + m) % m; }

  function hash32(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function pick(list, rng) {
    return list[Math.floor(rng() * list.length) % list.length];
  }

  /* Julian Day Number for a Gregorian calendar date (integer, noon-based). */
  function julianDay(y, m, d) {
    var a = Math.floor((14 - m) / 12);
    var yy = y + 4800 - a;
    var mm = m + 12 * a - 3;
    return d + Math.floor((153 * mm + 2) / 5) + 365 * yy +
      Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
  }

  /* Sexagenary day index: 2000-01-01 (JDN 2451545) was 戊午, index 54. */
  function dayPillarIndex(jdn) { return mod(jdn + 49, 60); }

  /* The saju year turns at Lichun (ipchun), about 4 February. */
  function sajuYear(y, m, d) {
    if (m < 2 || (m === 2 && d < 4)) return y - 1;
    return y;
  }

  function pillar(stemIdx, branchIdx) {
    var s = STEMS[mod(stemIdx, 10)];
    var b = ZODIAC[mod(branchIdx, 12)];
    return {
      stem: s, branch: b,
      text: s.hanja + b.hanja,
      roman: s.roman + "-" + b.roman,
      label: s.hanja + b.hanja + " (" + s.roman + "-" + b.roman + ") · " + ELEMENTS[s.element].name + " " + b.en
    };
  }

  function pad(n) { return n < 10 ? "0" + n : "" + n; }

  function dateLabel(y, m, d) {
    return d + " " + MONTHS[m - 1] + " " + y;
  }

  /* ───────────────────────── the reading ───────────────────────── */

  function computeCard(input) {
    var name = (input.name || "").trim();
    var pos = POSITIONS[input.position] ? input.position : "vocal";
    var con = CONCEPTS[input.concept] ? input.concept : "dark";
    var mood = MOODS[input.mood] ? input.mood : "dreamy";

    var y = input.year, m = input.month, d = input.day;
    var isExample = !(input.hasBirth);

    var sy = sajuYear(y, m, d);
    var yStemIdx = mod(sy - 4, 10);
    var yBranchIdx = mod(sy - 4, 12);
    var yearPillar = pillar(yStemIdx, yBranchIdx);

    var dp = dayPillarIndex(julianDay(y, m, d));
    var dayPillar = pillar(dp % 10, dp % 12);

    var element = ELEMENTS[STEMS[yStemIdx].element];
    var dayElement = ELEMENTS[dayPillar.stem.element];

    var key = [name.toLowerCase(), y, m, d, pos, con, mood].join("|");
    var rng = mulberry32(hash32(key));

    var stageName = (pick(STAGE_PREFIX[STEMS[yStemIdx].element], rng) + STAGE_SUFFIX[yBranchIdx]).toUpperCase();
    var role = POSITIONS[pos].roles[STEMS[yStemIdx].element];
    var concept = CONCEPTS[con];
    var animal = yearPillar.branch;

    /* debut era */
    var debutAge = 17 + Math.floor(rng() * 5);
    var debutYear = y + debutAge;
    var eraText = concept.era + " Era · " + debutYear + "–" + (debutYear + 2);

    /* today */
    var now = input.now || new Date();
    var todayKey = [key, now.getFullYear(), now.getMonth() + 1, now.getDate()].join("|");
    var dayRng = mulberry32(hash32(todayKey));

    var pool = [];
    for (var i = 0; i < TRACKS.length; i++) {
      if (TRACKS[i].indexOf(mood) !== -1) pool.push(TRACKS[i]);
    }
    if (!pool.length) pool = TRACKS;
    var track = pick(pool, dayRng);

    var n = element.numbers;
    var luckyNumber = n[dayRng() < 0.5 ? 0 : 1];

    var feeding = FEEDING_BRANCHES[STEMS[yStemIdx].element];
    var luckyBranch = pick(feeding, dayRng);

    /* 2027 Fire Goat */
    var elementKey = STEMS[yStemIdx].element;
    var base = { wood: 86, fire: 80, earth: 84, metal: 68, water: 63 }[elementKey];
    var relation = "neutral";
    var relBonus = 0;
    if (GOAT_ALLY.indexOf(animal.en) !== -1) { relation = "ally"; relBonus = 6; }
    if (animal.en === GOAT_CLASH) { relation = "clash"; relBonus = -11; }
    if (animal.en === "Goat") { relation = "mirror"; relBonus = 2; }

    var moodBonus = { fiery: 4, hype: 2, chill: 0, dreamy: 1, soft: 2 }[mood];
    var score = Math.max(45, Math.min(98, base + relBonus + moodBonus + Math.floor(rng() * 4) - 2));

    var headlines = {
      wood: "The year feeds you: growth with a floor under it.",
      fire: "The year runs at your temperature. Pace the second half.",
      earth: "What you plant in 2027 is still standing in 2031.",
      metal: "Heat that forges. Uncomfortable, and exactly how you level up.",
      water: "Steam, not smoke: pressure that makes you visible."
    };

    var elementGoat = {
      wood: "Fire needs wood, and wood in 丁未 has a buyer: whatever you have been growing quietly for two years gets seen. The Goat’s earth also means the growth has somewhere to root, which is the part Wood usually skips.",
      fire: "You and the year share element, so everything doubles: output, attention, and the speed at which you burn out. The Goat’s earth gives the fire somewhere to land instead of just flaring.",
      earth: "The Goat is earth and 丁 fire feeds earth, so 2027 is less a year of events than a year of consolidation. Slow to start and very hard to knock over by the end.",
      metal: "Fire meets metal: the year heats you until you change shape. That is traditionally read as forging, not punishment, but it will feel like pressure while it is happening and like a promotion in hindsight.",
      water: "Fire and water produce steam: heat that makes you visible rather than destructive. Visibility is the gift of the year and the exhaustion is the invoice."
    };

    var relationText = {
      ally: "The Goat is a trine ally for the " + animal.en + ", the easiest relationship in the zodiac.",
      clash: "The Goat opposes the Ox, so 2027 comes with one recurring friction — usually a person or a commitment you cannot simply avoid, only negotiate.",
      mirror: "Born in a Goat year, you get a mirror year: twice the gentleness, twice the hesitating before you decide.",
      neutral: "There is no trine or clash between the Goat and the " + animal.en + ", so the year stays personal rather than fated."
    };

    var windowText = {
      wood: "March to May 2027 (spring wood)",
      fire: "June to August 2027 (summer fire)",
      earth: "late August to October 2027 (earth transition)",
      metal: "September to November 2027 (autumn metal)",
      water: "December 2027 to February 2028 (winter water)"
    }[elementKey];

    var card = {
      isExample: isExample,
      displayName: name || "you",
      birth: { y: y, m: m, d: d },
      birthLabel: dateLabel(y, m, d),
      animal: animal,
      yearPillar: yearPillar,
      dayPillar: dayPillar,
      element: element,
      dayElement: dayElement,
      yinYang: yearPillar.stem.yang ? "陽" : "陰",
      stageName: stageName,
      role: role,
      concept: concept,
      conceptKey: con,
      positionKey: pos,
      position: POSITIONS[pos],
      moodKey: mood,
      mood: MOODS[mood],
      eraText: eraText,
      fandomRole: POSITIONS[pos].fandom,
      lines: [],
      track: { title: track[0], artist: track[1] },
      luckyNumber: luckyNumber,
      luckyHour: { branch: luckyBranch[0], animal: luckyBranch[1], range: HOURS[luckyBranch[0]] },
      chant: stageName + ", " + stageName + " — " + elementKey + " line, " + concept.era.toLowerCase() + " era!",
      goat: {
        score: score,
        headline: headlines[elementKey],
        text: elementGoat[elementKey] + " " + relationText[relation],
        window: windowText,
        relation: relation
      }
    };

    card.readings = {
      main: animal.read,
      element: "The year pillar is " + yearPillar.label + ", so your element is " + element.name +
        " (" + element.kr + "): " + element.essence + ". Your day master is " + dayPillar.stem.hanja +
        " " + dayPillar.stem.roman + " " + dayElement.name.toLowerCase() + " (" + (dayPillar.stem.yang ? "yang" : "yin") +
        "), which saju reads as the self under the stage makeup. " + element.read,
      position: "Read as the " + POSITIONS[pos].label.toLowerCase() + " role, “" + role + "”: " + element.name +
        " energy shows up as " + element.stage + ". " + POSITIONS[pos].lines[elementKey] +
        " The job asks for " + POSITIONS[pos].demand + ", and your shadow side is that " + element.shadow + "."
    };

    card.shareText = buildShareText(card);
    return card;
  }

  function buildShareText(card) {
    return [
      "K-POP Destiny & Era Oracle",
      card.displayName + " — " + card.stageName,
      card.birthLabel + " · " + card.yearPillar.label,
      "Debut: " + card.position.label + " — " + card.role + " (" + card.concept.label + " concept)",
      "Element: " + card.element.name + " · Day master " + card.dayPillar.stem.hanja + " " + card.dayElement.name.toLowerCase(),
      "Today’s track: " + card.track.title + " — " + card.track.artist,
      "2027 Fire Goat comeback energy: " + card.goat.score + "/100",
      buildUrl(card)
    ].join("\n");
  }

  /* ───────────────────────── URL state ───────────────────────── */

  var CODE = {
    position: { vocal: "v", dance: "d", rap: "r", visual: "s", leader: "l", maknae: "m" },
    concept: { dark: "k", pastel: "p", retro: "t", future: "f", royal: "y" },
    mood: { dreamy: "a", hype: "h", chill: "c", fiery: "i", soft: "o" }
  };

  function reverseMap(map) {
    var out = {};
    for (var k in map) { if (Object.prototype.hasOwnProperty.call(map, k)) out[map[k]] = k; }
    return out;
  }
  var DECODE = {
    position: reverseMap(CODE.position),
    concept: reverseMap(CODE.concept),
    mood: reverseMap(CODE.mood)
  };

  function buildUrl(card) {
    var base = location.origin && location.origin !== "null"
      ? location.origin + location.pathname
      : location.href.split("?")[0].split("#")[0];
    var params = [
      "d=" + card.birth.y + "-" + pad(card.birth.m) + "-" + pad(card.birth.d),
      "p=" + CODE.position[card.positionKey],
      "c=" + CODE.concept[card.conceptKey],
      "m=" + CODE.mood[card.moodKey]
    ];
    if (card.displayName !== "you") params.push("n=" + encodeURIComponent(card.displayName));
    return base + "?" + params.join("&");
  }

  function readQuery() {
    var q = location.search || "";
    if (q.charAt(0) === "?") q = q.slice(1);
    var out = {};
    if (!q) return out;
    var parts = q.split("&");
    for (var i = 0; i < parts.length; i++) {
      var kv = parts[i].split("=");
      if (kv.length < 2) continue;
      var k = decodeURIComponent(kv[0]);
      var v = decodeURIComponent(kv.slice(1).join("="));
      out[k] = v;
    }
    return out;
  }

  /* ───────────────────────── DOM ───────────────────────── */

  function $(id) { return document.getElementById(id); }
  function setText(id, value) { var n = $(id); if (n) n.textContent = value; }
  function setStyle(id, prop, value) { var n = $(id); if (n) n.style[prop] = value; }

  function stateFromForm() {
    var birthVal = $("birth") ? $("birth").value : "";
    var parsed = null;
    var hasBirth = false;
    if (birthVal) {
      var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthVal);
      if (m) {
        var yy = parseInt(m[1], 10), mm = parseInt(m[2], 10), dd = parseInt(m[3], 10);
        if (yy >= 1900 && yy <= 2026 && mm >= 1 && mm <= 12 && dd >= 1 && dd <= 31) {
          parsed = [yy, mm, dd];
          hasBirth = true;
        }
      }
    }
    if (!parsed) parsed = EXAMPLE_DATE.slice();

    return {
      name: $("name") ? $("name").value : "",
      year: parsed[0], month: parsed[1], day: parsed[2],
      hasBirth: hasBirth,
      position: checkedValue("position", "vocal"),
      concept: checkedValue("concept", "dark"),
      mood: checkedValue("mood", "dreamy"),
      now: new Date()
    };
  }

  function checkedValue(name, fallback) {
    if (!document.querySelector) return fallback;
    var nodes = document.querySelectorAll('input[name="' + name + '"]');
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].checked) return nodes[i].value;
    }
    return fallback;
  }

  function render(card) {
    setText("result-sub", card.birthLabel + " · " + card.yearPillar.label + " · day master " +
      card.dayPillar.stem.hanja + " " + card.dayElement.name.toLowerCase());

    var badge = $("example-badge");
    if (badge) badge.hidden = !card.isExample;
    var note = $("form-note");
    if (note) {
      note.textContent = card.isExample
        ? "Example card — add your birthday to make it yours. Everything is calculated on your device."
        : "Same inputs always give the same card. Nothing is sent anywhere.";
    }

    var dcard = $("dcard");
    if (dcard) dcard.setAttribute("data-concept", card.conceptKey);
    setText("card-era", card.concept.era + " era");
    setText("card-year", String(card.birth.y));
    setText("card-emoji", card.animal.emoji);
    setText("card-stage", card.stageName);
    setText("card-kr", card.animal.kr + " · " + card.yearPillar.text + " · " + card.element.hanja);
    setText("card-role", card.role);
    setText("card-element", card.element.name + " · " + card.yinYang + card.element.hanja);
    setText("card-position", card.position.label);
    setText("card-color", card.concept.lightstick.name);
    var sw = $("card-swatch");
    if (sw) sw.style.backgroundColor = card.concept.lightstick.hex;

    setText("r-year-pillar", card.yearPillar.label);
    setText("r-day-pillar", card.dayPillar.text + " · " + card.dayPillar.stem.hanja + " " +
      card.dayElement.name.toLowerCase() + " " + (card.dayPillar.stem.yang ? "yang" : "yin"));
    setText("r-animal", card.animal.en + " (" + card.animal.kr + ", " + card.animal.hanja + ")");
    setText("r-element", card.element.name + " · " + card.element.essence);
    setText("r-fandom", card.fandomRole);
    setText("r-era", card.eraText);

    setText("rd-main", card.readings.main);
    setText("rd-element", card.readings.element);
    setText("rd-position", card.readings.position);

    setText("lucky-track", "“" + card.track.title + "”");
    setText("lucky-artist", card.track.artist);
    setText("lucky-hour", card.luckyHour.branch + " · " + card.luckyHour.range + " KST");
    setText("lucky-number", String(card.luckyNumber));
    setText("fan-chant", "Fan chant: " + card.chant);

    setText("goat-score", card.goat.score);
    setStyle("goat-meter", "width", card.goat.score + "%");
    var meterWrap = $("goat-meter-wrap");
    if (meterWrap) meterWrap.setAttribute("aria-label", "Comeback energy " + card.goat.score + " out of 100");
    setText("goat-headline", card.goat.headline);
    setText("goat-text", card.goat.text);
    setText("goat-window", card.goat.window);

    window.__lastCard = card;
    return card;
  }

  function update() {
    return render(computeCard(stateFromForm()));
  }

  function copyText(text, okMessage) {
    var status = $("share-status");
    function done(ok) {
      if (status) status.textContent = ok ? okMessage : "Could not copy — select the card text manually.";
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { fallback(); });
    } else {
      fallback();
    }
    function fallback() {
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "readonly");
        ta.style.position = "fixed";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand("copy");
        document.body.removeChild(ta);
        done(!!ok);
      } catch (e) { done(false); }
    }
  }

  function init() {
    /* URL state */
    var q = readQuery();
    if (q.d && /^\d{4}-\d{2}-\d{2}$/.test(q.d) && $("birth")) $("birth").value = q.d;
    if (q.n && $("name")) $("name").value = q.n.slice(0, 24);
    [["p", "position", DECODE.position], ["c", "concept", DECODE.concept], ["m", "mood", DECODE.mood]]
      .forEach(function (item) {
        var val = q[item[0]] ? item[2][q[item[0]]] : null;
        if (!val) return;
        var node = $(item[1] === "position" ? "pos-" + val : item[1] === "concept" ? "con-" + val : "mood-" + val);
        if (node) node.checked = true;
      });

    /* live updates */
    var inputs = ["name", "birth"];
    inputs.forEach(function (id) {
      var n = $(id);
      if (n) n.addEventListener("input", update);
    });
    var radios = document.querySelectorAll('input[type="radio"]');
    for (var i = 0; i < radios.length; i++) radios[i].addEventListener("change", update);

    var surprise = $("surprise");
    if (surprise) {
      surprise.addEventListener("click", function () {
        var yr = 1962 + Math.floor(Math.random() * 44);
        var mo = 1 + Math.floor(Math.random() * 12);
        var dy = 1 + Math.floor(Math.random() * 28);
        if ($("birth")) $("birth").value = yr + "-" + pad(mo) + "-" + pad(dy);
        pickRadio("position", ["vocal", "dance", "rap", "visual", "leader", "maknae"]);
        pickRadio("concept", ["dark", "pastel", "retro", "future", "royal"]);
        pickRadio("mood", ["dreamy", "hype", "chill", "fiery", "soft"]);
        update();
      });
    }

    var copyCard = $("copy-card");
    if (copyCard) {
      copyCard.addEventListener("click", function () {
        var card = window.__lastCard || update();
        copyText(card.shareText, "Card copied. Paste it anywhere.");
      });
    }

    var copyLink = $("copy-link");
    if (copyLink) {
      copyLink.addEventListener("click", function () {
        var card = window.__lastCard || update();
        copyText(buildUrl(card), "Link copied. It opens the same card.");
      });
    }

    var native = $("share-native");
    if (native && navigator.share) {
      native.hidden = false;
      native.addEventListener("click", function () {
        var card = window.__lastCard || update();
        navigator.share({ title: "K-POP Destiny & Era Oracle", text: card.shareText })
          .catch(function () { /* dismissed */ });
      });
    }

    update();
  }

  function pickRadio(name, values) {
    var val = values[Math.floor(Math.random() * values.length)];
    var prefix = name === "position" ? "pos-" : name === "concept" ? "con-" : "mood-";
    var node = $(prefix + val);
    if (node) node.checked = true;
  }

  /* exposed for local verification */
  window.__oracle = {
    computeCard: computeCard,
    julianDay: julianDay,
    dayPillarIndex: dayPillarIndex,
    sajuYear: sajuYear,
    buildUrl: buildUrl,
    update: update
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
