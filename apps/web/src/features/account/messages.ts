import type { Locale } from "@/config/copy";
const labels = {
  login: ["Sign in", "ସାଇନ୍ ଇନ୍"],
  register: ["Create account", "ଆକାଉଣ୍ଟ ଖୋଲନ୍ତୁ"],
  welcome: ["Welcome back", "ପୁଣି ସ୍ୱାଗତ"],
  join: ["Create your account", "ଆପଣଙ୍କ ଆକାଉଣ୍ଟ ଖୋଲନ୍ତୁ"],
  name: ["Full name", "ପୂରା ନାମ"],
  display: ["Display name (optional)", "ପ୍ରଦର୍ଶିତ ନାମ (ଇଚ୍ଛାଧୀନ)"],
  email: ["Email address", "ଇମେଲ୍ ଠିକଣା"],
  password: ["Password", "ପାସୱାର୍ଡ"],
  newPassword: ["New password", "ନୂଆ ପାସୱାର୍ଡ"],
  show: ["Show password", "ପାସୱାର୍ଡ ଦେଖନ୍ତୁ"],
  hide: ["Hide password", "ପାସୱାର୍ଡ ଲୁଚାନ୍ତୁ"],
  forgotLink: ["Forgot password?", "ପାସୱାର୍ଡ ଭୁଲିଗଲେ?"],
  forgot: ["Send reset link", "ଲିଙ୍କ୍ ପଠାନ୍ତୁ"],
  recover: ["Email me a password reset link", "ପାସୱାର୍ଡ ବଦଳାଇବା ଲିଙ୍କ୍ ପଠାନ୍ତୁ"],
  reset: ["Reset password", "ପାସୱାର୍ଡ ବଦଳାନ୍ତୁ"],
  resetDone: [
    "Password updated. Sign in with your new password.",
    "ପାସୱାର୍ଡ ବଦଳିଛି। ନୂଆ ପାସୱାର୍ଡ ସହ ସାଇନ୍ ଇନ୍ କରନ୍ତୁ।",
  ],
  pending: ["Check your email", "ଇମେଲ୍ ଦେଖନ୍ତୁ"],
  resend: ["Resend verification email", "ପୁଣି ଯାଞ୍ଚ ଇମେଲ୍ ପଠାନ୍ତୁ"],
  confirm: ["Verify email", "ଇମେଲ୍ ଯାଞ୍ଚ କରନ୍ତୁ"],
  verified: [
    "Email verified. Sign in to continue.",
    "ଇମେଲ୍ ଯାଞ୍ଚ ହୋଇଛି। ଆଗକୁ ଯିବାକୁ ସାଇନ୍ ଇନ୍ କରନ୍ତୁ।",
  ],
  sent: [
    "If this address is eligible, check your inbox and spam folder for a link. Allow a minute before trying again.",
    "ଠିକଣାଟି ଯୋଗ୍ୟ ଥିଲେ ଇନବକ୍ସ ଓ ସ୍ପାମ୍ ଫୋଲ୍ଡରରେ ଲିଙ୍କ୍ ଦେଖନ୍ତୁ। ଏକ ମିନିଟ୍ ପରେ ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।",
  ],
  badLink: [
    "This link is invalid or has expired. Request a new link.",
    "ଲିଙ୍କ୍ ଅବୈଧ କିମ୍ବା ମିଆଦ ସରିଛି। ନୂଆ ଲିଙ୍କ୍ ମାଗନ୍ତୁ।",
  ],
  newLink: [
    "Password unchanged. Request a fresh link and choose a different password.",
    "ପାସୱାର୍ଡ ବଦଳିନାହିଁ। ନୂଆ ଲିଙ୍କ୍ ମାଗି ଅନ୍ୟ ପାସୱାର୍ଡ ବାଛନ୍ତୁ।",
  ],
  credentials: [
    "Check your email and password and make sure your email is verified.",
    "ଇମେଲ୍ ଓ ପାସୱାର୍ଡ ଦେଖନ୍ତୁ ଏବଂ ଇମେଲ୍ ଯାଞ୍ଚ ହୋଇଛି କି ଦେଖନ୍ତୁ।",
  ],
  invalid: ["Check your entries and try again.", "ତଥ୍ୟ ଯାଞ୍ଚ କରି ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।"],
  weak: [
    "Use at least 12 characters, up to 72 bytes.",
    "ଅତି କମରେ ୧୨ଟି ଅକ୍ଷର ଓ ସର୍ବାଧିକ ୭୨ ବାଇଟ୍ ରଖନ୍ତୁ।",
  ],
  failed: [
    "Account service unavailable. Please try again later.",
    "ଆକାଉଣ୍ଟ ସେବା ଉପଲବ୍ଧ ନାହିଁ। ପରେ ଚେଷ୍ଟା କରନ୍ତୁ।",
  ],
  denied: [
    "Open the site at its configured address and retry.",
    "ନିର୍ଦ୍ଧାରିତ ଠିକଣାରେ ସାଇଟ୍ ଖୋଲି ପୁଣି ଚେଷ୍ଟା କରନ୍ତୁ।",
  ],
  expired: [
    "Your session has expired. Sign in again.",
    "ଆପଣଙ୍କ ସମୟ ସରିଛି। ପୁଣି ସାଇନ୍ ଇନ୍ କରନ୍ତୁ।",
  ],
  working: ["Please wait…", "ଅପେକ୍ଷା କରନ୍ତୁ…"],
  logout: ["Sign out", "ସାଇନ୍ ଆଉଟ୍"],
  basic: ["Continue", "ଆଗକୁ ଯାଆନ୍ତୁ"],
  targets: ["Save and continue", "ସଞ୍ଚୟ କରି ଆଗକୁ ଯାଆନ୍ତୁ"],
  finish: ["Finish setup", "ସମ୍ପୂର୍ଣ୍ଣ କରନ୍ତୁ"],
  basics: ["Your preferences", "ଆପଣଙ୍କ ପସନ୍ଦ"],
  choose: ["Target exams (optional)", "ଲକ୍ଷ୍ୟ ପରୀକ୍ଷା (ଇଚ୍ଛାଧୀନ)"],
  empty: [
    "No verified exams are available yet. You can choose later in Settings.",
    "ଯାଞ୍ଚ ହୋଇଥିବା ପରୀକ୍ଷା ଏବେ ଉପଲବ୍ଧ ନାହିଁ। ପରେ ସେଟିଂସ୍‌ରେ ବାଛନ୍ତୁ।",
  ],
  ready: ["Preferences saved", "ପସନ୍ଦ ସଞ୍ଚୟ ହୋଇଛି"],
  settings: ["Save changes", "ପରିବର୍ତ୍ତନ ସଞ୍ଚୟ କରନ୍ତୁ"],
  saved: ["Changes saved", "ପରିବର୍ତ୍ତନ ସଞ୍ଚୟ ହୋଇଛି"],
  joined: ["Account created", "ଆକାଉଣ୍ଟ ଖୋଲିବା ତାରିଖ"],
  security: ["Account security", "ଆକାଉଣ୍ଟ ସୁରକ୍ଷା"],
  access: ["Student account", "ଛାତ୍ର ଆକାଉଣ୍ଟ"],
  already: ["Already registered?", "ପୂର୍ବରୁ ପଞ୍ଜୀକରଣ କରିଛନ୍ତି କି?"],
  first: ["New here?", "ନୂଆ ବ୍ୟବହାରକାରୀ କି?"],
};
export type Message = keyof typeof labels;
export function messages(locale: Locale) {
  return Object.fromEntries(
    Object.entries(labels).map(([key, text]) => [
      key,
      text[locale === "or-IN" ? 1 : 0],
    ]),
  ) as Record<Message, string>;
}
