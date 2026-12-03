import { shuffle } from './random.js';

export const puzzles = [
  { clue: 'A cat that argues your case in court', wordA: 'PURR', wordB: 'ATTORNEY', meld: 'PURRTORNEY' },
  { clue: 'A pancake that dances off your plate', wordA: 'PANCAKE', wordB: 'TANGO', meld: 'PANTANGO' },
  { clue: 'An inventor who builds brand-new kinds of rain', wordA: 'RAIN', wordB: 'INVENTOR', meld: 'RAINVENTOR' },
  { clue: 'A tiny cat who lives inside a storybook', wordA: 'BOOK', wordB: 'KITTEN', meld: 'BOOKITTEN' },
  { clue: 'An easy-to-fold planet made from soft flannel', wordA: 'FLANNEL', wordB: 'PLANET', meld: 'FLANNET' },
  { clue: 'A spoon that cries whenever you chop vegetables', wordA: 'SPOON', wordB: 'ONION', meld: 'SPOONION' },
  { clue: 'A sleeping dormouse who conducts an orchestra', wordA: 'DORMOUSE', wordB: 'MAESTRO', meld: 'DORMESTRO' },
  { clue: 'A melon with a tiny flame instead of a stem', wordA: 'FLAME', wordB: 'MELON', meld: 'FLAMELON' },
  { clue: 'An adventure that unfolds inside a loaf of bread', wordA: 'BREAD', wordB: 'ADVENTURE', meld: 'BREADVENTURE' },
  { clue: 'An elephant who photographs the moon through its trunk', wordA: 'ELEPHANT', wordB: 'PHOTOGRAPHER', meld: 'ELEPHOTOGRAPHER' },
  { clue: 'A secret attic where the family cat keeps its treasures', wordA: 'CAT', wordB: 'ATTIC', meld: 'CATTIC' },
  { clue: 'A bee who delivers your messages from flower to flower', wordA: 'BEE', wordB: 'EMAIL', meld: 'BEEMAIL' },
  { clue: 'A lemon ballerina who spins across the kitchen', wordA: 'LEMON', wordB: 'BALLERINA', meld: 'LEMONERINA' },
  { clue: 'A telescope that watches the dreams inside your soup', wordA: 'SOUP', wordB: 'TELESCOPE', meld: 'SOUPESCOPE' },
  { clue: 'A mushroom who moves in and pays half the rent', wordA: 'MUSHROOM', wordB: 'ROOMMATE', meld: 'MUSHROOMMATE' },
  { clue: 'A croissant that keeps a journal of the morning sky', wordA: 'CROISSANT', wordB: 'DIARY', meld: 'CROISSARY' },
  { clue: 'An orchestra of snowflakes that melts after the encore', wordA: 'SNOW', wordB: 'ORCHESTRA', meld: 'SNOWCHESTRA' },
  { clue: 'A cherry with a propeller that flies between desserts', wordA: 'CHERRY', wordB: 'HELICOPTER', meld: 'CHERRICOPTER' },
  { clue: 'An astronaut whose space suit is made of toast', wordA: 'TOAST', wordB: 'ASTRONAUT', meld: 'TOASTRONAUT' },
  { clue: 'A squirrel who knits tiny scarves for acorns', wordA: 'SQUIRREL', wordB: 'KNITTER', meld: 'SQUIRITTER' },
  { clue: 'An opera performed by scoops of ice cream', wordA: 'SCOOP', wordB: 'OPERA', meld: 'SCOOPERA' },
  { clue: 'A teapot who solves the case of the missing biscuits', wordA: 'TEAPOT', wordB: 'DETECTIVE', meld: 'TEATECTIVE' },
  { clue: 'A cauliflower who predicts tomorrow’s weather', wordA: 'CAULIFLOWER', wordB: 'FORECAST', meld: 'CAULICAST' },
  { clue: 'A marionette whose strings are made of spaghetti', wordA: 'SPAGHETTI', wordB: 'MARIONETTE', meld: 'SPAGHETTINETTE' },
  { clue: 'A cinnamon stick that swings through trees like a monkey', wordA: 'CINNAMON', wordB: 'MONKEY', meld: 'CINNAMONKEY' },
  { clue: 'An iceberg made of rice drifting through the soup', wordA: 'RICE', wordB: 'ICEBERG', meld: 'RICEBERG' },
  { clue: 'A kangaroo who keeps a concert piano in its pouch', wordA: 'KANGAROO', wordB: 'PIANO', meld: 'KANGAPIANO' },
  { clue: 'A sheep who puffs pepper instead of growing wool', wordA: 'SHEEP', wordB: 'PEPPER', meld: 'SHEEPPER' },
  { clue: 'A candle that grows lemons whenever you light it', wordA: 'CANDLE', wordB: 'LEMON', meld: 'CANDLEMON' },
  { clue: 'An otter built from clockwork who winds up the river', wordA: 'ROBOT', wordB: 'OTTER', meld: 'ROBOTTER' },
  { clue: 'A frog who rates pond puddings like a gourmet', wordA: 'FROG', wordB: 'GOURMET', meld: 'FROGOURMET' },
  { clue: 'A snail who tailors tiny suits for the whole garden', wordA: 'SNAIL', wordB: 'TAILOR', meld: 'SNAILOR' },
];

const decoyWords = [
  'MOUSE', 'CLOUD', 'WINDOW', 'PENCIL', 'BUTTON', 'ROCKET', 'GARDEN', 'RIBBON',
  'LADDER', 'TEAPOT', 'JACKET', 'POCKET', 'BASKET', 'BRIDGE', 'DOORMAT',
  'PLANET', 'NAPKIN', 'CABBAGE', 'SUNRISE', 'HAMMER', 'BOTTLE', 'SPOUT',
  'MARBLE', 'PILLOW', 'TICKET', 'SQUIRREL', 'TURTLE', 'BICYCLE', 'SWEATER', 'COFFEE',
  'PUMPKIN', 'LANTERN', 'BALLOON', 'COMPASS', 'KETTLE', 'MIRROR', 'CRAYON',
  'DOUGHNUT', 'UMBRELLA', 'NAPTIME', 'GIGGLE', 'THIMBLE', 'FIREPLACE', 'BUTTONHOLE',
  'SPOUTING', 'MAILBOX', 'PINECONE', 'WAGON', 'CHIMNEY', 'TOOTHBRUSH', 'SAILBOAT',
  'SUNSHINE', 'KEYHOLE', 'PUDDLE', 'DOORKNOB', 'HONEY', 'CARTON', 'FIDDLE',
  'PATIO', 'SLED', 'CRICKET', 'DUSTPAN', 'CUCUMBER', 'TROMBONE', 'TRUMPET', 'FANFARE',
  'BUTTONS', 'WATERMELON', 'CORKSCREW', 'STAMPS', 'PINEAPPLE', 'MUG', 'BROOM', 'CHEESE',
  'SCOOTER', 'CEREAL', 'PILOT', 'PAJAMAS', 'PICNIC', 'CLOUDS', 'LIMESTONE',
];

const answerWords = new Set(puzzles.flatMap(({ wordA, wordB }) => [wordA, wordB]));

export function pickDecoys(puzzle, random, count = 6) {
  if (!Number.isInteger(count) || count < 0) throw new RangeError('Decoy count must be a non-negative integer.');
  const unavailable = new Set([puzzle.wordA, puzzle.wordB, ...answerWords]);
  const choices = decoyWords.filter((word) => !unavailable.has(word));
  if (choices.length < count) throw new Error('Not enough unused decoy words for this puzzle.');
  return shuffle(choices, random).slice(0, count);
}
