export type OlympiadSubject = 'Maths' | 'English' | 'Science';
export type QuizLevel = 'foundation' | 'intermediate' | 'advanced';
export type QuizSection = 'Mental Maths' | 'Simple Maths' | 'Aptitude & Olympiad Thinking' | OlympiadSubject;

export interface OlympiadQuestion {
  prompt: string;
  options: string[];
  answer: number;
  section: QuizSection;
  difficulty: number;
}

const levels: QuizLevel[] = ['foundation', 'intermediate', 'advanced'];
const subjects: OlympiadSubject[] = ['Maths', 'English', 'Science'];

function difficultyAt(index: number, total: number): number {
  return Math.min(5, Math.floor((index / Math.max(1, total)) * 5) + 1);
}

function choiceQuestion(
  prompt: string,
  correct: string,
  distractors: string[],
  seed: number,
  section: QuizSection,
  difficulty: number
): OlympiadQuestion {
  const choices = [...new Set([correct, ...distractors])].slice(0, 3);
  while (choices.length < 3) choices.push(`Choice ${choices.length + 1}`);
  const correctIndex = seed % choices.length;
  const options = choices.filter((option) => option !== correct);
  options.splice(correctIndex, 0, correct);
  return { prompt, options, answer: correctIndex, section, difficulty };
}

function numberQuestion(
  prompt: string,
  answer: number,
  seed: number,
  section: QuizSection,
  difficulty: number
): OlympiadQuestion {
  const step = Math.max(1, Math.floor(Math.abs(answer) / 10) + (seed % 3) + difficulty);
  const distractors = [answer + step, Math.max(0, answer - step)];
  if (distractors[0] === distractors[1] || distractors.includes(answer)) {
    distractors[0] = answer + step * 2;
    distractors[1] = Math.max(0, answer - step * 2);
  }
  return choiceQuestion(prompt, String(answer), distractors.map(String), seed, section, difficulty);
}

function mathQuestion(
  index: number,
  total: number,
  level: QuizLevel,
  section: QuizSection,
  seedOffset = 0
): OlympiadQuestion {
  const difficulty = difficultyAt(index, total);
  const levelIndex = levels.indexOf(level);
  const seed = index + seedOffset;
  const range = 7 + levelIndex * 12 + difficulty * (levelIndex + 1) * 3;
  const a = 2 + ((seed * 7 + difficulty * 3) % range);
  const b = 1 + ((seed * 5 + difficulty) % Math.max(2, Math.floor(range / 2)));
  const type = seed % 8;

  if (level === 'foundation') {
    if (type === 0 || type === 7) return numberQuestion(`What is ${a} + ${b}?`, a + b, seed, section, difficulty);
    if (type === 1) return numberQuestion(`What is ${Math.max(a, b)} − ${Math.min(a, b)}?`, Math.abs(a - b), seed, section, difficulty);
    if (type === 2 || type === 4) return numberQuestion(`What is ${a} × ${Math.min(b, 5)}?`, a * Math.min(b, 5), seed, section, difficulty);
    if (type === 3) {
      const start = a;
      const step = Math.max(1, b % 5);
      return numberQuestion(`What comes next: ${start}, ${start + step}, ${start + 2 * step}, ...?`, start + 3 * step, seed, section, difficulty);
    }
    if (type === 5) return numberQuestion(`There are ${a} pairs of socks. How many socks are there?`, a * 2, seed, section, difficulty);
    return numberQuestion(`What is ${a + b} − ${b}?`, a, seed, section, difficulty);
  }

  if (level === 'intermediate') {
    if (type === 0) return numberQuestion(`What is ${a * 3} + ${b * 2}?`, a * 3 + b * 2, seed, section, difficulty);
    if (type === 1) return numberQuestion(`What is ${a} × ${b}?`, a * b, seed, section, difficulty);
    if (type === 2) return numberQuestion(`What is one half of ${a * 2}?`, a, seed, section, difficulty);
    if (type === 3) return numberQuestion(`A square has sides of ${a} cm. What is its perimeter?`, a * 4, seed, section, difficulty);
    if (type === 4) return numberQuestion(`A rectangle is ${a} cm by ${b} cm. What is its area?`, a * b, seed, section, difficulty);
    if (type === 5) return numberQuestion(`What is ${a * b} ÷ ${a}?`, b, seed, section, difficulty);
    if (type === 6) return numberQuestion(`What comes next: ${a}, ${a + b}, ${a + 2 * b}, ...?`, a + 3 * b, seed, section, difficulty);
    return numberQuestion(`A box holds ${b} pencils. How many pencils are in ${a} boxes?`, a * b, seed, section, difficulty);
  }

  if (type === 0) return numberQuestion(`What is ${a * 4} − ${b * 2}?`, a * 4 - b * 2, seed, section, difficulty);
  if (type === 1) return numberQuestion(`What is ${a * 3} × ${b}?`, a * 3 * b, seed, section, difficulty);
  if (type === 2) return numberQuestion(`What is 25% of ${a * 4}?`, a, seed, section, difficulty);
  if (type === 3) return numberQuestion(`Solve: x + ${a} = ${a + b}. What is x?`, b, seed, section, difficulty);
  if (type === 4) return numberQuestion(`A rectangle is ${a} cm by ${b} cm. What is its area?`, a * b, seed, section, difficulty);
  if (type === 5) return numberQuestion(`What is the mean of ${a}, ${a + b}, and ${a + 2 * b}?`, a + b, seed, section, difficulty);
  if (type === 6) return numberQuestion(`What comes next: ${a}, ${a + b}, ${a + 2 * b}, ...?`, a + 3 * b, seed, section, difficulty);
  return numberQuestion(`A price of ₹${a * 100} is reduced by 10%. How many rupees are saved?`, a * 10, seed, section, difficulty);
}

