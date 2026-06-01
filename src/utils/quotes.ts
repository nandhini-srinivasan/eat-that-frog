/**
 * Daily rotating quotes — motivation, productivity, and life.
 * getDailyQuote() returns the same quote for the whole calendar day, then
 * advances to the next one tomorrow (cycling through the whole list).
 */

export interface Quote {
  text: string;
  author: string;
}

export const QUOTES: Quote[] = [
  // --- Eat the frog / getting started ---
  { text: 'Eat a live frog first thing in the morning and nothing worse will happen to you the rest of the day.', author: 'Mark Twain' },
  { text: 'If you have to eat two frogs, eat the ugliest one first.', author: 'Brian Tracy' },
  { text: 'Your frog is the task most likely to be put off — the one with the biggest impact.', author: 'Brian Tracy' },
  { text: 'The secret of getting ahead is getting started.', author: 'Mark Twain' },
  { text: 'Do the hard jobs first. The easy jobs will take care of themselves.', author: 'Dale Carnegie' },

  // --- Productivity / focus ---
  { text: 'It is not enough to be busy; so are the ants. The question is: what are we busy about?', author: 'Henry David Thoreau' },
  { text: 'Until we can manage time, we can manage nothing else.', author: 'Peter Drucker' },
  { text: 'Focus is a matter of deciding what things you are not going to do.', author: 'John Carmack' },
  { text: 'You will never find time for anything. If you want time, you must make it.', author: 'Charles Buxton' },
  { text: 'Amateurs sit and wait for inspiration; the rest of us just get up and go to work.', author: 'Stephen King' },
  { text: 'Either you run the day or the day runs you.', author: 'Jim Rohn' },
  { text: 'The way to get started is to quit talking and begin doing.', author: 'Walt Disney' },
  { text: 'Action is the foundational key to all success.', author: 'Pablo Picasso' },
  { text: 'Done is better than perfect.', author: 'Sheryl Sandberg' },
  { text: 'Simplicity boils down to two steps: identify the essential, eliminate the rest.', author: 'Leo Babauta' },

  // --- Motivation / perseverance ---
  { text: 'The key to success is action, and the essential in action is perseverance.', author: 'Sun Yat-sen' },
  { text: 'It always seems impossible until it is done.', author: 'Nelson Mandela' },
  { text: 'Success is the sum of small efforts repeated day in and day out.', author: 'Robert Collier' },
  { text: 'Fall seven times, stand up eight.', author: 'Japanese Proverb' },
  { text: 'The future depends on what you do today.', author: 'Mahatma Gandhi' },
  { text: 'Believe you can and you are halfway there.', author: 'Theodore Roosevelt' },
  { text: 'Discipline is choosing between what you want now and what you want most.', author: 'Abraham Lincoln' },
  { text: 'A year from now you may wish you had started today.', author: 'Karen Lamb' },
  { text: 'Start where you are. Use what you have. Do what you can.', author: 'Arthur Ashe' },

  // --- Life / perspective ---
  { text: 'Life is what happens when you are busy making other plans.', author: 'John Lennon' },
  { text: 'The two most important days in your life are the day you are born and the day you find out why.', author: 'Mark Twain' },
  { text: 'It is not the years in your life but the life in your years that counts.', author: 'Adlai Stevenson' },
  { text: 'What you do every day matters more than what you do once in a while.', author: 'Gretchen Rubin' },
  { text: 'Happiness is not something ready made. It comes from your own actions.', author: 'Dalai Lama' },
  { text: 'You miss 100% of the shots you do not take.', author: 'Wayne Gretzky' },
  { text: 'We are what we repeatedly do. Excellence, then, is not an act but a habit.', author: 'Will Durant' },
  { text: 'The best time to plant a tree was 20 years ago. The second best time is now.', author: 'Chinese Proverb' },
];

/** Whole-number day index since the Unix epoch (local-ish, good enough). */
const dayIndex = (): number => Math.floor(Date.now() / 86_400_000);

export const getDailyQuote = (): Quote => QUOTES[dayIndex() % QUOTES.length];
