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
  }
];