function aptitudeQuestion(index: number, level: QuizLevel, difficulty: number): OlympiadQuestion {
  const seed = index + levels.indexOf(level) * 13;
  const a = 2 + ((seed * 3 + difficulty) % (8 + difficulty * 2));
  const step = 1 + ((seed + difficulty) % 7);
  const type = index % 4;
  if (type === 0) {
    return numberQuestion(`What comes next: ${a}, ${a + step}, ${a + 2 * step}, ...?`, a + 3 * step, seed, 'Aptitude & Olympiad Thinking', difficulty);
  }
  if (type === 1) {
    const items = level === 'foundation'
      ? [['apple', 'banana', 'carrot'], ['cat', 'dog', 'chair'], ['bus', 'train', 'grape']]
      : level === 'intermediate'
        ? [['copper', 'iron', 'wood'], ['square', 'triangle', 'kilogram'], ['river', 'lake', 'bicycle']]
        : [['novel', 'poem', 'thermometer'], ['kilogram', 'metre', 'calendar'], ['oak', 'pine', 'granite']];
    const row = items[seed % items.length];
    return choiceQuestion(`Which item does not belong with the others: ${row.join(', ')}?`, row[2], row.slice(0, 2), seed, 'Aptitude & Olympiad Thinking', difficulty);
  }
  if (type === 2) {
    const total = a * 2 + difficulty;
    return numberQuestion(`A team has ${a} students. ${difficulty + 1} more join. How many students are there now?`, total, seed, 'Aptitude & Olympiad Thinking', difficulty);
  }
  const pairs: Array<[string, string, string[]]> = [
    ['Bird is to nest as bee is to…', 'Hive', ['Pond', 'Burrow']],
    ['A thermometer measures temperature. What measures time?', 'Clock', ['Scale', 'Compass']],
    ['A map helps you find places. What helps you find a word?', 'Dictionary', ['Calendar', 'Ruler']],
    ['A seed grows into a plant. An egg hatches into a…', 'Chick', ['Leaf', 'Stone']],
    ['A wheel is part of a bicycle. A page is part of a…', 'Book', ['Window', 'Shoe']],
  ];
  const [prompt, answer, distractors] = pairs[seed % pairs.length];
  return choiceQuestion(prompt, answer, distractors, seed, 'Aptitude & Olympiad Thinking', difficulty);
}

