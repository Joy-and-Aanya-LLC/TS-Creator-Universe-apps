/* Tiny Star Library: the published books shown on library.html and book.html.
   Add one entry per book. Only the free preview pages (p01.jpg … pNN.jpg) are put on the website;
   the rest of the book is never uploaded here, so it can't be read for free.
   name: first name + last initial only (passport rule). */
window.TS_SHOP = {
  price: 15.99,                       // paperback price shown on every book page (USD)
  stripePaymentLink: 'https://buy.stripe.com/8x200j3ut7CMgx00EtcEw0b',  // Stripe Payment Link: Tiny Star Paperback Book, $15.99, quantity 1–50
  orderEmail: 'joy@thetinystar.com'   // used for orders until the Stripe link is added
};

window.TS_BOOKS = [
  {
    slug: 'the-magical-cloud',
    title: 'The Magical Cloud',
    author: 'Kiaan K.',
    age: 7,
    program: 'Weston Recreation Center',
    published: '2026-12',
    totalPages: 24,
    previewPages: 10,                 // p01 … p10 are on the website
    description: 'One nice spring day, Kyle the wizard goes to the park to do a magic trick and turns a cloud magical, sparkles and all. But then the magical cloud goes out of control and lifts everybody up toward space! Written and illustrated by seven-year-old Kiaan K., The Magical Cloud is a funny, hand-drawn adventure with a big "Ka-Boom!" ending.',
    formats: { paperback: true, audio: false, animation: false }
  },
  {
    "slug": "the-paw-pular-game",
    "title": "The Paw-pular Game",
    "author": "Sophie S.",
    "age": 8,
    "program": "Weston Recreation Center",
    "published": "2026-12",
    "totalPages": 24,
    "previewPages": 10,
    "description": "Once upon a time there was a big hockey game: pets against humans! The pets' team, the Slidskaters, takes on the human Blazers, with cheering fans, slips and tumbles on the ice, a slow referee and a nail-biting last period. Who will win when the buzzer finally rings? Written and illustrated by eight-year-old Sophie S., this hand-drawn sports story ends with both teams sharing ice cream together.",
    "formats": {
      "paperback": true,
      "audio": false,
      "animation": false
    }
  },
  {
    "slug": "the-pirate-in-the-ice-and-sand",
    "title": "The Pirate in the Ice and Sand",
    "author": "Jonas M.",
    "age": 6,
    "program": "Weston Recreation Center",
    "published": "2026-12",
    "totalPages": 24,
    "previewPages": 10,
    "description": "A pirate sailing the sea is washed overboard and lands on a desert island. From hot sand to icy icebergs, he meets penguins, builds an ice castle, slips (splash!) and dodges coconut-throwing monkeys, until a big surprise at the end. Written and illustrated by six-year-old Jonas M., this hand-drawn adventure is full of action from the first page to the last.",
    "formats": {
      "paperback": true,
      "audio": false,
      "animation": false
    }
  },
  {
    "slug": "waiting-for-dad",
    "title": "Waiting For Dad",
    "author": "Ethan T.",
    "age": 6,
    "program": "Wayland · Happy Hollow",
    "published": "2026-12",
    "totalPages": 24,
    "previewPages": 10,
    "description": "Ethan loves school, but one day Dad doesn't come to pick him up on time. Ethan feels worried and sad, borrows his teacher's phone to call, and plays a few games by himself while he waits. When Dad finally arrives, he explains why he was late. Written and illustrated by six-year-old Ethan T., this honest, gentle story is about worry, waiting and family.",
    "formats": {
      "paperback": true,
      "audio": false,
      "animation": false
    }
  },
  {
    "slug": "jeet-doudou",
    "title": "Jeet Doudou",
    "author": "Evan Z.",
    "age": 6,
    "program": "Wayland · Loker",
    "published": "2026-12",
    "totalPages": 24,
    "previewPages": 10,
    "description": "Jeet and Doudou are best friends. But one morning at 7:30, Doudou is nowhere to be found! Jeet searches everywhere, from the museum to the ice cream shop, asking \"Where are you, Doudou?\" Written and illustrated by six-year-old Evan Z., this hand-drawn picture book is a sweet hide-and-seek story about friendship and a happy, delicious surprise.",
    "formats": {
      "paperback": true,
      "audio": false,
      "animation": false
    }
  },
  {
    "slug": "my-cat-ender",
    "title": "My Cat Ender",
    "author": "Mabel C.",
    "age": 7,
    "program": "Wayland · Loker",
    "published": "2026-12",
    "totalPages": 24,
    "previewPages": 10,
    "description": "Meet Ender, a black cat who loves to sleep. One day he falls asleep for a hundred years and dreams he is the king of a big city: he juggles on stage, saves a lady from a speeding car, and wears a golden crown. But when Ender finally wakes up, he finds something even better than being king. Written and illustrated by seven-year-old Mabel C., this is a funny, heartwarming story about dreams, cats and home.",
    "formats": {
      "paperback": true,
      "audio": false,
      "animation": false
    }
  },
  {
    "slug": "my-dog-duncan",
    "title": "My Dog Duncan",
    "author": "Cece G.",
    "age": 7,
    "program": "Wayland · Loker",
    "published": "2026-12",
    "totalPages": 24,
    "previewPages": 10,
    "description": "Oh no, Duncan's toys are missing! Duncan is a happy yellow dog who lives with his owner Cece, until Buckey the cat starts taking his toys. Will Duncan find a friend or an enemy? Follow Duncan and Buckey all the way to New York City in this hand-drawn story about kindness, sharing and best friends, written and illustrated by seven-year-old Cece G.",
    "formats": {
      "paperback": true,
      "audio": false,
      "animation": false
    }
  },
  {
    "slug": "this-is-evan",
    "title": "This Is Evan",
    "author": "Jeet J.",
    "age": 5,
    "program": "Wayland · Loker",
    "published": "2026-12",
    "totalPages": 24,
    "previewPages": 10,
    "description": "Meet Evan, a little lizard with a busy, happy life. He visits the crystal cave, watches the snow from his window, helps a lost friend in the woods and goes to school, then heads home for a bath, dinner with friends and bed. Written and illustrated by five-year-old Jeet J., this gentle hand-drawn story follows one little lizard through his day.",
    "formats": {
      "paperback": true,
      "audio": false,
      "animation": false
    }
  },
  {
    "slug": "ava-is-nervous",
    "title": "Ava Is Nervous",
    "author": "Emma H.",
    "age": 6,
    "program": "Wayland · Happy Hollow",
    "published": "2026-12",
    "totalPages": 24,
    "previewPages": 10,
    "description": "Ava dreams of being a singer, so she signs up for the school talent show. But she is nervous too. She practices and practices, misses the high note, cries, and tries again. On the big night, the lights are bright and she sings the wrong words, but Ava keeps singing. Written and illustrated by six-year-old Emma H., this is a brave, heartfelt story about never giving up on your dream.",
    "formats": {
      "paperback": true,
      "audio": false,
      "animation": false
    }
  },
  {
    "slug": "different-colors-in-you",
    "title": "Different Colors in You",
    "author": "Penelope G.",
    "age": 9,
    "program": "Wayland · Claypit Hill",
    "published": "2026-12",
    "totalPages": 27,
    "previewPages": 10,
    "description": "Everyone is different in their own unique way. In this gentle picture book, nine-year-old author Penelope G. celebrates the many colors of skin, eyes and hair that make each of us special, and shows that our differences don't make us so different after all. Hand-drawn and full of warmth, it ends with a hidden-star search and a simple message: differences are what make life interesting.",
    "formats": {
      "paperback": true,
      "audio": false,
      "animation": false
    }
  }
];
