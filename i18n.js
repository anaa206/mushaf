// Everything around the mushaf, in two languages. The mushaf itself never changes.
"use strict";
const STR = {
en: {
  dir: "ltr", trans: "Translation", trNone: "None", trBy: { sahih: "Saheeh International", hilali: "Hilali & Khan" }, notes: "Translator’s notes", trShow: "Translation", recite: "Recite", playAyah: "Recite this ayah", reciter: "Reciter", reciters: { basit: "Abdul Basit Abdus Samad", matroud: "Abdullah Al-Matroud", hudhaify: "Ali Al-Hudhaify", muaiqly: "Maher Al-Muaiqly", husary: "Mahmoud Khalil Al-Husary", husaryT: "Mahmoud Khalil Al-Husary (Teacher)", ayyoub: "Muhammad Ayyoub", minshawi: "Muhammad Siddiq Al-Minshawi", ghamdi: "Saad Al-Ghamdi", shuraym: "Saud Ash-Shuraym", basfar: "Abdullah Basfar", abbad: "Fares Abbad" }, short: { basit: "Abdul Basit", matroud: "Al-Matroud", hudhaify: "Al-Hudhaify", muaiqly: "Al-Muaiqly", husary: "Al-Husary", husaryT: "Al-Husary (Teacher)", ayyoub: "Ayyoub", minshawi: "Al-Minshawi", ghamdi: "Al-Ghamdi", shuraym: "Ash-Shuraym", basfar: "Basfar", abbad: "Fares Abbad" }, thisPage: "This page", thesePages: "These pages", ayatCount: n => `${n} ayat`, choose: "Choose ayat", fromA: "From ayah", toA: "To ayah", playSel: "Recite", pause: "Pause", resume: "Play", repeat: "Repeat", prevAyah: "Previous ayah", nextAyah: "Next ayah", speed: "Speed", stop: "Stop", noAudio: "The recitation couldn’t play. Check your connection.", look: "Appearance", lookSub: "Page and decoration color, border, view, motion and sound", decor: "Decoration", buzz: "Vibrate on page turn", decors: { green: "Green", navy: "Navy", red: "Red" }, movePin: "Move bookmark", transNote: "Hold an ayah, then tap Translation. Swipe sideways for the next or previous ayah.", app: "Mushaf", nav: "Navigation", menu: "Menu", page: "Page", juz: "Juz", surah: "Surah", verse: "Verse", goBy: "Find by", back: "Back", closeMenu: "Close menu", ayahOpts: "Ayah options",
  noLoad: "The mushaf couldn’t load. Check your connection and reopen it.", noPage: "This page couldn’t load. Check your connection and try again.",
  coverLabel: "The Noble Quran, closed. Press Enter to open.", backLabel: "The mushaf closed, back cover. Press Enter to open the last page.", pageLabel: (p, s) => `Page ${p}, ${s}`, pickSurah: s => `Surah ${s}. Choose another surah`,
  place: "Place a bookmark here", moveTo: n => `Move “${n}” here`, takeOff: n => `Remove “${n}”`, newPin: "New bookmark", placed: n => `“${n}” placed`, moved: n => `“${n}” moved here`, removed: n => `“${n}” removed`, undo: "Undo",
  names: ["Reading", "Review", "Daily goal"], unnamed: n => `Bookmark ${n}`, add: "Add", editPin: "Edit bookmark", nameLabel: "Name", colour: "Color", deletePin: "Remove this bookmark", sure: n => `Remove the bookmark “${n}”?`, keep: "Keep", remove: "Remove", pinHead: "Bookmarks", shade: ["Green", "Red", "Blue", "Purple", "Gold", "Pink", "Orange"], goPage: n => `Page ${n}: go to a page`,
  light: "Highlight", lights: ["Yellow", "Green", "Blue", "Pink", "Purple"], unlight: "Remove highlight", unlit: "Highlight removed", ayat: (n, s, a, b) => `${n} ${s}:${a}–${b}`, fromAyah: a => `from ayah ${a}`,
  star: "Save this ayah", unstar: "Remove from saved", starred: "Saved", unstarred: "Removed from saved", scrub: "Go to page",
  pinHint: "Hold an ayah to place one. You can keep several, such as reading, review and a daily goal.", pinAt: (a, p) => `${a}, page ${p}`, marks: "Saved", none: "None yet", settings: "Settings", about: "About and credits", shut: "Close the mushaf", share: "Share", copied: "Link copied", emptyMarks: "Hold your finger on an ayah to save it here.", unmarkOne: a => `Remove ${a} from saved`,
  addApp: "Add to your iPhone or iPad", addWhy: "Keep the mushaf on your home screen, like an app. Do this in Safari.", addSteps: ["Tap the Share button, a square with an arrow. If you don’t see it, tap the menu button by the address bar, then Share.", "Scroll down and tap Add to Home Screen.", "Turn on Open as Web App, then tap Add."], addMissing: "If Add to Home Screen is missing, scroll to the end of that list, tap Edit Actions and add it. Bookmarks, highlights and saved ayat made in Safari may not carry over, so start them in the new app.",
  offline: "Save for offline reading", offlineSub: "Keeps all 604 pages on this device, about 250 MB", saving: (n, m) => `Saving pages: ${n} of ${m}`, notSaved: n => `${n} pages weren’t saved. Try again when you’re online.`, opening: p => `Opening page ${p}…`, saved: "All pages are saved on this device.",
  paper: "Paper", ivory: "Ivory", white: "White", warm: "Cream", night: "Night", turn: "Page motion", tPaper: "Like paper", tSlide: "Slide", tNone: "Instant", calm: "Your device asks for reduced motion, so pages change instantly.", noGl: "This browser can’t animate pages, so they change instantly.",
  sound: "Page sound", awake: "Keep screen on while reading",
  layout: "View", tongue: "Language · اللغة", auto: "Automatic", one: "One page", two: "Open book", border: "Decorated border",
  aboutText: `
<p>The complete Madinah Mushaf, 604 pages, Hafs from ‘Asim. Free, with no ads or purchases.</p>
<h3>Mushaf pages</h3>
<p>King Fahd Glorious Qur’an Printing Complex, Madinah; script by ‘Uthman Taha. The Complex’s Digital Mushaf files (1441 AH edition), free for use in software (<a href="https://qurancomplex.gov.sa/mushaf-printing" target="_blank" rel="noopener">usage rights</a>).</p>
<p>Script, marks, and line and page breaks are the Complex’s own, unchanged. The border, banners, markers and opening panels were made for this app with an AI image generator.</p>
<h3>Ayah index</h3>
<p>All 6,236 ayat checked against the Complex’s Uthmanic Hafs database, version 18 (<a href="https://github.com/thetruetruth/quran-data-kfgqpc" target="_blank" rel="noopener">open copy</a>).</p>
<h3>Translations</h3>
<p>Saheeh International (Abul-Qasim Publishing House), from <a href="https://tanzil.net/trans/" target="_blank" rel="noopener">Tanzil.net</a> for non-commercial use.</p>
<p>Hilali &amp; Khan, from <a href="https://quranenc.com/en/browse/english_hilali_khan" target="_blank" rel="noopener">QuranEnc.com</a>, version 1.1.3.</p>
<p>Both shown unchanged.</p>
<h3>Recitation</h3>
<p>Abdul Basit Abdus Samad, Abdullah Al-Matroud, Ali Al-Hudhaify, Maher Al-Muaiqly, Mahmoud Khalil Al-Husary (also as teacher), Muhammad Ayyoub, Muhammad Siddiq Al-Minshawi, Saad Al-Ghamdi, Saud Ash-Shuraym, Abdullah Basfar and Fares Abbad, streamed ayah by ayah from <a href="https://everyayah.com" target="_blank" rel="noopener">EveryAyah.com</a>.</p>
<h3>Cover and icon</h3>
<p>Made with AI image generators, including Muse by Meta. Calligraphy: <a href="https://commons.wikimedia.org/wiki/File:HolyQuran-icon-green.svg" target="_blank" rel="noopener">HolyQuran-icon-green.svg</a> by <a href="https://commons.wikimedia.org/wiki/User:%D8%AD%D8%A8%D9%8A%D8%B4%D8%A7%D9%86" target="_blank" rel="noopener"><bdi lang="ar">حبيشان</bdi></a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>, recoloured gold; the gold versions share that licence.</p>
<h3>Fonts</h3>
<p>Surah names: KFGQPC Hafs Uthmanic Script v18, © King Fahd Complex, unmodified. Menus: Alegreya Sans and Noto Naskh Arabic (SIL Open Font License).</p>
<h3>Page sound</h3>
<p><a href="https://freesound.org/people/fellur/sounds/429724/" target="_blank" rel="noopener">book_page.wav</a> by fellur on Freesound (CC0).</p>
<h3>Open source</h3>
<p>Page files: <a href="https://github.com/yaqiin/quran-svg" target="_blank" rel="noopener">yaqiin/quran-svg</a>. Ayah positions: <a href="https://github.com/quran-ws/quran-svg" target="_blank" rel="noopener">Quran.ws</a> (CC BY 4.0, adapted). Juz and hizb: <a href="https://github.com/quran-center/quran-meta" target="_blank" rel="noopener">quran-meta</a> (MIT).</p>
`,
},
ar: {
  dir: "rtl", trans: "الترجمة", trNone: "بلا ترجمة", trBy: { sahih: "Saheeh International", hilali: "Hilali & Khan" }, notes: "حواشي المترجمَين", trShow: "الترجمة", recite: "التلاوة", playAyah: "تلاوة هذه الآية", reciter: "القارئ", reciters: { basit: "عبد الباسط عبد الصمد", matroud: "عبد الله المطرود", hudhaify: "علي الحذيفي", muaiqly: "ماهر المعيقلي", husary: "محمود خليل الحصري", husaryT: "محمود خليل الحصري (المعلّم)", ayyoub: "محمد أيوب", minshawi: "محمد صديق المنشاوي", ghamdi: "سعد الغامدي", shuraym: "سعود الشريم", basfar: "عبد الله بصفر", abbad: "فارس عباد" }, short: { basit: "عبد الباسط", matroud: "المطرود", hudhaify: "الحذيفي", muaiqly: "المعيقلي", husary: "الحصري", husaryT: "الحصري (المعلّم)", ayyoub: "أيوب", minshawi: "المنشاوي", ghamdi: "الغامدي", shuraym: "الشريم", basfar: "بصفر", abbad: "فارس عباد" }, thisPage: "هذه الصفحة", thesePages: "هاتان الصفحتان", ayatCount: n => `${n} آية`, choose: "اختيار الآيات", fromA: "من الآية", toA: "إلى الآية", playSel: "تلاوة", pause: "إيقاف مؤقت", resume: "تشغيل", repeat: "تكرار", prevAyah: "الآية السابقة", nextAyah: "الآية التالية", speed: "السرعة", stop: "إيقاف", noAudio: "تعذّر تشغيل التلاوة. تحقّق من اتصالك بالإنترنت.", look: "المظهر", lookSub: "لون الورق والزخرفة والإطار والعرض والحركة والصوت", decor: "لون الزخرفة", buzz: "اهتزاز عند قلب الصفحة", decors: { green: "أخضر", navy: "كحلي", red: "عنابي" }, movePin: "نقل فاصل", transNote: "اضغط مطوّلًا على آية ثم اختر «الترجمة». اسحب جانبًا للآية التالية أو السابقة.", app: "المصحف", nav: "التنقل", menu: "القائمة", page: "الصفحة", juz: "الجزء", surah: "السورة", verse: "الآية", goBy: "الانتقال حسب", back: "رجوع", closeMenu: "إغلاق القائمة", ayahOpts: "خيارات الآية",
  noLoad: "تعذّر فتح المصحف. تحقّق من اتصالك ثم افتحه من جديد.", noPage: "تعذّر فتح هذه الصفحة. تحقّق من اتصالك ثم حاول مرة أخرى.",
  coverLabel: "القرآن الكريم، مغلق. اضغط Enter لفتحه.", backLabel: "المصحف مغلق، الغلاف الخلفي. اضغط Enter لفتح آخر صفحة.", pageLabel: (p, s) => `الصفحة ${p}، سورة ${s}`, pickSurah: s => `سورة ${s}. اختر سورة أخرى`,
  place: "ضع فاصلًا هنا", moveTo: n => `انقل «${n}» إلى هنا`, takeOff: n => `أزل «${n}»`, newPin: "فاصل جديد", placed: n => `وُضع فاصل «${n}»`, moved: n => `نُقل «${n}» إلى هنا`, removed: n => `أُزيل «${n}»`, undo: "تراجع",
  names: ["القراءة", "المراجعة", "الورد اليومي"], unnamed: n => `فاصل ${n}`, add: "إضافة", editPin: "تعديل الفاصل", nameLabel: "الاسم", colour: "اللون", deletePin: "إزالة هذا الفاصل", sure: n => `هل تريد إزالة الفاصل «${n}»؟`, keep: "إبقاء", remove: "إزالة", pinHead: "الفواصل", shade: ["أخضر", "أحمر", "أزرق", "بنفسجي", "ذهبي", "وردي", "برتقالي"], goPage: n => `الصفحة ${n}: الانتقال إلى صفحة`,
  light: "تظليل", lights: ["أصفر", "أخضر", "أزرق", "وردي", "بنفسجي"], unlight: "إزالة التظليل", unlit: "أُزيل التظليل", ayat: (n, s, a, b) => `${n}، الآيات ${a}–${b}`, fromAyah: a => `من الآية ${a}`,
  star: "احفظ هذه الآية", unstar: "أزلها من المحفوظات", starred: "حُفظت الآية", unstarred: "أُزيلت من المحفوظات", scrub: "الانتقال إلى صفحة",
  pinHint: "اضغط مطوّلًا على آية لوضع فاصل. ويمكنك استعمال عدة فواصل، كالقراءة والمراجعة والورد اليومي.", pinAt: (a, p) => `${a}، الصفحة ${p}`, marks: "المحفوظات", none: "لا توجد آيات محفوظة بعد", settings: "الإعدادات", about: "حول التطبيق والمصادر", shut: "إغلاق المصحف", share: "مشاركة", copied: "نُسخ الرابط", emptyMarks: "اضغط مطوّلًا على آية لحفظها هنا.", unmarkOne: a => `أزل من المحفوظات: ${a}`,
  addApp: "الإضافة إلى الآيفون أو الآيباد", addWhy: "أبقِ المصحف على شاشتك الرئيسية كأي تطبيق. اتبع هذه الخطوات في متصفح سفاري.", addSteps: ["اضغط زر المشاركة، وهو مربع فيه سهم. وإن لم تجده فاضغط زر القائمة بجوار شريط العنوان ثم «مشاركة».", "انزل في القائمة واضغط «إضافة إلى الشاشة الرئيسية».", "فعّل خيار الفتح كتطبيق ويب، ثم اضغط «إضافة»."], addMissing: "إن لم تجد «إضافة إلى الشاشة الرئيسية» فانزل إلى آخر القائمة واضغط «تعديل الإجراءات» ثم أضفها. وقد لا تنتقل الفواصل والتظليلات والمحفوظات من سفاري، فابدأها في التطبيق الجديد.",
  offline: "الحفظ للقراءة دون اتصال", offlineSub: "يحفظ الصفحات كلها على هذا الجهاز، نحو ٢٥٠ ميغابايت", saving: (n, m) => `جارٍ حفظ الصفحات: ${n} من ${m}`, notSaved: n => `عدد الصفحات التي لم تُحفظ: ${n}. حاول مرة أخرى عند توفر الاتصال.`, opening: p => `جارٍ فتح الصفحة ${p}…`, saved: "حُفظت الصفحات كلها على هذا الجهاز.",
  paper: "لون الورق", ivory: "عاجي", white: "أبيض", warm: "كريمي", night: "ليلي", turn: "حركة الصفحات", tPaper: "كالورق", tSlide: "انزلاق", tNone: "فوري", calm: "جهازك مضبوط على تقليل الحركة، لذلك تتبدّل الصفحات فورًا.", noGl: "هذا المتصفح لا يدعم حركة الصفحات، لذلك تتبدّل فورًا.",
  sound: "صوت الصفحات", awake: "إبقاء الشاشة مضاءة أثناء القراءة",
  layout: "طريقة العرض", tongue: "اللغة · Language", auto: "تلقائي", one: "صفحة واحدة", two: "كتاب مفتوح", border: "الإطار المزخرف",
  aboutText: `
<p>مصحف المدينة النبوية كاملًا في ٦٠٤ صفحات، برواية حفص عن عاصم. مجاني، بلا إعلانات ولا مشتريات.</p>
<h3>صفحات المصحف</h3>
<p>مجمع الملك فهد لطباعة المصحف الشريف بالمدينة المنورة، بخط عثمان طه. ملفات المصحف الرقمي من المجمع (إصدار ١٤٤١هـ)، متاحة مجانًا للبرامج (<a href="https://qurancomplex.gov.sa/mushaf-printing" target="_blank" rel="noopener">حقوق الاستخدام</a>).</p>
<p>الرسم والعلامات ومواضع الأسطر والصفحات من عمل المجمع دون تغيير. أما الإطار والعناوين والعلامات وزخرفة الصفحتين الأوليين فأُعدّت لهذا التطبيق بأداة ذكاء اصطناعي.</p>
<h3>فهرس الآيات</h3>
<p>رُوجعت الآيات كلها (٦٢٣٦) على قاعدة بيانات المجمع، الخط العثماني برواية حفص، الإصدار ١٨ (<a href="https://github.com/thetruetruth/quran-data-kfgqpc" target="_blank" rel="noopener">نسخة مفتوحة</a>).</p>
<h3>الترجمات</h3>
<p><bdi>Saheeh International</bdi> (دار أبي القاسم)، من <bdi><a href="https://tanzil.net/trans/" target="_blank" rel="noopener">Tanzil.net</a></bdi> للاستخدام غير التجاري.</p>
<p><bdi>Hilali &amp; Khan</bdi>، من <bdi><a href="https://quranenc.com/en/browse/english_hilali_khan" target="_blank" rel="noopener">QuranEnc.com</a></bdi>، الإصدار ١٫١٫٣.</p>
<p>وتُعرضان دون تغيير.</p>
<h3>التلاوة</h3>
<p>عبد الباسط عبد الصمد، وعبد الله المطرود، وعلي الحذيفي، وماهر المعيقلي، ومحمود خليل الحصري (ومعه المصحف المعلّم)، ومحمد أيوب، ومحمد صديق المنشاوي، وسعد الغامدي، وسعود الشريم، وعبد الله بصفر، وفارس عباد، تُبثّ آيةً آيةً من موقع <bdi><a href="https://everyayah.com" target="_blank" rel="noopener">EveryAyah.com</a></bdi>.</p>
<h3>الغلاف والأيقونة</h3>
<p>أُعدّا بأدوات ذكاء اصطناعي، منها <bdi>Muse</bdi> من <bdi>Meta</bdi>. المخطوطة: <bdi><a href="https://commons.wikimedia.org/wiki/File:HolyQuran-icon-green.svg" target="_blank" rel="noopener">HolyQuran-icon-green.svg</a></bdi> من عمل <a href="https://commons.wikimedia.org/wiki/User:%D8%AD%D8%A8%D9%8A%D8%B4%D8%A7%D9%86" target="_blank" rel="noopener">حبيشان</a>، برخصة <bdi><a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a></bdi>، ولُوّنت بالذهبي، والنسخ الذهبية بالرخصة نفسها.</p>
<h3>الخطوط</h3>
<p>أسماء السور: خط حفص بالرسم العثماني، الإصدار ١٨، حقوقه لمجمع الملك فهد، دون تعديل. القوائم: <bdi>Alegreya Sans</bdi> و<bdi>Noto Naskh Arabic</bdi> (رخصة <bdi>SIL</bdi> للخطوط المفتوحة).</p>
<h3>صوت الصفحات</h3>
<p><bdi><a href="https://freesound.org/people/fellur/sounds/429724/" target="_blank" rel="noopener">book_page.wav</a></bdi> للمستخدم <bdi>fellur</bdi> على <bdi>Freesound</bdi> (<bdi>CC0</bdi>).</p>
<h3>أعمال مفتوحة المصدر</h3>
<p>ملفات الصفحات: <bdi><a href="https://github.com/yaqiin/quran-svg" target="_blank" rel="noopener">yaqiin/quran-svg</a></bdi>. مواضع الآيات: <bdi><a href="https://github.com/quran-ws/quran-svg" target="_blank" rel="noopener">Quran.ws</a></bdi> (<bdi>CC BY 4.0</bdi>، مع تعديل). الأجزاء والأحزاب: <bdi><a href="https://github.com/quran-center/quran-meta" target="_blank" rel="noopener">quran-meta</a></bdi> (<bdi>MIT</bdi>).</p>
`,
},
};
