/* Editorial readings for the Korean Saju Oracle.
   Written for readers encountering saju for the first time.
   Traditional categories are kept, explained in plain English. */

var READINGS = (function () {
  'use strict';

  // Keyed by day-master heavenly stem index (0 甲 … 9 癸)
  var DAY_MASTER = [
    {
      idx: 0, glyph: '甲', roman: 'Gap', en: 'Jia', element: 'wood', polarity: 'yang',
      title: 'The Cedar',
      tagline: 'Yang Wood · growing straight up, whatever the weather',
      body: 'You are the tallest thing in your own forest. Yang Wood is the impulse to build upward and outward — the plan that starts on a napkin and refuses to stay there. People come to you for direction, and you give it honestly, sometimes more honestly than they asked for. Your stubbornness looks like integrity from the outside and feels like a locked door from the inside.',
      gift: 'You start things other people only talk about, and you keep your word once it is given.',
      edge: 'You would rather bend the world than bend yourself — and sometimes the situation genuinely requires bending.'
    },
    {
      idx: 1, glyph: '乙', roman: 'Eul', en: 'Yi', element: 'wood', polarity: 'yin',
      title: 'The Ivy',
      tagline: 'Yin Wood · finding the crack in the wall and living there',
      body: 'Yin Wood does not push; it finds the way through. You are flexible in a way that looks soft and is actually strategic — you adapt, you persist, and you get where you were going by a route nobody else noticed. You read people quickly and make yourself easy to be around, which means you are often underestimated. Your growth is quiet and cumulative; one day everyone looks up and you own the wall.',
      gift: 'Grace under pressure, and the social instinct to connect people who should have met years ago.',
      edge: 'Accommodating everyone can leave you unsure which of your own preferences were ever yours.'
    },
    {
      idx: 2, glyph: '丙', roman: 'Byeong', en: 'Bing', element: 'fire', polarity: 'yang',
      title: 'The Sun',
      tagline: 'Yang Fire · nothing hidden, nothing half-lit',
      body: 'You are the part of a room that people turn toward. Yang Fire is generous, immediate and impossible to ignore — you feel things at full volume and say them out loud. You give warmth freely and you expect the same in return, and when you do not get it, the disappointment is sudden and loud. Your energy is a public utility: inspiring, and expensive to maintain.',
      gift: 'You make other people braver just by being visibly unafraid to be seen.',
      edge: 'An audience is not the same as intimacy, and the sun does not rest without feeling like it failed.'
    },
    {
      idx: 3, glyph: '丁', roman: 'Jeong', en: 'Ding', element: 'fire', polarity: 'yin',
      title: 'The Candle',
      tagline: 'Yin Fire · a small flame that changes a whole room',
      body: 'Your light is concentrated rather than broad. Yin Fire is the steady, intimate kind of attention — a candle, not a stadium light — and it is the reason people tell you things they have not told anyone. You are sensitive to atmosphere and quick to notice who in a group is not okay. You warm the people closest to you to a degree that is out of proportion to your volume.',
      gift: 'Real presence: you make one person at a time feel completely illuminated.',
      edge: 'You burn for others and forget to check your own fuel, then go dark without warning.'
    },
    {
      idx: 4, glyph: '戊', roman: 'Mu', en: 'Wu', element: 'earth', polarity: 'yang',
      title: 'The Mountain',
      tagline: 'Yang Earth · the thing everyone else is standing on',
      body: 'You are the reliable one, and it is not a small compliment. Yang Earth is weight and patience: you take responsibility before it is assigned, you absorb other people\u2019s chaos, and you are still standing when the excitement is over. You think in decades rather than weeks. What looks like slowness is actually a preference for doing a thing once, properly, at scale.',
      gift: 'Unshakeable follow-through — you are the reason ambitious things actually happen.',
      edge: 'Carrying everyone can turn into refusing help, and staying still can start to look like a decision.'
    },
    {
      idx: 5, glyph: '己', roman: 'Gi', en: 'Ji', element: 'earth', polarity: 'yin',
      title: 'The Field',
      tagline: 'Yin Earth · soil that makes other things grow',
      body: 'Yin Earth is fertile rather than immovable — you nurture, you feed, you make the conditions for other people\u2019s success and often do not claim it. You are practical, hospitable and quietly resourceful, with a talent for turning scraps into something sustainable. People rest in your company. You need to remember that a field left unplanted is also just a field, and that is allowed too.',
      gift: 'You make environments where people can be their best, and they remember it.',
      edge: 'Being endlessly available can quietly build resentment you will apologise for instead of name.'
    },
    {
      idx: 6, glyph: '庚', roman: 'Gyeong', en: 'Geng', element: 'metal', polarity: 'yang',
      title: 'The Blade',
      tagline: 'Yang Metal · the decision that ends the discussion',
      body: 'You cut to what matters. Yang Metal is decisive, plainspoken and structurally honest — you are not interested in a polite version of the truth, and you are usually the person willing to say the uncomfortable thing first. You hold yourself to a standard that is high and mostly unspoken, and you would rather be respected than liked. Underneath the edge is a strong sense of fairness and a fierce loyalty to your own people.',
      gift: 'Clarity under pressure: when everyone else is guessing, you choose and own it.',
      edge: 'Precision aimed inward becomes harsh self-judgement that no achievement satisfies.'
    },
    {
      idx: 7, glyph: '辛', roman: 'Sin', en: 'Xin', element: 'metal', polarity: 'yin',
      title: 'The Jewel',
      tagline: 'Yin Metal · refined, discerning, quietly expensive',
      body: 'Your standards are the thing about you. Yin Metal is precision with taste — you notice the flaw in the finish, the false note in the apology, the detail that decides whether something is excellent. You are not loud about quality, but you are never neutral about it. You present as composed and are more emotionally porous than you appear; you feel the sting of being misunderstood for a long time.',
      gift: 'Aesthetic and moral discernment — you improve whatever you agree to touch.',
      edge: 'Perfectionism can turn feedback into an identity threat, and delay into a habit.'
    },
    {
      idx: 8, glyph: '壬', roman: 'Im', en: 'Ren', element: 'water', polarity: 'yang',
      title: 'The Ocean',
      tagline: 'Yang Water · a current with a destination',
      body: 'You are expansive, strategic and hard to contain. Yang Water moves in bulk — big plans, long horizons, a network of information that you process faster than you can explain. You are comfortable with ambiguity and impatient with small thinking. People sense there is much more going on in you than they are being shown, and they are right; you show a coastline, not the depth.',
      gift: 'You see how systems move, and you are willing to go where the map stops.',
      edge: 'Movement can become a way of never being pinned down, including by the things you want.'
    },
    {
      idx: 9, glyph: '癸', roman: 'Gye', en: 'Gui', element: 'water', polarity: 'yin',
      title: 'The Rain',
      tagline: 'Yin Water · you arrive softly and change the season',
      body: 'Yin Water is subtle, receptive and penetrating — rain gets into everything, and so do your instincts. You read people and atmospheres before they have said anything, and you are usually right. You prefer depth to display, private influence to public credit, and you need real solitude to hear yourself. Your kindness is real, and your memory for who was unkind is very long.',
      gift: 'Intuition that functions as information, and a gentle persistence that outlasts louder people.',
      edge: 'Feeling everything can slide into absorbing everything, and withdrawing instead of saying the thing.'
    }
  ];

  // 2027 is 丁未 (Ding Wei / Jeongmi) — Yin Fire over Earth, the Fire Goat.
  // Keyed by day-master stem index.
  var YEAR_2027 = [
    { // 甲
      headline: 'Say it out loud, then invoice it',
      body: 'Ding Fire is your Output star (Sanggwan) and Wei is your Wealth. The year pushes your ideas into the open and finally attaches a price to them. Work that stayed private — drafts, prototypes, a side skill — is the thing that gets noticed, and audacity is rewarded more than seniority. Say the bold version in the meeting; the careful version will not travel.',
      move: 'Ship or publish one thing you have been perfecting in silence.',
      watch: 'A sharp tongue under pressure can win the argument and lose the room.'
    },
    { // 乙
      headline: 'The quiet craft starts paying',
      body: 'Ding Fire is your Eating God — the star of taste, craft and unhurried excellence — sipping from a Wealth year. This is the least theatrical kind of good year: income follows quality rather than hustle. Deepen one skill instead of widening your surface, and let your work speak in a smaller, better room. Comfort and good food are genuinely part of the medicine this year.',
      move: 'Raise your rate and cut one low-yield commitment to make room for it.',
      watch: 'Pleasant drift: a good year can pass without a single decision being made.'
    },
    { // 丙
      headline: 'Same flame, sharper edges',
      body: 'Ding Fire is your Rival star (Gyeopjae), and Wei adds more Fire underneath. Your year is crowded with people who do what you do — peers, competitors, collaborators who want the same spotlight. Competition is fuel, but resource-sharing needs rules this year. Choose your collaborations for what they add to you, not for how good the first meeting felt.',
      move: 'Put one partnership in writing, and one rivalry to rest.',
      watch: 'Spending to keep up, or lending money and warmth to people who only borrow.'
    },
    { // 丁
      headline: 'Your year, doubled',
      body: 'You meet your own stem in the year — a Companion (Bigyeon) year, which happens once a decade and reads like a mirror held up for twelve months. Your identity is the subject: who you are when nobody is assigning it. It favours starting something under your own name and finding the two or three people who genuinely go the distance with you. Subtracting is as important as adding.',
      move: 'Begin the thing that is unmistakably yours — a practice, a studio, a body of work.',
      watch: 'Pride disguised as principle; refusing help from the people actually on your side.'
    },
    { // 戊
      headline: 'Get the certificate, take the mentor',
      body: 'Ding Fire is your Direct Resource star — the classical year of teachers, credentials, institutions and being backed. Whatever you formalise this year keeps its value: a qualification, a licence, a proper contract, a mentor who opens doors. It is also the year to be fed rather than to feed; rest, study and let other people carry some of the weight. Effort spent on legitimacy compounds.',
      move: 'Enrol, apply, or ask the person you have been too proud to ask.',
      watch: 'Over-relying on authority — waiting for permission that was never required.'
    },
    { // 己
      headline: 'Study sideways',
      body: 'Ding Fire is your Indirect Resource star (Pyeonin): intuition, unconventional learning, solitary depth. The year rewards private study over public performance — research, reading, therapy, faith, any discipline that changes how you see. You will be unusually perceptive about people, and unusually uninterested in explaining yourself. Protect the quiet hours; they are where the year\u2019s gains are actually made.',
      move: 'Give one hour a day to the subject you are curious about and tell nobody yet.',
      watch: 'Suspicion and overthinking; reading a hidden meaning where there is only a busy person.'
    },
    { // 庚
      headline: 'Sign the thing',
      body: 'Ding Fire is your Direct Officer star — the year of role, rule, rank and formal commitment. Structures that were vague get defined: a title, a contract, a public responsibility, a relationship with a name. Institutions notice you. Say yes to the responsibility you have been avoiding, because the legitimacy it brings is the point. Be on time, keep records, and read before signing — but do sign.',
      move: 'Take the formal step: the role, the contract, the commitment.',
      watch: 'Perfect obedience to a structure that is quietly wrong for you.'
    },
    { // 辛
      headline: 'Pressure with a purpose',
      body: 'Ding Fire is your Seven Killings star (Pyeongwan) — high-pressure years that forge rather than break, if you keep your footing. Deadlines, competitors, demanding people: the demand is real and so is the upgrade on the other side. This is a year for disciplined boldness rather than comfort. Handle the most difficult thing first and the rest of the year loosens around it.',
      move: 'Take on the harder, more exposed version of your work — with a plan and a limit.',
      watch: 'Burning out to prove something to someone who is not watching; risk without a stop-loss.'
    },
    { // 壬
      headline: 'Build the boring asset',
      body: 'Ding Fire is your Direct Wealth star — the steadier cousin of money luck: salary, savings, property, tangible assets, the unglamorous compounding kind. Modest Fire over Earth favours a disciplined, well-documented year. Get paid what you are worth, put structures around your cash, and buy the thing that holds value. What you build in 2027 is meant to still be there in 2037.',
      move: 'Automate one long-term structure: savings, pension, or a fixed monthly commitment.',
      watch: 'Grinding for a number while ignoring what the number was for.'
    },
    { // 癸
      headline: 'Chase the interesting money',
      body: 'Ding Fire is your Indirect Wealth star (Pyeonjae): opportunity, markets, side ventures, money that arrives by an unexpected route. The year is generous to the well-connected and the quick, and it rewards experiments more than loyalty to one income. Spread a few seeds widely, keep every small bet cheap, and give the promising one a real chance. Wealth this year is a portfolio, not a paycheck.',
      move: 'Start one small experiment with a hard budget and a 90-day deadline.',
      watch: 'Scattering too thin, and mistaking a lucky month for a new vocation.'
    }
  ];

  var ZODIAC = {
    Rat: 'resourceful, quick to spot an opening, allergic to wasted effort',
    Ox: 'patient and immovable, builds slowly, does not forget a promise',
    Tiger: 'bold, restless, allergic to being managed',
    Rabbit: 'diplomatic and discerning, wins by not needing to win',
    Dragon: 'expansive and proud, needs a project worthy of the appetite',
    Snake: 'strategic and private, moves only when the odds are clear',
    Horse: 'direct, kinetic, happiest in motion',
    Goat: 'gentle and artistic, changes the mood of a room without raising its voice',
    Monkey: 'inventive and agile, solves the problem from an angle nobody tried',
    Rooster: 'exacting and articulate, improves everything it touches',
    Dog: 'loyal and principled, will take the unpopular side if it is right',
    Pig: 'generous and sincere, the person others relax around'
  };

  var SEASON_LINE = {
    spring: 'You were born in a Wood season — the year\u2019s rising edge, when things begin.',
    summer: 'You were born in a Fire season — the year\u2019s widest light, when things show themselves.',
    autumn: 'You were born in a Metal season — the year\u2019s cutting edge, when things are decided.',
    winter: 'You were born in a Water season — the year\u2019s deep middle, when things are stored.'
  };

  return {
    DAY_MASTER: DAY_MASTER,
    YEAR_2027: YEAR_2027,
    ZODIAC: ZODIAC,
    SEASON_LINE: SEASON_LINE
  };
})();
