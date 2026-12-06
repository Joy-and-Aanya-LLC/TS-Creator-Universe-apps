/* Tiny Star — the exact consent wording parents see on the account page.
   Each answer is saved in Supabase (table "consents") with this version and the date.
   If you change any wording, change the version too, so we always know which text a parent agreed to. */
window.TS_CONSENT = {
  version: '2026-12-06',
  publish: 'Publishing: Tiny Star may publish the books my child makes with Tiny Star. I can change this any time.',
  public_passport: 'Creator Passport: Tiny Star may show a public passport page for my child with their first name (or the display name I choose), age, self-portrait and approved books. Never their full name or school. I can change this any time.',
  sms: 'Yes, I agree to receive text messages from Tiny Star at the number below. Message frequency varies. Message and data rates may apply. Reply STOP to opt out at any time.',
  newsletter: 'Optional: Tiny Star news by email (new programs, tips and events). Unsubscribe any time.'
};
