কোরিয়ান অনুবাদক ও অভিধান — Korean/Bangla/English translator app (PWA) — Korean 1.3

HOW TO PUT IT ON YOUR ANDROID PHONE
1. Upload this whole folder (keep all files together) to any free static host:
   - Netlify Drop: open https://app.netlify.com/drop and drag the unzipped folder in
   - or GitHub Pages / Cloudflare Pages
   You get an https:// link.
2. Open that link in Chrome on your phone.
3. Tap the "📲 অ্যাপ ইনস্টল" button in the app (or Chrome menu ⋮ > Install app / Add to Home screen).
4. It now opens from your home screen like a normal app, in its own window.

NOTES
- The app itself (and its built-in word list, used for offline matches) works offline after the first visit.
- Translation history: tap the ⋮ (3 dots) at the top right to see or clear your past translations. It is stored only on your phone.
- Voice input: pick a direction (e.g. বাংলা → 한국어), tap 🎤 and speak in the source language. It needs internet and microphone permission.
- Translation needs internet. It uses free services (no API key), so accuracy is lower than
  an AI translator and the service can be slow or rate-limited at times.
- It must be served over https (a link). Opening index.html directly from files will not install.
- Save: tap the ☆ under any translation to keep it. Open ⋮ > "সেভ করা অনুবাদ" to see, search or delete saved ones.
- Theme: ⋮ > "থিম বদলান" has Auto, Purple, Night purple, White, Grey, Black, Blue, Green and Pink.
- Camera: tap 📷, take a photo (or pick one), and the text is read, translated and shown with Korean pronunciation.
  Pick the language direction first (e.g. 한국어 → বাংলা). Reading text from images needs internet (the first
  time it also downloads language data). Clear, close, well-lit photos work best; you can fix mistakes in the text box.

NEW IN KOREAN 1.1
- Bottom menu: Translate | Phrases | Learn | Progress.
- Phrasebook: about 100 common sentences by topic (greetings, shopping, food, travel, hotel, health, everyday). Tap to hear, copy, save or share.
- Swap button (the round ⇄ between the two language names): flips the direction in one tap and moves a finished translation into the input box.
- Share: the 📤 button next to any translation, saved item or phrase opens WhatsApp, Messenger (text is copied, then paste it in the chat), or any other app on your phone.
- Backup: ⋮ > Backup & export (or the buttons in Saved translations). Download JSON (backup, can be restored), CSV (opens in Excel) and import a backup file. ⋮ > Settings has a full backup that also includes history and learning progress.
- Settings (⋮ > Settings): app language (Bangla / English), text size (4 sizes), Korean font style (4 styles), theme.
- Learn tab:
  * Alphabet (한글): full guide, vowels, consonants, final consonants, a syllable builder, sound-change rules, quiz.
  * Grammar: Basic (12), Intermediate (11), Advanced (10) lessons with easy explanations, practical examples and quizzes.
  * Speaking: pronunciation drills with a speech score, and an AI conversation partner with 7 real-life situations (cafe, restaurant, shopping, taxi, meeting people, hotel, clinic). The partner works offline from ready-made scripts; it is not a live chatbot.
  * Listening: phrase meanings, "what did I hear", numbers and prices, telling time, dialogues. Replay and slow playback.
  * Reading: word drills (from the built-in dictionary) and 9 graded passages with pronunciation, translation and quizzes.
- Progress tab: daily goal, streak, XP, 7-day activity, skill-wise accuracy, weak-area detection with one-tap practice, and a review of your mistakes.
- Speech playback needs a Korean voice on the phone (Android: Settings > Text-to-speech). Speaking practice needs Chrome with microphone permission and internet.
- Note: when you update, the app refreshes itself the next time you open it (the cache name in sw.js is now kbt-v8).

NEW IN KOREAN 1.2 — ALARMS, LEARNING TIME & WIDGET
Open: ⋮ > Settings > "Alarms, reminders & widget" (also a button on the Progress tab).
- Notifications permission: tap "Allow notifications" — the phone asks once. If you ever tap Block, turn it back on in phone Settings > Apps > Chrome (or this app) > Notifications.
- Learning targets: study minutes per day (10/15/30/45/60) and exercises per day.
- Learning times & alarms: add up to 8 reminders. Each has a time, the days of the week, and an optional note. A reminder shows as a notification; tapping it (or "Practice") opens the quick-practice page. "Skip if today's goal is done" avoids nagging after you finished.
- 📱 Phone alarm: opens the phone's Clock app with the time and note filled in (Android). Pick the repeat days there. This is the most reliable alarm — it rings even if the app is closed.
- 📅 Add to phone calendar: downloads a repeating .ics event with an alarm; open the file to add it to your calendar.
- Home-screen widget: a web app cannot create a real Android widget, so there are three close options:
  1. "Progress card in notifications" — today's goal, streak and a Practice button, kept in the notification shade.
  2. "Badge on the app icon" — shows how many exercises are left today (some phones).
  3. Quick-practice page (#/widget) — progress ring, study time, next reminder and one-tap practice buttons. Long-press the app icon on the home screen and drag the "Quick practice" shortcut onto the home screen to get it as its own icon (the shortcut can take a day to appear, or reinstall the app).
- Honest limits: reminder notifications are sent by the app itself, so they work while the app is open or was used recently. Phones may pause web apps in the background; Chrome on Android also tries a periodic background check when allowed, but it is not guaranteed on time. For an alarm that must always ring, use Phone alarm or the calendar option.

KOREAN 1.3 PACKAGE
Files: index.html (the whole app, one file), sw.js, manifest.webmanifest, icon-192.png, icon-512.png. Upload all of them to the root of your GitHub Pages repository, replacing the old files. The old separate files (learn.css, data-*.js, learn-*.js) are no longer needed because 1.3 has them built into index.html; you can delete them from the repository.
