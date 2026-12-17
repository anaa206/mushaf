// Everything around the mushaf, in two languages. The mushaf itself never changes.
"use strict";
const STR = {
en: {
  dir: "ltr", app: "Mushaf", nav: "Navigation", menu: "Menu", page: "Page", juz: "Juz", surah: "Surah", verse: "Verse", goBy: "Find by", back: "Back", closeMenu: "Close menu", ayahOpts: "Ayah options",
  noLoad: "The mushaf couldn’t load. Check your connection and reopen it.", noPage: "This page couldn’t load. Check your connection and try again.",
  coverLabel: "The Noble Quran, closed. Press Enter to open.", backLabel: "The mushaf closed, back cover. Press Enter to open the last page.", pageLabel: (p, s) => `Page ${p}, ${s}`, pickSurah: s => `Surah ${s}. Choose another surah`,
  place: "Place a bookmark here", moveTo: n => `Move “${n}” here`, takeOff: n => `Remove “${n}”`, newPin: "New bookmark", placed: n => `“${n}” placed`, moved: n => `“${n}” moved here`, removed: n => `“${n}” removed`, undo: "Undo",
  names: ["Reading", "Review", "Daily goal"], unnamed: n => `Bookmark ${n}`, add: "Add", editPin: "Edit bookmark", nameLabel: "Name", colour: "Color", deletePin: "Remove this bookmark", sure: n => `Remove the bookmark “${n}”?`, keep: "Keep", remove: "Remove", pinHead: "Bookmarks", shade: ["Green", "Red", "Blue", "Purple", "Olive", "Pink", "Gray"],
  light: "Highlight", lights: ["Yellow", "Green", "Blue", "Pink", "Purple"], unlight: "Remove highlight", unlit: "Highlight removed", ayat: (n, s, a, b) => `${n} ${s}:${a}–${b}`, fromAyah: a => `from ayah ${a}`,
  star: "Save this ayah", unstar: "Remove from saved", starred: "Saved", unstarred: "Removed from saved", scrub: "Go to page",
  pinHint: "Hold an ayah to place one. You can keep several, such as reading, review and a daily goal.", pinAt: (a, p) => `${a}, page ${p}`, marks: "Saved", none: "None yet", settings: "Settings", about: "About and credits", shut: "Close the mushaf", share: "Share", copied: "Link copied", emptyMarks: "Hold your finger on an ayah to save it here.", unmarkOne: a => `Remove ${a} from saved`,
  addApp: "Add to your iPhone or iPad", addWhy: "Keep the mushaf on your home screen, like an app. Do this in Safari.", addSteps: ["Tap the Share button, a square with an arrow. If you don’t see it, tap the menu button by the address bar, then Share.", "Scroll down and tap Add to Home Screen.", "Turn on Open as Web App, then tap Add."], addMissing: "If Add to Home Screen is missing, scroll to the end of that list, tap Edit Actions and add it. Bookmarks, highlights and saved ayat made in Safari may not carry over, so start them in the new app.",
  offline: "Save for offline reading", offlineSub: "Keeps all 604 pages on this device, about 250 MB", saving: (n, m) => `Saving pages: ${n} of ${m}`, notSaved: n => `${n} pages weren’t saved. Try again when you’re online.`, opening: p => `Opening page ${p}…`, saved: "All pages are saved on this device.",
  paper: "Paper", ivory: "Ivory", white: "White", warm: "Cream", night: "Night", turn: "Page motion", tPaper: "Like paper", tSlide: "Slide", tNone: "Instant", calm: "Your device asks for reduced motion, so pages change instantly.", noGl: "This browser can’t animate pages, so they change instantly.",
  sound: "Page sound",
  layout: "View", tongue: "Language · اللغة", auto: "Automatic", one: "One page", two: "Open book", border: "Decorated border",
  aboutText: `
<p>The complete Mushaf al-Madinah an-Nabawiyyah, 604 pages, in the riwayah of Hafs from ‘Asim. It holds the Quranic text alone: no translation, tafsir or recitation.</p>
<h3>Mushaf pages</h3>
<p>King Fahd Glorious Qur’an Printing Complex, Madinah (مجمع الملك فهد لطباعة المصحف الشريف). Script by the calligrapher ‘Uthman Taha. These are the Complex’s Digital Mushaf master files for Hafs, released as the 1441 AH edition from artwork its own files label 1439.</p>
<p>The Complex offers this digital copy free of charge for use in websites and software. See its <a href="https://qurancomplex.gov.sa/mushaf-printing" target="_blank" rel="noopener">page and usage rights</a>.</p>
<h3>How the pages are shown</h3>
<p>The script, vowel marks, pause marks, ayah numbers, line breaks, page breaks and the labels in the margin markers are the Complex’s own outlines, unchanged. The border, surah banner, margin markers and the panel of the two opening pages are pictures made for this app with an AI image generator, and the ayah markers are drawn to match them; they take the place of the Complex’s own decoration. On phones the border’s sides run off the screen. With the decorated border switched off, the margin markers are hidden too, the script is shown larger, and the heading and page number sit beside the text; the script itself doesn’t change.</p>
<h3>Ayah index</h3>
<p>Checked against the Complex’s developer text database, Uthmanic Hafs version 18 (<a href="https://github.com/thetruetruth/quran-data-kfgqpc" target="_blank" rel="noopener">open copy</a>). All 6,236 ayat matched on page and line.</p>
<h3>Cover</h3>
<p>Cover pictures made for this app with Muse, Meta’s AI image generator. The round calligraphy, “The Noble Quran”, is <a href="https://commons.wikimedia.org/wiki/File:HolyQuran-icon-green.svg" target="_blank" rel="noopener">HolyQuran-icon-green.svg</a> by <a href="https://commons.wikimedia.org/wiki/User:%D8%AD%D8%A8%D9%8A%D8%B4%D8%A7%D9%86" target="_blank" rel="noopener"><bdi lang="ar">حبيشان</bdi></a> on Wikimedia Commons, under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>. It was recoloured in gold for the cover and for the picture shown when the app is shared, and these versions are shared under the same licence. The app icon was also made with an AI image generator.</p>
<h3>Font for surah names</h3>
<p>KFGQPC HAFS Uthmanic Script, version 18. © King Fahd Glorious Quran Printing Complex. Used unmodified under its free licence. It may not be sold or altered.</p>
<h3>Page sound</h3>
<p><a href="https://freesound.org/people/fellur/sounds/429724/" target="_blank" rel="noopener">book_page.wav</a> by fellur on Freesound, dedicated to the public domain (CC0). It is the only sound in the app, and it is off unless you turn it on.</p>
<h3>Open-source work</h3>
<p>Page files converted to SVG from the Complex’s originals by <a href="https://github.com/yaqiin/quran-svg" target="_blank" rel="noopener">yaqiin/quran-svg</a>. Ayah positions by <a href="https://github.com/quran-ws/quran-svg" target="_blank" rel="noopener">Quran.ws</a> (CC BY 4.0, adapted). Juz and hizb divisions from <a href="https://github.com/quran-center/quran-meta" target="_blank" rel="noopener">quran-meta</a> (MIT). Menu lettering in Alegreya Sans and Noto Naskh Arabic (SIL Open Font License).</p>
<h3>Please note</h3>
<p>This app is independent. It is not made or endorsed by the King Fahd Complex. If you ever see a difference from your printed mushaf, follow the printed mushaf.</p>`,
},
ar: {
  dir: "rtl", app: "المصحف", nav: "التنقل", menu: "القائمة", page: "الصفحة", juz: "الجزء", surah: "السورة", verse: "الآية", goBy: "الانتقال حسب", back: "رجوع", closeMenu: "إغلاق القائمة", ayahOpts: "خيارات الآية",
  noLoad: "تعذّر فتح المصحف. تحقّق من اتصالك ثم افتحه من جديد.", noPage: "تعذّر فتح هذه الصفحة. تحقّق من اتصالك ثم حاول مرة أخرى.",
  coverLabel: "القرآن الكريم، مغلق. اضغط Enter لفتحه.", backLabel: "المصحف مغلق، الغلاف الخلفي. اضغط Enter لفتح آخر صفحة.", pageLabel: (p, s) => `الصفحة ${p}، سورة ${s}`, pickSurah: s => `سورة ${s}. اختر سورة أخرى`,
  place: "ضع فاصلًا هنا", moveTo: n => `انقل «${n}» إلى هنا`, takeOff: n => `أزل «${n}»`, newPin: "فاصل جديد", placed: n => `وُضع فاصل «${n}»`, moved: n => `نُقل «${n}» إلى هنا`, removed: n => `أُزيل «${n}»`, undo: "تراجع",
  names: ["القراءة", "المراجعة", "الورد اليومي"], unnamed: n => `فاصل ${n}`, add: "إضافة", editPin: "تعديل الفاصل", nameLabel: "الاسم", colour: "اللون", deletePin: "إزالة هذا الفاصل", sure: n => `هل تريد إزالة الفاصل «${n}»؟`, keep: "إبقاء", remove: "إزالة", pinHead: "الفواصل", shade: ["أخضر", "أحمر", "أزرق", "بنفسجي", "زيتوني", "وردي", "رمادي"],
  light: "تظليل", lights: ["أصفر", "أخضر", "أزرق", "وردي", "بنفسجي"], unlight: "إزالة التظليل", unlit: "أُزيل التظليل", ayat: (n, s, a, b) => `${n}، الآيات ${a}–${b}`, fromAyah: a => `من الآية ${a}`,
  star: "احفظ هذه الآية", unstar: "أزلها من المحفوظات", starred: "حُفظت الآية", unstarred: "أُزيلت من المحفوظات", scrub: "الانتقال إلى صفحة",
  pinHint: "اضغط مطوّلًا على آية لوضع فاصل. ويمكنك استعمال عدة فواصل، كالقراءة والمراجعة والورد اليومي.", pinAt: (a, p) => `${a}، الصفحة ${p}`, marks: "المحفوظات", none: "لا توجد آيات محفوظة بعد", settings: "الإعدادات", about: "حول التطبيق والمصادر", shut: "إغلاق المصحف", share: "مشاركة", copied: "نُسخ الرابط", emptyMarks: "اضغط مطوّلًا على آية لحفظها هنا.", unmarkOne: a => `أزل من المحفوظات: ${a}`,
  addApp: "الإضافة إلى الآيفون أو الآيباد", addWhy: "أبقِ المصحف على شاشتك الرئيسية كأي تطبيق. اتبع هذه الخطوات في متصفح سفاري.", addSteps: ["اضغط زر المشاركة، وهو مربع فيه سهم. وإن لم تجده فاضغط زر القائمة بجوار شريط العنوان ثم «مشاركة».", "انزل في القائمة واضغط «إضافة إلى الشاشة الرئيسية».", "فعّل خيار الفتح كتطبيق ويب، ثم اضغط «إضافة»."], addMissing: "إن لم تجد «إضافة إلى الشاشة الرئيسية» فانزل إلى آخر القائمة واضغط «تعديل الإجراءات» ثم أضفها. وقد لا تنتقل الفواصل والتظليلات والمحفوظات من سفاري، فابدأها في التطبيق الجديد.",
  offline: "الحفظ للقراءة دون اتصال", offlineSub: "يحفظ الصفحات كلها على هذا الجهاز، نحو ٢٥٠ ميغابايت", saving: (n, m) => `جارٍ حفظ الصفحات: ${n} من ${m}`, notSaved: n => `عدد الصفحات التي لم تُحفظ: ${n}. حاول مرة أخرى عند توفر الاتصال.`, opening: p => `جارٍ فتح الصفحة ${p}…`, saved: "حُفظت الصفحات كلها على هذا الجهاز.",
  paper: "لون الورق", ivory: "عاجي", white: "أبيض", warm: "كريمي", night: "ليلي", turn: "حركة الصفحات", tPaper: "كالورق", tSlide: "انزلاق", tNone: "فوري", calm: "جهازك مضبوط على تقليل الحركة، لذلك تتبدّل الصفحات فورًا.", noGl: "هذا المتصفح لا يدعم حركة الصفحات، لذلك تتبدّل فورًا.",
  sound: "صوت الصفحات",
  layout: "طريقة العرض", tongue: "اللغة · Language", auto: "تلقائي", one: "صفحة واحدة", two: "كتاب مفتوح", border: "الإطار المزخرف",
  aboutText: `
<p>مصحف المدينة النبوية كاملًا في ٦٠٤ صفحات، برواية حفص عن عاصم. فيه النص القرآني وحده، بلا ترجمة ولا تفسير ولا تلاوة.</p>
<h3>صفحات المصحف</h3>
<p>مجمع الملك فهد لطباعة المصحف الشريف بالمدينة المنورة، بخط الخطاط عثمان طه. وهذه هي الملفات المصدرية للمصحف الرقمي برواية حفص، وقد نشرها المجمع بوصفها إصدار ١٤٤١هـ، أما أسماء الملفات نفسها فتحمل الرقم ١٤٣٩.</p>
<p>يتيح المجمع هذه النسخة الرقمية مجانًا للاستخدام في المواقع والبرامج. انظر <a href="https://qurancomplex.gov.sa/mushaf-printing" target="_blank" rel="noopener">صفحة المصحف وحقوق الاستخدام</a>.</p>
<h3>طريقة عرض الصفحات</h3>
<p>رسم الكلمات والحركات وعلامات الوقف وأرقام الآيات ومواضع الأسطر والصفحات وعبارات علامات الهامش كلها من عمل المجمع كما هي. أما الإطار وزخرفة عناوين السور وعلامات الهامش وزخرفة الصفحتين الأوليين فصور أُعدّت لهذا التطبيق بأداة ذكاء اصطناعي، ورُسمت فواصل الآيات على نسقها، وقد حلّت محل زخارف المجمع. ويمتد جانبا الإطار خارج الشاشة على الهواتف. وعند إيقاف الإطار المزخرف تُخفى معه علامات الهامش، ويُعرض النص أكبر، ويُقرَّب عنوان الصفحة ورقمها من النص، ولا يتغير رسم النص نفسه.</p>
<h3>فهرس الآيات</h3>
<p>رُوجع على قاعدة بيانات المجمع للمطورين، الخط العثماني برواية حفص، الإصدار ١٨ (<a href="https://github.com/thetruetruth/quran-data-kfgqpc" target="_blank" rel="noopener">نسخة مفتوحة</a>). وتطابقت الآيات كلها، وعددها ٦٢٣٦، في الصفحة والسطر.</p>
<h3>الغلاف</h3>
<p>صور الغلاف أُعدّت لهذا التطبيق بأداة الذكاء الاصطناعي <bdi>Muse</bdi> من شركة <bdi>Meta</bdi>. أما المخطوطة الدائرية «القرآن الكريم» فهي <bdi><a href="https://commons.wikimedia.org/wiki/File:HolyQuran-icon-green.svg" target="_blank" rel="noopener">HolyQuran-icon-green.svg</a></bdi> من عمل <a href="https://commons.wikimedia.org/wiki/User:%D8%AD%D8%A8%D9%8A%D8%B4%D8%A7%D9%86" target="_blank" rel="noopener">حبيشان</a> في ويكيميديا كومنز، برخصة <bdi><a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a></bdi>. وقد لُوّنت بالذهبي للغلاف وللصورة التي تظهر عند مشاركة التطبيق، وهاتان النسختان متاحتان بالرخصة نفسها. وأيقونة التطبيق أُعدّت أيضًا بأداة ذكاء اصطناعي لتوليد الصور.</p>
<h3>خط أسماء السور</h3>
<p>خط حفص بالرسم العثماني، الإصدار ١٨. جميع الحقوق محفوظة لمجمع الملك فهد لطباعة المصحف الشريف. استُخدم دون تعديل وفق رخصته المجانية، ولا يجوز بيعه ولا تعديله.</p>
<h3>صوت الصفحات</h3>
<p>تسجيل <bdi><a href="https://freesound.org/people/fellur/sounds/429724/" target="_blank" rel="noopener">book_page.wav</a></bdi> للمستخدم <bdi>fellur</bdi> من موقع <bdi>Freesound</bdi>، وهو مهدى للملك العام (<bdi>CC0</bdi>). وهو الصوت الوحيد في التطبيق، ولا يعمل إلا إذا شغّلته.</p>
<h3>أعمال مفتوحة المصدر</h3>
<p>حوّل مشروع <a href="https://github.com/yaqiin/quran-svg" target="_blank" rel="noopener">yaqiin/quran-svg</a> ملفات المجمع الأصلية إلى صيغة SVG. ومواضع الآيات من <a href="https://github.com/quran-ws/quran-svg" target="_blank" rel="noopener">Quran.ws</a> (رخصة <bdi>CC BY 4.0</bdi>، مع تعديل). وتقسيم الأجزاء والأحزاب من <a href="https://github.com/quran-center/quran-meta" target="_blank" rel="noopener">quran-meta</a> (رخصة MIT). وخطا القوائم <bdi>Noto Naskh Arabic</bdi> و<bdi>Alegreya Sans</bdi> (رخصة SIL للخطوط المفتوحة).</p>
<h3>تنبيه</h3>
<p>هذا تطبيق مستقل، لم يصدر عن مجمع الملك فهد ولم يعتمده المجمع. وإذا وجدت اختلافًا بينه وبين مصحفك المطبوع، فاعتمد المصحف المطبوع.</p>`,
},
};
