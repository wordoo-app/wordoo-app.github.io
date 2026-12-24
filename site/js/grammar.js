// Grammar rules that come with the app, so they open at once and work offline.
export const GRAMMAR_TOPICS = ['Small words', 'Tenses', 'Helping words', 'Easy to mix up', 'Sentences'];

// "also" holds other names people may search for.
const rule = (topic, text, summary, parts, wrong, right, also = '') =>
  ({ topic, text, also, result: { summary, parts: parts.map(([title, punjabi, example]) => ({ title, punjabi, example })), wrong, right } });

export const RULES = [
  rule('Small words', 'since / for', 'ਕਦੋਂ ਤੋਂ ਜਾਂ ਕਿੰਨੇ ਸਮੇਂ ਤੋਂ', [['since', 'ਕਦੋਂ ਤੋਂ (ਸ਼ੁਰੂ ਹੋਣ ਦਾ ਸਮਾਂ)', 'I’ve lived here since 2020.'], ['for', 'ਕਿੰਨੇ ਸਮੇਂ ਤੋਂ (ਕੁੱਲ ਸਮਾਂ)', 'I’ve lived here for six years.']], 'I’m here since two years.', 'I’ve been here for two years.'),
  rule('Small words', 'at / on / in (time)', 'ਸਮਾਂ, ਦਿਨ ਅਤੇ ਮਹੀਨਾ ਦੱਸਣ ਲਈ', [['at', 'ਘੜੀ ਦਾ ਸਮਾਂ', 'Meet me at five.'], ['on', 'ਦਿਨ ਜਾਂ ਤਾਰੀਖ਼', 'I’m off on Monday.'], ['in', 'ਮਹੀਨਾ, ਸਾਲ ਜਾਂ ਰੁੱਤ', 'We moved in May.']], 'See you in Monday.', 'See you on Monday.', 'prepositions of time'),
  rule('Small words', 'at / on / in (place)', 'ਥਾਂ ਦੱਸਣ ਲਈ', [['at', 'ਕਿਸੇ ਖ਼ਾਸ ਥਾਂ ’ਤੇ', 'I’m at the bus stop.'], ['on', 'ਕਿਸੇ ਚੀਜ਼ ਦੇ ਉੱਤੇ', 'It’s on the table.'], ['in', 'ਕਿਸੇ ਚੀਜ਼ ਦੇ ਅੰਦਰ', 'She’s in the car.']], 'He’s in the bus.', 'He’s on the bus.', 'prepositions of place'),
  rule('Small words', 'a / an', 'ਕੋਈ ਇੱਕ ਚੀਜ਼ ਦੱਸਣ ਲਈ', [['a', 'ਜਦੋਂ ਅਗਲਾ ਸ਼ਬਦ ਵਿਅੰਜਨ ਦੀ ਆਵਾਜ਼ ਨਾਲ ਸ਼ੁਰੂ ਹੋਵੇ', 'I need a pen.'], ['an', 'ਜਦੋਂ ਅਗਲਾ ਸ਼ਬਦ ਸਵਰ ਦੀ ਆਵਾਜ਼ (a, e, i, o, u) ਨਾਲ ਸ਼ੁਰੂ ਹੋਵੇ', 'I ate an apple.']], 'It took a hour.', 'It took an hour.', 'articles'),
  rule('Small words', 'the', 'ਜਦੋਂ ਦੋਹਾਂ ਨੂੰ ਪਤਾ ਹੋਵੇ ਕਿ ਕਿਹੜੀ ਚੀਜ਼ ਦੀ ਗੱਲ ਹੈ', [['the', 'ਉਹੀ ਖ਼ਾਸ ਚੀਜ਼, ਕੋਈ ਵੀ ਨਹੀਂ', 'Close the door, please.']], 'I’m going to the home.', 'I’m going home.', 'articles'),
  rule('Small words', 'by / until', 'ਕਿਸੇ ਸਮੇਂ ਤੱਕ', [['by', 'ਉਸ ਸਮੇਂ ਤੱਕ ਜਾਂ ਉਸ ਤੋਂ ਪਹਿਲਾਂ', 'Finish it by Friday.'], ['until', 'ਉਸ ਸਮੇਂ ਤੱਕ ਲਗਾਤਾਰ', 'I work until six.']], 'Send it until Monday.', 'Send it by Monday.', 'till'),
  rule('Small words', 'to / for', 'ਵੱਲ ਜਾਂ ਲਈ', [['to', 'ਵੱਲ, ਜਾਂ ਕੁਝ ਕਰਨ ਲਈ', 'I’m going to work.'], ['for', 'ਕਿਸੇ ਦੇ ਲਈ', 'This is for you.']], 'I came for learn English.', 'I came to learn English.'),

  rule('Tenses', 'has been / have been', 'ਪਹਿਲਾਂ ਸ਼ੁਰੂ ਹੋਇਆ, ਹੁਣ ਵੀ ਚੱਲ ਰਿਹਾ ਹੈ', [['has been', 'he, she, it ਨਾਲ', 'She has been sick since Monday.'], ['have been', 'I, you, we, they ਨਾਲ', 'We have been busy all week.']], 'She have been sick.', 'She has been sick.', 'present perfect continuous'),
  rule('Tenses', 'had been', 'ਕਿਸੇ ਪੁਰਾਣੀ ਗੱਲ ਤੋਂ ਵੀ ਪਹਿਲਾਂ', [['had been', 'ਬੀਤੇ ਸਮੇਂ ਵਿੱਚ, ਦੂਜੀ ਗੱਲ ਤੋਂ ਪਹਿਲਾਂ ਚੱਲ ਰਿਹਾ ਸੀ', 'I had been sick before the trip.']], 'I had been there yesterday.', 'I was there yesterday.', 'past perfect continuous'),
  rule('Tenses', 'I work / she works', 'ਰੋਜ਼ ਦੀ ਗੱਲ ਜਾਂ ਆਦਤ', [['work', 'I, you, we, they ਨਾਲ', 'I work every day.'], ['works', 'he, she, it ਨਾਲ s ਲੱਗਦਾ ਹੈ', 'She works at a bank.']], 'He live here.', 'He lives here.', 'simple present tense do does'),
  rule('Tenses', 'am / is / are + -ing', 'ਕੰਮ ਹੁਣੇ ਹੋ ਰਿਹਾ ਹੈ', [['am', 'I ਨਾਲ', 'I am eating lunch.'], ['is', 'he, she, it ਨਾਲ', 'He is sleeping.'], ['are', 'you, we, they ਨਾਲ', 'They are coming.']], 'I am knowing him.', 'I know him.', 'present continuous'),
  rule('Tenses', 'was / were', 'ਸੀ, ਸਨ', [['was', 'I, he, she, it ਨਾਲ', 'I was busy.'], ['were', 'you, we, they ਨਾਲ', 'We were late.']], 'You was late.', 'You were late.', 'past'),
  rule('Tenses', 'was / were + -ing', 'ਉਸ ਵੇਲੇ ਕੰਮ ਚੱਲ ਰਿਹਾ ਸੀ', [['was sleeping', 'ਸੌਂ ਰਿਹਾ ਸੀ / ਰਹੀ ਸੀ', 'I was sleeping when you called.']], 'I was sleep when you called.', 'I was sleeping when you called.', 'past continuous'),
  rule('Tenses', 'called / didn’t call', 'ਕੰਮ ਬੀਤੇ ਸਮੇਂ ਵਿੱਚ ਹੋਇਆ ਜਾਂ ਨਹੀਂ ਹੋਇਆ', [['called', 'ਕੰਮ ਹੋਇਆ', 'I called her yesterday.'], ['didn’t', 'ਕੰਮ ਨਹੀਂ ਹੋਇਆ। ਇਸ ਤੋਂ ਬਾਅਦ ਸਾਦੀ ਕਿਰਿਆ ਆਉਂਦੀ ਹੈ', 'I didn’t call her.']], 'I didn’t went there.', 'I didn’t go there.', 'simple past tense did'),
  rule('Tenses', 'have done / has done', 'ਕੰਮ ਹੋ ਚੁੱਕਾ ਹੈ', [['have finished', 'I, you, we, they ਨਾਲ', 'I have finished my work.'], ['has left', 'he, she, it ਨਾਲ', 'She has left already.']], 'I have seen him yesterday.', 'I saw him yesterday.', 'present perfect'),
  rule('Tenses', 'had done', 'ਦੂਜੀ ਗੱਲ ਤੋਂ ਪਹਿਲਾਂ ਹੋ ਚੁੱਕਾ ਸੀ', [['had left', 'ਪਹਿਲਾਂ ਹੀ ਜਾ ਚੁੱਕੀ ਸੀ', 'The bus had left when I got there.']], 'I had gone there yesterday.', 'I went there yesterday.', 'past perfect'),
  rule('Tenses', 'will / going to', 'ਆਉਣ ਵਾਲੇ ਸਮੇਂ ਦੀ ਗੱਲ', [['will', 'ਹੁਣੇ-ਹੁਣੇ ਕੀਤਾ ਫ਼ੈਸਲਾ ਜਾਂ ਵਾਅਦਾ', 'I will call you tonight.'], ['going to', 'ਪਹਿਲਾਂ ਤੋਂ ਬਣਾਈ ਯੋਜਨਾ', 'I’m going to visit my mom.']], 'I will going tomorrow.', 'I’m going tomorrow.', 'future'),
  rule('Tenses', 'will have done', 'ਉਸ ਸਮੇਂ ਤੱਕ ਹੋ ਚੁੱਕਾ ਹੋਵੇਗਾ', [['will have finished', 'ਖ਼ਤਮ ਕਰ ਚੁੱਕਾ ਹੋਵਾਂਗਾ / ਹੋਵਾਂਗੀ', 'I will have finished by noon.']], 'I will have finish by noon.', 'I will have finished by noon.', 'future perfect'),
  rule('Tenses', 'used to', 'ਪਹਿਲਾਂ ਕਰਦੇ ਸੀ, ਹੁਣ ਨਹੀਂ', [['used to', 'ਪੁਰਾਣੀ ਆਦਤ ਜੋ ਹੁਣ ਨਹੀਂ ਰਹੀ', 'I used to drink tea every day.'], ['I’m used to', 'ਮੈਨੂੰ ਇਸ ਦੀ ਆਦਤ ਹੈ', 'I’m used to the cold.']], 'I use to live there.', 'I used to live there.'),

  rule('Helping words', 'can / could', 'ਸਕਣਾ', [['can', 'ਹੁਣ ਕਰ ਸਕਣਾ', 'I can drive.'], ['could', 'ਪਹਿਲਾਂ ਕਰ ਸਕਣਾ, ਜਾਂ ਨਿਮਰਤਾ ਨਾਲ ਪੁੱਛਣਾ', 'Could you help me?']], 'I can to swim.', 'I can swim.', 'modals'),
  rule('Helping words', 'should / should have', 'ਚਾਹੀਦਾ ਹੈ, ਚਾਹੀਦਾ ਸੀ', [['should', 'ਕਰਨਾ ਚਾਹੀਦਾ ਹੈ (ਸਲਾਹ)', 'You should rest.'], ['should have', 'ਕਰਨਾ ਚਾਹੀਦਾ ਸੀ, ਪਰ ਕੀਤਾ ਨਹੀਂ', 'I should have called you.']], 'You should to go.', 'You should go.', 'modals'),
  rule('Helping words', 'have to / must', 'ਜ਼ਰੂਰੀ ਹੈ', [['have to', 'ਕਰਨਾ ਹੀ ਪੈਣਾ ਹੈ (ਆਮ ਬੋਲਚਾਲ ਵਿੱਚ)', 'I have to go.'], ['must', 'ਪੱਕਾ ਨਿਯਮ, ਜਾਂ ਪੱਕਾ ਅੰਦਾਜ਼ਾ', 'You must be tired.']], 'He have to work.', 'He has to work.', 'modals has to'),
  rule('Helping words', 'would', 'ਨਿਮਰਤਾ ਨਾਲ ਪੁੱਛਣਾ, ਜਾਂ ਕਲਪਨਾ ਦੀ ਗੱਲ', [['would you like', 'ਨਿਮਰਤਾ ਨਾਲ ਪੁੱਛਣਾ', 'Would you like some tea?'], ['I would', 'ਮੈਂ ਕਰਦਾ / ਕਰਦੀ, ਜੇ ਹੋ ਸਕਦਾ', 'I would buy it, but I’m broke.']], 'I would to help you.', 'I would help you.', 'modals'),
  rule('Helping words', 'may / might', 'ਸ਼ਾਇਦ', [['may', 'ਸ਼ਾਇਦ, ਜਾਂ ਇਜਾਜ਼ਤ ਮੰਗਣੀ', 'May I come in?'], ['might', 'ਸ਼ਾਇਦ, ਪੱਕਾ ਨਹੀਂ', 'It might rain today.']], 'He might comes.', 'He might come.', 'modals maybe'),

  rule('Easy to mix up', 'been / gone', 'ਜਾ ਕੇ ਆ ਗਿਆ ਜਾਂ ਅਜੇ ਉੱਥੇ ਹੀ ਹੈ', [['been to', 'ਜਾ ਕੇ ਵਾਪਸ ਆ ਗਿਆ', 'I’ve been to Canada twice.'], ['gone to', 'ਗਿਆ ਹੋਇਆ ਹੈ, ਅਜੇ ਮੁੜਿਆ ਨਹੀਂ', 'He’s gone to the store.']], 'I’ve gone to India two times.', 'I’ve been to India twice.'),
  rule('Easy to mix up', 'much / many', 'ਬਹੁਤ, ਕਿੰਨਾ, ਕਿੰਨੇ', [['much', 'ਜੋ ਗਿਣਿਆ ਨਾ ਜਾਵੇ (ਪਾਣੀ, ਸਮਾਂ, ਪੈਸਾ)', 'I don’t have much time.'], ['many', 'ਜੋ ਗਿਣਿਆ ਜਾਵੇ (ਲੋਕ, ਕਿਤਾਬਾਂ)', 'How many people came?']], 'I don’t have many money.', 'I don’t have much money.', 'countable uncountable'),
  rule('Easy to mix up', 'some / any', 'ਕੁਝ, ਕੋਈ', [['some', 'ਹਾਂ ਵਾਲੇ ਵਾਕ ਵਿੱਚ', 'I bought some milk.'], ['any', 'ਨਾਂਹ ਜਾਂ ਸਵਾਲ ਵਿੱਚ', 'I don’t have any milk.']], 'I don’t have some money.', 'I don’t have any money.'),
  rule('Easy to mix up', 'few / a few', 'ਬਹੁਤ ਘੱਟ ਜਾਂ ਥੋੜ੍ਹੇ ਕੁ', [['few', 'ਬਹੁਤ ਘੱਟ, ਲਗਭਗ ਨਾ ਦੇ ਬਰਾਬਰ', 'Few people know this.'], ['a few', 'ਥੋੜ੍ਹੇ ਕੁ, ਕੁਝ', 'I have a few questions.']], 'I have few minutes, let’s talk.', 'I have a few minutes, let’s talk.', 'little a little'),
  rule('Easy to mix up', 'say / tell', 'ਕਹਿਣਾ ਜਾਂ ਕਿਸੇ ਨੂੰ ਦੱਸਣਾ', [['say', 'ਕੁਝ ਕਹਿਣਾ', 'What did he say?'], ['tell', 'ਕਿਸੇ ਨੂੰ ਦੱਸਣਾ', 'Tell me the truth.']], 'He said me the truth.', 'He told me the truth.', 'said told'),
  rule('Easy to mix up', 'make / do', 'ਬਣਾਉਣਾ ਜਾਂ ਕਰਨਾ', [['make', 'ਕੁਝ ਨਵਾਂ ਬਣਾਉਣਾ', 'I’ll make dinner.'], ['do', 'ਕੋਈ ਕੰਮ ਕਰਨਾ', 'I need to do the dishes.']], 'I did a mistake.', 'I made a mistake.'),
  rule('Easy to mix up', 'too / very', 'ਲੋੜ ਤੋਂ ਵੱਧ ਜਾਂ ਬਹੁਤ', [['too', 'ਲੋੜ ਤੋਂ ਵੱਧ, ਜਿਸ ਨਾਲ ਮੁਸ਼ਕਲ ਹੋਵੇ', 'It’s too hot to walk.'], ['very', 'ਬਹੁਤ', 'She’s very kind.']], 'She’s too beautiful.', 'She’s very beautiful.'),
  rule('Easy to mix up', 'then / than', 'ਫਿਰ ਜਾਂ ਨਾਲੋਂ', [['then', 'ਫਿਰ, ਉਸ ਤੋਂ ਬਾਅਦ', 'Eat first, then rest.'], ['than', 'ਨਾਲੋਂ (ਤੁਲਨਾ)', 'He’s taller than me.']], 'It’s better then before.', 'It’s better than before.'),
  rule('Easy to mix up', 'your / you’re', 'ਤੁਹਾਡਾ ਜਾਂ ਤੁਸੀਂ ਹੋ', [['your', 'ਤੁਹਾਡਾ, ਤੁਹਾਡੀ', 'Is this your phone?'], ['you’re', 'ਤੁਸੀਂ ਹੋ (you are)', 'You’re right.']], 'Your welcome.', 'You’re welcome.', 'its it’s'),
  rule('Easy to mix up', 'good / well', 'ਚੰਗਾ ਜਾਂ ਚੰਗੀ ਤਰ੍ਹਾਂ', [['good', 'ਕੋਈ ਚੀਜ਼ ਜਾਂ ਬੰਦਾ ਚੰਗਾ', 'She’s a good driver.'], ['well', 'ਕੰਮ ਚੰਗੀ ਤਰ੍ਹਾਂ ਕਰਨਾ', 'She drives well.']], 'He speaks English good.', 'He speaks English well.', 'adjective adverb'),

  rule('Sentences', 'if', 'ਜੇ ਇਹ ਹੋਵੇ, ਤਾਂ ਉਹ ਹੋਵੇਗਾ', [['if it rains', 'ਜੋ ਸੱਚਮੁੱਚ ਹੋ ਸਕਦਾ ਹੈ', 'If it rains, I’ll stay home.'], ['if I were', 'ਸਿਰਫ਼ ਕਲਪਨਾ', 'If I were you, I’d say yes.']], 'If it will rain, I’ll stay home.', 'If it rains, I’ll stay home.', 'conditionals'),
  rule('Sentences', 'do you / are you', 'ਸਵਾਲ ਪੁੱਛਣਾ', [['do you', 'ਕੰਮ ਜਾਂ ਆਦਤ ਬਾਰੇ', 'Do you like tea?'], ['are you', 'ਹਾਲ ਜਾਂ ਹੁਣ ਚੱਲ ਰਹੇ ਕੰਮ ਬਾਰੇ', 'Are you tired?']], 'You are going where?', 'Where are you going?', 'questions'),
  rule('Sentences', 'right? / aren’t you?', 'ਹੈ ਨਾ?', [['right', 'ਸਭ ਤੋਂ ਸੌਖਾ, ਹਰ ਥਾਂ ਚੱਲਦਾ ਹੈ', 'You’re coming, right?'], ['aren’t you', 'you are ਵਾਲੇ ਵਾਕ ਨਾਲ', 'You’re tired, aren’t you?']], 'You’re coming, isn’t it?', 'You’re coming, aren’t you?', 'tag questions isn’t it'),
  rule('Sentences', 'older than / the oldest', 'ਤੁਲਨਾ ਕਰਨੀ', [['older than', 'ਦੋ ਵਿੱਚੋਂ, ਦੂਜੇ ਨਾਲੋਂ', 'My car is older than yours.'], ['the oldest', 'ਸਾਰਿਆਂ ਵਿੱਚੋਂ', 'I’m the oldest in my family.']], 'This one is more better.', 'This one is better.', 'comparative superlative er est'),
  rule('Sentences', 'is made / was made', 'ਜਦੋਂ ਕੰਮ ਕਰਨ ਵਾਲਾ ਜ਼ਰੂਰੀ ਨਾ ਹੋਵੇ', [['is made', 'ਬਣਾਇਆ ਜਾਂਦਾ ਹੈ', 'This cheese is made in Italy.'], ['was made', 'ਬਣਾਇਆ ਗਿਆ ਸੀ', 'My phone was made in India.']], 'My phone was stole.', 'My phone was stolen.', 'passive voice'),
  rule('Sentences', 'there is / there are', 'ਕੁਝ ਮੌਜੂਦ ਹੈ', [['there is', 'ਇੱਕ ਚੀਜ਼ ਲਈ', 'There is a park nearby.'], ['there are', 'ਇੱਕ ਤੋਂ ਵੱਧ ਲਈ', 'There are two parks nearby.']], 'There is many people here.', 'There are many people here.'),
];
