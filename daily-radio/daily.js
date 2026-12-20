// Daily Radio Trio: one clue from each of three rounds, picked by UTC day.
// Clue sets rotate every 8 days. Works in the browser and in Node (for tests).
(function (root) {
const ROUNDS = [
 {title:"Callers in Rhyme",rule:"The answer rhymes with the caller's name.",q:[
  ["What does Jake bake for a birthday and top with candles?","Cake",["Pie","Bread"],"Jake rhymes with cake."],
  ["What does Rose use to water the garden from a tap?","Hose",["Can","Pail"],"Rose rhymes with hose."],
  ["What does Claire pull up to the table to sit on?","Chair",["Stool","Bench"],"Claire rhymes with chair."],
  ["What does Lou lace up and wear on one foot?","Shoe",["Boot","Skate"],"Lou rhymes with shoe."],
  ["What does Dwight fly on a string on a windy day?","Kite",["Plane","Balloon"],"Dwight rhymes with kite."],
  ["What does Jill climb to get a view from the top of a grassy slope?","Hill",["Mountain","Tower"],"Jill rhymes with hill."],
  ["What does Lee turn in a lock to open the studio door?","Key",["Knob","Dial"],"Lee rhymes with key."],
  ["What does Blair breathe in just before going on the radio?","Air",["Breath","Oxygen"],"Blair rhymes with air."]]},
 {title:"Two Jobs, One Word",rule:"One word fits both clues.",q:[
  ["A place to catch a train and a place that broadcasts radio shows.","Station",["Platform","Studio"],"A train station and a radio station."],
  ["The person who welcomes guests to a party and the person who runs a talk show.","Host",["Guest","Chef"],"A party host and a talk show host."],
  ["A little bell sound and a catchy tune in an ad.","Jingle",["Chime","Song"],"Bells jingle, and an ad has a jingle."],
  ["A motion you make to say hello and what carries a radio signal through the air.","Wave",["Nod","Beam"],"You wave hello, and radio travels on waves."],
  ["A person giving a speech and the part of a radio that sound comes out of.","Speaker",["Writer","Dial"],"A speaker gives the speech, and sound comes out of a speaker."],
  ["A short rest at work and a pause in the show for commercials.","Break",["Lunch","Nap"],"A coffee break and a commercial break."],
  ["A book in a set of encyclopedias and the setting that makes a radio louder or softer.","Volume",["Chapter","Knob"],"Volume 3 of a set, and the volume setting."],
  ["A path for runners at a stadium and one selection on an album.","Track",["Lane","Song"],"A running track and an album track."]]},
 {title:"The Split Forecast",rule:"Join the two clue words in order.",q:[
  ["Water falling from clouds, plus a jacket you wear outdoors. What keeps you dry?","Raincoat",["Umbrella","Poncho"],"Rain + coat."],
  ["White flakes falling from the sky, plus a round toy you bounce.","Snowball",["Snowflake","Hailstone"],"Snow + ball."],
  ["The star that lights our day, plus a bloom in the garden.","Sunflower",["Sunbeam","Rosebud"],"Sun + flower."],
  ["Moving air, plus the sound of a clock striking the hour. What hangs on a porch?","Wind chime",["Doorbell","Weathervane"],"Wind + chime."],
  ["A loud rumble after lightning, plus a spell of wild weather.","Thunderstorm",["Rainstorm","Lightning bolt"],"Thunder + storm."],
  ["Frozen water, plus a thick dairy liquid you can whip. What goes in a cone?","Ice cream",["Snow cone","Milkshake"],"Ice + cream."],
  ["A gray mass in the sky, plus what a balloon does when it pops. What brings sudden heavy rain?","Cloudburst",["Downpour","Rainbow"],"Cloud + burst."],
  ["The opposite of dark, plus the building you live in. What guides ships at night?","Lighthouse",["Lantern","Lamppost"],"Light + house."]]}
];
const OFFSETS = [0, 3, 5]; // rounds land on different clue numbers each day
const EPOCH = Date.UTC(2026, 11, 20); // day 1 = 2026-12-20 UTC

function dayNumber(ms) { return Math.floor((ms - EPOCH) / 86400000) + 1; }
function dateKey(ms) { return new Date(ms).toISOString().slice(0, 10); }
function mod(a, n) { return ((a % n) + n) % n; }

// Deterministic shuffle of the three choices so the answer isn't always first.
function order(day, r) { return [[0,1,2],[1,2,0],[2,0,1],[1,0,2],[2,1,0],[0,2,1]][mod(day * 7 + r * 5, 6)]; }

function puzzle(ms) {
 const day = dayNumber(ms);
 return {day, date: dateKey(ms), clues: ROUNDS.map((round, r) => {
  const [clue, answer, wrong, why] = round.q[mod(day - 1 + OFFSETS[r], 8)];
  const pool = [answer, ...wrong];
  return {round: round.title, rule: round.rule, clue, answer, why, choices: order(day, r).map(i => pool[i])};
 })};
}

const api = {ROUNDS, OFFSETS, EPOCH, dayNumber, dateKey, puzzle};
if (typeof module !== 'undefined') module.exports = api; else root.DailyRadio = api;
})(this);
