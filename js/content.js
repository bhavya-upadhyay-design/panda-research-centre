/* All of Professor Owl's words for the newer pages live here.
   Change anything between the quotes and refresh. Nothing else needs touching. */
window.CONTENT = {

  owlQuips: [
    'Careful. These are prescription.',
    'I am working.',
    'Yes, the scarf is standard field equipment.',
    'You are meant to be poking the panda.',
  ],

  plateCaptions: ['round and remarkable', 'he has noticed us', 'please do not feed the specimen', 'the specimen has been fed'],

  // hours run 0–24 and must join up. pose: loaf, burrito, awake, eating, thinking, held
  day: {
    title: 'What does the panda do all day?',
    teaser: 'I followed him for 24 hours. He slept through most of my research.',
    intro: 'Drag along the day to see what I saw. I have checked the numbers twice, because I did not believe them either.',
    hours: [
      { from: 0,    to: 9,    pose: 'loaf',     name: 'Asleep',                note: 'No movement for nine hours. I checked he was breathing. He was, loudly.' },
      { from: 9,    to: 10.5, pose: 'awake',    name: 'Awake, technically',    note: 'His eyes are open. Nobody is home yet.' },
      { from: 10.5, to: 12,   pose: 'eating',   name: 'Breakfast',             note: 'The first of several.' },
      { from: 12,   to: 15,   pose: 'thinking', name: 'Thinking about food',   note: 'He calls this “planning”.' },
      { from: 15,   to: 17,   pose: 'burrito',  name: 'Nap',                   note: 'To recover from the planning.' },
      { from: 17,   to: 20,   pose: 'eating',   name: 'Eating, professionally', note: 'The most focused I have ever seen him.' },
      { from: 20,   to: 23,   pose: 'held',     name: 'Being held',            note: 'I am calling this data collection.' },
      { from: 23,   to: 24,   pose: 'loaf',     name: 'Asleep again',          note: 'A full day. He has earned it, somehow.' },
    ],
    finding: 'He is busy for about four hours a day, and all of them involve chewing.',
  },

  eats: {
    title: 'What does my panda eat?',
    teaser: 'Textbooks say bamboo. The textbooks have not met him.',
    intro: 'Six foods were placed in front of the subject. Pick one and offer it to him.',
    start: 'He is ready. He has been ready for some time.',
    foods: [
      { art: 'biryani',  name: 'Chicken biryani', love: 5, note: 'He went quiet for eleven minutes. I have never known peace like it.' },
      { art: 'shawarma', name: 'Shawarma',        love: 5, note: 'He offered me a bite, then held on to it very tightly.' },
      { art: 'gulab',    name: 'Gulab jamun',     love: 5, note: 'Round, soft and sweet. He may be eating a relative.' },
      { art: 'mutton',   name: 'Mutton',          love: 5, note: 'The bone was returned to me spotless, as evidence.' },
      { art: 'cake',     name: 'Cake',            love: 4, note: 'He asked for a small slice. We define small differently.' },
      { art: 'cheeks',   name: 'Owl’s cheeks',    love: 6, note: 'Not technically food. I have explained this. He came back for seconds.' },
    ],
    finding: 'His favourite food is my cheeks. Biryani came a very close second.',
  },

  sleeps: {
    title: 'How does he sleep?',
    teaser: 'Four positions identified. None leave much room for me.',
    intro: 'Every position below was observed in the wild, which is to say, on my half of the sofa.',
    positions: [
      { art: 'loaf',     name: 'The loaf',     room: 40, note: 'Paws tucked, cheeks deployed. The factory setting.' },
      { art: 'starfish', name: 'The starfish', room: 4,  note: 'He fell asleep at one end of the sofa and woke up on all of it.' },
      { art: 'burrito',  name: 'The burrito',  room: 35, note: 'There was one blanket. There is still one blanket, but it is his now.' },
      { art: 'koala',    name: 'The koala',    room: 0,  note: 'Wrong animal, excellent technique. Some evenings the pillow is me.' },
    ],
    finding: 'I now sit on the floor and would not change a thing.',
  },

  sounds: {
    title: 'What noises does he make?',
    teaser: 'A complete dictionary of squeaks, with translations.',
    intro: 'He does speak, but the squeaks are more honest. Turn your sound on.',
    calls: [
      { id: 'squeak', name: 'The hungry squeak',  means: '“I could eat.” He could always eat.' },
      { id: 'hum',    name: 'The happy hum',      means: 'The food has arrived.' },
      { id: 'huff',   name: 'The betrayed huff',  means: 'I took one bite of his.' },
      { id: 'snore',  name: 'The tiny snore',     means: '“I am still watching the film.”' },
    ],
    finding: 'I can tell all four apart from another room. This is called expertise.',
  },

  hugs: {
    title: 'How do you hug a panda?',
    teaser: 'The safe procedure, tested daily. Sometimes hourly.',
    intro: 'Press and hold the button. Do not let go early. He takes it personally.',
    stages: [
      { at: 0,   note: 'Approach slowly. Bring a biscuit.' },
      { at: 20,  note: 'Contact. The subject is very soft.' },
      { at: 45,  note: 'He is leaning. This is a good sign.' },
      { at: 70,  note: 'Letting go is no longer part of the study.' },
      { at: 100, note: 'Hug complete. Please repeat until spring.' },
    ],
    early: 'You let go. He is looking at you.',
    finding: 'No safe upper limit has been found. The research continues.',
  },

  // Each case is four panels and one observation.
  // cast: owl, panda, loaf, burrito. Owl eyes: open, flat, sleep. Panda eyes: open, closed, happy; mouth: smile, open, chew, o. holding: any snack drawing.
  comics: [
    { title: 'The serious talk', panels: [
      { say: 'We need to talk.',        cast: [{ who: 'owl', eyes: 'flat' }] },
      { say: 'Is this about the cake?', cast: [{ who: 'panda', eyes: 'open', mouth: 'o' }] },
      { say: 'What cake?',              cast: [{ who: 'owl', eyes: 'open' }] },
      { say: 'What talk?',              cast: [{ who: 'panda', eyes: 'happy', mouth: 'chew', holding: 'cake' }] },
    ], observation: 'The subject confesses instantly, and always to the wrong crime.' },
    { title: 'The diet', panels: [
      { say: 'I am starting a diet.',   cast: [{ who: 'panda', eyes: 'happy', mouth: 'smile' }] },
      { say: 'Wonderful. When?',        cast: [{ who: 'owl', eyes: 'open' }] },
      { say: 'After this.',             cast: [{ who: 'panda', eyes: 'happy', mouth: 'chew', holding: 'shawarma' }] },
      { say: 'This is your third “this”.', cast: [{ who: 'owl', eyes: 'flat' }] },
    ], observation: 'The diet begins on Monday. He will not say which Monday.' },
    { title: 'Five more minutes', panels: [
      { say: 'Time to get up.',         cast: [{ who: 'owl', eyes: 'open' }] },
      { say: 'Five more minutes.',      cast: [{ who: 'loaf' }] },
      { say: 'You said that yesterday.', cast: [{ who: 'owl', eyes: 'flat' }] },
      { say: 'Fine. Five.',             cast: [{ who: 'burrito' }, { who: 'owl', eyes: 'sleep' }], from: 'right' },
    ], observation: 'One panda minute lasts about an hour. The blanket is very warm.' },
  ],
};
