// Everyday American words that come with the app, five for each day.
// "oneMeaning" tells the word page to offer a full look-up for the other meanings.
const word = (text, pronunciation, punjabi, meaning, ...examples) =>
  ({ text, result: { pronunciation, meanings: [{ punjabi, meaning, examples }], oneMeaning: true } });

export const WORDS = [
  word('picky', 'ਪਿਕੀ', 'ਨਖ਼ਰੇ ਵਾਲਾ, ਛੇਤੀ ਪਸੰਦ ਨਾ ਕਰਨ ਵਾਲਾ', 'Hard to please', 'My son is picky about food.', 'Don’t be so picky!'),
  word('clumsy', 'ਕਲੱਮਜ਼ੀ', 'ਜਿਸ ਤੋਂ ਚੀਜ਼ਾਂ ਡਿੱਗਦੀਆਂ ਰਹਿਣ', 'Often dropping or hitting things', 'I’m so clumsy. I broke another cup.', 'He’s a little clumsy in the kitchen.'),
  word('hectic', 'ਹੈਕਟਿਕ', 'ਬਹੁਤ ਭੱਜ-ਦੌੜ ਵਾਲਾ', 'Very busy and full of rush', 'It’s been a hectic week.', 'Mornings are hectic at our house.'),
  word('cozy', 'ਕੋਜ਼ੀ', 'ਨਿੱਘਾ ਤੇ ਆਰਾਮ ਵਾਲਾ', 'Warm and comfortable', 'Your living room is so cozy.', 'I stayed cozy under a blanket.'),
  word('bummed', 'ਬੰਮਡ', 'ਉਦਾਸ, ਨਿਰਾਸ਼', 'Sad because something didn’t go well', 'I’m bummed that you can’t come.', 'He was bummed about the game.'),

  word('nosy', 'ਨੋਜ਼ੀ', 'ਦੂਜਿਆਂ ਦੀਆਂ ਗੱਲਾਂ ਵਿੱਚ ਦਖ਼ਲ ਦੇਣ ਵਾਲਾ', 'Too interested in other people’s lives', 'My neighbor is really nosy.', 'I don’t want to be nosy, but are you okay?'),
  word('chill', 'ਚਿੱਲ', 'ਸ਼ਾਂਤ, ਬੇਫ਼ਿਕਰ', 'Relaxed and easy to be with', 'My boss is pretty chill.', 'We had a chill weekend at home.'),
  word('messy', 'ਮੈੱਸੀ', 'ਖਿੱਲਰਿਆ ਹੋਇਆ', 'Not clean or in order', 'Sorry, my car is messy.', 'Your room is so messy!'),
  word('grumpy', 'ਗ੍ਰੰਪੀ', 'ਚਿੜਿਆ ਹੋਇਆ, ਖਿਝਿਆ ਹੋਇਆ', 'In a bad mood', 'I’m grumpy before my morning tea.', 'Why are you so grumpy today?'),
  word('awkward', 'ਔਕਵਰਡ', 'ਅਜੀਬ, ਜਿਸ ਨਾਲ ਝਿਜਕ ਹੋਵੇ', 'Uncomfortable and a little embarrassing', 'There was an awkward silence.', 'That was so awkward!'),

  word('stuffed', 'ਸਟੱਫ਼ਡ', 'ਬਹੁਤ ਰੱਜਿਆ ਹੋਇਆ', 'Very full after eating', 'No more, thanks. I’m stuffed.', 'We were stuffed after dinner.'),
  word('starving', 'ਸਟਾਰਵਿੰਗ', 'ਬਹੁਤ ਭੁੱਖਾ', 'Very hungry', 'I’m starving. Let’s eat!', 'The kids are starving after school.'),
  word('exhausted', 'ਇਗਜ਼ੌਸਟਿਡ', 'ਥੱਕ ਕੇ ਚੂਰ', 'Very, very tired', 'I’m exhausted after that drive.', 'You look exhausted. Get some sleep.'),
  word('drowsy', 'ਡ੍ਰਾਊਜ਼ੀ', 'ਉਂਘਲਾਇਆ, ਨੀਂਦ ਆਉਂਦੀ ਹੋਈ', 'Almost falling asleep', 'This medicine makes me drowsy.', 'I get drowsy after lunch.'),
  word('thrilled', 'ਥ੍ਰਿਲਡ', 'ਬਹੁਤ ਖ਼ੁਸ਼, ਉਤਸ਼ਾਹਿਤ', 'Very happy and excited', 'I’m thrilled about my new job.', 'She was thrilled to see us.'),

  word('annoying', 'ਅਨੌਇੰਗ', 'ਖਿਝਾਉਣ ਵਾਲਾ', 'Making you a little angry', 'That noise is so annoying.', 'My brother can be annoying.'),
  word('sneaky', 'ਸਨੀਕੀ', 'ਚਲਾਕ, ਚੋਰੀ-ਛਿਪੇ ਕੰਮ ਕਰਨ ਵਾਲਾ', 'Doing things in a secret way', 'You took my fries? That’s sneaky!', 'Watch out, he’s sneaky.'),
  word('goofy', 'ਗੂਫ਼ੀ', 'ਮਜ਼ਾਕੀਆ, ਮਸਖ਼ਰਾ', 'Silly in a fun way', 'He has a goofy smile.', 'My dad is so goofy with the kids.'),
  word('stubborn', 'ਸਟੱਬਰਨ', 'ਜ਼ਿੱਦੀ', 'Not willing to change your mind', 'He’s too stubborn to say sorry.', 'Don’t be stubborn. Take the help.'),
  word('generous', 'ਜੈਨਰਸ', 'ਖੁੱਲ੍ਹੇ ਦਿਲ ਵਾਲਾ', 'Happy to give and share', 'That’s very generous of you.', 'My aunt is a generous person.'),

  word('overwhelmed', 'ਓਵਰਵੈਲਮਡ', 'ਬਹੁਤ ਕੁਝ ਇਕੱਠਾ ਹੋਣ ਕਰਕੇ ਘਬਰਾਇਆ ਹੋਇਆ', 'Having too much to deal with', 'I feel overwhelmed at work.', 'Don’t get overwhelmed. Take one step at a time.'),
  word('relieved', 'ਰਿਲੀਵਡ', 'ਸੁਖ ਦਾ ਸਾਹ ਆਇਆ', 'Happy that a worry is over', 'I’m relieved that you’re safe.', 'She was relieved to find her keys.'),
  word('confident', 'ਕੌਨਫ਼ੀਡੈਂਟ', 'ਆਤਮ-ਵਿਸ਼ਵਾਸ ਵਾਲਾ', 'Sure of yourself', 'You sound more confident now.', 'I’m confident we can do it.'),
  word('anxious', 'ਐਂਕਸ਼ਸ', 'ਬੇਚੈਨ, ਫ਼ਿਕਰਮੰਦ', 'Worried and nervous', 'I get anxious before a test.', 'He’s anxious about the results.'),
  word('grateful', 'ਗ੍ਰੇਟਫ਼ੁਲ', 'ਸ਼ੁਕਰਗੁਜ਼ਾਰ', 'Feeling thankful', 'I’m grateful for your help.', 'We’re so grateful to have you here.'),

  word('bossy', 'ਬੌਸੀ', 'ਹੁਕਮ ਚਲਾਉਣ ਵਾਲਾ', 'Always telling others what to do', 'My older sister is bossy.', 'Stop being so bossy!'),
  word('moody', 'ਮੂਡੀ', 'ਜਿਸ ਦਾ ਮੂਡ ਬਦਲਦਾ ਰਹੇ', 'Changing from happy to angry quickly', 'Teenagers can be moody.', 'I’m moody when I don’t sleep.'),
  word('touchy', 'ਟੱਚੀ', 'ਛੇਤੀ ਬੁਰਾ ਮੰਨਣ ਵਾਲਾ', 'Easily hurt or upset', 'He’s touchy about his age.', 'Money is a touchy subject.'),
  word('chatty', 'ਚੈਟੀ', 'ਗੱਲਾਂ ਕਰਨ ਦਾ ਸ਼ੌਕੀਨ', 'Liking to talk a lot', 'Our driver was very chatty.', 'You’re chatty this morning!'),
  word('outgoing', 'ਆਊਟਗੋਇੰਗ', 'ਮਿਲਣਸਾਰ', 'Friendly and happy to meet people', 'She’s more outgoing than I am.', 'You need an outgoing person for sales.'),

  word('handy', 'ਹੈਂਡੀ', 'ਕੰਮ ਆਉਣ ਵਾਲਾ', 'Useful and easy to use', 'This little bag is really handy.', 'Keep a pen handy.'),
  word('sturdy', 'ਸਟਰਡੀ', 'ਮਜ਼ਬੂਤ, ਪੱਕਾ', 'Strong and not easy to break', 'We need a sturdy table.', 'These boots are sturdy.'),
  word('flimsy', 'ਫ਼ਲਿਮਜ਼ੀ', 'ਕਮਜ਼ੋਰ, ਛੇਤੀ ਟੁੱਟਣ ਵਾਲਾ', 'Thin, weak and easy to break', 'This chair feels flimsy.', 'The box was too flimsy.'),
  word('fancy', 'ਫ਼ੈਂਸੀ', 'ਮਹਿੰਗਾ ਤੇ ਸ਼ਾਨਦਾਰ', 'Special, expensive or stylish', 'They took us to a fancy restaurant.', 'It’s nothing fancy, just rice and beans.'),
  word('shabby', 'ਸ਼ੈਬੀ', 'ਪੁਰਾਣਾ ਤੇ ਘਸਿਆ ਹੋਇਆ', 'Old and in bad condition', 'He was wearing a shabby coat.', 'The hotel looked a bit shabby.'),

  word('tricky', 'ਟ੍ਰਿੱਕੀ', 'ਔਖਾ, ਪੇਚੀਦਾ', 'Difficult in a surprising way', 'Parking here is tricky.', 'That’s a tricky question.'),
  word('confusing', 'ਕਨਫ਼ਿਊਜ਼ਿੰਗ', 'ਉਲਝਾਉਣ ਵਾਲਾ', 'Hard to understand', 'This map is confusing.', 'English spelling can be confusing.'),
  word('obvious', 'ਔਬਵੀਅਸ', 'ਸਾਫ਼ ਦਿਸਦਾ', 'Very easy to see or understand', 'The answer is obvious.', 'It’s obvious that he likes you.'),
  word('weird', 'ਵੀਅਰਡ', 'ਅਜੀਬ', 'Strange', 'I had a weird dream last night.', 'The milk smells weird.'),
  word('random', 'ਰੈਂਡਮ', 'ਐਵੇਂ ਹੀ, ਬਿਨਾਂ ਕਿਸੇ ਕਾਰਨ', 'Without a plan or reason', 'Sorry, that’s a random question.', 'Some random guy called me.'),

  word('gross', 'ਗ੍ਰੋਸ', 'ਘਿਣਾਉਣਾ', 'Very unpleasant', 'Ew, that’s gross!', 'The bathroom was gross.'),
  word('greasy', 'ਗ੍ਰੀਸੀ', 'ਤੇਲ ਵਾਲਾ, ਥਿੰਧਾ', 'With too much oil', 'This pizza is too greasy.', 'My hands are greasy.'),
  word('soggy', 'ਸੌਗੀ', 'ਗਿੱਲਾ ਹੋ ਕੇ ਪਿਲਪਿਲਾ ਹੋਇਆ', 'Wet and soft in a bad way', 'The fries got soggy.', 'I hate soggy bread.'),
  word('crispy', 'ਕ੍ਰਿਸਪੀ', 'ਕਰਾਰਾ', 'Hard and nice to bite', 'I like my bacon crispy.', 'These chips are so crispy.'),
  word('bland', 'ਬਲੈਂਡ', 'ਫਿੱਕਾ, ਬੇਸੁਆਦਾ', 'With almost no taste', 'The soup is a little bland.', 'Hospital food is bland.'),

  word('craving', 'ਕ੍ਰੇਵਿੰਗ', 'ਕੁਝ ਖਾਣ ਦੀ ਬਹੁਤ ਇੱਛਾ', 'A strong wish for some food', 'I have a craving for ice cream.', 'I’m craving something sweet.'),
  word('leftovers', 'ਲੈਫ਼ਟਓਵਰਜ਼', 'ਬਚਿਆ ਹੋਇਆ ਖਾਣਾ', 'Food that remains after a meal', 'We had leftovers for lunch.', 'Can I take the leftovers home?'),
  word('grab', 'ਗ੍ਰੈਬ', 'ਛੇਤੀ ਨਾਲ ਲੈ ਲੈਣਾ', 'To get something quickly', 'Let’s grab a coffee.', 'Can you grab my phone?'),
  word('skip', 'ਸਕਿੱਪ', 'ਛੱਡ ਦੇਣਾ, ਨਾ ਕਰਨਾ', 'To not do something you usually do', 'I skipped breakfast today.', 'You can skip this part.'),
  word('splurge', 'ਸਪਲਰਜ', 'ਆਪਣੇ ’ਤੇ ਖੁੱਲ੍ਹ ਕੇ ਖ਼ਰਚ ਕਰਨਾ', 'To spend a lot on something nice', 'We splurged on a nice hotel.', 'It’s your birthday. You can splurge!'),

  word('ditch', 'ਡਿੱਚ', 'ਛੱਡ ਦੇਣਾ, ਖਹਿੜਾ ਛੁਡਾਉਣਾ', 'To leave or stop using something', 'I ditched my old phone.', 'Let’s ditch this party.'),
  word('bail', 'ਬੇਲ', 'ਐਨ ਮੌਕੇ ’ਤੇ ਜਵਾਬ ਦੇ ਦੇਣਾ', 'To leave or cancel at the last moment', 'He bailed on us again.', 'I’m tired. I have to bail.'),
  word('crash', 'ਕ੍ਰੈਸ਼', 'ਥੱਕ ਕੇ ਸੌਂ ਜਾਣਾ', 'To fall asleep because you are very tired', 'I crashed at nine last night.', 'You can crash on our couch.'),
  word('vent', 'ਵੈਂਟ', 'ਦਿਲ ਦੀ ਭੜਾਸ ਕੱਢਣੀ', 'To talk about what makes you angry', 'I just need to vent.', 'She called me to vent about work.'),
  word('procrastinate', 'ਪ੍ਰੋਕ੍ਰੈਸਟੀਨੇਟ', 'ਕੰਮ ਨੂੰ ਟਾਲਦੇ ਰਹਿਣਾ', 'To delay work you should do', 'I always procrastinate on homework.', 'Stop procrastinating and start!'),

  word('rush', 'ਰੱਸ਼', 'ਕਾਹਲੀ ਕਰਨੀ', 'To do something too fast', 'Don’t rush. We have time.', 'I had to rush to work.'),
  word('dodge', 'ਡੌਜ', 'ਬਚ ਕੇ ਨਿਕਲਣਾ, ਟਾਲਣਾ', 'To move away from or avoid something', 'He dodged my question.', 'We dodged the traffic.'),
  word('hassle', 'ਹੈਸਲ', 'ਝੰਜਟ, ਖੇਚਲ', 'Something that takes too much trouble', 'Returning it is such a hassle.', 'It’s not worth the hassle.'),
  word('errand', 'ਐਰੰਡ', 'ਬਾਹਰ ਦਾ ਛੋਟਾ-ਮੋਟਾ ਕੰਮ', 'A short trip to do a small job', 'I have to run an errand.', 'I did a few errands this morning.'),
  word('chore', 'ਚੋਰ', 'ਘਰ ਦਾ ਰੋਜ਼ ਦਾ ਕੰਮ', 'A regular job at home', 'Washing dishes is my least favorite chore.', 'The kids do their chores on Saturday.'),

  word('nap', 'ਨੈਪ', 'ਦਿਨ ਵੇਲੇ ਦੀ ਛੋਟੀ ਨੀਂਦ', 'A short sleep during the day', 'I took a nap after lunch.', 'The baby needs a nap.'),
  word('snooze', 'ਸਨੂਜ਼', 'ਅਲਾਰਮ ਰੋਕ ਕੇ ਥੋੜ੍ਹਾ ਹੋਰ ਸੌਣਾ', 'To stop the alarm and sleep a little more', 'I hit snooze three times.', 'Don’t snooze. Get up!'),
  word('binge', 'ਬਿੰਜ', 'ਇੱਕੋ ਵਾਰ ਬਹੁਤ ਸਾਰਾ ਦੇਖਣਾ ਜਾਂ ਖਾਣਾ', 'To do too much of something at once', 'We binged the whole show.', 'I binge on chips when I’m stressed.'),
  word('scroll', 'ਸਕ੍ਰੋਲ', 'ਫ਼ੋਨ ’ਤੇ ਉੱਪਰ-ਥੱਲੇ ਦੇਖਦੇ ਰਹਿਣਾ', 'To move up or down on a screen', 'I scroll on my phone too much.', 'Scroll down to see the price.'),
  word('doze', 'ਡੋਜ਼', 'ਉਂਘਣਾ', 'To sleep lightly', 'I dozed off during the movie.', 'He was dozing on the couch.'),

  word('budget', 'ਬਜਟ', 'ਖ਼ਰਚ ਦੀ ਹੱਦ', 'A plan for how much to spend', 'What’s your budget?', 'That’s over our budget.'),
  word('bargain', 'ਬਾਰਗਨ', 'ਸਸਤਾ ਸੌਦਾ', 'Something sold at a good price', 'This jacket was a real bargain.', 'She loves finding bargains.'),
  word('afford', 'ਅਫ਼ੋਰਡ', 'ਖ਼ਰਚ ਚੁੱਕ ਸਕਣਾ', 'To have enough money for something', 'I can’t afford a new car.', 'Can we afford this trip?'),
  word('refund', 'ਰੀਫ਼ੰਡ', 'ਪੈਸੇ ਵਾਪਸ', 'Money you get back', 'I’d like a refund, please.', 'They gave me a full refund.'),
  word('broke', 'ਬ੍ਰੋਕ', 'ਜਿਸ ਕੋਲ ਪੈਸੇ ਨਾ ਹੋਣ', 'Having no money', 'I’m broke until Friday.', 'We were broke in college.'),

  word('deadline', 'ਡੈੱਡਲਾਈਨ', 'ਕੰਮ ਪੂਰਾ ਕਰਨ ਦੀ ਆਖ਼ਰੀ ਤਾਰੀਖ਼', 'The last time to finish something', 'The deadline is Monday.', 'I almost missed the deadline.'),
  word('shift', 'ਸ਼ਿਫ਼ਟ', 'ਕੰਮ ਦਾ ਸਮਾਂ', 'The hours you work', 'I have a night shift today.', 'My shift ends at six.'),
  word('commute', 'ਕਮਿਊਟ', 'ਕੰਮ ’ਤੇ ਆਉਣ-ਜਾਣ ਦਾ ਸਫ਼ਰ', 'The trip to and from work', 'My commute takes an hour.', 'I listen to music on my commute.'),
  word('paycheck', 'ਪੇਚੈੱਕ', 'ਤਨਖ਼ਾਹ', 'The money you get from your job', 'I get my paycheck on Friday.', 'Half of my paycheck goes to rent.'),
  word('coworker', 'ਕੋਵਰਕਰ', 'ਨਾਲ ਕੰਮ ਕਰਨ ਵਾਲਾ', 'A person you work with', 'My coworker drove me home.', 'I had lunch with my coworkers.'),

  word('reliable', 'ਰਿਲਾਇਬਲ', 'ਭਰੋਸੇਯੋਗ', 'Someone or something you can trust', 'She’s very reliable.', 'I need a reliable car.'),
  word('lazy', 'ਲੇਜ਼ੀ', 'ਆਲਸੀ', 'Not wanting to work or move', 'I feel so lazy today.', 'We had a lazy Sunday.'),
  word('careless', 'ਕੇਅਰਲੈੱਸ', 'ਲਾਪਰਵਾਹ', 'Not paying attention', 'It was a careless mistake.', 'Don’t be careless with your keys.'),
  word('thoughtful', 'ਥੌਟਫ਼ੁਲ', 'ਦੂਜਿਆਂ ਦਾ ਖ਼ਿਆਲ ਰੱਖਣ ਵਾਲਾ', 'Kind and thinking of others', 'What a thoughtful gift!', 'That was very thoughtful of you.'),
  word('rude', 'ਰੂਡ', 'ਬਦਤਮੀਜ਼, ਰੁੱਖਾ', 'Not polite', 'The waiter was rude to us.', 'I didn’t mean to be rude.'),

  word('shocked', 'ਸ਼ੌਕਡ', 'ਹੈਰਾਨ-ਪਰੇਸ਼ਾਨ', 'Very surprised in a bad way', 'I was shocked by the price.', 'Everyone was shocked at the news.'),
  word('jealous', 'ਜੈਲਸ', 'ਈਰਖਾ ਕਰਨ ਵਾਲਾ', 'Wanting what another person has', 'I’m jealous of your vacation!', 'He gets jealous easily.'),
  word('embarrassed', 'ਇੰਬੈਰਸਡ', 'ਸ਼ਰਮਿੰਦਾ', 'Feeling shy or ashamed', 'I was so embarrassed when I fell.', 'Don’t be embarrassed. It’s okay.'),
  word('curious', 'ਕਿਊਰੀਅਸ', 'ਜਾਣਨ ਦਾ ਇੱਛੁਕ', 'Wanting to know more', 'I’m curious. How did you meet?', 'Kids are curious about everything.'),
  word('homesick', 'ਹੋਮਸਿੱਕ', 'ਘਰ ਦੀ ਯਾਦ ਵਿੱਚ ਉਦਾਸ', 'Sad because you miss home', 'I felt homesick in my first year.', 'Do you ever get homesick?'),

  word('freezing', 'ਫ਼੍ਰੀਜ਼ਿੰਗ', 'ਬਹੁਤ ਜ਼ਿਆਦਾ ਠੰਢ', 'Very cold', 'It’s freezing outside!', 'I’m freezing. Close the window.'),
  word('chilly', 'ਚਿੱਲੀ', 'ਹਲਕੀ ਠੰਢ ਵਾਲਾ', 'A little cold', 'It’s chilly tonight. Take a jacket.', 'The house feels chilly.'),
  word('humid', 'ਹਿਊਮਿਡ', 'ਹੁੰਮਸ ਵਾਲਾ', 'Hot, with wet air', 'Summers here are hot and humid.', 'It’s so humid today.'),
  word('breezy', 'ਬ੍ਰੀਜ਼ੀ', 'ਹਲਕੀ ਹਵਾ ਵਾਲਾ', 'With a light, nice wind', 'It’s sunny and breezy today.', 'The beach was cool and breezy.'),
  word('gloomy', 'ਗਲੂਮੀ', 'ਬੱਦਲਵਾਈ ਵਾਲਾ, ਉਦਾਸ', 'Dark and a little sad', 'It’s a gloomy day.', 'Why do you look so gloomy?'),

  word('mumble', 'ਮੰਬਲ', 'ਮੂੰਹ ਵਿੱਚ ਬੁੜਬੁੜਾਉਣਾ', 'To speak in a low, unclear way', 'Don’t mumble. I can’t hear you.', 'He mumbled something and left.'),
  word('nag', 'ਨੈਗ', 'ਵਾਰ-ਵਾਰ ਟੋਕਣਾ', 'To ask or complain again and again', 'My mom nags me about my hair.', 'Stop nagging. I’ll do it!'),
  word('brag', 'ਬ੍ਰੈਗ', 'ਸ਼ੇਖ਼ੀ ਮਾਰਨੀ', 'To talk too proudly about yourself', 'I don’t want to brag, but I won.', 'He always brags about his car.'),
  word('whine', 'ਵਾਈਨ', 'ਰੋਣੀ ਆਵਾਜ਼ ਵਿੱਚ ਸ਼ਿਕਾਇਤ ਕਰਨੀ', 'To complain like a child', 'Stop whining and eat.', 'The dog whines at the door.'),
  word('gossip', 'ਗੌਸਿਪ', 'ਚੁਗਲੀਆਂ, ਦੂਜਿਆਂ ਬਾਰੇ ਗੱਲਾਂ', 'Talk about other people’s lives', 'I don’t like office gossip.', 'They gossip all day.'),

  word('adorable', 'ਅਡੋਰੇਬਲ', 'ਬਹੁਤ ਪਿਆਰਾ', 'Very cute', 'Your puppy is adorable!', 'She looks adorable in that hat.'),
  word('gorgeous', 'ਗੌਰਜਸ', 'ਬਹੁਤ ਹੀ ਸੋਹਣਾ', 'Very beautiful', 'What a gorgeous view!', 'You look gorgeous tonight.'),
  word('filthy', 'ਫ਼ਿਲਥੀ', 'ਬਹੁਤ ਗੰਦਾ', 'Very dirty', 'Your shoes are filthy!', 'The kitchen was filthy.'),
  word('spotless', 'ਸਪੌਟਲੈੱਸ', 'ਬਿਲਕੁਲ ਸਾਫ਼, ਚਮਕਦਾ', 'Perfectly clean', 'Her house is always spotless.', 'He left the kitchen spotless.'),
  word('tiny', 'ਟਾਈਨੀ', 'ਬਹੁਤ ਛੋਟਾ, ਨਿੱਕਾ ਜਿਹਾ', 'Very, very small', 'They live in a tiny apartment.', 'I just want a tiny piece.'),
];
