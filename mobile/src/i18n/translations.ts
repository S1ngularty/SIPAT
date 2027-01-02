import type { TranslationDictionary } from "./types";

/**
 * Every user-facing string in the app, in Tagalog (default) and English.
 *
 * Tagalog entries are deliberately simple Taglish: everyday Filipino with the
 * easier English technical terms kept as-is. English entries are plain English.
 * Dynamic content from the API (diagnosis summaries, recommendations, glossary
 * terms) is intentionally not translated here.
 */
export const translations: TranslationDictionary = {
  // ---------------------------------------------------------------------------
  // Common
  // ---------------------------------------------------------------------------
  "common.back": { tl: "Bumalik", en: "Back" },
  "common.cancel": { tl: "Kanselahin", en: "Cancel" },
  "common.save": { tl: "I-save", en: "Save" },
  "common.delete": { tl: "Burahin", en: "Delete" },
  "common.close": { tl: "Isara", en: "Close" },
  "common.tryAgain": { tl: "Subukan ulit", en: "Try again" },
  "common.comingSoon": { tl: "Malapit na", en: "Coming soon" },
  "common.notSet": { tl: "Hindi pa naka-set", en: "Not set" },
  "common.language": { tl: "Wika", en: "Language" },
  "common.tagalog": { tl: "Tagalog", en: "Tagalog" },
  "common.english": { tl: "English", en: "English" },
  "common.confidence": { tl: "Kumpyansa", en: "Confidence" },
  "common.average": { tl: "Average", en: "Average" },
  "common.done": { tl: "Tapos na", en: "Done" },
  "common.gotIt": { tl: "Naintindihan ko", en: "Got it" },
  "common.optional": { tl: "Opsyonal", en: "Optional" },
  "common.selected": { tl: "Napili", en: "Selected" },
  "common.guest": { tl: "Kaibigan", en: "Guest" },
  "common.appLogo": { tl: "Logo ng SIPAT", en: "SIPAT logo" },
  "common.filters": { tl: "Mga filter", en: "Filters" },
  "a11y.termLabel": {
    tl: (p) => `${p.term}. Pindutin para makita ang kahulugan.`,
    en: (p) => `${p.term}. Tap to see its definition.`,
  },
  "a11y.termHint": {
    tl: "Magbukas ng maikling paliwanag sa term na ito",
    en: "Opens a short explanation of this term",
  },
  "a11y.highlightHint": {
    tl: "Pumili kung kokopyahin o itatanong kay Flora",
    en: "Choose to copy or ask Flora about it",
  },
  "avatar.withName": {
    tl: (p) => `Avatar ni ${p.name}`,
    en: (p) => `${p.name} avatar`,
  },
  "avatar.profile": { tl: "Avatar ng profile", en: "Profile avatar" },
  "tts.readAloud": {
    tl: (p) => `Basahin nang malakas ang ${p.label}`,
    en: (p) => `Read ${p.label} aloud`,
  },
  "tts.stopReading": {
    tl: (p) => `Itigil ang pagbasa ng ${p.label}`,
    en: (p) => `Stop reading ${p.label}`,
  },
  "speech.permissionDenied": {
    tl: "Hindi pinayagan ang microphone.",
    en: "Microphone permission was denied.",
  },
  "speech.startFailed": {
    tl: "Hindi masimulan ang speech recognition.",
    en: "Unable to start speech recognition.",
  },
  "tts.loadVoicesFailed": {
    tl: "Hindi ma-load ang mga boses.",
    en: "Unable to load voices.",
  },
  "tts.playbackFailed": {
    tl: "Hindi napatugtog ang boses.",
    en: "Speech playback failed.",
  },
  "tts.speakFailed": {
    tl: "Hindi mabasa ang text.",
    en: "Unable to speak the text.",
  },
  "tts.preview": {
    tl: "Kumusta! Handa na akong makinig sa iyo.",
    en: "Hello! I'm ready to listen to you.",
  },
  "common.offlineTitle": { tl: "Wala kang internet", en: "You're offline" },
  "common.offlineMessage": {
    tl: "Pwede ka pa ring magbasa ng gabay sa pag-aalaga at mag-record ng scan offline. Awtomatikong mau-upload ang mga na-save na recording. Babalik ang diagnosis, Flora, at profile kapag online ka na.",
    en: "Browse crop care guides and record scans offline. Saved recordings upload automatically. Diagnoses, Flora and your profile come back when you're online.",
  },
  /** Shorter body used in the "you went offline" toast. */
  "common.offlineToastBody": {
    tl: "Naka-save ang mga recording at awtomatiko itong mau-upload kapag bumalik ang signal.",
    en: "Saved recordings will upload automatically when your connection returns.",
  },
  "common.onlineTitle": { tl: "Balik online", en: "Back online" },
  "common.onlineMessage": {
    tl: "Bumalik na ang koneksyon. Available na muli ang diagnosis, Flora, at profile.",
    en: "Your connection is back. Diagnoses, Flora and your profile are available again.",
  },
  "common.updatedJustNow": {
    tl: "Karara-update lang",
    en: "Updated just now",
  },
  "common.updatedMinutesAgo": {
    tl: (p) => `Na-update ${p.count}m ang nakalipas`,
    en: (p) => `Updated ${p.count}m ago`,
  },
  "common.updatedHoursAgo": {
    tl: (p) => `Na-update ${p.count}h ang nakalipas`,
    en: (p) => `Updated ${p.count}h ago`,
  },
  "common.updatedOn": {
    tl: (p) => `Na-update ${p.date}`,
    en: (p) => `Updated ${p.date}`,
  },
  "common.justNow": { tl: "Ngayon lang", en: "Just now" },
  "common.minutesAgo": {
    tl: (p) => `${p.count}m ang nakalipas`,
    en: (p) => `${p.count}m ago`,
  },
  "common.hoursAgo": {
    tl: (p) => `${p.count}h ang nakalipas`,
    en: (p) => `${p.count}h ago`,
  },
  "common.daysAgo": {
    tl: (p) => `${p.count}d ang nakalipas`,
    en: (p) => `${p.count}d ago`,
  },
  "common.findingCount": {
    tl: (p) => `${p.count} finding`,
    en: (p) => `${p.count} finding${Number(p.count) === 1 ? "" : "s"}`,
  },

  // ---------------------------------------------------------------------------
  // Auth
  // ---------------------------------------------------------------------------
  "auth.signIn.title": {
    tl: "Kamusta! Welcome sa SIPAT!",
    en: "Welcome to SIPAT",
  },
  "auth.signIn.subtitle": {
    tl: "Mag-sign in para magpatuloy.  ",
    en: "Sign in to keep caring for your crops.",
  },
  "auth.signIn.emailLabel": { tl: "Email address", en: "Email address" },
  "auth.signIn.emailPlaceholder": {
    tl: "Ilagay ang iyong email",
    en: "Enter your email",
  },
  "auth.signIn.passwordLabel": { tl: "Password", en: "Password" },
  "auth.signIn.passwordPlaceholder": {
    tl: "Ilagay ang iyong password",
    en: "Enter your password",
  },
  "auth.signIn.showPassword": {
    tl: "Ipakita ang password",
    en: "Show password",
  },
  "auth.signIn.hidePassword": {
    tl: "Itago ang password",
    en: "Hide password",
  },
  "auth.signIn.forgot": {
    tl: "Nakalimutan ang password?",
    en: "Forgot password?",
  },
  "auth.signIn.submit": { tl: "Mag-sign in", en: "Sign in" },
  "auth.signIn.noAccount": {
    tl: "Wala pang account?",
    en: "Don't have an account?",
  },
  "auth.signIn.signUp": { tl: "Mag-sign up", en: "Sign up" },
  "auth.signIn.footer": {
    tl: "SIPAT · Matalinong tulong sa agrikultura",
    en: "SIPAT · Smart agricultural assistance",
  },
  "auth.signIn.errorTitle": { tl: "Sign in error", en: "Sign in error" },
  "auth.signIn.emptyFields": {
    tl: "Punan muna ang mga field.",
    en: "Please fill out the fields first.",
  },
  "auth.signIn.unable": {
    tl: "Hindi ka makapag-sign in ngayon. Subukan ulit mamaya.",
    en: "Unable to sign in. Please try again later.",
  },

  "auth.signUp.title": { tl: "Gumawa ng account", en: "Create your account" },
  "auth.signUp.subtitle": {
    tl: "Mag-sign up para makapagsimula.",
    en: "Join SIPAT to get help with your crops.",
  },
  "auth.signUp.passwordPlaceholder": {
    tl: "Gumawa ng password",
    en: "Create a password",
  },
  "auth.signUp.submit": {
    tl: "Gumawa ng account",
    en: "Create account",
  },
  "auth.signUp.haveAccount": {
    tl: "May account na?",
    en: "Already have an account?",
  },
  "auth.signUp.signIn": { tl: "Mag-sign in", en: "Sign in" },
  "auth.signUp.errorTitle": { tl: "Sign up error", en: "Sign up error" },
  "auth.signUp.emptyFields": {
    tl: "Punan muna ang lahat ng field.",
    en: "Please fill out all fields first.",
  },
  "auth.signUp.passwordShort": {
    tl: (p) =>
      `Dapat may hindi bababa sa ${p.count} characters ang password.`,
    en: (p) => `Password must be at least ${p.count} characters.`,
  },
  "auth.signUp.verificationTitle": {
    tl: "Sign up verification",
    en: "Sign up verification",
  },
  "auth.signUp.sendFailed": {
    tl: "Hindi maipadala ang verification code. Subukan ulit.",
    en: "Failed to send a verification code. Please try again.",
  },
  "auth.signUp.codeSent": {
    tl: "Naipadala na ang verification code.",
    en: "Verification code sent.",
  },
  "auth.signUp.createFailedTitle": {
    tl: "Hindi magawa ang account",
    en: "Unable to create account",
  },
  "auth.signUp.genericError": {
    tl: "May naganap na error. Subukan ulit.",
    en: "Something went wrong. Please try again.",
  },

  "auth.verify.title": { tl: "I-verify ang email", en: "Verify your email" },
  "auth.verify.subtitle": {
    tl: (p) => `Nagpadala kami ng 6-digit code sa ${p.email}.`,
    en: (p) => `We sent a 6-digit code to ${p.email}.`,
  },
  "auth.verify.sentTo": {
    tl: "Nagpadala kami ng verification code sa",
    en: "We sent a verification code to",
  },
  "auth.verify.codeSentTitle": { tl: "Naipadala ang code", en: "Code sent" },
  "auth.verify.codeSentBody": {
    tl: "May bagong verification code sa email mo.",
    en: "A new verification code has been sent to your email.",
  },
  "auth.verify.resendFailedTitle": { tl: "Error", en: "Error" },
  "auth.verify.resendFailedBody": {
    tl: "Hindi maipadala ulit ang code. Subukan ulit.",
    en: "Failed to resend the code. Please try again.",
  },
  "auth.verify.codeLabel": { tl: "Verification code", en: "Verification code" },
  "auth.verify.submit": { tl: "I-verify", en: "Verify" },
  "auth.verify.verified": {
    tl: "Na-verify na ang email mo!",
    en: "Your email is verified!",
  },
  "auth.verify.noCode": {
    tl: "Walang natanggap na code?",
    en: "Didn't get a code?",
  },
  "auth.verify.resend": {
    tl: "Ipadala ulit ang code",
    en: "Resend code",
  },
  "auth.verify.resendIn": {
    tl: (p) => `Ipadala ulit sa ${p.seconds}s`,
    en: (p) => `Resend in ${p.seconds}s`,
  },
  "auth.verify.help": {
    tl: "Tingnan ang spam folder o subukan ulit.",
    en: "Check your spam folder or try again.",
  },
  "auth.verify.errorTitle": {
    tl: "Verification error",
    en: "Verification error",
  },
  "auth.verify.invalidCode": {
    tl: "Ilagay ang 6-digit code.",
    en: "Enter the 6-digit code.",
  },
  "auth.verify.successTitle": { tl: "Na-verify na", en: "Verified" },
  "auth.verify.successBody": {
    tl: "Pwede ka nang magpatuloy.",
    en: "You can continue now.",
  },

  "auth.forgot.header": { tl: "I-reset ang password", en: "Reset password" },
  "auth.forgot.stage1Title": {
    tl: "Nakalimutan ang password?",
    en: "Forgot your password?",
  },
  "auth.forgot.stage1Subtitle": {
    tl: "Ilagay ang email mo at padadalhan ka namin ng reset code.",
    en: "Enter your email and we'll send you a reset code.",
  },
  "auth.forgot.emailLabel": { tl: "Email address", en: "Email address" },
  "auth.forgot.emailPlaceholder": {
    tl: "Ilagay ang iyong email",
    en: "Enter your email",
  },
  "auth.forgot.sendCode": { tl: "Ipadala ang code", en: "Send code" },
  "auth.forgot.stage2Title": { tl: "Ilagay ang code", en: "Enter the code" },
  "auth.forgot.stage2Subtitle": {
    tl: "Ilagay ang 6-digit code na ipinadala sa",
    en: "Enter the 6-digit code sent to",
  },
  "auth.forgot.verifyCode": { tl: "I-verify ang code", en: "Verify code" },
  "auth.forgot.noReceive": {
    tl: "Walang natanggap?",
    en: "Didn't receive it?",
  },
  "auth.forgot.resendIn": {
    tl: (p) => `Ipadala ulit sa ${p.seconds}s`,
    en: (p) => `Resend in ${p.seconds}s`,
  },
  "auth.forgot.resend": { tl: "Ipadala ulit", en: "Resend" },
  "auth.forgot.wrongEmail": { tl: "Maling email?", en: "Wrong email?" },
  "auth.forgot.changeEmail": { tl: "Palitan ang email", en: "Change email" },
  "auth.forgot.stage3Title": { tl: "Bagong password", en: "New password" },
  "auth.forgot.stage3Subtitle": {
    tl: "Gumawa ng bagong password para sa account mo.",
    en: "Create a new password for your account.",
  },
  "auth.forgot.newPassword": { tl: "Bagong password", en: "New password" },
  "auth.forgot.newPasswordPlaceholder": {
    tl: "Ilagay ang bagong password",
    en: "Enter new password",
  },
  "auth.forgot.confirmPassword": {
    tl: "I-confirm ang password",
    en: "Confirm password",
  },
  "auth.forgot.confirmPlaceholder": {
    tl: "Ulitin ang bagong password",
    en: "Repeat new password",
  },
  "auth.forgot.helper": {
    tl: (p) => `Hindi bababa sa ${p.count} characters.`,
    en: (p) => `At least ${p.count} characters.`,
  },
  "auth.forgot.submit": {
    tl: "I-update ang password",
    en: "Update password",
  },
  "auth.forgot.showPassword": {
    tl: "Ipakita ang password",
    en: "Show password",
  },
  "auth.forgot.hidePassword": {
    tl: "Itago ang password",
    en: "Hide password",
  },
  "auth.forgot.errorTitle": { tl: "Reset error", en: "Reset error" },
  "auth.forgot.mismatch": {
    tl: "Hindi magkatugma ang mga password.",
    en: "The passwords don't match.",
  },
  "auth.forgot.digitA11y": {
    tl: (p) => `Numero ${p.index}`,
    en: (p) => `Digit ${p.index}`,
  },
  "auth.forgot.invalidEmail": {
    tl: "Ilagay ang tamang email address.",
    en: "Enter a valid email address.",
  },
  "auth.forgot.notFound": {
    tl: "Walang account na nahanap sa email na iyon.",
    en: "No account was found with that email address.",
  },
  "auth.forgot.sendFailed": {
    tl: "Hindi maipadala ang reset code. Tingnan ang email at subukan ulit.",
    en: "We couldn't send a reset code. Check the email address and try again.",
  },
  "auth.forgot.invalidCode": {
    tl: "Mali o lipas na ang code. Humingi ng bago.",
    en: "That code is invalid or has expired. Request a new one.",
  },
  "auth.forgot.codePrompt": {
    tl: (p) => `Ilagay ang ${p.count}-digit code mula sa email mo.`,
    en: (p) => `Enter the ${p.count}-digit code from your email.`,
  },
  "auth.forgot.resendFailed": {
    tl: "Hindi maipadala ulit ang code. Subukan ulit.",
    en: "Couldn't resend the code. Please try again.",
  },
  "auth.forgot.codeSentTitle": { tl: "Naipadala ang code", en: "Code sent" },
  "auth.forgot.codeSentBody": {
    tl: "May bagong reset code sa email mo.",
    en: "A new reset code is on its way to your email.",
  },
  "auth.forgot.twoStep": {
    tl: "Kailangan ng two-step verification. Mag-sign in para ma-secure ang account mo.",
    en: "Two-step verification is required. Sign in to finish securing your account.",
  },
  "auth.forgot.restart": {
    tl: "Hindi ma-update ang password. Simulan ulit ang reset.",
    en: "The password couldn't be updated. Please restart the reset flow.",
  },
  "auth.forgot.passwordUpdatedTitle": {
    tl: "Na-update ang password",
    en: "Password updated",
  },
  "auth.forgot.passwordUpdatedBody": {
    tl: "Naka-sign in ka na gamit ang bagong password.",
    en: "You're now signed in with your new password.",
  },
  "auth.forgot.updateFailed": {
    tl: "Hindi ma-update ang password. Subukan ulit.",
    en: "The password couldn't be updated. Please try again.",
  },

  // ---------------------------------------------------------------------------
  // Onboarding
  // ---------------------------------------------------------------------------
  "onboard.welcome.s1.subheading": {
    tl: "KASAMA SA BAWAT PANANIM",
    en: "WITH YOU IN EVERY CROP",
  },
  "onboard.welcome.s1.headline": {
    tl: "Kaagapay mo sa pag-aalaga ng iyong mga pananim.",
    en: "Your partner in caring for your crops.",
  },
  "onboard.welcome.s1.description": {
    tl: "Kilalanin ang SIPAT, isang kasangga sa pagsubaybay sa kalagayan ng iyong mga halaman.",
    en: "Meet SIPAT, a companion for keeping track of your plants' health.",
  },
  "onboard.welcome.s2.subheading": {
    tl: "KAAGAPAY SA PAG-AALAGA",
    en: "A PARTNER IN CARE",
  },
  "onboard.welcome.s2.headline": {
    tl: "May kasama ka sa pagsubaybay sa iyong pananim.",
    en: "You're not alone in watching over your crops.",
  },
  "onboard.welcome.s2.description": {
    tl: "Tuklasin ang mga posibleng sakit at peste at makatanggap ng mga rekomendasyong makatutulong sa pangangalaga ng iyong mga halaman.",
    en: "Discover possible diseases and pests and get recommendations that help you care for your plants.",
  },
  "onboard.welcome.s3.subheading": {
    tl: "KASAMA MO ANG SIPAT",
    en: "SIPAT IS WITH YOU",
  },
  "onboard.welcome.s3.headline": {
    tl: "Simulan natin ang pag-aalaga!",
    en: "Let's start caring for your crops!",
  },
  "onboard.welcome.s3.description": {
    tl: "Gamitin ang SIPAT bilang karagdagang gabay sa pagsubaybay at pangangalaga ng iyong mga pananim.",
    en: "Use SIPAT as an extra guide for monitoring and caring for your crops.",
  },
  "onboard.welcome.skip": { tl: "Laktawan", en: "Skip" },
  "onboard.welcome.next": { tl: "Susunod", en: "Next" },
  "onboard.welcome.start": { tl: "Magsimula Na", en: "Get started" },

  "onboard.register.r1.title": {
    tl: "Welcome sa SIPAT!",
    en: "Welcome to SIPAT!",
  },
  "onboard.register.r1.description": {
    tl: "Kasama mo kami sa pag-aalaga ng iyong mga pananim.",
    en: "We're with you in caring for your crops.",
  },
  "onboard.register.r2.title": {
    tl: "I-video ang iyong pananim!",
    en: "Record your crops!",
  },
  "onboard.register.r2.description": {
    tl: "Kunan ng maikling video ang iyong mga pananim.",
    en: "Take a short video of your crops.",
  },
  "onboard.register.r3.title": {
    tl: "Alamin ang problema!",
    en: "Find out the problem!",
  },
  "onboard.register.r3.description": {
    tl: "Tuklasin ang mga sakit at peste sa tulong ng AI.",
    en: "Discover diseases and pests with the help of AI.",
  },
  "onboard.register.r4.title": {
    tl: "Alamin ang dapat gawin!",
    en: "Learn what to do!",
  },
  "onboard.register.r4.description": {
    tl: "Sundin ang mga simpleng gabay sa pag-aalaga ng pananim.",
    en: "Follow simple guides for caring for your crops.",
  },
  "onboard.register.r5.title": {
    tl: "Kahit walang internet!",
    en: "Even without internet!",
  },
  "onboard.register.r5.description": {
    tl: "Mag-record ng video at buksan ang mga naka-save na gabay.",
    en: "Record videos and open saved guides.",
  },
  "onboard.register.r6.title": {
    tl: "Piliin ang iyong mga pananim!",
    en: "Choose your crops!",
  },
  "onboard.register.r6.description": {
    tl: "Piliin ang mga pananim na iyong itinatanim.",
    en: "Select the crops you grow.",
  },
  "onboard.register.r7.title": {
    tl: "Tara, magsimula na!",
    en: "Let's get started!",
  },
  "onboard.register.r7.description": {
    tl: "Mas madaling pag-aalaga ng pananim, kasama ang SIPAT!",
    en: "Caring for crops is easier with SIPAT!",
  },
  "onboard.register.skip": { tl: "Laktawan", en: "Skip" },
  "onboard.register.skipA11y": {
    tl: "Laktawan ang onboarding",
    en: "Skip onboarding",
  },
  "onboard.register.back": { tl: "Bumalik", en: "Back" },
  "onboard.register.continue": { tl: "Magpatuloy", en: "Continue" },
  "onboard.register.start": { tl: "Magsimula", en: "Get started" },
  "onboard.register.step": {
    tl: (p) => `${p.current} ng ${p.total}`,
    en: (p) => `${p.current} of ${p.total}`,
  },

  // ---------------------------------------------------------------------------
  // Home
  // ---------------------------------------------------------------------------
  "home.recentDiagnoses": {
    tl: "Mga nakaraang diagnosis",
    en: "Recent diagnoses",
  },
  "home.seeMore": { tl: "Tingnan lahat", en: "See all" },
  "home.emptyTitle": { tl: "Wala pang diagnosis", en: "No diagnoses yet" },
  "home.emptyBody": {
    tl: "Mag-record ng maikling video ng iyong pananim para makakuha ng diagnosis.",
    en: "Record a short video of your crops to get a diagnosis.",
  },
  "home.recordVideo": { tl: "Mag-record ng video", en: "Record a video" },
  "home.flora": { tl: "Flora", en: "Flora" },
  "home.floraHint": {
    tl: "Ang AI assistant mo sa pananim",
    en: "Your AI crop assistant",
  },
  "home.floraPlaceholder": {
    tl: "Magtanong tungkol sa iyong pananim...",
    en: "Ask something about your crops...",
  },
  "home.voiceComingSoon": {
    tl: "Malapit na ang voice input.",
    en: "Voice input is coming soon.",
  },
  "home.voiceListening": {
    tl: "Nakikinig... magsalita ka lang.",
    en: "Listening... go ahead and speak.",
  },
  "home.voiceStop": {
    tl: "Itigil ang voice input",
    en: "Stop voice input",
  },
  "home.voiceStart": { tl: "Magsalita", en: "Speak" },
  "home.greetingMorning": { tl: "Magandang umaga", en: "Good morning" },
  "home.greetingAfternoon": { tl: "Magandang hapon", en: "Good afternoon" },
  "home.greetingEvening": { tl: "Magandang gabi", en: "Good evening" },
  "home.openProfile": { tl: "Buksan ang profile", en: "Open profile" },
  "home.openNotifications": {
    tl: "Buksan ang notifications",
    en: "Open notifications",
  },
  "home.openChat": { tl: "Kausapin si Flora", en: "Chat with Flora" },
  "home.offlineBadge": { tl: "Offline mode", en: "Offline mode" },
  "home.agriTip": { tl: "Agri tip", en: "Agri tip" },
  "tipCategory.pestPrevention": {
    tl: "Pag-iwas sa peste",
    en: "Pest prevention",
  },
  "tipCategory.watering": { tl: "Pagdidilig", en: "Watering" },
  "tipCategory.sanitation": { tl: "Kalinisan", en: "Sanitation" },
  "tipCategory.diseaseMonitoring": {
    tl: "Pagsubaybay sa sakit",
    en: "Disease monitoring",
  },
  "tipCategory.plantCare": {
    tl: "Pag-aalaga ng halaman",
    en: "Plant care",
  },
  "tipCategory.monitoring": { tl: "Pagsubaybay", en: "Monitoring" },
  "tipCategory.diseasePrevention": {
    tl: "Pag-iwas sa sakit",
    en: "Disease prevention",
  },
  "tipCategory.symptomAwareness": {
    tl: "Pagkilala sa sintomas",
    en: "Symptom awareness",
  },
  "tipCategory.safePestManagement": {
    tl: "Ligtas na pest control",
    en: "Safe pest management",
  },
  "tipCategory.weedManagement": {
    tl: "Pagkontrol ng damo",
    en: "Weed management",
  },
  "location.turnOnToSee": {
    tl: "I-on ang location para makita kung nasaan ka.",
    en: "Turn on location to see where you are.",
  },
  "location.offInSettings": {
    tl: "Naka-off ang location para sa SIPAT. I-enable ito sa Settings.",
    en: "Location is off for SIPAT. Enable it in Settings.",
  },
  "location.deviceOff": {
    tl: "Naka-off ang location ng device. I-on ito para makita ang lugar mo.",
    en: "Device location is off. Turn it on to see your place.",
  },
  "location.noFix": {
    tl: "Hindi makuha ang lokasyon. Pindutin para subukan ulit.",
    en: "Couldn't get a location fix. Tap to try again.",
  },
  "location.readFailed": {
    tl: "Hindi mabasa ang lokasyon mo. Pindutin para subukan ulit.",
    en: "Couldn't read your location. Tap to try again.",
  },

  // ---------------------------------------------------------------------------
  // Weather
  // ---------------------------------------------------------------------------
  "weather.locating": {
    tl: "Hinahanap ang lokasyon...",
    en: "Finding your location...",
  },
  "weather.locationDenied": {
    tl: "Hindi available ang lokasyon",
    en: "Location unavailable",
  },
  "weather.turnOnLocation": {
    tl: "I-on ang location",
    en: "Turn on location",
  },
  "weather.locationNeeded": {
    tl: "I-on ang location para makita ang weather sa lugar mo.",
    en: "Turn on location to see the weather where you are.",
  },
  "weather.retry": { tl: "Subukan ulit", en: "Try again" },
  "weather.refresh": {
    tl: "I-refresh ang weather",
    en: "Refresh weather",
  },
  "weather.offlineTitle": {
    tl: "Walang weather ngayon",
    en: "Weather unavailable",
  },
  "weather.offlineBody": {
    tl: "Kailangan ng internet para sa weather.",
    en: "An internet connection is needed for weather.",
  },
  "weather.humidity": { tl: "Halumigmig", en: "Humidity" },
  "weather.wind": { tl: "Hangin", en: "Wind" },
  "weather.rainChance": {
    tl: "Tsansang umulan",
    en: "Chance of rain",
  },
  "weather.feelsLike": { tl: "Pakiramdam", en: "Feels like" },
  "weather.loading": { tl: "Naglo-load...", en: "Loading..." },
  "weather.loadingLocal": {
    tl: "Naglo-load ng local weather...",
    en: "Loading local weather...",
  },
  "weather.cannotDisplay": {
    tl: "Hindi maipakita ang local weather ngayon.",
    en: "Local weather information cannot be displayed right now.",
  },
  "weather.unavailable": { tl: "Hindi available", en: "Unavailable" },
  "weather.yourArea": { tl: "Lugar mo", en: "Your area" },
  "weather.noData": { tl: "Walang data", en: "No data" },
  "weather.unavailableBody": {
    tl: "Hindi maipakita ang local conditions ngayon. Hindi ito makakaapekto sa diagnosis ng pananim mo.",
    en: "Local conditions can't be shown right now. This won't affect your crop diagnosis.",
  },
  "weather.condition": { tl: "Kondisyon", en: "Condition" },
  "weather.condition.clearSky": {
    tl: "Maaliwalas ang langit",
    en: "Clear sky",
  },
  "weather.condition.mainlyClear": {
    tl: "Medyo maaliwalas",
    en: "Mainly clear",
  },
  "weather.condition.partlyCloudy": {
    tl: "Bahagyang maulap",
    en: "Partly cloudy",
  },
  "weather.condition.overcast": { tl: "Maulap", en: "Overcast" },
  "weather.condition.fog": { tl: "Hamog", en: "Fog" },
  "weather.condition.rimeFog": {
    tl: "Hamog na nagyeyelo",
    en: "Depositing rime fog",
  },
  "weather.condition.lightDrizzle": {
    tl: "Mahinang ambon",
    en: "Light drizzle",
  },
  "weather.condition.moderateDrizzle": {
    tl: "Katamtamang ambon",
    en: "Moderate drizzle",
  },
  "weather.condition.denseDrizzle": {
    tl: "Malakas na ambon",
    en: "Dense drizzle",
  },
  "weather.condition.lightFreezingDrizzle": {
    tl: "Mahinang nagyeyelong ambon",
    en: "Light freezing drizzle",
  },
  "weather.condition.denseFreezingDrizzle": {
    tl: "Malakas na nagyeyelong ambon",
    en: "Dense freezing drizzle",
  },
  "weather.condition.slightRain": { tl: "Mahinang ulan", en: "Slight rain" },
  "weather.condition.moderateRain": {
    tl: "Katamtamang ulan",
    en: "Moderate rain",
  },
  "weather.condition.heavyRain": { tl: "Malakas na ulan", en: "Heavy rain" },
  "weather.condition.lightFreezingRain": {
    tl: "Mahinang nagyeyelong ulan",
    en: "Light freezing rain",
  },
  "weather.condition.heavyFreezingRain": {
    tl: "Malakas na nagyeyelong ulan",
    en: "Heavy freezing rain",
  },
  "weather.condition.slightSnowFall": {
    tl: "Mahinang pag-ulan ng niyebe",
    en: "Slight snow fall",
  },
  "weather.condition.moderateSnowFall": {
    tl: "Katamtamang pag-ulan ng niyebe",
    en: "Moderate snow fall",
  },
  "weather.condition.heavySnowFall": {
    tl: "Malakas na pag-ulan ng niyebe",
    en: "Heavy snow fall",
  },
  "weather.condition.snowGrains": {
    tl: "Maliliit na butil ng niyebe",
    en: "Snow grains",
  },
  "weather.condition.slightRainShowers": {
    tl: "Mahinang panandaliang ulan",
    en: "Slight rain showers",
  },
  "weather.condition.moderateRainShowers": {
    tl: "Katamtamang panandaliang ulan",
    en: "Moderate rain showers",
  },
  "weather.condition.violentRainShowers": {
    tl: "Marahas na panandaliang ulan",
    en: "Violent rain showers",
  },
  "weather.condition.slightSnowShowers": {
    tl: "Mahinang panandaliang pag-ulan ng niyebe",
    en: "Slight snow showers",
  },
  "weather.condition.heavySnowShowers": {
    tl: "Malakas na panandaliang pag-ulan ng niyebe",
    en: "Heavy snow showers",
  },
  "weather.condition.thunderstorm": {
    tl: "Bagyong may kulog at kidlat",
    en: "Thunderstorm",
  },
  "weather.condition.thunderstormSlightHail": {
    tl: "Bagyong may kulog, kidlat, at mahinang graniso",
    en: "Thunderstorm with slight hail",
  },
  "weather.condition.thunderstormHeavyHail": {
    tl: "Bagyong may kulog, kidlat, at malakas na graniso",
    en: "Thunderstorm with heavy hail",
  },
  "weather.condition.unknown": { tl: "Hindi alam", en: "Unknown" },
  "location.current": {
    tl: (p) => `Kasalukuyang lokasyon: ${p.place}. Pindutin para i-refresh.`,
    en: (p) => `Current location: ${p.place}. Tap to refresh.`,
  },
  "location.retryA11y": {
    tl: (p) => `${p.label} Pindutin para subukan ulit.`,
    en: (p) => `${p.label} Tap to try again.`,
  },

  // ---------------------------------------------------------------------------
  // Diagnosis list
  // ---------------------------------------------------------------------------
  "diag.title": { tl: "Mga Diagnosis", en: "Diagnoses" },
  "diag.subtitle": {
    tl: "Mga video scan at resulta ng AI",
    en: "Your video scans and AI results",
  },
  "diag.searchPlaceholder": {
    tl: "Hanapin ang diagnosis...",
    en: "Search diagnoses...",
  },
  "diag.filter": { tl: "Filter", en: "Filter" },
  "diag.filterAll": { tl: "Lahat", en: "All" },
  "diag.filterHealthy": { tl: "Malusog", en: "Healthy" },
  "diag.filterDisease": { tl: "Sakit", en: "Disease" },
  "diag.filterPest": { tl: "Peste", en: "Pest" },
  "diag.statusProcessing": { tl: "Pinoproseso", en: "Processing" },
  "diag.statusPending": { tl: "Naghihintay", en: "Pending" },
  "diag.statusCompleted": { tl: "Tapos na", en: "Completed" },
  "diag.statusFailed": { tl: "Nabigo", en: "Failed" },
  "diag.statusUploading": { tl: "Nag-a-upload", en: "Uploading" },
  "diag.statusQueued": { tl: "Naka-queue", en: "Queued" },
  "diag.statusUnknown": { tl: "Hindi alam", en: "Unknown" },
  "diag.emptyTitle": { tl: "Wala pang diagnosis", en: "No diagnoses yet" },
  "diag.emptyBody": {
    tl: "Mag-record ng video ng iyong pananim para makakuha ng diagnosis.",
    en: "Record a video of your crops to get a diagnosis.",
  },
  "diag.noResults": { tl: "Walang nahanap", en: "No results" },
  "diag.noResultsBody": {
    tl: "Subukan ang ibang search o filter.",
    en: "Try a different search or filter.",
  },
  "diag.recordVideo": { tl: "Mag-record ng video", en: "Record a video" },
  "diag.renameTitle": {
    tl: "Palitan ang pangalan",
    en: "Rename diagnosis",
  },
  "diag.renamePlaceholder": {
    tl: "Pangalan ng diagnosis",
    en: "Diagnosis name",
  },
  "diag.rename": { tl: "I-save", en: "Save" },
  "diag.retry": { tl: "Subukan ulit", en: "Try again" },
  "diag.deleteTitle": {
    tl: "Burahin ang diagnosis?",
    en: "Delete diagnosis?",
  },
  "diag.deleteBody": {
    tl: (p) => `Sigurado ka bang gusto mong burahin ang "${p.name}"?`,
    en: (p) => `Are you sure you want to delete "${p.name}"?`,
  },
  "diag.deleteConfirm": { tl: "Burahin", en: "Delete" },
  "diag.cancel": { tl: "Kanselahin", en: "Cancel" },
  "diag.retryFailedTitle": { tl: "Hindi ma-retry", en: "Couldn't retry" },
  "diag.retryFailedBody": {
    tl: "Subukan ulit mamaya.",
    en: "Please try again later.",
  },
  "diag.deleteFailedTitle": { tl: "Hindi mabura", en: "Couldn't delete" },
  "diag.deleteFailedBody": {
    tl: "Subukan ulit mamaya.",
    en: "Please try again later.",
  },
  "diag.renameFailedTitle": { tl: "Hindi ma-save", en: "Couldn't save" },
  "diag.renameFailedBody": {
    tl: "Subukan ulit mamaya.",
    en: "Please try again later.",
  },
  "diag.noVideo": { tl: "Walang video", en: "No video" },
  "diag.untitledVideo": { tl: "Walang pangalang video", en: "Untitled video" },
  "diag.analysisComplete": {
    tl: "Tapos na ang analysis",
    en: "Analysis complete",
  },
  "diag.waitingUpload": {
    tl: "Naghihintay ma-upload",
    en: "Waiting to upload",
  },
  "diag.queuedAnalysis": {
    tl: "Naka-queue para sa analysis",
    en: "Queued for analysis",
  },
  "diag.analyzingVideo": {
    tl: "Sinusuri ang video",
    en: "Analyzing video",
  },
  "diag.analyzing": { tl: "Sinusuri", en: "Analyzing" },
  "diag.openA11y": {
    tl: (p) => `Buksan ang diagnosis ${p.title}`,
    en: (p) => `Open diagnosis ${p.title}`,
  },
  "diag.analysisFailed": {
    tl: "Nabigo ang analysis",
    en: "Analysis failed",
  },
  "diag.analysisCancelled": {
    tl: "Kinansela ang analysis",
    en: "Analysis cancelled",
  },
  "diag.unknownStatus": {
    tl: "Hindi alam ang status",
    en: "Unknown status",
  },
  "diag.headerSubtitle": {
    tl: "History ng analysis ng pananim mo",
    en: "Your crop analysis history",
  },
  "diag.filterToday": { tl: "Today", en: "Today" },
  "diag.filterYesterday": { tl: "Yesterday", en: "Yesterday" },
  "diag.filterLast3Days": { tl: "Last 3 days", en: "Last 3 days" },
  "diag.filterLast7Days": { tl: "Last 7 days", en: "Last 7 days" },
  "diag.filterOlder": { tl: "Older", en: "Older" },
  "diag.filterByDate": {
    tl: "I-filter ang mga diagnosis ayon sa petsa",
    en: "Filter diagnoses by date",
  },
  "diag.renameAction": { tl: "Palitan ang pangalan", en: "Rename" },
  "diag.retryAnalysis": {
    tl: "Subukan ulit ang analysis",
    en: "Retry analysis",
  },
  "diag.deleteVideo": { tl: "Burahin ang video", en: "Delete video" },
  "diag.deleteVideoTitle": {
    tl: "Burahin ang video?",
    en: "Delete video?",
  },
  "diag.deleteVideoBody": {
    tl: (p) =>
      `Permanenteng mabubura ang "${p.name}". Sigurado ka ba?`,
    en: (p) => `"${p.name}" will be permanently removed.`,
  },
  "diag.noVideosTitle": { tl: "Wala pang video", en: "No videos yet" },
  "diag.noVideosBody": {
    tl: "Mag-record ng maikling video ng iyong pananim para makapagsimula.",
    en: "Record a short video of your crops to get started.",
  },
  "diag.confidenceLabel": { tl: "kumpyansa", en: "confidence" },
  "diag.filterLabel": {
    tl: "I-filter ang mga diagnosis",
    en: "Filter diagnoses",
  },
  "diag.searchLabel": {
    tl: "Hanapin ang mga diagnosis",
    en: "Search diagnoses",
  },
  "diag.finding": { tl: "Finding", en: "Finding" },

  // ---------------------------------------------------------------------------
  // Diagnosis detail
  // ---------------------------------------------------------------------------
  "diag.detail.title": { tl: "Diagnosis", en: "Diagnosis" },
  "diag.detail.notFound": {
    tl: "Hindi mahanap ang diagnosis",
    en: "Diagnosis not found",
  },
  "diag.detail.viewDiagnoses": {
    tl: "Tingnan ang mga diagnosis",
    en: "View my diagnoses",
  },
  "diag.detail.loadError": {
    tl: "Hindi ma-load ang diagnosis",
    en: "Couldn't load the diagnosis",
  },
  "diag.detail.retry": { tl: "Subukan ulit", en: "Try again" },
  "diag.detail.saved": { tl: "Naka-save", en: "Saved" },
  "diag.detail.save": { tl: "I-save", en: "Save" },
  "diag.detail.unsave": { tl: "Alisin sa saved", en: "Remove from saved" },
  "diag.detail.viewEvidence": {
    tl: "Tingnan ang ebidensya",
    en: "View evidence",
  },
  "diag.detail.observed": {
    tl: "Mga naobserbahan",
    en: "Observed",
  },
  "diag.detail.recommended": {
    tl: "Mga rekomendasyon",
    en: "Recommended actions",
  },
  "diag.detail.otherFindings": {
    tl: "Iba pang findings",
    en: "Other findings",
  },
  "diag.detail.noFindings": {
    tl: "Walang nakitang problema",
    en: "No problems found",
  },
  "diag.detail.confidence": { tl: "Kumpyansa", en: "Confidence" },
  "diag.detail.modelConfidence": {
    tl: "Kumpyansa ng AI model",
    en: "AI model confidence",
  },
  "diag.detail.healthy": {
    tl: "Mukhang malusog",
    en: "Looks healthy",
  },
  "diag.detail.affected": {
    tl: "Apektadong bahagi",
    en: "Affected part",
  },
  "diag.detail.crop": { tl: "Pananim", en: "Crop" },
  "diag.detail.condition": { tl: "Kondisyon", en: "Condition" },
  "diag.detail.aboutCondition": {
    tl: "Tungkol sa kondisyon",
    en: "About the condition",
  },
  "diag.detail.severity": { tl: "Lubha", en: "Severity" },
  "diag.detail.localName": {
    tl: "Lokal na pangalan",
    en: "Local name",
  },
  "diag.detail.symptoms": { tl: "Mga sintomas", en: "Symptoms" },
  "diag.detail.favorable": {
    tl: "Mga kondisyon na pabor sa sakit",
    en: "Favorable conditions",
  },
  "diag.detail.spreads": {
    tl: "Paano kumakalat",
    en: "How it spreads",
  },
  "diag.detail.prevention": { tl: "Paghahanda", en: "Prevention" },
  "diag.detail.treatment": { tl: "Paggamot", en: "Treatment" },
  "diag.detail.safety": { tl: "Kaligtasan", en: "Safety" },
  "diag.detail.sources": { tl: "Mga source", en: "Sources" },
  "diag.detail.notAvailable": {
    tl: "Walang available na impormasyon",
    en: "No information available",
  },
  "diag.detail.speak": {
    tl: "Basahin nang malakas",
    en: "Read aloud",
  },
  "diag.detail.stopSpeaking": {
    tl: "Itigil ang pagbasa",
    en: "Stop reading",
  },
  "diag.detail.refresh": { tl: "I-refresh", en: "Refresh" },
  "diag.detail.status": { tl: "Status", en: "Status" },
  "diag.detail.recorded": { tl: "Na-record", en: "Recorded" },
  "diag.detail.duration": { tl: "Tagal", en: "Duration" },
  "diag.detail.noSummary": {
    tl: "Wala pang buod",
    en: "No summary yet",
  },
  "diag.detail.step": {
    tl: (p) => `Hakbang ${p.step}`,
    en: (p) => `Step ${p.step}`,
  },
  "diag.detail.stepTitle": {
    tl: (p) => `Hakbang ${p.step}: ${p.title}`,
    en: (p) => `Step ${p.step}: ${p.title}`,
  },
  "diag.detail.savedTitle": { tl: "Naka-save na", en: "Saved" },
  "diag.detail.savedBody": {
    tl: "Naka-save na ang diagnosis na ito.",
    en: "This diagnosis is now saved.",
  },
  "diag.detail.unsavedTitle": {
    tl: "Naalis sa saved",
    en: "Removed from saved",
  },
  "diag.detail.saveFailedTitle": {
    tl: "Hindi ma-save",
    en: "Couldn't save",
  },
  "diag.detail.saveFailedBody": {
    tl: "Subukan ulit mamaya.",
    en: "Please try again later.",
  },
  "diag.detail.evidenceTitle": { tl: "Ebidensya", en: "Evidence" },
  "diag.detail.aiDisclaimer": {
    tl: "Ang resulta ay gabay lamang. Kumpirmahin pa rin sa eksperto.",
    en: "Results are a guide only. Confirm with an expert.",
  },
  "diag.detail.navTitle": {
    tl: "Detalye ng diagnosis",
    en: "Diagnosis details",
  },
  "diag.detail.goBack": { tl: "Bumalik", en: "Go back" },
  "diag.detail.moreOptions": { tl: "Iba pang opsyon", en: "More options" },
  "diag.detail.saveDiagnosis": {
    tl: "I-save ang diagnosis",
    en: "Save diagnosis",
  },
  "diag.detail.removeSavedA11y": {
    tl: "Alisin ang diagnosis sa saved",
    en: "Remove diagnosis from saved",
  },
  "diag.detail.noEvidenceImage": {
    tl: "Walang larawan ng ebidensya",
    en: "No evidence image",
  },
  "diag.detail.unknownCondition": {
    tl: "Hindi alam na kondisyon",
    en: "Unknown condition",
  },
  "diag.detail.cropNotIdentified": {
    tl: "Hindi matukoy ang pananim",
    en: "Crop not identified",
  },
  "diag.detail.foundOn": {
    tl: (p) => `${p.disease}, nahanap sa ${p.crop}`,
    en: (p) => `${p.disease}, found on ${p.crop}`,
  },
  "diag.detail.noFindingsLabel": {
    tl: "Walang finding",
    en: "No findings",
  },
  "diag.detail.unidentifiedCondition": {
    tl: "Hindi matukoy na kondisyon",
    en: "Unidentified condition",
  },
  "diag.detail.noConditions": {
    tl: "Walang nakitang kondisyon",
    en: "No conditions detected",
  },
  "diag.detail.savedErrorTitle": {
    tl: "Hindi ma-update ang saved",
    en: "Couldn't update saved diagnosis",
  },
  "diag.detail.savedErrorBody": {
    tl: "Tingnan ang koneksyon at subukan ulit.",
    en: "Please check your connection and try again.",
  },
  "diag.detail.videoDiagnosis": {
    tl: (p) => `Video diagnosis / ${p.reference}`,
    en: (p) => `Video diagnosis / ${p.reference}`,
  },
  "diag.detail.observedSymptoms": {
    tl: "Mga naobserbahang sintomas",
    en: "Observed symptoms",
  },
  "diag.detail.observedSymptomsLabel": {
    tl: "mga naobserbahang sintomas",
    en: "observed symptoms",
  },
  "diag.detail.recommendedActionsLabel": {
    tl: "lahat ng rekomendasyon",
    en: "all recommended actions",
  },
  "diag.detail.stepDetails": {
    tl: (p) => `Hakbang ${p.step}. ${p.details}`,
    en: (p) => `Step ${p.step}. ${p.details}`,
  },
  "diag.detail.noActions": {
    tl: "Walang partikular na aksyon na iminungkahi para sa clip na ito.",
    en: "No specific actions were suggested for this clip.",
  },
  "diag.detail.backToHistory": {
    tl: "Bumalik sa history ng diagnosis",
    en: "Back to diagnosis history",
  },
  "diag.detail.probableDisease": {
    tl: "Malamang sakit",
    en: "Probable disease",
  },
  "diag.detail.likelyDisease": {
    tl: "Posibleng sakit",
    en: "Likely disease",
  },
  "diag.detail.possibleDisease": {
    tl: "Pwedeng sakit",
    en: "Possible disease",
  },
  "diag.detail.uncertainFinding": {
    tl: "Hindi tiyak na finding",
    en: "Uncertain finding",
  },
  "diag.detail.diagnosisFallback": {
    tl: "Diagnosis",
    en: "Diagnosis",
  },
  "diag.detail.leafCondition": {
    tl: (p) => `Kondisyon ng dahon ng ${p.crop}`,
    en: (p) => `${p.crop} leaf condition`,
  },
  "diag.detail.noSymptomsSummary": {
    tl: "Walang nakikitang sintomas sa clip na ito. Kung mukhang apektado pa rin ang halaman, subukan mag-record ng mas malapit at steady na video.",
    en: "No visible symptoms were detected in this clip. If the plant still looks affected, try recording a closer, steadier video.",
  },
  "diag.detail.observedSummary": {
    tl: (p) =>
      `${p.regions} region ng interest ang na-track sa humigit-kumulang ${p.seconds} segundo ng footage sa ${p.crop}. Tingnan ang evidence image para makita kung gaano na ito kalawak.`,
    en: (p) =>
      `${p.regions} region${Number(p.regions) === 1 ? "" : "s"} of interest ${
        Number(p.regions) === 1 ? "was" : "were"
      } tracked across roughly ${p.seconds} second${
        Number(p.seconds) === 1 ? "" : "s"
      } of footage on the ${p.crop}. Review the evidence image to judge how far it has spread.`,
  },

  // ---------------------------------------------------------------------------
  // Evidence preview
  // ---------------------------------------------------------------------------
  "evidence.title": { tl: "Ebidensya", en: "Evidence" },
  "evidence.loadError": {
    tl: "Hindi ma-load ang impormasyon ng sakit",
    en: "Failed to load disease info",
  },
  "evidence.subtitle": {
    tl: "Mga na-detect na bahagi ng halaman",
    en: "Detected plant areas",
  },
  "evidence.noImages": {
    tl: "Walang available na larawan",
    en: "No images available",
  },
  "evidence.noImagesBody": {
    tl: "Hindi kami makakuha ng malinaw na frame para sa finding na ito.",
    en: "We couldn't get a clear frame for this finding.",
  },
  "evidence.averageConfidence": {
    tl: "Average na kumpyansa",
    en: "Average confidence",
  },
  "evidence.about": {
    tl: "Tungkol sa kondisyon",
    en: "About the condition",
  },
  "evidence.severity": {
    tl: (p) => `Lubha: ${p.level}`,
    en: (p) => `Severity: ${p.level}`,
  },
  "evidence.localName": {
    tl: "Lokal na pangalan",
    en: "Local name",
  },
  "evidence.symptoms": { tl: "Mga sintomas", en: "Symptoms" },
  "evidence.favorable": {
    tl: "Mga pabor na kondisyon",
    en: "Favorable conditions",
  },
  "evidence.spreads": {
    tl: "Paano kumakalat",
    en: "How it spreads",
  },
  "evidence.prevention": { tl: "Paghahanda", en: "Prevention" },
  "evidence.treatment": { tl: "Paggamot", en: "Treatment" },
  "evidence.safety": { tl: "Kaligtasan", en: "Safety" },
  "evidence.sources": { tl: "Mga source", en: "Sources" },
  "evidence.notAvailable": { tl: "Walang available", en: "Not available" },
  "evidence.finding": { tl: "Finding", en: "Finding" },
  "evidence.confidence": { tl: "Kumpyansa", en: "Confidence" },
  "evidence.speak": {
    tl: "Basahin nang malakas",
    en: "Read aloud",
  },
  "evidence.goBack": { tl: "Bumalik", en: "Go back" },
  "evidence.noEvidenceImages": {
    tl: "Walang larawan ng ebidensya",
    en: "No evidence images",
  },
  "evidence.aboutThisCondition": {
    tl: "Tungkol sa kondisyong ito",
    en: "About this condition",
  },
  "evidence.aboutConditionLabel": {
    tl: "tungkol sa kondisyon ng ebidensya",
    en: "about the evidence condition",
  },
  "evidence.localNamePrefix": {
    tl: (p) => `O sa Filipino ay ${p.name}`,
    en: (p) => `Also called ${p.name} in Filipino`,
  },
  "evidence.symptomsSpoken": {
    tl: (p) => `at ang mga sintomas nito ay ${p.items}`,
    en: (p) => `and its symptoms are ${p.items}`,
  },
  "evidence.favorableSpoken": {
    tl: (p) => `Mga pabor na kondisyon: ${p.items}`,
    en: (p) => `Favorable conditions: ${p.items}`,
  },
  "evidence.transmissionSpoken": {
    tl: (p) => `Kumakalat ito dahil sa ${p.items}`,
    en: (p) => `It spreads through ${p.items}`,
  },
  "evidence.preventionSpoken": {
    tl: (p) => `Para mapigilan ang pagkalat: ${p.items}`,
    en: (p) => `To prevent it: ${p.items}`,
  },
  "evidence.safetySpoken": {
    tl: (p) => `At para sa kaligtasan: ${p.items}`,
    en: (p) => `And for safety: ${p.items}`,
  },
  "evidence.severityLabel": {
    tl: (p) => `${p.level} na severity`,
    en: (p) => `${p.level} severity`,
  },
  "evidence.localNameLabel": { tl: "Sa Filipino", en: "In Filipino" },
  "evidence.noGuidance": {
    tl: "Wala pang detalyadong gabay para sa kondisyong ito.",
    en: "Detailed guidance for this condition is not available yet.",
  },
  "evidence.average": { tl: "Average", en: "Average" },
  "glossary.termDefinition": {
    tl: "Kahulugan ng term",
    en: "Term definition",
  },
  "glossary.closeDefinition": {
    tl: "Isara ang kahulugan",
    en: "Close definition",
  },
  "glossary.gotIt": { tl: "Naintindihan ko", en: "Got it" },

  // ---------------------------------------------------------------------------
  // Scan / preview
  // ---------------------------------------------------------------------------
  "scan.permissionTitle": {
    tl: "Kailangan ng camera access",
    en: "Camera access needed",
  },
  "scan.permissionBody": {
    tl: "Payagan ang camera para makapag-record ng video ng iyong pananim.",
    en: "Allow camera access to record videos of your crops.",
  },
  "scan.permissionGrant": { tl: "Payagan", en: "Allow" },
  "scan.permissionSettings": {
    tl: "Buksan ang settings",
    en: "Open settings",
  },
  "scan.recording": { tl: "Nagre-record", en: "Recording" },
  "scan.tapToStop": {
    tl: "Pindutin para itigil",
    en: "Tap to stop",
  },
  "scan.tapToStart": {
    tl: (p) => `Pindutin para mag-record (max ${p.seconds}s)`,
    en: (p) => `Tap to record (max ${p.seconds}s)`,
  },
  "scan.saving": { tl: "Sine-save...", en: "Saving..." },
  "scan.pickVideo": { tl: "Pumili ng video", en: "Pick a video" },
  "scan.galleryPermissionTitle": {
    tl: "Kailangan ng gallery access",
    en: "Gallery access needed",
  },
  "scan.galleryPermissionBody": {
    tl: "Payagan ang gallery para makapili ng video.",
    en: "Allow gallery access to pick a video.",
  },
  "scan.pickErrorTitle": {
    tl: "Hindi makapili ng video",
    en: "Couldn't pick a video",
  },
  "scan.pickErrorBody": { tl: "Subukan ulit.", en: "Please try again." },
  "scan.recordErrorTitle": {
    tl: "Hindi makapag-record",
    en: "Couldn't record",
  },
  "scan.recordErrorBody": { tl: "Subukan ulit.", en: "Please try again." },
  "scan.close": { tl: "Isara", en: "Close" },
  "scan.mute": { tl: "I-mute", en: "Mute" },
  "scan.unmute": { tl: "I-unmute", en: "Unmute" },
  "scan.uploading": { tl: "Nag-a-upload...", en: "Uploading..." },
  "scan.analyzing": { tl: "Sinusuri...", en: "Analyzing..." },
  "scan.requestingPermission": {
    tl: "Hinihingi ang camera at microphone permission...",
    en: "Requesting camera and microphone permission...",
  },
  "scan.permissionsRequired": {
    tl: "Kailangan ng permissions",
    en: "Permissions Required",
  },
  "scan.permissionsBody": {
    tl: "Payagan ang camera at microphone para makapag-record ng video ng halaman.",
    en: "Please grant camera and microphone permissions to record plant videos.",
  },
  "scan.goBack": { tl: "Bumalik", en: "Go Back" },
  "scan.closeScanner": { tl: "Isara ang scanner", en: "Close scanner" },
  "scan.title": { tl: "I-scan ang pananim", en: "Scan Plant" },
  "scan.muteMic": { tl: "I-mute ang microphone", en: "Mute microphone" },
  "scan.unmuteMic": {
    tl: "I-unmute ang microphone",
    en: "Unmute microphone",
  },
  "scan.scanning": { tl: "Nag-i-scan...", en: "Scanning..." },
  "scan.tapToStopScanning": {
    tl: "Pindutin para itigil ang scan",
    en: "Tap to stop scanning",
  },
  "scan.savingScan": {
    tl: "Sine-save ang scan mo...",
    en: "Saving your scan...",
  },
  "scan.tapToStartScanning": {
    tl: (p) => `Pindutin para magsimula (Max ${p.seconds}s)`,
    en: (p) => `Tap to start scanning (Max ${p.seconds}s)`,
  },
  "scan.mediaPermissionTitle": {
    tl: "Kailangan ng permission",
    en: "Permission Required",
  },
  "scan.mediaPermissionBody": {
    tl: "Payagan ang media library para makapag-upload ng video.",
    en: "Please grant media library access to upload a video.",
  },
  "scan.pickerErrorTitle": { tl: "Error", en: "Error" },
  "scan.pickerErrorBody": {
    tl: "Hindi mabuksan ang video picker.",
    en: "Could not open the video picker.",
  },
  "scan.galleryAccessA11y": {
    tl: "Pumili ng video mula sa gallery",
    en: "Pick a video from gallery",
  },
  "scan.recordFailed": {
    tl: "Hindi na-record ang video. Subukan ulit.",
    en: "Failed to record video. Please try again.",
  },
  "scan.trimHeader": { tl: "I-trim ang video", en: "Trim video" },
  "scan.trimSave": { tl: "I-trim", en: "Trim" },
  "scan.trimming": {
    tl: "Tine-trim ang video...",
    en: "Trimming video...",
  },
  "scan.trimTooLongTitle": {
    tl: "Masyadong mahaba ang video",
    en: "Video is too long",
  },
  "scan.trimTooLongBody": {
    tl: (p) =>
      `Hanggang ${p.seconds} segundo lang ang pwedeng i-scan. I-trim muna ang video para magpatuloy.`,
    en: (p) =>
      `Scans can be up to ${p.seconds} seconds. Trim the video first to continue.`,
  },
  "scan.trimFailedTitle": {
    tl: "Hindi na-trim ang video",
    en: "Couldn't trim the video",
  },
  "scan.trimFailedBody": {
    tl: "Subukan ulit o pumili ng ibang video.",
    en: "Try again or pick a different video.",
  },
  "scan.trimDiscardTitle": {
    tl: "Itapon ang pag-trim?",
    en: "Discard trimming?",
  },
  "scan.trimDiscardBody": {
    tl: "Mawawala ang mga pagbabago at hindi makakalipat sa preview.",
    en: "Your changes will be lost and you'll stay on the scanner.",
  },
  "scan.trimKeepEditing": {
    tl: "Magpatuloy",
    en: "Keep editing",
  },
  "scan.trimDiscardConfirm": { tl: "Itapon", en: "Discard" },
  "scan.trimAbortTitle": {
    tl: "Itigil ang pag-trim?",
    en: "Stop trimming?",
  },
  "scan.trimAbortBody": {
    tl: "Hindi pa tapos ang pag-trim. Itigil ito?",
    en: "The trim hasn't finished yet. Stop it?",
  },
  "scan.trimAbortStay": { tl: "Maghintay", en: "Keep waiting" },
  "scan.trimAbortConfirm": { tl: "Itigil", en: "Stop" },
  "scan.uploadsSyncedTitle": {
    tl: "Na-upload ang mga scan",
    en: "Scans uploaded",
  },
  "scan.uploadsSyncedBody": {
    tl: (p) =>
      `Matagumpay na na-upload ang ${p.count} naka-save na video.`,
    en: (p) =>
      `${p.count} saved ${Number(p.count) === 1 ? "video was" : "videos were"} uploaded successfully.`,
  },

  "chat.title": { tl: "Flora", en: "Flora" },
  "chat.subtitle": {
    tl: "AI na katulong sa pananim",
    en: "AI crop assistant",
  },
  "chat.emptyTitle": {
    tl: "Magtanong kahit ano kay Flora",
    en: "Ask Flora anything",
  },
  "chat.emptyBody": {
    tl: "Problema sa pananim, peste, pagdidilig, pataba — magpadala ng tanong sa ibaba para magsimula.",
    en: "Crop problems, pests, watering, fertilizer — send a question below to start.",
  },
  "chat.thinking": { tl: "Nag-iisip si Flora...", en: "Flora is thinking..." },
  "chat.listen": { tl: "Pakinggan", en: "Listen" },
  "chat.stop": { tl: "Itigil", en: "Stop" },
  "chat.readAloudA11y": {
    tl: "Basahin nang malakas ang sagot na ito",
    en: "Read this reply aloud",
  },
  "chat.stopReadingA11y": {
    tl: "Itigil ang pagbasa ng sagot na ito",
    en: "Stop reading this reply",
  },
  "chat.goBack": { tl: "Bumalik", en: "Go back" },
  "chat.voiceComingSoon": {
    tl: "Malapit na ang voice questions.",
    en: "Voice questions are coming soon.",
  },
  "chat.ttsErrorTitle": { tl: "Text to speech", en: "Text to speech" },
  "chat.copied": { tl: "Nakopya", en: "Copied" },
  "chat.copyFailedTitle": { tl: "Hindi nakopya", en: "Copy failed" },
  "chat.copyFailedBody": {
    tl: "Hindi nakopya ang text.",
    en: "The text could not be copied.",
  },
  "chat.askAbout": {
    tl: (p) => `Ano ang ${p.term}?`,
    en: (p) => `What is ${p.term}?`,
  },
  "chat.composerListening": { tl: "Nakikinig...", en: "Listening..." },
  "chat.composerPlaceholder": {
    tl: "Mag-message kay Flora...",
    en: "Message Flora...",
  },
  "chat.messageFloraA11y": {
    tl: "Mag-message kay Flora",
    en: "Message Flora",
  },
  "chat.startVoiceA11y": {
    tl: "Simulan ang voice recognition",
    en: "Start voice recognition",
  },
  "chat.stopVoiceA11y": {
    tl: "Itigil ang voice recognition",
    en: "Stop voice recognition",
  },
  "chat.sendA11y": { tl: "Ipadala ang message", en: "Send message" },
  "chat.genericError": {
    tl: "Hindi maabot si Flora ngayon. Subukan ulit.",
    en: "Couldn't reach Flora right now. Please try again.",
  },
  "highlight.dismiss": {
    tl: "Isara ang mga opsyon",
    en: "Dismiss options",
  },
  "highlight.close": { tl: "Isara", en: "Close" },
  "highlight.eyebrow": {
    tl: "NAKA-HIGHLIGHT NA TERM",
    en: "HIGHLIGHTED TERM",
  },
  "highlight.copyA11y": {
    tl: (p) => `Kopyahin ang ${p.term}`,
    en: (p) => `Copy ${p.term}`,
  },
  "highlight.copy": { tl: "Kopyahin", en: "Copy" },
  "highlight.copyHint": {
    tl: "I-save ang term sa clipboard",
    en: "Save the term to your clipboard",
  },
  "highlight.askA11y": {
    tl: (p) => `Tanungin si Flora tungkol sa ${p.term}`,
    en: (p) => `Ask Flora about ${p.term}`,
  },
  "highlight.askTitle": {
    tl: "Itanong kay Flora ang tungkol dito",
    en: "Ask Flora about this",
  },
  "highlight.askHint": {
    tl: "Ipadala bilang bagong tanong",
    en: "Send it as a new question",
  },
  "preview.title": { tl: "Preview", en: "Preview" },
  "preview.noVideo": { tl: "Walang video", en: "No video" },
  "preview.noVideoBody": {
    tl: "Walang na-record na video.",
    en: "No video was recorded.",
  },
  "preview.noVideoFoundTitle": {
    tl: "Walang nakitang video",
    en: "No video found",
  },
  "preview.noVideoFoundBody": {
    tl: "Mag-record muna ng clip bago buksan ang preview.",
    en: "Record a clip before opening the preview.",
  },
  "preview.analyzePlant": {
    tl: "Suriin ang halaman",
    en: "Analyze plant",
  },
  "preview.play": { tl: "I-play", en: "Play" },
  "preview.pause": { tl: "I-pause", en: "Pause" },
  "preview.replay": { tl: "Ulitin", en: "Replay" },
  "preview.analyze": { tl: "I-analyze", en: "Analyze" },
  "preview.viewDiagnoses": {
    tl: "Tingnan ang diagnoses",
    en: "View diagnoses",
  },
  "preview.save": { tl: "I-save", en: "Save" },
  "preview.saving": { tl: "Sine-save...", en: "Saving..." },
  "preview.recapture": { tl: "Ulitin ang record", en: "Record again" },
  "preview.uploadingTitle": { tl: "Nag-a-upload", en: "Uploading" },
  "preview.uploadingBody": {
    tl: "I-upload ang video para ma-analyze.",
    en: "Uploading your video for analysis.",
  },
  "preview.queuedTitle": { tl: "Naka-queue", en: "Queued" },
  "preview.queuedBody": {
    tl: "Mau-upload at ma-analyze kapag may internet.",
    en: "It will upload and analyze when you're online.",
  },
  "preview.uploadFailedTitle": {
    tl: "Nabigo ang upload",
    en: "Upload failed",
  },
  "preview.uploadFailedBody": {
    tl: "Subukan ulit o i-save muna.",
    en: "Try again or save it for later.",
  },
  "preview.analyzeNow": { tl: "I-analyze ngayon", en: "Analyze now" },
  "preview.saveLater": {
    tl: "I-save para mamaya",
    en: "Save for later",
  },
  "preview.recaptureTitle": {
    tl: "Ulitin ang record?",
    en: "Record again?",
  },
  "preview.recaptureUploadedBody": {
    tl: "Na-upload na ang video na ito. Sigurado ka bang gusto mong ulitin?",
    en: "This video was already uploaded. Are you sure you want to record again?",
  },
  "preview.recaptureBody": {
    tl: "Mawawala ang kasalukuyang video. Sigurado ka?",
    en: "The current video will be lost. Are you sure?",
  },
  "preview.alreadyUploaded": { tl: "Na-upload na", en: "Already uploaded" },
  "preview.alreadyUploadedBody": {
    tl: "Naka-save na ang video na ito.",
    en: "This video is already saved.",
  },
  "preview.analyzeErrorTitle": {
    tl: "Hindi ma-analyze",
    en: "Couldn't analyze",
  },
  "preview.analyzeErrorBody": {
    tl: "Subukan ulit mamaya.",
    en: "Please try again later.",
  },
  "preview.savedForUpload": {
    tl: "Naka-save para i-upload",
    en: "Saved for Upload",
  },
  "preview.saveAndAnalyzeLater": {
    tl: "I-save at suriin mamaya",
    en: "Save and analyze later",
  },
  "preview.analyzeWhenOnline": {
    tl: "Suriin kapag online",
    en: "Analyze when online",
  },
  "preview.goBack": { tl: "Bumalik", en: "Go Back" },
  "preview.closePreview": {
    tl: "Isara ang video preview",
    en: "Close video preview",
  },
  "preview.headerTitle": { tl: "Video Preview", en: "Video Preview" },
  "preview.pauseVideo": { tl: "I-pause ang video", en: "Pause video" },
  "preview.playVideo": { tl: "I-play ang video", en: "Play video" },
  "preview.uploadedProcessing": {
    tl: "Na-upload na — pinoproseso ang scan mo.",
    en: "Uploaded — your scan is being processed.",
  },
  "preview.savedOnDevice": {
    tl: "Naka-save sa device — awtomatikong mau-upload kapag umabot na ang server.",
    en: "Saved on this device — it will upload automatically once the server is reachable.",
  },
  "preview.recaptureA11y": {
    tl: "Ulitin ang pag-record ng video",
    en: "Recapture video",
  },
  "preview.saveDraftA11y": {
    tl: "I-save ang video sa drafts",
    en: "Save video to drafts",
  },
  "preview.saveToDraft": {
    tl: "I-save sa Draft",
    en: "Save to Draft",
  },
  "preview.loadVideoFailed": {
    tl: "Hindi ma-load ang video",
    en: "Failed to load video",
  },
  "preview.uploadedSuccessTitle": {
    tl: "Matagumpay na na-upload",
    en: "Uploaded successfully",
  },
  "preview.uploadedSuccessBody": {
    tl: "Pinoproseso na ang video.",
    en: "Video is now being processed",
  },
  "preview.uploadFailedToastBody": {
    tl: "May nag-error, subukan ulit.",
    en: "Something went wrong, please try again.",
  },
  "preview.savedForUploadToastBody": {
    tl: "Awtomatikong mau-upload kapag umabot na ang server.",
    en: "It will upload automatically when the server is reachable.",
  },
  "preview.draftSavedTitle": {
    tl: "Naka-save ang draft",
    en: "Draft saved",
  },
  "preview.draftSavedBody": {
    tl: "Naka-save na ang video sa drafts.",
    en: "Your video has been saved to drafts.",
  },
  "preview.recaptureVideoTitle": {
    tl: "Ulitin ang video",
    en: "Recapture Video",
  },
  "preview.recaptureConfirm": { tl: "Ulitin", en: "Recapture" },

  // ---------------------------------------------------------------------------
  // Chat
  // ---------------------------------------------------------------------------
  "chat.placeholder": {
    tl: "Magtanong tungkol sa iyong pananim...",
    en: "Ask something about your crops...",
  },
  "chat.send": { tl: "Ipadala", en: "Send" },
  "chat.listening": { tl: "Nakikinig...", en: "Listening..." },
  "chat.startVoice": { tl: "Magsalita", en: "Speak" },
  "chat.stopVoice": { tl: "Itigil", en: "Stop" },
  "chat.readAloud": {
    tl: "Basahin nang malakas",
    en: "Read aloud",
  },
  "chat.stopReading": {
    tl: "Itigil ang pagbasa",
    en: "Stop reading",
  },
  "chat.copy": { tl: "Kopyahin", en: "Copy" },
  "chat.copyFailed": { tl: "Hindi makopya", en: "Couldn't copy" },
  "chat.highlightHint": {
    tl: "Pumili ng aksyon",
    en: "Choose an action",
  },
  "chat.ask": { tl: "Itanong kay Flora", en: "Ask Flora" },
  "chat.dismiss": { tl: "Isara", en: "Dismiss" },
  "chat.errorTitle": { tl: "Chat error", en: "Chat error" },
  "chat.errorBody": {
    tl: "Hindi maipadala ang mensahe. Subukan ulit.",
    en: "Couldn't send the message. Please try again.",
  },
  "chat.suggestionsLabel": {
    tl: "Mga mungkahing tanong",
    en: "Suggested questions",
  },
  "chat.typing": {
    tl: "Nagta-type si Flora...",
    en: "Flora is typing...",
  },
  "chat.listeningHint": {
    tl: "Magsalita ka lang, nakikinig si Flora.",
    en: "Go ahead and speak, Flora is listening.",
  },

  // ---------------------------------------------------------------------------
  // Profile
  // ---------------------------------------------------------------------------
  "profile.loadError": {
    tl: "Hindi ma-load ang profile mo",
    en: "Failed to load your profile",
  },
  "profile.editTitle": {
    tl: "I-edit ang profile",
    en: "Edit Profile",
  },
  "profile.editSubtitle": {
    tl: "Panatilihing updated ang profile ng magsasaka",
    en: "Keep your farmer profile up to date",
  },
  "profile.goBack": { tl: "Bumalik", en: "Go back" },
  "profile.personalInfo": {
    tl: "Personal na impormasyon",
    en: "Personal Information",
  },
  "profile.fullName": { tl: "Buong pangalan", en: "Full name" },
  "profile.fullNamePlaceholder": {
    tl: "Ilagay ang buong pangalan",
    en: "Enter your full name",
  },
  "profile.phoneNumber": {
    tl: "Numero ng telepono",
    en: "Phone number",
  },
  "profile.phonePlaceholder": {
    tl: "hal. 0917 123 4567",
    en: "e.g. 0917 123 4567",
  },
  "profile.farmLocation": { tl: "Lokasyon ng bukid", en: "Farm Location" },
  "profile.farmHint": {
    tl: "Opsyonal ang lahat ng field. Ilagay ang naaangkop sa bukid mo.",
    en: "All fields are optional. Add what applies to your farm.",
  },
  "profile.province": { tl: "Probinsya", en: "Province" },
  "profile.provincePlaceholder": { tl: "hal. Laguna", en: "e.g. Laguna" },
  "profile.municipality": {
    tl: "Munisipalidad / Lungsod",
    en: "Municipality / City",
  },
  "profile.municipalityPlaceholder": {
    tl: "hal. Los Baños",
    en: "e.g. Los Baños",
  },
  "profile.barangay": { tl: "Barangay", en: "Barangay" },
  "profile.barangayPlaceholder": {
    tl: "hal. Batong Malake",
    en: "e.g. Batong Malake",
  },
  "profile.preferredCrops": {
    tl: "Mga gustong pananim",
    en: "Preferred Crops",
  },
  "profile.preferredCropsHint": {
    tl: "Piliin ang mga pananim na madalas mong itanim.",
    en: "Select the crops you grow most often.",
  },
  "profile.saveChanges": { tl: "I-save ang mga pagbabago", en: "Save Changes" },
  "profile.saveA11y": {
    tl: "I-save ang profile",
    en: "Save profile",
  },
  "profile.nameTooShortTitle": {
    tl: "Masyadong maikli ang pangalan",
    en: "Name is too short",
  },
  "profile.nameTooShortBody": {
    tl: "Maglagay ng hindi bababa sa 2 characters para sa pangalan mo.",
    en: "Please enter at least 2 characters for your name.",
  },
  "profile.invalidPhoneTitle": {
    tl: "Invalid na numero ng telepono",
    en: "Invalid phone number",
  },
  "profile.invalidPhoneBody": {
    tl: "Gumamit lang ng numero, space, plus, dash o parentheses.",
    en: "Use digits, spaces, plus, dash or parentheses only.",
  },
  "profile.updatedTitle": {
    tl: "Na-update ang profile",
    en: "Profile updated",
  },
  "profile.updatedBody": {
    tl: "Naka-save na ang mga pagbabago sa profile mo.",
    en: "Your profile changes have been saved.",
  },
  "profile.saveErrorTitle": {
    tl: "Hindi ma-save ang profile",
    en: "Couldn't save profile",
  },
  "profile.saveErrorBody": {
    tl: "Tingnan ang koneksyon at subukan ulit.",
    en: "Please check your connection and try again.",
  },
  "password.title": {
    tl: "Palitan ang password",
    en: "Change Password",
  },
  "password.subtitle": {
    tl: "Panatilihing secure ang account mo",
    en: "Keep your account secure",
  },
  "password.goBack": { tl: "Bumalik", en: "Go back" },
  "password.heroTitle": {
    tl: "Password at seguridad",
    en: "Password & Security",
  },
  "password.heroText": {
    tl: "Ligtas na pinamamahalaan ng Clerk ang password mo. Hindi ito iniimbak o naa-access ng SIPAT.",
    en: "Your password is securely managed by Clerk. SIPAT does not store or have access to your password.",
  },
  "password.sectionUpdate": {
    tl: "I-UPDATE ANG PASSWORD",
    en: "UPDATE PASSWORD",
  },
  "password.current": {
    tl: "Kasalukuyang password",
    en: "Current password",
  },
  "password.currentPlaceholder": {
    tl: "Ilagay ang kasalukuyang password",
    en: "Enter your current password",
  },
  "password.new": { tl: "Bagong password", en: "New password" },
  "password.newPlaceholder": {
    tl: "Hindi bababa sa 8 characters",
    en: "At least 8 characters",
  },
  "password.confirm": {
    tl: "Kumpirmahin ang bagong password",
    en: "Confirm new password",
  },
  "password.confirmPlaceholder": {
    tl: "Ulitin ang bagong password",
    en: "Re-enter your new password",
  },
  "password.tip": {
    tl: "Gumamit ng hindi bababa sa 8 characters na may halo ng letra, numero at simbolo.",
    en: "Use at least 8 characters with a mix of letters, numbers and symbols.",
  },
  "password.sectionSecurity": {
    tl: "SEGURIDAD NG ACCOUNT",
    en: "ACCOUNT SECURITY",
  },
  "password.noPasswordTitle": {
    tl: "Walang password na magagamit",
    en: "No password available",
  },
  "password.noPasswordBody": {
    tl: "Gumagamit ang account na ito ng social provider para mag-sign in, kaya walang password na mababago dito.",
    en: "This account signs in with a social provider, so there is no password to change here.",
  },
  "password.updateButton": {
    tl: "I-update ang password",
    en: "Update Password",
  },
  "password.notSignedInTitle": {
    tl: "Hindi naka-sign in",
    en: "Not signed in",
  },
  "password.notSignedInBody": {
    tl: "Mag-sign in ulit.",
    en: "Please sign in again.",
  },
  "password.currentRequiredTitle": {
    tl: "Kailangan ang kasalukuyang password",
    en: "Current password required",
  },
  "password.currentRequiredBody": {
    tl: "Ilagay ang kasalukuyang password para magpatuloy.",
    en: "Enter your current password to continue.",
  },
  "password.tooShortTitle": {
    tl: "Masyadong maikli ang password",
    en: "Password is too short",
  },
  "password.tooShortBody": {
    tl: (p) => `Gumamit ng hindi bababa sa ${p.count} characters.`,
    en: (p) => `Use at least ${p.count} characters.`,
  },
  "password.mismatchTitle": {
    tl: "Hindi magkatugma ang password",
    en: "Passwords don't match",
  },
  "password.mismatchBody": {
    tl: "Siguraduhing magkatugma ang dalawang bagong password.",
    en: "Make sure both new password fields match.",
  },
  "password.sameTitle": {
    tl: "Pumili ng bagong password",
    en: "Choose a new password",
  },
  "password.sameBody": {
    tl: "Dapat iba ang bagong password sa kasalukuyan.",
    en: "Your new password must be different from the current one.",
  },
  "password.updatedTitle": {
    tl: "Na-update ang password",
    en: "Password updated",
  },
  "password.updatedBody": {
    tl: "Matagumpay na napalitan ang password mo.",
    en: "Your password has been changed successfully.",
  },
  "password.changeFailedTitle": {
    tl: "Hindi ma-change ang password",
    en: "Couldn't change password",
  },
  "password.checkCurrentBody": {
    tl: "Tingnan ang kasalukuyang password at subukan ulit.",
    en: "Please check your current password and try again.",
  },

  // ---------------------------------------------------------------------------
  // Settings
  // ---------------------------------------------------------------------------
  "settings.title": { tl: "Account", en: "Account" },
  "settings.subtitle": {
    tl: "Pamahalaan ang iyong account at preferences",
    en: "Manage your account and preferences",
  },
  "settings.accountSection": { tl: "Account", en: "Account" },
  "settings.edit": { tl: "I-edit", en: "Edit" },
  "settings.editProfile": {
    tl: "I-edit ang profile",
    en: "Edit profile",
  },
  "settings.email": { tl: "Email", en: "Email" },
  "settings.changePassword": {
    tl: "Palitan ang password",
    en: "Change password",
  },
  "settings.farmSection": {
    tl: "Bukid at pananim",
    en: "Farm and crops",
  },
  "settings.phone": {
    tl: "Numero ng telepono",
    en: "Phone number",
  },
  "settings.farmLocation": {
    tl: "Lokasyon ng bukid",
    en: "Farm location",
  },
  "settings.preferredCrops": {
    tl: "Mga paboritong pananim",
    en: "Preferred crops",
  },
  "settings.preferencesSection": {
    tl: "Preferences",
    en: "Preferences",
  },
  "settings.notifications": {
    tl: "Notifications",
    en: "Notifications",
  },
  "settings.language": { tl: "Wika", en: "Language" },
  "settings.privacy": {
    tl: "Privacy at seguridad",
    en: "Privacy and security",
  },
  "settings.supportSection": { tl: "Suporta", en: "Support" },
  "settings.replayTour": {
    tl: "I-replay ang tour guide",
    en: "Replay tour guide",
  },
  "settings.howToUse": {
    tl: "Paano gamitin ang SIPAT",
    en: "How to use SIPAT",
  },
  "settings.help": { tl: "Tulong at FAQ", en: "Help and FAQ" },
  "settings.about": { tl: "Tungkol sa SIPAT", en: "About SIPAT" },
  "settings.logout": { tl: "Mag-log out", en: "Log out" },
  "settings.loggingOut": {
    tl: "Nagla-log out...",
    en: "Logging out...",
  },
  "settings.logoutTitle": { tl: "Mag-log out?", en: "Log out?" },
  "settings.logoutBody": {
    tl: "Sigurado ka bang gusto mong mag-log out?",
    en: "Are you sure you want to log out?",
  },
  "settings.cancel": { tl: "Kanselahin", en: "Cancel" },
  "settings.footer": {
    tl: (p) => `SIPAT v${p.version}`,
    en: (p) => `SIPAT v${p.version}`,
  },
  "settings.comingSoonTitle": { tl: "Malapit na", en: "Coming soon" },
  "settings.notificationsSoon": {
    tl: "Malapit na ang notifications.",
    en: "Notifications are coming soon.",
  },
  "settings.privacySoon": {
    tl: "Malapit na ang privacy settings.",
    en: "Privacy settings are coming soon.",
  },
  "settings.helpSoon": {
    tl: "Malapit na ang help center.",
    en: "The help center is coming soon.",
  },
  "settings.aboutSoon": {
    tl: "Malapit na ang About page.",
    en: "The About page is coming soon.",
  },
  "settings.profileFallback": {
    tl: "Kaibigan",
    en: "Friend",
  },
  "settings.footerTagline": {
    tl: "Tumubo kasama namin",
    en: "Grow with us",
  },

  // ---------------------------------------------------------------------------
  // How to use SIPAT
  // ---------------------------------------------------------------------------
  "howto.title": {
    tl: "Paano gamitin ang SIPAT",
    en: "How to use SIPAT",
  },
  "howto.subtitle": {
    tl: "Ang pangunahing gamit ng app, sa madaling salita",
    en: "The app's main use case, made simple",
  },
  "howto.heroKicker": {
    tl: "PANGUNAHING GAMIT",
    en: "MAIN USE CASE",
  },
  "howto.heroTitle": {
    tl: "Isang maikling video para makilala ang problema sa pananim",
    en: "One short video to identify crop problems",
  },
  "howto.heroBody": {
    tl: "I-video ang isa o higit pang pananim. Susuriin ng SIPAT ang mga nakikitang senyales ng sakit o peste at ibibigay ang posibleng diagnosis kasama ang gabay kung ano ang gagawin.",
    en: "Record one or more plants. SIPAT looks for visible signs of disease or pests and gives a possible diagnosis with guidance on what to do.",
  },
  "howto.flow.video": { tl: "Mag-video", en: "Record" },
  "howto.flow.analyze": { tl: "Suriin", en: "Analyze" },
  "howto.flow.guide": {
    tl: "Diagnosis at gabay",
    en: "Diagnosis & guide",
  },
  "howto.stepsTitle": {
    tl: "Paano ito gawin",
    en: "How it works",
  },
  "howto.step1.title": {
    tl: "Mag-record ng maikling video",
    en: "Record a short video",
  },
  "howto.step1.body": {
    tl: "Buksan ang Scan, kunan ng video ang mga dahon o bahaging may senyales ng problema, at itigil kapag sapat na. Pwede ka ring pumili ng video mula sa gallery.",
    en: "Open Scan, record the leaves or parts showing signs of a problem, then stop when you have enough. You can also pick a video from your gallery.",
  },
  "howto.step2.title": {
    tl: "I-upload at suriin ng AI",
    en: "Upload and let AI analyze",
  },
  "howto.step2.body": {
    tl: "I-upload ang video at hahanapin ng SIPAT ang pananim at ang mga nakikitang sakit, peste, o abnormal na kondisyon sa loob nito. Pwede itong i-save offline at awtomatikong mau-upload kapag bumalik ang signal.",
    en: "Upload the video and SIPAT identifies the crops and visible diseases, pests, or abnormal conditions in it. You can save it offline and it uploads automatically when signal returns.",
  },
  "howto.step2.visualTitle": {
    tl: "Sinuri ang bawat frame",
    en: "Every frame is checked",
  },
  "howto.step2.visualBody": {
    tl: "Pananim • Sakit • Peste • Ebidensya",
    en: "Crop • Disease • Pest • Evidence",
  },
  "howto.step3.title": {
    tl: "Tingnan ang diagnosis",
    en: "Review the diagnosis",
  },
  "howto.step3.body": {
    tl: "Makikita ang posibleng kondisyon, ang antas ng kumpyansa, at ang mga evidence clip na pinagbatayan ng resulta. Pindutin ang isang diagnosis para sa buong detalye.",
    en: "See the possible condition, confidence level, and evidence clips behind the result. Tap a diagnosis to view the full details.",
  },
  "howto.step4.title": {
    tl: "Sundin ang rekomendasyon",
    en: "Follow the recommendations",
  },
  "howto.step4.body": {
    tl: "Basahin ang mga simpleng hakbang, paalala sa kaligtasan, at paraan ng pamamahala. Ang resulta ay gabay lamang — kumpirmahin pa rin sa eksperto kung kailangan.",
    en: "Read the simple steps, safety notes, and management options. Results are a guide only — confirm with an expert when needed.",
  },
  "howto.otherTitle": {
    tl: "Iba pang makatutulong",
    en: "More helpful tools",
  },
  "howto.other.flora.title": { tl: "Kausapin si Flora", en: "Ask Flora" },
  "howto.other.flora.body": {
    tl: "Magtanong tungkol sa pananim at makakuha ng paliwanag o payo sa chat.",
    en: "Ask crop questions and get explanations or advice in chat.",
  },
  "howto.other.guides.title": {
    tl: "Gabay sa Halaman",
    en: "Crop care guides",
  },
  "howto.other.guides.body": {
    tl: "Mag-browse ng mga karaniwang sakit at peste, sintomas, at solusyon — available kahit offline.",
    en: "Browse common diseases and pests, symptoms, and treatments — available even offline.",
  },
  "howto.other.history.title": {
    tl: "Kasaysayan ng diagnosis",
    en: "Diagnosis history",
  },
  "howto.other.history.body": {
    tl: "Balikan ang mga nakaraang video at diagnosis mula sa Diagnoses tab.",
    en: "Revisit past videos and diagnoses from the Diagnoses tab.",
  },
  "howto.other.offline.title": {
    tl: "Gumagana kahit offline",
    en: "Works offline too",
  },
  "howto.other.offline.body": {
    tl: "Mag-record ng scan at magbasa ng gabay kahit walang internet. Awtomatikong umu-upload kapag bumalik ang signal.",
    en: "Record scans and read guides without internet. They upload automatically when signal returns.",
  },
  "howto.cta": { tl: "Simulan ang pag-scan", en: "Start scanning" },

  // ---------------------------------------------------------------------------
  // About SIPAT
  // ---------------------------------------------------------------------------
  "about.title": { tl: "Tungkol sa SIPAT", en: "About SIPAT" },
  "about.subtitle": {
    tl: "Ano ang app na ito?",
    en: "What this app is about",
  },
  "about.tagline": {
    tl: "Sistema ng pagkilala sa sakit at peste ng pananim",
    en: "Crop disease and pest identification system",
  },
  "about.version": {
    tl: (p) => `Bersyon ${p.version}`,
    en: (p) => `Version ${p.version}`,
  },
  "about.whatTitle": { tl: "Ano ang SIPAT?", en: "What is SIPAT?" },
  "about.whatBody": {
    tl: "Ang SIPAT ay mobile app na tumutulong sa mga magsasaka na makilala ang mga nakikitang sakit, peste, at abnormal na kondisyon ng kanilang pananim gamit ang maikling video. Sa halip na isa-isang larawan ang kunan, isang video lang ang kailangan para masuri ang isa o higit pang pananim.",
    en: "SIPAT is a mobile app that helps farmers identify visible diseases, pests, and abnormal conditions affecting their crops through a short video. Instead of taking individual photos, a single video lets you examine one or more plants at once.",
  },
  "about.howTitle": {
    tl: "Paano ito tumutulong",
    en: "How it helps",
  },
  "about.howBody": {
    tl: "Sinusuri ng system ang mga pananim sa video at iniuugnay ang mga natukoy na problema sa tamang pananim. Ibinibigay nito ang posibleng diagnosis, ebidensya, at mga rekomendasyon para maintindihan ang dapat gawin.",
    en: "The system examines the crops in the video and matches detected problems to the right crop. It provides a possible diagnosis, evidence, and recommendations to help you understand what to do.",
  },
  "about.feature.scan": {
    tl: "Pagsusuri ng isa o higit pang pananim sa isang video",
    en: "Analyze one or more plants in a single video",
  },
  "about.feature.identify": {
    tl: "Pagkilala sa mga sakit, peste, at abnormal na kondisyon",
    en: "Identify visible diseases, pests, and abnormal conditions",
  },
  "about.feature.guide": {
    tl: "Gabay sa pamamahala at kaligtasan mula sa nakitang kondisyon",
    en: "Management and safety guidance based on detected conditions",
  },
  "about.feature.offline": {
    tl: "Mga gabay sa pag-aalaga na mababasa kahit offline",
    en: "Crop care guides you can read even offline",
  },
  "about.noteTitle": {
    tl: "Mahalagang paalala",
    en: "Important reminder",
  },
  "about.noteBody": {
    tl: "Ang SIPAT ay para sa paunang pagkilala at gabay lamang. Hindi ito kapalit ng propesyonal na pagsusuri mula sa agricultural specialist. Kumpirmahin ang resulta bago gumawa ng malaking hakbang.",
    en: "SIPAT is intended for initial identification and guidance only. It is not a replacement for professional diagnosis by an agricultural specialist. Confirm results before taking major action.",
  },

  // ---------------------------------------------------------------------------
  // Language settings
  // ---------------------------------------------------------------------------
  "language.title": { tl: "Wika", en: "Language" },
  "language.subtitle": {
    tl: "Piliin ang wika ng app",
    en: "Choose the app language",
  },
  "language.tagalogDescription": {
    tl: "Simpleng Taglish para sa mga magsasaka.",
    en: "Simple Taglish for farmers.",
  },
  "language.englishDescription": {
    tl: "Plain English.",
    en: "Plain English.",
  },
  "language.selected": { tl: "Napili", en: "Selected" },
  "language.note": {
    tl: "Awtomatikong naka-save ang pagpili mo.",
    en: "Your choice is saved automatically.",
  },
  "language.toggleLabel": {
    tl: "Piliin ang wika",
    en: "Choose language",
  },

  // ---------------------------------------------------------------------------
  // Edit profile
  // ---------------------------------------------------------------------------
  "edit.title": { tl: "I-edit ang profile", en: "Edit profile" },
  "edit.subtitle": {
    tl: "I-update ang iyong impormasyon",
    en: "Update your information",
  },
  "edit.personalSection": {
    tl: "Personal na impormasyon",
    en: "Personal information",
  },
  "edit.fullName": { tl: "Buong pangalan", en: "Full name" },
  "edit.fullNamePlaceholder": {
    tl: "Ilagay ang buong pangalan",
    en: "Enter your full name",
  },
  "edit.phone": {
    tl: "Numero ng telepono",
    en: "Phone number",
  },
  "edit.phonePlaceholder": {
    tl: "Ilagay ang numero ng telepono",
    en: "Enter your phone number",
  },
  "edit.farmSection": {
    tl: "Lokasyon ng bukid",
    en: "Farm location",
  },
  "edit.optionalHint": {
    tl: "Opsyonal ang lahat ng field.",
    en: "All fields are optional.",
  },
  "edit.province": { tl: "Probinsya", en: "Province" },
  "edit.provincePlaceholder": {
    tl: "Halimbawa: Laguna",
    en: "e.g. Laguna",
  },
  "edit.municipality": { tl: "Munisipalidad", en: "Municipality" },
  "edit.municipalityPlaceholder": {
    tl: "Halimbawa: Los Baños",
    en: "e.g. Los Baños",
  },
  "edit.barangay": { tl: "Barangay", en: "Barangay" },
  "edit.barangayPlaceholder": {
    tl: "Halimbawa: Putho",
    en: "e.g. Putho",
  },
  "edit.cropsSection": { tl: "Mga pananim", en: "Crops" },
  "edit.cropsHint": {
    tl: "Piliin ang mga pananim na itinatanim mo.",
    en: "Select the crops you grow.",
  },
  "edit.save": {
    tl: "I-save ang pagbabago",
    en: "Save changes",
  },
  "edit.saving": { tl: "Sine-save...", en: "Saving..." },
  "edit.savedTitle": { tl: "Na-save na", en: "Saved" },
  "edit.savedBody": {
    tl: "Na-update na ang profile mo.",
    en: "Your profile has been updated.",
  },
  "edit.saveFailedTitle": { tl: "Hindi ma-save", en: "Couldn't save" },
  "edit.saveFailedBody": { tl: "Subukan ulit.", en: "Please try again." },
  "edit.nameRequired": {
    tl: "Kailangan ang pangalan.",
    en: "Name is required.",
  },
  "edit.invalidPhone": {
    tl: "Maling format ng numero ng telepono.",
    en: "Invalid phone number format.",
  },

  // ---------------------------------------------------------------------------
  // Change password
  // ---------------------------------------------------------------------------
  "changePw.title": { tl: "Palitan ang password", en: "Change password" },
  "changePw.subtitle": {
    tl: "Panatilihing secure ang account mo",
    en: "Keep your account secure",
  },
  "changePw.heroTitle": { tl: "Bagong password", en: "New password" },
  "changePw.heroBody": {
    tl: "Pumili ng malakas na password na hindi mo pa ginagamit.",
    en: "Choose a strong password you haven't used before.",
  },
  "changePw.section": {
    tl: "I-update ang password",
    en: "Update password",
  },
  "changePw.current": {
    tl: "Kasalukuyang password",
    en: "Current password",
  },
  "changePw.currentPlaceholder": {
    tl: "Ilagay ang kasalukuyang password",
    en: "Enter current password",
  },
  "changePw.new": { tl: "Bagong password", en: "New password" },
  "changePw.newPlaceholder": {
    tl: "Ilagay ang bagong password",
    en: "Enter new password",
  },
  "changePw.confirm": {
    tl: "I-confirm ang password",
    en: "Confirm password",
  },
  "changePw.confirmPlaceholder": {
    tl: "Ulitin ang bagong password",
    en: "Repeat new password",
  },
  "changePw.tip": {
    tl: (p) => `Hindi bababa sa ${p.count} characters.`,
    en: (p) => `At least ${p.count} characters.`,
  },
  "changePw.security": {
    tl: "Seguridad ng account",
    en: "Account security",
  },
  "changePw.submit": {
    tl: "I-update ang password",
    en: "Update password",
  },
  "changePw.saving": { tl: "Sine-save...", en: "Saving..." },
  "changePw.show": {
    tl: "Ipakita ang passwords",
    en: "Show passwords",
  },
  "changePw.hide": {
    tl: "Itago ang passwords",
    en: "Hide passwords",
  },
  "changePw.noPasswordTitle": {
    tl: "Walang password",
    en: "No password",
  },
  "changePw.noPasswordBody": {
    tl: "Hindi mahanap ang account.",
    en: "Account not found.",
  },
  "changePw.mismatch": {
    tl: "Hindi magkatugma ang mga password.",
    en: "The passwords don't match.",
  },
  "changePw.short": {
    tl: (p) =>
      `Dapat may hindi bababa sa ${p.count} characters ang password.`,
    en: (p) => `Password must be at least ${p.count} characters.`,
  },
  "changePw.updatedTitle": { tl: "Na-update na", en: "Updated" },
  "changePw.updatedBody": {
    tl: "Nabago na ang password mo.",
    en: "Your password has been changed.",
  },
  "changePw.failedTitle": {
    tl: "Hindi ma-update",
    en: "Couldn't update",
  },
  "changePw.failedBody": { tl: "Subukan ulit.", en: "Please try again." },
  "changePw.notSignedIn": {
    tl: "Hindi ka naka-sign in.",
    en: "You're not signed in.",
  },

  // ---------------------------------------------------------------------------
  // Notifications
  // ---------------------------------------------------------------------------
  "notifications.title": { tl: "Mga Notification", en: "Notifications" },
  "notifications.subtitle": {
    tl: "Mga update at announcements",
    en: "Your updates and announcements",
  },
  "notifications.markAllRead": {
    tl: "Markahan lahat na nabasa",
    en: "Mark all as read",
  },
  "notifications.emptyTitle": {
    tl: "Wala pang notification",
    en: "No notifications yet",
  },
  "notifications.emptyBody": {
    tl: "Dito lalabas ang mga update sa diagnosis at announcements.",
    en: "Analysis updates and announcements will appear here.",
  },
  "notifications.emptyUnread": {
    tl: "Wala kang hindi pa nababasa.",
    en: "You're all caught up.",
  },
  "notifications.loadError": {
    tl: "Hindi ma-load ang notifications",
    en: "Couldn't load notifications",
  },
  "notifications.filterAll": { tl: "Lahat", en: "All" },
  "notifications.filterUnread": {
    tl: "Hindi pa nabasa",
    en: "Unread",
  },
  "notifications.filterAnnouncements": {
    tl: "Announcements",
    en: "Announcements",
  },
  "notifications.filterAnalysis": { tl: "Analysis", en: "Analysis" },
  "notifications.announcement": {
    tl: "Announcement",
    en: "Announcement",
  },
  "notifications.analysis": { tl: "Analysis", en: "Analysis" },
  "notifications.system": { tl: "System", en: "System" },

  // ---------------------------------------------------------------------------
  // Crops
  // ---------------------------------------------------------------------------
  "crop.tomato": { tl: "Kamatis", en: "Tomato" },
  "crop.eggplant": { tl: "Talong", en: "Eggplant" },
  "crop.pepper": { tl: "Sili", en: "Pepper" },
  "crop.potato": { tl: "Patatas", en: "Potato" },

  // ---------------------------------------------------------------------------
  // Navigation
  // ---------------------------------------------------------------------------
  "nav.home": { tl: "Home", en: "Home" },
  "nav.diagnoses": { tl: "Mga Diagnosis", en: "Diagnoses" },
  "nav.scan": { tl: "Scan", en: "Scan" },
  "nav.history": { tl: "History", en: "History" },
  "nav.profile": { tl: "Profile", en: "Profile" },
  "nav.comingSoon": { tl: "Malapit na", en: "Coming soon" },
  "nav.placeholder.homeSubtitle": {
    tl: "Welcome sa iyong agricultural dashboard",
    en: "Welcome to your agricultural dashboard",
  },
  "nav.placeholder.historySubtitle": {
    tl: "Mga recent activity at scan mo",
    en: "Your recent activities and scans",
  },
  "nav.placeholder.scanSubtitle": {
    tl: "I-scan ang pananim para sa health analysis",
    en: "Scan your crops for health analysis",
  },
  "nav.placeholder.diagnosesSubtitle": {
    tl: "Diagnosis ng pananim",
    en: "Crop diagnosis",
  },
  "nav.placeholder.profileSubtitle": {
    tl: "Pamahalaan ang account settings",
    en: "Manage your account settings",
  },
  "nav.startScan": { tl: "Magsimula ng scan", en: "Start scanning" },

  // ---------------------------------------------------------------------------
  // Tour guide
  // ---------------------------------------------------------------------------
  "tour.next": { tl: "Susunod", en: "Next" },
  "tour.back": { tl: "Bumalik", en: "Back" },
  "tour.skip": { tl: "Laktawan", en: "Skip" },
  "tour.done": { tl: "Tapos", en: "Done" },
  "tour.progress": {
    tl: (p) => `Hakbang ${p.current} ng ${p.total}`,
    en: (p) => `Step ${p.current} of ${p.total}`,
  },
  "tour.home.chat.title": { tl: "Chat", en: "Chat" },
  "tour.home.chat.body": {
    tl: "Buksan dito ang usapan mo kay Flora at tingnan ang mga nakaraang mensahe.",
    en: "Open your conversation with Flora and see your past messages here.",
  },
  "tour.home.notifications.title": {
    tl: "Mga notification",
    en: "Notifications",
  },
  "tour.home.notifications.body": {
    tl: "Dito makikita ang mga update tungkol sa iyong mga diagnosis at iba pang abiso.",
    en: "See updates about your diagnoses and other alerts here.",
  },
  "tour.home.weather.title": {
    tl: "Panahon sa lugar mo",
    en: "Weather in your area",
  },
  "tour.home.weather.body": {
    tl: "Nakikita dito ang lokasyon mo at ang kasalukuyang panahon sa iyong lugar: temperatura, halumigmig, tsansa ng ulan, at hangin.",
    en: "Your location and the current weather in your area: temperature, humidity, rain chance, and wind.",
  },
  "tour.home.flora.title": {
    tl: "Tanungin si Flora",
    en: "Ask Flora",
  },
  "tour.home.flora.body": {
    tl: "Mag-type o magsalita ng tanong tungkol sa pananim, o pumili ng suggestion para mabilis na makapag-usap kay Flora.",
    en: "Type or speak a question about your crops, or pick a suggestion to quickly chat with Flora.",
  },
  "tour.home.recent.title": {
    tl: "Mga nakaraang diagnosis",
    en: "Recent diagnoses",
  },
  "tour.home.recent.body": {
    tl: "Dito nakalista ang pinakahuling diagnosis ng iyong mga video. Pindutin ang isa para makita ang detalye, o ang \"Tingnan lahat\" para sa lahat ng resulta.",
    en: "Your latest video diagnoses are listed here. Tap one to see the details, or tap \"See all\" for every result.",
  },
  "tour.home.browse.title": {
    tl: "Mga problema sa pananim",
    en: "Crop problems",
  },
  "tour.home.browse.body": {
    tl: "Mag-browse ng mga karaniwang sakit at peste ng pananim para matutunan ang palatandaan at solusyon.",
    en: "Browse common crop diseases and pests to learn their signs and treatments.",
  },
  "tour.account.profile.title": {
    tl: "Iyong profile",
    en: "Your profile",
  },
  "tour.account.profile.body": {
    tl: "Nakikita dito ang iyong pangalan, email, at lokasyon ng bukid. Pindutin ang \"I-edit\" para baguhin ang mga ito.",
    en: "Your name, email, and farm location are shown here. Tap \"Edit\" to change them.",
  },
  "tour.account.account.title": { tl: "Account", en: "Account" },
  "tour.account.account.body": {
    tl: "Dito makikita ang pag-edit ng profile, ang email mo, at ang pagpapalit ng password.",
    en: "Edit your profile, see your email, and change your password here.",
  },
  "tour.account.farm.title": {
    tl: "Bukid at pananim",
    en: "Farm and crops",
  },
  "tour.account.farm.body": {
    tl: "Ang numero ng telepono, lokasyon ng bukid, at mga paboritong pananim mo ay nakasave dito.",
    en: "Your phone number, farm location, and preferred crops are saved here.",
  },
  "tour.account.preferences.title": {
    tl: "Preferences",
    en: "Preferences",
  },
  "tour.account.preferences.body": {
    tl: "Pamahalaan dito ang iyong mga notification, wika ng app, at privacy.",
    en: "Manage your notifications, app language, and privacy here.",
  },
  "tour.account.support.title": { tl: "Suporta", en: "Support" },
  "tour.account.support.body": {
    tl: "Dito ang tour guide, ang gabay kung paano gamitin ang SIPAT, tulong, at impormasyon tungkol sa app.",
    en: "Find the tour guide, a guide on how to use SIPAT, help, and information about the app here.",
  },
  "tour.account.logout.title": { tl: "Mag-log out", en: "Log out" },
  "tour.account.logout.body": {
    tl: "Pindutin ito para lumabas sa iyong account.",
    en: "Tap here to sign out of your account.",
  },

  // ---------------------------------------------------------------------------
  // Splash
  // ---------------------------------------------------------------------------
  "splash.tagline": {
    tl: "Pagkilala sa sakit at peste ng pananim",
    en: "Crop disease & pest identification",
  },
};

export default translations;
