import { shuffle } from './random.js';

export const puzzles = [
  { clue: 'A cat who presents evidence at a trial', wordA: 'PURR', wordB: 'ATTORNEY', meld: 'PURRTORNEY' },
  { clue: 'A pancake with excellent dance moves', wordA: 'PANCAKE', wordB: 'TANGO', meld: 'PANTANGO' },
  { clue: 'A tinkerer who invents new kinds of rain', wordA: 'RAIN', wordB: 'INVENTOR', meld: 'RAINVENTOR' },
  { clue: 'A tiny cat who lives inside a storybook', wordA: 'BOOK', wordB: 'KITTEN', meld: 'BOOKITTEN' },
  { clue: 'An artist who paints only the night sky', wordA: 'STAR', wordB: 'ARTIST', meld: 'STARTIST' },
  { clue: 'A very small onion served in a soup spoon', wordA: 'SPOON', wordB: 'ONION', meld: 'SPOONION' },
  { clue: 'A beach-dwelling robot who builds sandcastles', wordA: 'SAND', wordB: 'ANDROID', meld: 'SANDROID' },
  { clue: 'A fruit that glows like a candle at night', wordA: 'FLAME', wordB: 'MELON', meld: 'FLAMELON' },
  { clue: 'An exciting quest that begins in a bakery', wordA: 'BREAD', wordB: 'ADVENTURE', meld: 'BREADVENTURE' },
  { clue: 'A cup of tea that melts the ice around it', wordA: 'MELT', wordB: 'TEA', meld: 'MELTEA' },
  { clue: 'A secret attic where the family cat keeps its treasures', wordA: 'CAT', wordB: 'ATTIC', meld: 'CATTIC' },
  { clue: 'A spooky bee who tells ghost stories', wordA: 'BEE', wordB: 'EERIE', meld: 'BEERIE' },
  { clue: 'A wonderful dream that keeps getting better', wordA: 'DREAM', wordB: 'AMAZING', meld: 'DREAMAZING' },
  { clue: 'A periscope folded from yesterday’s newspaper', wordA: 'PAPER', wordB: 'PERISCOPE', meld: 'PAPERISCOPE' },
  { clue: 'A mushroom who shares a room with you', wordA: 'MUSHROOM', wordB: 'ROOMMATE', meld: 'MUSHROOMMATE' },
  { clue: 'A clever new cup upgrade with a tiny umbrella', wordA: 'CUP', wordB: 'UPGRADE', meld: 'CUPGRADE' },
  { clue: 'A tiny piece of cloth tougher than a tent', wordA: 'TINY', wordB: 'NYLON', meld: 'TINYLON' },
  { clue: 'A berry-eating yeti with purple footprints', wordA: 'BERRY', wordB: 'YETI', meld: 'BERRYETI' },
  { clue: 'An astronaut whose space suit is made of toast', wordA: 'TOAST', wordB: 'ASTRONAUT', meld: 'TOASTRONAUT' },
  { clue: 'An artist who draws pictures of cars', wordA: 'CAR', wordB: 'ARTIST', meld: 'CARTIST' },
  { clue: 'An opera singer who scoops your ice cream', wordA: 'SCOOP', wordB: 'OPERA', meld: 'SCOOPERA' },
  { clue: 'A corner of the internet where everything is painted', wordA: 'PAINT', wordB: 'INTERNET', meld: 'PAINTERNET' },
  { clue: 'A potato with one very fashionable toe', wordA: 'POTATO', wordB: 'TOE', meld: 'POTATOE' },
  { clue: 'A worm that glows like a lantern in the garden', wordA: 'GLOW', wordB: 'WORM', meld: 'GLOWORM' },
  { clue: 'A cinnamon-loving monkey with a sweet tooth', wordA: 'CINNAMON', wordB: 'MONKEY', meld: 'CINNAMONKEY' },
  { clue: 'A mountain made of rice, with a peak of peas', wordA: 'RICE', wordB: 'ICEBERG', meld: 'RICEBERG' },
  { clue: 'A sandwich that casts a tiny spell at lunchtime', wordA: 'SANDWICH', wordB: 'WITCH', meld: 'SANDWITCH' },
  { clue: 'A sheep whose wool is sprinkled with pepper', wordA: 'SHEEP', wordB: 'PEPPER', meld: 'SHEEPPER' },
  { clue: 'A lemon that lights up the whole kitchen', wordA: 'CANDLE', wordB: 'LEMON', meld: 'CANDLEMON' },
  { clue: 'A robot otter who polishes every pebble', wordA: 'ROBOT', wordB: 'OTTER', meld: 'ROBOTTER' },
  { clue: 'A frog in a tiny chef’s hat, cooking for guests', wordA: 'FROG', wordB: 'GOURMET', meld: 'FROGOURMET' },
  { clue: 'A heroic little bun who saves the whole picnic', wordA: 'BUN', wordB: 'UNDERDOG', meld: 'BUNDERDOG' },
];

const decoyWords = [
  'MOUSE', 'CLOUD', 'WINDOW', 'PENCIL', 'BUTTON', 'ROCKET', 'GARDEN', 'RIBBON',
  'LADDER', 'TEAPOT', 'JACKET', 'POCKET', 'BASKET', 'BRIDGE', 'CANDLESTICK', 'DOORMAT',
  'PLANET', 'CARPET', 'NAPKIN', 'CABBAGE', 'SUNRISE', 'HAMMER', 'BOTTLE', 'SPOUT',
  'MARBLE', 'PILLOW', 'TICKET', 'SQUIRREL', 'TURTLE', 'BICYCLE', 'SWEATER', 'COFFEE',
  'CUPBOARD', 'PUMPKIN', 'LANTERN', 'BALLOON', 'COMPASS', 'KETTLE', 'MIRROR', 'CRAYON',
  'DOUGHNUT', 'UMBRELLA', 'SANDAL', 'NAPTIME', 'GIGGLE', 'THIMBLE', 'FIREPLACE', 'BUTTONHOLE',
  'SPOUTING', 'MAILBOX', 'PINECONE', 'PAPERCLIP', 'WAGON', 'CHIMNEY', 'TOOTHBRUSH', 'SAILBOAT',
  'SUNSHINE', 'KEYHOLE', 'TEASPOON', 'PUDDLE', 'DOORKNOB', 'HONEY', 'CARTON', 'FIDDLE',
  'PATIO', 'SLED', 'CRICKET', 'DUSTPAN', 'CUCUMBER', 'TROMBONE', 'TRUMPET', 'FANFARE',
  'BUTTONS', 'WATERMELON', 'CORKSCREW', 'STAMPS', 'PINEAPPLE', 'MUG', 'BROOM', 'CHEESE',
  'SCOOTER', 'CEREAL', 'PILOT', 'PAJAMAS', 'PICNIC', 'CLOUDS', 'SNOWGLOBE', 'LIMESTONE',
];

const answerWords = new Set(puzzles.flatMap(({ wordA, wordB }) => [wordA, wordB]));

export function pickDecoys(puzzle, random, count = 6) {
  const unavailable = new Set([puzzle.wordA, puzzle.wordB, ...answerWords]);
  const choices = decoyWords.filter((word) => !unavailable.has(word));
  if (choices.length < count) throw new Error('Not enough unused decoy words for this puzzle.');
  return shuffle(choices, random).slice(0, count);
}
