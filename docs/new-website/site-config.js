/* Tiny Star website switches (no secrets here).
   accountsLive:  true  = parents sign in and sign up on account.html (Supabase magic links).
                  false = the "Create Family Account" button opens familyFormUrl instead (interim).
   familyFormUrl: the Google Form parents fill in while accounts are off (same way as the Wayland registration). */
window.TS_SITE = {
  accountsLive: true,
  familyFormUrl: ''
};
