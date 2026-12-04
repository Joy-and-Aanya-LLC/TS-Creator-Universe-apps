/* Tiny Star · Young Author Adventure — the 11 missions.
   Edit freely: each step gives one sticker per time it is done (n = how many times, default 1).
   p:true = a grown-up confirms this step before the sticker counts.
   The sticker totals must stay: 2,3,5,1,5,30,3,3,3,2,1 (58 in all) to match the map. */
window.MISSIONS = [
  { n: 1, title: 'Story Spark', icon: '💡', color: '#F5A623',
    about: 'Every book starts with an idea. Dream up your story!',
    steps: [ { t: 'Think of my story idea' }, { t: 'Draw my main character' } ] },
  { n: 2, title: 'Create & Publish', icon: '✏️', color: '#3B82F6',
    about: 'Make your book and publish it in Creator Studio.',
    steps: [ { t: 'Finish all my book pages' }, { t: 'Scan my book in Creator Studio' }, { t: 'Publish my book' } ] },
  { n: 3, title: 'Find Your Book', icon: '🔎', color: '#E8513A',
    about: 'Your book is out in the world. Go and find it!',
    steps: [ { t: 'Find my book on the Tiny Star website' }, { t: 'Find my paper book on Amazon', p: true }, { t: 'Listen to my audiobook' }, { t: 'Watch my animation book' }, { t: 'Show my book to my family' } ] },
  { n: 4, title: 'Author Copies', icon: '📚', color: '#2BA84A',
    about: 'Hold your very own printed book in your hands.',
    steps: [ { t: 'Get my author copies', p: true } ] },
  { n: 5, title: 'Author Party', icon: '🎉', color: '#EC4899',
    about: 'Celebrate being a published author with friends and family.',
    steps: [ { t: 'Make party invitations' }, { t: 'Invite my friends and family', p: true }, { t: 'Read my book at the party' }, { t: 'Sign a book for a friend' }, { t: 'Take a party photo', p: true } ] },
  { n: 6, title: 'Meet Your Readers', icon: '🎧', color: '#7C3AED',
    about: 'Share your book. Every reader earns you a sticker!',
    steps: [ { t: 'Share my paper book with a reader', n: 10 }, { t: 'Share my audiobook with a listener', n: 10 }, { t: 'Share my animation book with a viewer', n: 10 } ] },
  { n: 7, title: 'Tiny Star Book Show', icon: '🎪', color: '#DB2777',
    about: 'Present your book on the Tiny Star stage.',
    steps: [ { t: 'Sign up for the Book Show', p: true }, { t: 'Practise my presentation' }, { t: 'Present at the Book Show', p: true } ] },
  { n: 8, title: 'School Visit', icon: '🏫', color: '#EA580C',
    about: 'Share your book with your class.',
    steps: [ { t: 'Ask my teacher for a visit', p: true }, { t: 'Practise reading my book aloud' }, { t: 'Read my book to my class', p: true } ] },
  { n: 9, title: 'Library Visit', icon: '🏛️', color: '#0EA5E9',
    about: 'Bring your book to your local library.',
    steps: [ { t: 'Visit my local library' }, { t: 'Give my book to the library', p: true }, { t: 'Read at library story time', p: true } ] },
  { n: 10, title: 'Tell Your Story', icon: '🎙️', color: '#0D9488',
    about: 'Tell everyone how you made your book.',
    steps: [ { t: 'Record a video about making my book' }, { t: 'Share my video with Tiny Star', p: true } ] },
  { n: 11, title: 'My Next Book', icon: '🏁', color: '#F59E0B',
    about: 'You did it! Every great author writes another book.',
    steps: [ { t: 'Start my next book' } ] }
];
/* Where each island sits on map.webp (887 × 1162 pixels): sticker pill centre, badge spot, tap area */
window.SPOTS = {
  1: { pill: [340, 1107], badge: [410, 1093], tap: [240, 963, 440, 1138] },
  2: { pill: [634, 1107], badge: [705, 1093], tap: [520, 963, 745, 1138] },
  3: { pill: [595, 918], badge: [700, 868], tap: [470, 773, 725, 943] },
  4: { pill: [232, 920], badge: [312, 873], tap: [115, 778, 350, 943] },
  5: { pill: [232, 739], badge: [310, 683], tap: [120, 598, 350, 763] },
  6: { pill: [618, 733], badge: [715, 683], tap: [500, 598, 745, 758] },
  7: { pill: [612, 571], badge: [700, 503], tap: [500, 418, 745, 593] },
  8: { pill: [258, 571], badge: [330, 503], tap: [140, 418, 365, 593] },
  9: { pill: [612, 385], badge: [700, 316], tap: [490, 238, 745, 408] },
  10: { pill: [235, 385], badge: [330, 316], tap: [125, 238, 365, 408] },
  11: { pill: [440, 210], badge: [560, 208], tap: [290, 13, 560, 238] }
};
