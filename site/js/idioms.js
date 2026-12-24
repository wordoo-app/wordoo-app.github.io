// Idioms that come with the app, so they open at once and work offline.
import { daysBetween } from './dates.js';

export const TOPICS = ['Work', 'Time', 'Money', 'Feelings', 'Friends'];
const BOTH = 'At work and with friends';
const FRIENDS = 'With friends and family';

const idiom = (topic, text, pronunciation, punjabi, meaning, literal, examples, use = BOTH) =>
  ({ topic, text, result: { pronunciation, literal, use, meanings: [{ punjabi, meaning, examples }] } });

export const IDIOMS = [
  idiom('Work', 'on the back burner', 'ਔਨ ਦ ਬੈਕ ਬਰਨਰ', 'ਫ਼ਿਲਹਾਲ ਬਾਅਦ ਲਈ ਰੱਖਿਆ ਹੋਇਆ', 'Not important right now, so left for later.', 'ਪਿਛਲੇ ਚੁੱਲ੍ਹੇ ’ਤੇ', ['Let’s put this on the back burner.', 'My trip is on the back burner for now.']),
  idiom('Feelings', 'on the fence', 'ਔਨ ਦ ਫੈਂਸ', 'ਫ਼ੈਸਲਾ ਨਾ ਕਰ ਸਕਣਾ, ਦੁਚਿੱਤੀ ਵਿੱਚ', 'Not able to decide yet.', 'ਵਾੜ ਦੇ ਉੱਤੇ', ['I’m still on the fence about the job.', 'She’s on the fence about moving.']),
  idiom('Time', 'call it a day', 'ਕਾਲ ਇਟ ਅ ਡੇ', 'ਅੱਜ ਦਾ ਕੰਮ ਇੱਥੇ ਹੀ ਖ਼ਤਮ ਕਰਨਾ', 'To stop working for today.', 'ਇਸ ਨੂੰ ਦਿਨ ਕਹਿਣਾ', ['I’m tired. Let’s call it a day.', 'We finished early, so let’s call it a day.']),
  idiom('Money', 'cost an arm and a leg', 'ਕੌਸਟ ਐਨ ਆਰਮ ਐਂਡ ਅ ਲੈੱਗ', 'ਬਹੁਤ ਜ਼ਿਆਦਾ ਮਹਿੰਗਾ ਹੋਣਾ', 'To be very expensive.', 'ਇੱਕ ਬਾਂਹ ਤੇ ਇੱਕ ਲੱਤ ਦੀ ਕੀਮਤ ਲੱਗਣੀ', ['New tires cost an arm and a leg.', 'It didn’t cost an arm and a leg.']),
  idiom('Friends', 'hit it off', 'ਹਿੱਟ ਇਟ ਔਫ਼', 'ਪਹਿਲੀ ਮੁਲਾਕਾਤ ਵਿੱਚ ਹੀ ਚੰਗੀ ਬਣ ਜਾਣੀ', 'To like each other right away.', 'ਇਸ ਨੂੰ ਮਾਰ ਕੇ ਲਾਹੁਣਾ', ['We hit it off at the party.', 'I hope they hit it off.'], FRIENDS),
  idiom('Work', 'up and running', 'ਅੱਪ ਐਂਡ ਰਨਿੰਗ', 'ਚਾਲੂ ਹੋ ਕੇ ਠੀਕ ਕੰਮ ਕਰਦਾ', 'Working well after being started or fixed.', 'ਉੱਠਿਆ ਤੇ ਦੌੜਦਾ', ['The app is up and running.', 'We’ll be up and running by noon.']),
  idiom('Feelings', 'under the weather', 'ਅੰਡਰ ਦ ਵੈਦਰ', 'ਤਬੀਅਤ ਥੋੜ੍ਹੀ ਖ਼ਰਾਬ ਹੋਣੀ', 'A little sick.', 'ਮੌਸਮ ਦੇ ਹੇਠਾਂ', ['I’m a little under the weather today.', 'He stayed home because he felt under the weather.']),
  idiom('Time', 'down the road', 'ਡਾਊਨ ਦ ਰੋਡ', 'ਅੱਗੇ ਚੱਲ ਕੇ, ਬਾਅਦ ਵਿੱਚ', 'Later, in the future.', 'ਸੜਕ ’ਤੇ ਅੱਗੇ', ['We can add that down the road.', 'You’ll thank me down the road.']),
  idiom('Money', 'break the bank', 'ਬ੍ਰੇਕ ਦ ਬੈਂਕ', 'ਸਾਰੇ ਪੈਸੇ ਖ਼ਰਚ ਕਰਵਾ ਦੇਣੇ', 'To cost more than you can pay.', 'ਬੈਂਕ ਤੋੜਨਾ', ['A small gift won’t break the bank.', 'We ate well and didn’t break the bank.']),
  idiom('Friends', 'break the ice', 'ਬ੍ਰੇਕ ਦ ਆਈਸ', 'ਝਿਜਕ ਦੂਰ ਕਰਕੇ ਗੱਲ ਸ਼ੁਰੂ ਕਰਨੀ', 'To make new people feel relaxed.', 'ਬਰਫ਼ ਤੋੜਨਾ', ['He told a joke to break the ice.', 'Food is a good way to break the ice.']),
  idiom('Work', 'set in stone', 'ਸੈੱਟ ਇਨ ਸਟੋਨ', 'ਪੱਕਾ, ਜੋ ਬਦਲ ਨਾ ਸਕੇ', 'Fixed, not possible to change.', 'ਪੱਥਰ ਵਿੱਚ ਜੜਿਆ', ['The plan isn’t set in stone.', 'Nothing is set in stone yet.']),
  idiom('Feelings', 'over the moon', 'ਓਵਰ ਦ ਮੂਨ', 'ਬਹੁਤ ਜ਼ਿਆਦਾ ਖ਼ੁਸ਼', 'Very, very happy.', 'ਚੰਦ ਦੇ ਉੱਪਰ', ['She was over the moon about the news.', 'My parents are over the moon.']),
  idiom('Time', 'once in a blue moon', 'ਵੰਸ ਇਨ ਅ ਬਲੂ ਮੂਨ', 'ਕਦੇ-ਕਦਾਈਂ, ਬਹੁਤ ਘੱਟ', 'Almost never.', 'ਨੀਲੇ ਚੰਦ ’ਤੇ ਇੱਕ ਵਾਰ', ['I eat fast food once in a blue moon.', 'He calls once in a blue moon.']),
  idiom('Money', 'make ends meet', 'ਮੇਕ ਐਂਡਜ਼ ਮੀਟ', 'ਔਖੇ-ਸੌਖੇ ਗੁਜ਼ਾਰਾ ਕਰਨਾ', 'To have just enough money to live.', 'ਸਿਰਿਆਂ ਨੂੰ ਆਪਸ ਵਿੱਚ ਮਿਲਾਉਣਾ', ['She works two jobs to make ends meet.', 'It’s hard to make ends meet here.']),
  idiom('Friends', 'have your back', 'ਹੈਵ ਯੋਰ ਬੈਕ', 'ਔਖੇ ਵੇਲੇ ਸਾਥ ਦੇਣਾ', 'To support and protect you.', 'ਤੁਹਾਡੀ ਪਿੱਠ ਕੋਲ ਹੋਣੀ', ['Don’t worry, I have your back.', 'Good friends always have your back.']),
  idiom('Work', 'get the ball rolling', 'ਗੈੱਟ ਦ ਬਾਲ ਰੋਲਿੰਗ', 'ਕੰਮ ਸ਼ੁਰੂ ਕਰਨਾ', 'To start something.', 'ਗੇਂਦ ਨੂੰ ਰੋੜ੍ਹਨਾ', ['Let’s get the ball rolling.', 'I sent one email to get the ball rolling.']),
  idiom('Feelings', 'get cold feet', 'ਗੈੱਟ ਕੋਲਡ ਫੀਟ', 'ਐਨ ਮੌਕੇ ’ਤੇ ਡਰ ਜਾਣਾ', 'To become too scared to do what you planned.', 'ਪੈਰ ਠੰਢੇ ਹੋ ਜਾਣੇ', ['I hope you don’t get cold feet.', 'Many people get cold feet before a wedding.']),
  idiom('Time', 'in the nick of time', 'ਇਨ ਦ ਨਿੱਕ ਔਫ਼ ਟਾਈਮ', 'ਬਿਲਕੁਲ ਆਖ਼ਰੀ ਪਲ ’ਤੇ', 'Just before it was too late.', 'ਸਮੇਂ ਦੇ ਕੱਟ ਵਿੱਚ', ['We got there in the nick of time.', 'You called in the nick of time.']),
  idiom('Money', 'a rip-off', 'ਅ ਰਿਪ ਔਫ਼', 'ਠੱਗੀ, ਬਹੁਤ ਵੱਧ ਕੀਮਤ', 'Something that costs far too much.', 'ਪਾੜ ਕੇ ਲਾਹਿਆ ਹੋਇਆ', ['Ten dollars for water? What a rip-off!', 'That repair was a rip-off.'], FRIENDS),
  idiom('Friends', 'on the same page', 'ਔਨ ਦ ਸੇਮ ਪੇਜ', 'ਇੱਕੋ ਸੋਚ ਹੋਣੀ, ਸਹਿਮਤ ਹੋਣਾ', 'Thinking the same way about something.', 'ਇੱਕੋ ਪੰਨੇ ’ਤੇ', ['Let’s make sure we’re on the same page.', 'We’re finally on the same page.']),
  idiom('Work', 'learn the ropes', 'ਲਰਨ ਦ ਰੋਪਸ', 'ਨਵਾਂ ਕੰਮ ਸਿੱਖਣਾ', 'To learn how to do a new job.', 'ਰੱਸੀਆਂ ਸਿੱਖਣਾ', ['It takes a month to learn the ropes.', 'I’m still trying to learn the ropes.']),
  idiom('Feelings', 'a piece of cake', 'ਅ ਪੀਸ ਔਫ਼ ਕੇਕ', 'ਬਹੁਤ ਸੌਖਾ ਕੰਮ', 'Something very easy.', 'ਕੇਕ ਦਾ ਟੁਕੜਾ', ['The test was a piece of cake.', 'Cooking rice is a piece of cake.']),
  idiom('Time', 'around the clock', 'ਅਰਾਊਂਡ ਦ ਕਲੌਕ', 'ਦਿਨ-ਰਾਤ, ਚੌਵੀ ਘੰਟੇ', 'All day and all night.', 'ਘੜੀ ਦੇ ਦੁਆਲੇ', ['Nurses work around the clock.', 'The store is open around the clock.']),
  idiom('Money', 'on a shoestring', 'ਔਨ ਅ ਸ਼ੂ-ਸਟ੍ਰਿੰਗ', 'ਬਹੁਤ ਥੋੜ੍ਹੇ ਪੈਸਿਆਂ ਵਿੱਚ', 'With very little money.', 'ਜੁੱਤੀ ਦੇ ਤਸਮੇ ’ਤੇ', ['We traveled on a shoestring.', 'They started the shop on a shoestring.']),
  idiom('Friends', 'catch up', 'ਕੈਚ ਅੱਪ', 'ਕਾਫ਼ੀ ਸਮੇਂ ਬਾਅਦ ਮਿਲ ਕੇ ਹਾਲ-ਚਾਲ ਪੁੱਛਣਾ', 'To talk and share news after some time.', 'ਫੜ ਕੇ ਬਰਾਬਰ ਹੋਣਾ', ['Let’s get coffee and catch up.', 'It was great to catch up with you.']),
  idiom('Work', 'cut corners', 'ਕੱਟ ਕੌਰਨਰਜ਼', 'ਪੈਸੇ ਜਾਂ ਸਮਾਂ ਬਚਾਉਣ ਲਈ ਕੰਮ ਮਾੜਾ ਕਰਨਾ', 'To do a job badly to save time or money.', 'ਕੋਨੇ ਕੱਟਣਾ', ['Don’t cut corners on safety.', 'They cut corners, and the roof leaked.']),
  idiom('Feelings', 'fed up', 'ਫ਼ੈੱਡ ਅੱਪ', 'ਅੱਕ ਜਾਣਾ, ਤੰਗ ਆ ਜਾਣਾ', 'Tired and angry about something.', 'ਰੱਜ ਕੇ ਖੁਆਇਆ ਹੋਇਆ', ['I’m fed up with this traffic.', 'She’s fed up with waiting.']),
  idiom('Time', 'at the last minute', 'ਐਟ ਦ ਲਾਸਟ ਮਿੰਟ', 'ਐਨ ਆਖ਼ਰੀ ਵੇਲੇ', 'Very late, just before something happens.', 'ਆਖ਼ਰੀ ਮਿੰਟ ’ਤੇ', ['He canceled at the last minute.', 'I always pack at the last minute.']),
  idiom('Money', 'save for a rainy day', 'ਸੇਵ ਫ਼ੌਰ ਅ ਰੇਨੀ ਡੇ', 'ਔਖੇ ਵੇਲੇ ਲਈ ਪੈਸੇ ਬਚਾਉਣੇ', 'To keep money for a hard time.', 'ਮੀਂਹ ਵਾਲੇ ਦਿਨ ਲਈ ਬਚਾਉਣਾ', ['My mom taught me to save for a rainy day.', 'Try to save for a rainy day.']),
  idiom('Friends', 'keep in touch', 'ਕੀਪ ਇਨ ਟੱਚ', 'ਸੰਪਰਕ ਵਿੱਚ ਰਹਿਣਾ', 'To keep talking or writing to each other.', 'ਛੋਹ ਵਿੱਚ ਰੱਖਣਾ', ['Let’s keep in touch!', 'We keep in touch by text.']),
  idiom('Work', 'think outside the box', 'ਥਿੰਕ ਆਊਟਸਾਈਡ ਦ ਬੌਕਸ', 'ਨਵੇਂ ਢੰਗ ਨਾਲ ਸੋਚਣਾ', 'To have new, unusual ideas.', 'ਡੱਬੇ ਤੋਂ ਬਾਹਰ ਸੋਚਣਾ', ['We need to think outside the box.', 'She can really think outside the box.']),
  idiom('Feelings', 'on edge', 'ਔਨ ਐੱਜ', 'ਬੇਚੈਨ, ਘਬਰਾਇਆ ਹੋਇਆ', 'Nervous and not relaxed.', 'ਕਿਨਾਰੇ ’ਤੇ', ['I’ve been on edge all day.', 'The news put everyone on edge.']),
  idiom('Time', 'kill time', 'ਕਿੱਲ ਟਾਈਮ', 'ਸਮਾਂ ਲੰਘਾਉਣਾ', 'To do something while you wait.', 'ਸਮੇਂ ਨੂੰ ਮਾਰਨਾ', ['I read a book to kill time.', 'We walked around to kill time.']),
  idiom('Money', 'a steal', 'ਅ ਸਟੀਲ', 'ਬਹੁਤ ਸਸਤਾ ਸੌਦਾ', 'Something good at a very low price.', 'ਚੋਰੀ ਦਾ ਮਾਲ', ['Only five dollars? That’s a steal!', 'This bike was a steal.'], FRIENDS),
  idiom('Friends', 'give me a hand', 'ਗਿਵ ਮੀ ਅ ਹੈਂਡ', 'ਮੇਰੀ ਮਦਦ ਕਰੋ', 'Help me.', 'ਮੈਨੂੰ ਇੱਕ ਹੱਥ ਦਿਓ', ['Can you give me a hand with this box?', 'My brother gave me a hand.']),
  idiom('Work', 'back to square one', 'ਬੈਕ ਟੂ ਸਕੁਏਅਰ ਵੰਨ', 'ਮੁੜ ਸ਼ੁਰੂ ਤੋਂ, ਜਿੱਥੋਂ ਚੱਲੇ ਸੀ', 'At the beginning again after failing.', 'ਪਹਿਲੇ ਖ਼ਾਨੇ ’ਤੇ ਵਾਪਸ', ['It didn’t work, so we’re back to square one.', 'He said no. Back to square one!']),
  idiom('Feelings', 'keep your chin up', 'ਕੀਪ ਯੋਰ ਚਿੰਨ ਅੱਪ', 'ਹੌਸਲਾ ਰੱਖੋ', 'Stay strong and hopeful.', 'ਆਪਣੀ ਠੋਡੀ ਉੱਪਰ ਰੱਖੋ', ['Keep your chin up. It’ll get better.', 'She kept her chin up after losing.'], FRIENDS),
  idiom('Time', 'better late than never', 'ਬੈਟਰ ਲੇਟ ਦੈਨ ਨੈਵਰ', 'ਨਾ ਆਉਣ ਨਾਲੋਂ ਦੇਰ ਨਾਲ ਆਉਣਾ ਚੰਗਾ', 'It is good that it happened, even if late.', 'ਕਦੇ ਨਾ ਨਾਲੋਂ ਦੇਰ ਚੰਗੀ', ['You’re here! Better late than never.', 'He said sorry. Better late than never.']),
  idiom('Money', 'worth every penny', 'ਵਰਥ ਐਵਰੀ ਪੈਨੀ', 'ਪੂਰੇ ਪੈਸੇ ਵਸੂਲ', 'So good that the price is fine.', 'ਹਰ ਪੈਸੇ ਦੇ ਬਰਾਬਰ', ['This phone was worth every penny.', 'The trip was worth every penny.']),
  idiom('Friends', 'see eye to eye', 'ਸੀ ਆਈ ਟੂ ਆਈ', 'ਇੱਕੋ ਰਾਏ ਹੋਣੀ', 'To agree with each other.', 'ਅੱਖ ਨਾਲ ਅੱਖ ਮਿਲਾ ਕੇ ਦੇਖਣਾ', ['We don’t always see eye to eye.', 'They see eye to eye on money.']),
  idiom('Work', 'pull your weight', 'ਪੁੱਲ ਯੋਰ ਵੇਟ', 'ਆਪਣੇ ਹਿੱਸੇ ਦਾ ਕੰਮ ਕਰਨਾ', 'To do your share of the work.', 'ਆਪਣਾ ਭਾਰ ਖਿੱਚਣਾ', ['Everyone has to pull their weight.', 'You need to pull your weight at home.']),
  idiom('Feelings', 'lose your cool', 'ਲੂਜ਼ ਯੋਰ ਕੂਲ', 'ਗੁੱਸੇ ਵਿੱਚ ਆਪੇ ਤੋਂ ਬਾਹਰ ਹੋ ਜਾਣਾ', 'To get angry and stop being calm.', 'ਆਪਣੀ ਠੰਢਕ ਗੁਆਉਣਾ', ['Try not to lose your cool.', 'He lost his cool in the meeting.']),
  idiom('Time', 'time flies', 'ਟਾਈਮ ਫ਼ਲਾਈਜ਼', 'ਸਮਾਂ ਬਹੁਤ ਛੇਤੀ ਲੰਘਦਾ ਹੈ', 'Time goes by very fast.', 'ਸਮਾਂ ਉੱਡਦਾ ਹੈ', ['Time flies when you’re having fun.', 'She’s ten already? Time flies!']),
  idiom('Money', 'tighten your belt', 'ਟਾਈਟਨ ਯੋਰ ਬੈਲਟ', 'ਖ਼ਰਚਾ ਘਟਾਉਣਾ', 'To spend less money.', 'ਆਪਣੀ ਬੈਲਟ ਕੱਸਣਾ', ['We had to tighten our belts this year.', 'It’s time to tighten your belt.']),
  idiom('Friends', 'spill the beans', 'ਸਪਿੱਲ ਦ ਬੀਨਜ਼', 'ਭੇਤ ਖੋਲ੍ਹ ਦੇਣਾ', 'To tell a secret.', 'ਫਲੀਆਂ ਡੋਲ੍ਹ ਦੇਣੀਆਂ', ['Come on, spill the beans!', 'Who spilled the beans about the party?'], FRIENDS),
  idiom('Work', 'go the extra mile', 'ਗੋ ਦ ਐਕਸਟਰਾ ਮਾਈਲ', 'ਲੋੜ ਤੋਂ ਵੱਧ ਮਿਹਨਤ ਕਰਨੀ', 'To do more than people expect.', 'ਇੱਕ ਮੀਲ ਹੋਰ ਜਾਣਾ', ['She always goes the extra mile.', 'Go the extra mile for your customers.']),
  idiom('Feelings', 'butterflies in my stomach', 'ਬਟਰਫ਼ਲਾਈਜ਼ ਇਨ ਮਾਈ ਸਟਮਕ', 'ਘਬਰਾਹਟ ਨਾਲ ਢਿੱਡ ਵਿੱਚ ਕੁਤਕੁਤੀ ਹੋਣੀ', 'A nervous feeling before something big.', 'ਮੇਰੇ ਢਿੱਡ ਵਿੱਚ ਤਿਤਲੀਆਂ', ['I have butterflies in my stomach.', 'I get butterflies in my stomach before a talk.']),
  idiom('Time', 'the other day', 'ਦ ਅਦਰ ਡੇ', 'ਅਜੇ ਕੁਝ ਦਿਨ ਪਹਿਲਾਂ', 'A few days ago.', 'ਦੂਜਾ ਦਿਨ', ['I saw your brother the other day.', 'We talked about it the other day.']),
  idiom('Money', 'go Dutch', 'ਗੋ ਡੱਚ', 'ਸਾਰੇ ਆਪੋ-ਆਪਣੇ ਪੈਸੇ ਦੇਣ', 'Each person pays for their own food.', 'ਡੱਚ ਹੋ ਜਾਣਾ', ['Let’s go Dutch tonight.', 'We usually go Dutch.'], FRIENDS),
  idiom('Friends', 'pull someone’s leg', 'ਪੁੱਲ ਸਮਵੰਨਜ਼ ਲੈੱਗ', 'ਮਜ਼ਾਕ ਕਰਨਾ', 'To joke by saying something that is not true.', 'ਕਿਸੇ ਦੀ ਲੱਤ ਖਿੱਚਣਾ', ['Relax, I’m just pulling your leg.', 'Are you pulling my leg?'], FRIENDS),
  idiom('Work', 'a tough call', 'ਅ ਟੱਫ਼ ਕਾਲ', 'ਔਖਾ ਫ਼ੈਸਲਾ', 'A difficult decision.', 'ਔਖਾ ਸੱਦਾ', ['Both are good. It’s a tough call.', 'Leaving my job was a tough call.']),
  idiom('Feelings', 'a pain in the neck', 'ਅ ਪੇਨ ਇਨ ਦ ਨੈੱਕ', 'ਸਿਰਦਰਦੀ, ਤੰਗ ਕਰਨ ਵਾਲਾ', 'A person or thing that annoys you.', 'ਧੌਣ ਵਿੱਚ ਦਰਦ', ['This printer is a pain in the neck.', 'Parking here is a pain in the neck.'], FRIENDS),
  idiom('Friends', 'hang out', 'ਹੈਂਗ ਆਊਟ', 'ਦੋਸਤਾਂ ਨਾਲ ਵਿਹਲਾ ਸਮਾਂ ਬਿਤਾਉਣਾ', 'To spend free time with someone.', 'ਬਾਹਰ ਲਟਕਣਾ', ['Do you want to hang out this weekend?', 'We just hang out and watch movies.'], FRIENDS),
  idiom('Work', 'touch base', 'ਟੱਚ ਬੇਸ', 'ਛੋਟੀ ਜਿਹੀ ਗੱਲ ਕਰਕੇ ਹਾਲ ਪੁੱਛਣਾ', 'To talk for a short time to share news.', 'ਬੇਸ ਨੂੰ ਛੂਹਣਾ', ['Let’s touch base on Monday.', 'I’m calling to touch base.'], 'Mostly at work'),
  idiom('Feelings', 'it slipped my mind', 'ਇਟ ਸਲਿੱਪਡ ਮਾਈ ਮਾਈਂਡ', 'ਮੇਰੇ ਦਿਮਾਗ਼ ’ਚੋਂ ਨਿਕਲ ਗਿਆ', 'I forgot it.', 'ਇਹ ਮੇਰੇ ਮਨ ਤੋਂ ਤਿਲਕ ਗਿਆ', ['Sorry, it slipped my mind.', 'I meant to call, but it slipped my mind.']),
  idiom('Work', 'the ball is in your court', 'ਦ ਬਾਲ ਇਜ਼ ਇਨ ਯੋਰ ਕੋਰਟ', 'ਹੁਣ ਫ਼ੈਸਲਾ ਤੁਹਾਡੇ ਹੱਥ ਹੈ', 'It is your turn to decide or act.', 'ਗੇਂਦ ਤੁਹਾਡੇ ਪਾਸੇ ਹੈ', ['I made an offer. The ball is in your court.', 'Now the ball is in your court.']),
  idiom('Feelings', 'let it go', 'ਲੈੱਟ ਇਟ ਗੋ', 'ਛੱਡੋ ਪਰੇ, ਭੁੱਲ ਜਾਓ', 'Stop thinking or being angry about it.', 'ਇਸ ਨੂੰ ਜਾਣ ਦਿਓ', ['It’s over now. Let it go.', 'I was mad, but I let it go.']),
  idiom('Friends', 'speak of the devil', 'ਸਪੀਕ ਔਫ਼ ਦ ਡੈਵਿਲ', 'ਲਓ, ਨਾਂ ਲਿਆ ਤੇ ਆ ਗਿਆ', 'You say it when the person you talk about arrives.', 'ਸ਼ੈਤਾਨ ਦੀ ਗੱਲ ਕਰੋ', ['Speak of the devil! We were talking about you.', 'Well, speak of the devil. Here he comes.'], FRIENDS),
  idiom('Work', 'a win-win', 'ਅ ਵਿੰਨ-ਵਿੰਨ', 'ਜਿਸ ਵਿੱਚ ਦੋਹਾਂ ਦਾ ਫ਼ਾਇਦਾ ਹੋਵੇ', 'Good for both sides.', 'ਜਿੱਤ-ਜਿੱਤ', ['You save money, and I save time. It’s a win-win.', 'This deal is a win-win.']),
  idiom('Feelings', 'sleep on it', 'ਸਲੀਪ ਔਨ ਇਟ', 'ਰਾਤ ਭਰ ਸੋਚ ਕੇ ਫ਼ੈਸਲਾ ਕਰਨਾ', 'To wait until tomorrow before you decide.', 'ਇਸ ਦੇ ਉੱਤੇ ਸੌਣਾ', ['Don’t answer now. Sleep on it.', 'Let me sleep on it.']),
];

// One idiom for each day, in list order, then from the start again.
export function idiomOfDay(today) {
  const index = daysBetween('2026-12-24', today) % IDIOMS.length;
  return IDIOMS[(index + IDIOMS.length) % IDIOMS.length];
}