function englishQuestion(index: number, total: number, level: QuizLevel, seedOffset = 0): OlympiadQuestion {
  const difficulty = difficultyAt(index, total);
  const seed = index + seedOffset + levels.indexOf(level) * 11;
  const variant = Math.floor(index / 10) % 5;
  const type = seed % 10;
  const vocab = {
    foundation: [
      ['small', 'little', 'large'], ['quick', 'fast', 'slow'], ['happy', 'glad', 'sad'], ['begin', 'start', 'finish'], ['quiet', 'still', 'noisy'],
      ['bright', 'shiny', 'dark'], ['neat', 'tidy', 'messy'], ['kind', 'helpful', 'unkind'], ['safe', 'secure', 'dangerous'], ['simple', 'easy', 'hard'],
    ],
    intermediate: [
      ['rapid', 'swift', 'sluggish'], ['ancient', 'old', 'modern'], ['assist', 'help', 'hinder'], ['enormous', 'huge', 'tiny'], ['accurate', 'correct', 'mistaken'],
      ['cheerful', 'merry', 'gloomy'], ['observe', 'notice', 'ignore'], ['fragile', 'delicate', 'sturdy'], ['purchase', 'buy', 'sell'], ['distant', 'far', 'near'],
    ],
    advanced: [
      ['reluctant', 'unwilling', 'eager'], ['abundant', 'plentiful', 'scarce'], ['precise', 'exact', 'vague'], ['vital', 'essential', 'trivial'], ['diminish', 'decrease', 'expand'],
      ['benevolent', 'kind', 'cruel'], ['resilient', 'adaptable', 'fragile'], ['ambiguous', 'unclear', 'obvious'], ['conventional', 'customary', 'unusual'], ['innovative', 'original', 'outdated'],
    ],
  }[level];
  const word = vocab[(variant + difficulty - 1) % vocab.length];

  if (type === 0) return choiceQuestion(`Choose a synonym for “${word[0]}”.`, word[1], [word[2], vocab[(variant + 3) % vocab.length][1]], seed, 'English', difficulty);
  if (type === 1) return choiceQuestion(`Choose the opposite of “${word[0]}”.`, word[2], [word[1], vocab[(variant + 4) % vocab.length][2]], seed, 'English', difficulty);

  const spelling = {
    foundation: [
      ['friend', 'freind', 'frend'], ['school', 'scool', 'shcool'], ['because', 'becaus', 'beacause'], ['animal', 'animel', 'anmial'], ['people', 'peple', 'poeple'],
      ['little', 'littel', 'litle'], ['morning', 'mornig', 'mornen'], ['garden', 'gardin', 'gardan'], ['orange', 'orenge', 'ornage'], ['family', 'famly', 'familey'],
    ],
    intermediate: [
      ['different', 'diffrent', 'differant'], ['favorite', 'favouritee', 'favorit'], ['remember', 'remmember', 'remeber'], ['separate', 'seperate', 'separite'], ['necessary', 'neccessary', 'necesary'],
      ['library', 'libary', 'librery'], ['calendar', 'calender', 'calandar'], ['business', 'buisness', 'busines'], ['knowledge', 'knowlege', 'knowladge'], ['straight', 'strait', 'straighte'],
    ],
    advanced: [
      ['accommodate', 'accomodate', 'acommodate'], ['privilege', 'priviledge', 'privelege'], ['conscience', 'concience', 'consciense'], ['entrepreneur', 'entreprenuer', 'entrepreneaur'], ['perseverance', 'perseverence', 'perserverance'],
      ['independent', 'independant', 'indepedent'], ['occurrence', 'occurence', 'ocurrance'], ['questionnaire', 'questionaire', 'questionnairre'], ['maintenance', 'maintenence', 'maintainance'], ['recommend', 'reccomend', 'recomend'],
    ],
  }[level][(variant + difficulty - 1) % 10];
  if (type === 2) return choiceQuestion('Choose the correctly spelled word.', spelling[0], [spelling[1], spelling[2]], seed, 'English', difficulty);

  const grammar: Array<[string, string, string[]]> = [
    ['The young bird ___ every morning.', 'sings', ['sing', 'singing']],
    ['The children ___ their books to class.', 'bring', ['brings', 'bringing']],
    ['My brother ___ his homework after dinner.', 'finishes', ['finish', 'finishing']],
    ['The players ___ ready for the match.', 'are', ['is', 'be']],
    ['Each of the answers ___ a clear explanation.', 'has', ['have', 'having']],
    ['The team ___ practising before the final.', 'was', ['were', 'are']],
    ['Neither of the routes ___ safe after dark.', 'is', ['are', 'were']],
    ['The scientist, along with her assistants, ___ the results.', 'records', ['record', 'recording']],
    ['If she ___ more time, she would revise again.', 'had', ['has', 'have']],
    ['The reports ___ by the committee yesterday.', 'were reviewed', ['reviewed were', 'was review']],
  ];
  if (type === 3) {
    const row = grammar[(variant + difficulty - 1) % grammar.length];
    return choiceQuestion(row[0], row[1], row[2], seed, 'English', difficulty);
  }

  const verbs = [
    ['go', 'went', 'goed'], ['teach', 'taught', 'teached'], ['write', 'wrote', 'writed'], ['choose', 'chose', 'choosed'], ['take', 'took', 'taked'],
    ['begin', 'began', 'beginned'], ['bring', 'brought', 'bringed'], ['speak', 'spoke', 'speaked'], ['drive', 'drove', 'drived'], ['rise', 'rose', 'rised'],
  ][(variant + difficulty - 1) % 10];
  if (type === 4) return choiceQuestion(`Choose the past tense of “${verbs[0]}”.`, verbs[1], [verbs[2], `${verbs[0]}ing`], seed, 'English', difficulty);

  const plurals = [
    ['child', 'children', 'childs'], ['leaf', 'leaves', 'leafs'], ['city', 'cities', 'citys'], ['mouse', 'mice', 'mouses'], ['tooth', 'teeth', 'tooths'],
    ['person', 'people', 'persons'], ['knife', 'knives', 'knifes'], ['woman', 'women', 'womans'], ['analysis', 'analyses', 'analysises'], ['criterion', 'criteria', 'criterions'],
  ][(variant + difficulty - 1) % 10];
  if (type === 5) return choiceQuestion(`What is the plural form of “${plurals[0]}”?`, plurals[1], [plurals[2], `${plurals[0]}es`], seed, 'English', difficulty);

  const wordClasses: Array<[string, string, string[]]> = [
    ['The cheerful puppy wagged its tail.', 'cheerful', ['puppy', 'wagged']],
    ['A bright lantern lit the path.', 'bright', ['lantern', 'path']],
    ['The runner moved swiftly.', 'swiftly', ['runner', 'moved']],
    ['They carefully measured the length.', 'carefully', ['measured', 'length']],
    ['The curious student asked a question.', 'curious', ['student', 'asked']],
    ['The river flowed peacefully.', 'peacefully', ['river', 'flowed']],
    ['A generous neighbour shared some food.', 'generous', ['neighbour', 'shared']],
    ['The audience listened attentively.', 'attentively', ['audience', 'listened']],
    ['The proposal was remarkably practical.', 'practical', ['proposal', 'remarkably']],
    ['The evidence clearly supports the claim.', 'clearly', ['evidence', 'supports']],
  ];
  const wordClass = wordClasses[(variant + difficulty - 1) % 10];
  if (type === 6) return choiceQuestion(`Which word is the adjective or adverb in “${wordClass[0]}”?`, wordClass[1], wordClass[2], seed, 'English', difficulty);

  const punctuation: Array<[string, string, string[]]> = [
    ['Choose the correctly punctuated sentence.', '“Come here,” said Mira.', ['“Come here” said Mira.', 'Come here,” said Mira.']],
    ['Which sentence uses a question mark correctly?', 'Where did you put the keys?', ['Where did you put the keys.', 'Where did you put the keys!']],
    ['Choose the correctly punctuated sentence.', 'We packed apples, bread, and water.', ['We packed apples bread and water.', 'We packed, apples bread, and water.']],
    ['Which sentence uses the apostrophe correctly?', 'The bird spread its wings.', ['The bird spread it’s wings.', 'The bird spread its’ wings.']],
    ['Choose the correctly punctuated sentence.', '“I will help,” he replied.', ['“I will help” he replied.', 'I will help,” he replied.']],
    ['Which sentence is correctly capitalized?', 'On Monday, we visited the museum.', ['On monday, we visited the museum.', 'On Monday, we visited the Museum.']],
    ['Choose the sentence with correct punctuation.', 'Although it rained, the match continued.', ['Although it rained the match, continued.', 'Although, it rained the match continued.']],
    ['Which sentence uses a colon correctly?', 'Bring these items: a pencil, a ruler, and paper.', ['Bring these items, a pencil: a ruler and paper.', 'Bring these items a pencil; a ruler; and paper:']],
    ['Choose the sentence with correct punctuation.', '“Are you ready?” asked the coach.', ['“Are you ready”? asked the coach.', 'Are you ready?” asked the coach.']],
    ['Which sentence correctly uses a semicolon?', 'The sky was dark; a storm was approaching.', ['The sky was dark,; a storm was approaching.', 'The sky; was dark, a storm was approaching.']],
  ];
  const punctuationQuestion = punctuation[(variant + difficulty - 1) % 10];
  if (type === 7) return choiceQuestion(punctuationQuestion[0], punctuationQuestion[1], punctuationQuestion[2], seed, 'English', difficulty);

  const prepositions: Array<[string, string, string[]]> = [
    ['The cup is ___ the table.', 'on', ['under', 'between']],
    ['The rabbit hid ___ the bush.', 'behind', ['across', 'during']],
    ['We walked ___ the bridge to reach the park.', 'across', ['among', 'during']],
    ['The keys are ___ the two books.', 'between', ['through', 'above']],
    ['She has lived here ___ 2020.', 'since', ['for', 'during']],
    ['The train travelled ___ the tunnel.', 'through', ['among', 'beside']],
    ['He divided the prize ___ the four winners.', 'among', ['between', 'across']],
    ['The meeting starts ___ noon.', 'at', ['on', 'into']],
    ['The village lies ___ the mountain and the river.', 'between', ['among', 'through']],
    ['The report was completed ___ the deadline.', 'before', ['during', 'beside']],
  ];
  const prepositionQuestion = prepositions[(variant + difficulty - 1) % 10];
  if (type === 8) return choiceQuestion(prepositionQuestion[0], prepositionQuestion[1], prepositionQuestion[2], seed, 'English', difficulty);

  const comprehension: Array<[string, string, string[]]> = [
    ['“Lena packed a light jacket because the evening forecast was cool.” Why did Lena pack a jacket?', 'She expected cooler weather.', ['She was going swimming.', 'She wanted to carry a book.']],
    ['“The path was slippery after the overnight rain.” What made the path slippery?', 'Rain', ['Strong sunlight', 'Dry leaves']],
    ['“Amir checked the map twice before choosing a route.” What was Amir trying to do?', 'Choose a route carefully.', ['Draw a new map.', 'Measure the weather.']],
    ['“The seedling leaned toward the bright window.” What was the seedling responding to?', 'Light', ['Sound', 'Cold metal']],
    ['“Nora saved a little money each week until she could buy a telescope.” What helped Nora buy it?', 'Saving regularly.', ['Borrowing a map.', 'Buying it immediately.']],
    ['“The stream became shallow during the dry season.” What happened to the stream?', 'Its water level became lower.', ['It became much wider.', 'It froze solid.']],
    ['“The editor removed repeated sentences to make the article clearer.” What did the editor improve?', 'Clarity', ['The article’s length only.', 'The paper’s colour.']],
    ['“Although the first trial failed, the team adjusted the method and tested it again.” What did the team demonstrate?', 'Persistence', ['Carelessness', 'Impatience']],
    ['“The witness gave a precise account with dates and measurements.” What does precise mean here?', 'Accurate and exact.', ['Unclear and uncertain.', 'Brief but unrelated.']],
    ['“The proposal was postponed pending further evidence.” Why was it postponed?', 'More evidence was needed.', ['The evidence was already conclusive.', 'The proposal had been approved.']],
  ];
  const comprehensionQuestion = comprehension[(variant + difficulty - 1) % 10];
  return choiceQuestion(comprehensionQuestion[0], comprehensionQuestion[1], comprehensionQuestion[2], seed, 'English', difficulty);
}

