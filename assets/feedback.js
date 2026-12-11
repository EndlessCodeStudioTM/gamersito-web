// Feedback form settings. The Turnstile site key is public by design (Cloudflare's human check);
// its secret lives only in the feedback service. Empty key = no human check on the page.
window.GAMERSITO_FEEDBACK = {
  turnstileSiteKey: "0x4AAAAAAGrBpc2GuxLhE00X",
  turnstileScript: "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit",
  cooldownSeconds: 60,
  humanCheckTimeoutSeconds: 20
};