type ScienceFact = [string, string, string, string];

const scienceFacts: Record<QuizLevel, ScienceFact[]> = {
  foundation: [
    ['Which part of a plant takes in water from the soil?', 'Roots', 'Leaves', 'Flowers'],
    ['Which part of a plant usually makes seeds?', 'Flower', 'Root', 'Stem'],
    ['What do green leaves need from sunlight to make food?', 'Light energy', 'Sound', 'Plastic'],
    ['Which animal is a mammal?', 'Dolphin', 'Frog', 'Ant'],
    ['Which animal is most likely to live in a pond?', 'Frog', 'Camel', 'Polar bear'],
    ['What do fish use to take oxygen from water?', 'Gills', 'Wings', 'Fur'],
    ['Which body part helps you hear?', 'Ears', 'Elbows', 'Knees'],
    ['Which organ pumps blood around the body?', 'Heart', 'Stomach', 'Lungs'],
    ['What do humans breathe in to live?', 'Oxygen', 'Smoke', 'Sand'],
    ['Which material is attracted to a magnet?', 'Iron', 'Wood', 'Paper'],
    ['What happens to ice when it gets warm?', 'It melts', 'It grows roots', 'It turns into soil'],
    ['Which one is a liquid at room temperature?', 'Water', 'A stone', 'A pencil'],
    ['Which is a natural source of light?', 'The Sun', 'A book', 'A mirror'],
    ['What should you wear to stay dry in rain?', 'A raincoat', 'A scarf', 'Sandals'],
    ['Which season is usually the coldest?', 'Winter', 'Summer', 'Spring'],
    ['Which planet do we live on?', 'Earth', 'Mars', 'Jupiter'],
    ['What can you see in the sky during the day?', 'The Sun', 'A candle', 'A torch'],
    ['Which action helps keep a habitat clean?', 'Put litter in a bin', 'Leave rubbish by a stream', 'Break young plants'],
    ['What does a simple shadow need?', 'An object blocking light', 'A sound source', 'A glass of water'],
    ['Which tool can help measure temperature?', 'Thermometer', 'Ruler', 'Compass'],
    ['Which food helps build strong bones?', 'Milk', 'Candy', 'Soda'],
    ['Which sense helps you notice a flower’s smell?', 'Smell', 'Hearing', 'Touch'],
    ['What do bees collect from flowers?', 'Nectar', 'Pebbles', 'Leaves'],
    ['Which object is usually transparent?', 'Clear glass', 'A brick', 'A wooden board'],
    ['What is the safest way to look at the Sun?', 'Use a proper solar viewer', 'Look directly at it', 'Use ordinary sunglasses only'],
  ],
  intermediate: [
    ['Which plant tissue carries water from roots toward leaves?', 'Xylem', 'Petal', 'Pollen'],
    ['What is the main role of chlorophyll?', 'Absorb light for photosynthesis', 'Store sound', 'Pump blood'],
    ['Which gas do plants absorb during photosynthesis?', 'Carbon dioxide', 'Oxygen', 'Helium'],
    ['Which animal is an invertebrate?', 'Earthworm', 'Lizard', 'Sparrow'],
    ['Why do many birds have hollow bones?', 'They help reduce body weight for flight', 'They store liquid water', 'They make feathers grow'],
    ['Which feature helps a camel survive in a dry habitat?', 'It can conserve water', 'It breathes through gills', 'It has no need for food'],
    ['Where does most digestion and nutrient absorption take place?', 'Small intestine', 'Windpipe', 'Kidney'],
    ['Which blood cells help carry oxygen?', 'Red blood cells', 'Platelets', 'White blood cells only'],
    ['Which organ system moves oxygen into the blood?', 'Respiratory system', 'Skeletal system', 'Digestive system'],
    ['Which change is a chemical change?', 'Iron rusting', 'Ice melting', 'Water evaporating'],
    ['What is the change from liquid water to water vapour called?', 'Evaporation', 'Freezing', 'Condensation'],
    ['Which method separates sand from water?', 'Filtration', 'Magnetism', 'Freezing only'],
    ['Which force opposes motion between touching surfaces?', 'Friction', 'Gravity', 'Buoyancy'],
    ['What type of energy is stored in a stretched elastic band?', 'Elastic potential energy', 'Sound energy', 'Light energy'],
    ['Which material is a good electrical conductor?', 'Copper', 'Rubber', 'Dry wood'],
    ['What causes day and night on Earth?', 'Earth rotates on its axis', 'The Moon orbits Earth', 'Clouds move across the sky'],
    ['Which instrument measures air pressure?', 'Barometer', 'Thermometer', 'Stopwatch'],
    ['What is the role of decomposers in an ecosystem?', 'Break down dead matter and recycle nutrients', 'Make sunlight', 'Stop all plant growth'],
    ['In a food chain, where does the energy originally come from?', 'The Sun', 'The soil alone', 'The Moon'],
    ['Why should a fair test change only one variable at a time?', 'To identify what caused the result', 'To make every result different', 'To avoid recording data'],
    ['Which nutrient is the body’s main quick energy source?', 'Carbohydrate', 'Mineral', 'Water'],
    ['What is the function of the skeleton?', 'Support and protect the body', 'Digest all food', 'Carry air into the lungs'],
    ['Which object will usually float in fresh water?', 'A piece of dry wood', 'A steel nail', 'A solid glass marble'],
    ['What does a thermometer measure?', 'Temperature', 'Mass', 'Distance'],
    ['Which observation is quantitative?', 'The liquid is 25 mL', 'The liquid looks bright', 'The liquid smells sweet'],
  ],
  advanced: [
    ['Which organelle converts light energy into chemical energy in plant cells?', 'Chloroplast', 'Mitochondrion', 'Ribosome'],
    ['What is the main function of stomata in a leaf?', 'Allow gas exchange', 'Absorb minerals from soil', 'Anchor the plant'],
    ['Which process releases energy from glucose in cells?', 'Cellular respiration', 'Transpiration', 'Pollination'],
    ['Which relationship benefits both organisms?', 'Mutualism', 'Parasitism', 'Competition'],
    ['Why can a population grow rapidly when resources are unlimited?', 'Births exceed deaths', 'All organisms stop reproducing', 'Predators increase without limit'],
    ['What is an adaptation?', 'An inherited feature that improves survival or reproduction', 'A temporary change in mood', 'A change made to a measuring tool'],
    ['Which blood vessel carries blood away from the heart?', 'Artery', 'Vein', 'Capillary only'],
    ['What is the functional filtering unit of a kidney called?', 'Nephron', 'Neuron', 'Alveolus'],
    ['Which molecule carries hereditary information in most organisms?', 'DNA', 'Starch', 'Haemoglobin'],
    ['Which statement describes a physical change?', 'The substance keeps its chemical identity', 'A new element always forms', 'Atoms disappear'],
    ['Why does increasing temperature usually speed up evaporation?', 'More particles have enough energy to escape', 'The liquid gains mass', 'Gravity becomes zero'],
    ['Which method best separates dissolved salt from seawater?', 'Evaporation followed by crystallization', 'Sieving', 'Using a magnet'],
    ['If the net force on an object is zero, what happens to its motion?', 'It stays at rest or continues at constant velocity', 'It must speed up', 'It must turn instantly'],
    ['What happens to current in a simple series circuit if another bulb is added?', 'Current usually decreases', 'Current becomes infinite', 'The battery changes into a conductor'],
    ['Which energy transfer occurs in a solar panel?', 'Light energy to electrical energy', 'Sound energy to chemical energy', 'Thermal energy to nuclear energy'],
    ['What causes the seasons on Earth?', 'Earth’s axial tilt as it orbits the Sun', 'Daily changes in cloud cover', 'The Moon blocking sunlight each month'],
    ['Why do coastal areas often have smaller daily temperature changes?', 'Water heats and cools more slowly than land', 'Salt removes all heat', 'The tides stop sunlight'],
    ['What is biodiversity?', 'The variety of living organisms in an area', 'The number of rocks in a sample', 'The amount of rain in one day'],
    ['Why does energy decrease at each trophic level?', 'Organisms use energy for life processes and lose some as heat', 'Energy is created by consumers', 'Producers consume every organism'],
    ['Why repeat an experiment several times?', 'To check reliability and reduce the effect of random error', 'To guarantee the expected result', 'To change several variables at once'],
    ['Which structure controls what enters and leaves most cells?', 'Cell membrane', 'Nucleus only', 'Cell wall only'],
    ['What is the role of antibodies?', 'Recognize and help neutralize specific pathogens', 'Carry oxygen to muscles', 'Digest starch in the stomach'],
    ['Why does a metal spoon feel colder than a wooden spoon at the same room temperature?', 'Metal transfers heat from your hand faster', 'Wood has a lower temperature', 'Metal contains ice'],
    ['What does a control group help a scientist do?', 'Compare results when the tested factor is absent', 'Avoid measuring outcomes', 'Change the hypothesis after each trial'],
    ['Which measurement is most appropriate for the mass of a small object?', 'Grams', 'Litres', 'Degrees Celsius'],
  ],
};

function scienceQuestion(index: number, total: number, level: QuizLevel, seedOffset = 0): OlympiadQuestion {
  const difficulty = difficultyAt(index, total);
  const seed = index + seedOffset;
  const bank = scienceFacts[level];
  const difficultyBandSize = Math.ceil(bank.length / 5);
  const difficultyBandStart = (difficulty - 1) * difficultyBandSize;
  const difficultyBand = bank.slice(difficultyBandStart, difficultyBandStart + difficultyBandSize);
  const fact = difficultyBand[(seed * 7) % difficultyBand.length];
  const prompt = seed < 25
    ? fact[0]
    : `Apply the same science idea: ${fact[0]}`;
  return choiceQuestion(prompt, fact[1], [fact[2], fact[3]], seed, 'Science', difficulty);
}

function subjectQuestion(
  subject: OlympiadSubject,
  index: number,
  total: number,
  level: QuizLevel,
  seedOffset = 0
): OlympiadQuestion {
  if (subject === 'Maths') return mathQuestion(index, total, level, 'Maths', seedOffset);
  if (subject === 'English') return englishQuestion(index, total, level, seedOffset);
  return scienceQuestion(index, total, level, seedOffset);
}

export function getQuizLevel(grade: string): QuizLevel {
  const numericGrade = Number(grade);
  if (numericGrade <= 3) return 'foundation';
  if (numericGrade <= 6) return 'intermediate';
  return 'advanced';
}

export function buildEligibilityQuestions(level: QuizLevel): OlympiadQuestion[] {
  const total = 25;
  const mental = Array.from({ length: 9 }, (_, index) =>
    mathQuestion(index, total, level, 'Mental Maths', 3));
  const simple = Array.from({ length: 8 }, (_, index) =>
    mathQuestion(index + 9, total, level, 'Simple Maths', 19));
  const aptitude = Array.from({ length: 8 }, (_, index) => {
    const questionIndex = index + 17;
    return aptitudeQuestion(questionIndex, level, difficultyAt(questionIndex, total));
  });
  return [...mental, ...simple, ...aptitude];
}

export function buildOlympiadQuestions(level: QuizLevel, subject: OlympiadSubject): OlympiadQuestion[] {
  return Array.from({ length: 50 }, (_, index) => subjectQuestion(subject, index, 50, level));
}

export function buildSelfAssessmentQuestions(level: QuizLevel): OlympiadQuestion[] {
  return subjects.flatMap((subject, subjectIndex) =>
    Array.from({ length: 20 }, (_, index) =>
      subjectQuestion(subject, index, 20, level, (subjectIndex + 1) * 17)));
}
