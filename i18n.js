// Everything around the mushaf, in two languages. The mushaf itself never changes.
"use strict";
const STR = {
en: {
  dir: "ltr", app: "Mushaf", nav: "Navigation", menu: "Menu", page: "Page", juz: "Juz", back: "Back", closeMenu: "Close menu", ayahOpts: "Ayah options",
  noLoad: "The mushaf couldn’t load. Check your connection and reopen it.", noPage: "This page couldn’t load. Check your connection and try again.",
  coverLabel: "The Noble Quran, closed. Press Enter to open.", backLabel: "The mushaf closed, back cover. Press Enter to open the last page.", pageLabel: (p, s) => `Page ${p}, ${s}`, pickSurah: s => `Surah ${s}. Choose another surah`,
  place: "Place a bookmark here", moveTo: n => `Move “${n}” here`, takeOff: n => `Remove “${n}”`, newPin: "New bookmark", placed: n => `“${n}” placed`, moved: n => `“${n}” moved here`, removed: n => `“${n}” removed`, undo: "Undo",
  names: ["Reading", "Review", "Daily goal"], unnamed: n => `Bookmark ${n}`, add: "Add", editPin: "Edit bookmark", nameLabel: "Name", colour: "Color", deletePin: "Remove this bookmark", pinHead: "Bookmarks", shade: ["Green", "Red", "Blue", "Purple", "Olive", "Pink", "Gray"],
  light: "Highlight", lights: ["Yellow", "Green", "Blue", "Pink", "Purple"], unlight: "Remove highlight", unlit: "Highlight removed", ayat: (n, s, a, b) => `${n} ${s}:${a}–${b}`, fromAyah: a => `from ayah ${a}`,
  star: "Save this ayah", unstar: "Remove from saved", starred: "Saved", unstarred: "Removed from saved", scrub: "Go to page",
  pinHint: "Hold an ayah to place one. You can keep several, such as reading, review and a daily goal.", pinAt: (a, p) => `${a}, page ${p}`, marks: "Saved", none: "None yet", settings: "Settings", about: "About and credits", shut: "Close the mushaf", emptyMarks: "Hold your finger on an ayah to save it here.", unmarkOne: a => `Remove ${a} from saved`,
  addApp: "Add to your iPhone or iPad", addWhy: "Keep the mushaf on your home screen, like an app. Do this in Safari.", addSteps: ["Tap the Share button, a square with an arrow. If you don’t see it, tap the menu button by the address bar, then Share.", "Scroll down and tap Add to Home Screen.", "Turn on Open as Web App, then tap Add."], addMissing: "If Add to Home Screen is missing, scroll to the end of that list, tap Edit Actions and add it. Bookmarks, highlights and saved ayat made in Safari may not carry over, so start them in the new app.",
  offline: "Save for offline reading", offlineSub: "Keeps all 604 pages on this device, about 250 MB", saving: (n, m) => `Saving pages: ${n} of ${m}`, notSaved: n => `${n} pages weren’t saved. Try again when you’re online.`, opening: p => `Opening page ${p}…`, saved: "All pages are saved on this device.",
  paper: "Paper", cream: "Cream", ivory: "Ivory", sand: "Sand", night: "Night", turn: "Page turning", tPaper: "Like paper", tSlide: "Slide", tNone: "Instant", calm: "Your device asks for reduced motion, so pages change instantly.", noGl: "This browser can’t animate pages, so they change instantly.",
  layout: "Pages", auto: "Automatic", one: "One page", two: "Open book", layoutHint: "Automatic opens both pages when the screen is wide enough.", fit: "Page size", border: "With border", close: "Closer", fitHint: "Closer shows the largest script, without the border or margins. With border also shows the hizb and sajdah medallions on larger screens.",
  aboutText: `
<p>The complete Mushaf al-Madinah an-Nabawiyyah, 604 pages, in the riwayah of Hafs from ‘Asim. It holds the Quranic text alone: no translation, tafsir or audio.</p>
<h3>Mushaf pages</h3>
<p>King Fahd Glorious Qur’an Printing Complex, Madinah (مجمع الملك فهد لطباعة المصحف الشريف). Script by the calligrapher ‘Uthman Taha. These are the Complex’s Digital Mushaf master files for Hafs, released as the 1441 AH edition from artwork its own files label 1439.</p>
<p>The Complex offers this digital copy free of charge for use in websites and software. See its <a href="https://qurancomplex.gov.sa/mushaf-printing" target="_blank" rel="noopener">page and usage rights</a>.</p>
<h3>How the pages are shown</h3>
<p>The script, vowel marks, pause marks, line breaks, page breaks, borders and margin medallions are the Complex’s own outlines. The colours follow the paper you choose. The border, surah banners, medallions and ayah markers are coloured green, the ayah markers are opened at the centre, with a vine, pink flowers and pale gold filigree added, and on phones the border’s sides run off the screen. The two opening pages are shown without their decorated panel, with the surah banner from the other pages. The Closer page size hides the border and the medallions, and moves the heading and page number beside the text; the script itself doesn’t change. The vine, flowers, filigree and paper are original to this app.</p>
<h3>Ayah index</h3>
<p>Checked against the Complex’s developer text database, Uthmanic Hafs version 18 (<a href="https://github.com/thetruetruth/quran-data-kfgqpc" target="_blank" rel="noopener">open copy</a>). All 6,236 ayat matched on page and line.</p>
<h3>Cover</h3>
<p>Cover pictures made for this app with Muse, Meta’s AI image generator. The round calligraphy, “The Noble Quran”, is <a href="https://commons.wikimedia.org/wiki/File:HolyQuran-icon-green.svg" target="_blank" rel="noopener">HolyQuran-icon-green.svg</a> from Wikimedia Commons, under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>. It was recoloured in gold and set into the cover, and this version is shared under the same licence.</p>
<h3>Font for surah names</h3>
<p>KFGQPC HAFS Uthmanic Script, version 18. © King Fahd Glorious Quran Printing Complex. Used unmodified under its free licence. It may not be sold or altered.</p>
<h3>Open-source work</h3>
<p>Page files converted to SVG from the Complex’s originals by <a href="https://github.com/yaqiin/quran-svg" target="_blank" rel="noopener">yaqiin/quran-svg</a>. Ayah positions by <a href="https://github.com/quran-ws/quran-svg" target="_blank" rel="noopener">Quran.ws</a> (CC BY 4.0, adapted). Juz and hizb divisions from <a href="https://github.com/quran-center/quran-meta" target="_blank" rel="noopener">quran-meta</a> (MIT). Menu lettering in Alegreya Sans and Noto Naskh Arabic (SIL Open Font License).</p>
<h3>Please note</h3>
<p>This app is independent. It is not made or endorsed by the King Fahd Complex. If you ever see a difference from your printed mushaf, follow the printed mushaf.</p>`,
},
ar: {
  dir: "rtl", app: "المصحف", nav: "التنقل", menu: "القائمة", page: "الصفحة", juz: "الجزء", back: "رجوع", closeMenu: "إغلاق القائمة", ayahOpts: "خيارات الآية",
  noLoad: "تعذّر فتح المصحف. تحقّق من اتصالك ثم افتحه من جديد.", noPage: "تعذّر فتح هذه الصفحة. تحقّق من اتصالك ثم حاول مرة أخرى.",
  coverLabel: "القرآن الكريم، مغلق. اضغط Enter لفتحه.", backLabel: "المصحف مغلق، الغلاف الخلفي. اضغط Enter لفتح آخر صفحة.", pageLabel: (p, s) => `الصفحة ${p}، سورة ${s}`, pickSurah: s => `سورة ${s}. اختر سورة أخرى`,
  place: "ضع فاصلًا هنا", moveTo: n => `انقل «${n}» إلى هنا`, takeOff: n => `أزل «${n}»`, newPin: "فاصل جديد", placed: n => `وُضع فاصل «${n}»`, moved: n => `نُقل «${n}» إلى هنا`, removed: n => `أُزيل «${n}»`, undo: "تراجع",
  names: ["القراءة", "المراجعة", "الورد اليومي"], unnamed: n => `فاصل ${n}`, add: "إضافة", editPin: "تعديل الفاصل", nameLabel: "الاسم", colour: "اللون", deletePin: "إزالة هذا الفاصل", pinHead: "الفواصل", shade: ["أخضر", "أحمر", "أزرق", "بنفسجي", "زيتوني", "وردي", "رمادي"],
  light: "تظليل", lights: ["أصفر", "أخضر", "أزرق", "وردي", "بنفسجي"], unlight: "إزالة التظليل", unlit: "أُزيل التظليل", ayat: (n, s, a, b) => `${n}، الآيات ${a}–${b}`, fromAyah: a => `من الآية ${a}`,
  star: "احفظ هذه الآية", unstar: "أزلها من المحفوظات", starred: "حُفظت الآية", unstarred: "أُزيلت من المحفوظات", scrub: "الانتقال إلى صفحة",
  pinHint: "اضغط مطوّلًا على آية لوضع فاصل. ويمكنك استعمال عدة فواصل، كالقراءة والمراجعة والورد اليومي.", pinAt: (a, p) => `${a}، الصفحة ${p}`, marks: "المحفوظات", none: "لا توجد آيات محفوظة بعد", settings: "الإعدادات", about: "حول التطبيق والمصادر", shut: "إغلاق المصحف", emptyMarks: "اضغط مطوّلًا على آية لحفظها هنا.", unmarkOne: a => `أزل من المحفوظات: ${a}`,
  addApp: "الإضافة إلى الآيفون أو الآيباد", addWhy: "أبقِ المصحف على شاشتك الرئيسية كأي تطبيق. اتبع هذه الخطوات في متصفح سفاري.", addSteps: ["اضغط زر المشاركة، وهو مربع فيه سهم. وإن لم تجده فاضغط زر القائمة بجوار شريط العنوان ثم «مشاركة».", "انزل في القائمة واضغط «إضافة إلى الشاشة الرئيسية».", "فعّل خيار الفتح كتطبيق ويب، ثم اضغط «إضافة»."], addMissing: "إن لم تجد «إضافة إلى الشاشة الرئيسية» فانزل إلى آخر القائمة واضغط «تعديل الإجراءات» ثم أضفها. وقد لا تنتقل الفواصل والتظليلات والمحفوظات من سفاري، فابدأها في التطبيق الجديد.",
  offline: "الحفظ للقراءة دون اتصال", offlineSub: "يحفظ الصفحات كلها على هذا الجهاز، نحو ٢٥٠ ميغابايت", saving: (n, m) => `جارٍ حفظ الصفحات: ${n} من ${m}`, notSaved: n => `عدد الصفحات التي لم تُحفظ: ${n}. حاول مرة أخرى عند توفر الاتصال.`, opening: p => `جارٍ فتح الصفحة ${p}…`, saved: "حُفظت الصفحات كلها على هذا الجهاز.",
  paper: "لون الورق", cream: "كريمي", ivory: "عاجي", sand: "رملي", night: "ليلي", turn: "تقليب الصفحات", tPaper: "كالورق", tSlide: "انزلاق", tNone: "فوري", calm: "جهازك مضبوط على تقليل الحركة، لذلك تتبدّل الصفحات فورًا.", noGl: "هذا المتصفح لا يدعم حركة الصفحات، لذلك تتبدّل فورًا.",
  layout: "عرض الصفحات", auto: "تلقائي", one: "صفحة واحدة", two: "كتاب مفتوح", layoutHint: "في الوضع التلقائي تظهر صفحتان متقابلتان إذا اتسعت الشاشة.", fit: "حجم الصفحة", border: "مع الإطار", close: "أقرب", fitHint: "خيار «أقرب» يعرض أكبر خط، بلا إطار ولا هوامش. أما خيار «مع الإطار» فيعرض أيضًا علامات الأحزاب والسجدات على الشاشات الكبيرة.",
  aboutText: `
<p>مصحف المدينة النبوية كاملًا في ٦٠٤ صفحات، برواية حفص عن عاصم. فيه النص القرآني وحده، بلا ترجمة ولا تفسير ولا صوت.</p>
<h3>صفحات المصحف</h3>
<p>مجمع الملك فهد لطباعة المصحف الشريف بالمدينة المنورة، بخط الخطاط عثمان طه. وهذه هي الملفات المصدرية للمصحف الرقمي برواية حفص، وقد نشرها المجمع بوصفها إصدار ١٤٤١هـ، أما أسماء الملفات نفسها فتحمل الرقم ١٤٣٩.</p>
<p>يتيح المجمع هذه النسخة الرقمية مجانًا للاستخدام في المواقع والبرامج. انظر <a href="https://qurancomplex.gov.sa/mushaf-printing" target="_blank" rel="noopener">صفحة المصحف وحقوق الاستخدام</a>.</p>
<h3>طريقة عرض الصفحات</h3>
<p>رسم الكلمات والحركات وعلامات الوقف ومواضع الأسطر والصفحات والإطارات وعلامات الهامش كلها من عمل المجمع كما هي. وتتبع الألوان لون الورق الذي تختاره. وقد لُوّن الإطار وعناوين السور وعلامات الهامش وفواصل الآيات بالأخضر، وفُرّغ وسط فواصل الآيات، وأضيفت إليها زخرفة نباتية وأزهار وردية وزخارف ذهبية دقيقة، ويمتد جانبا الإطار خارج الشاشة على الهواتف. وتظهر الصفحتان الأوليان بلا إطارهما المزخرف، وفيهما عنوان السورة كما في سائر الصفحات. وعند اختيار حجم «أقرب» يُخفى الإطار وعلامات الهامش، ويُقرَّب عنوان الصفحة ورقمها من النص، ولا يتغير رسم النص نفسه. أما الزخارف النباتية والأزهار والزخارف الذهبية والورق، فمن تصميم هذا التطبيق.</p>
<h3>فهرس الآيات</h3>
<p>رُوجع على قاعدة بيانات المجمع للمطورين، الخط العثماني برواية حفص، الإصدار ١٨ (<a href="https://github.com/thetruetruth/quran-data-kfgqpc" target="_blank" rel="noopener">نسخة مفتوحة</a>). وتطابقت الآيات كلها، وعددها ٦٢٣٦، في الصفحة والسطر.</p>
<h3>الغلاف</h3>
<p>صور الغلاف أُعدّت لهذا التطبيق بأداة الذكاء الاصطناعي <bdi>Muse</bdi> من شركة <bdi>Meta</bdi>. أما المخطوطة الدائرية «القرآن الكريم» فهي <bdi><a href="https://commons.wikimedia.org/wiki/File:HolyQuran-icon-green.svg" target="_blank" rel="noopener">HolyQuran-icon-green.svg</a></bdi> من ويكيميديا كومنز، برخصة <bdi><a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a></bdi>. وقد لُوّنت بالذهبي ووُضعت على الغلاف، وهذه النسخة متاحة بالرخصة نفسها.</p>
<h3>خط أسماء السور</h3>
<p>خط حفص بالرسم العثماني، الإصدار ١٨. جميع الحقوق محفوظة لمجمع الملك فهد لطباعة المصحف الشريف. استُخدم دون تعديل وفق رخصته المجانية، ولا يجوز بيعه ولا تعديله.</p>
<h3>أعمال مفتوحة المصدر</h3>
<p>حوّل مشروع <a href="https://github.com/yaqiin/quran-svg" target="_blank" rel="noopener">yaqiin/quran-svg</a> ملفات المجمع الأصلية إلى صيغة SVG. ومواضع الآيات من <a href="https://github.com/quran-ws/quran-svg" target="_blank" rel="noopener">Quran.ws</a> (رخصة <bdi>CC BY 4.0</bdi>، مع تعديل). وتقسيم الأجزاء والأحزاب من <a href="https://github.com/quran-center/quran-meta" target="_blank" rel="noopener">quran-meta</a> (رخصة MIT). وخطا القوائم <bdi>Noto Naskh Arabic</bdi> و<bdi>Alegreya Sans</bdi> (رخصة SIL للخطوط المفتوحة).</p>
<h3>تنبيه</h3>
<p>هذا تطبيق مستقل، لم يصدر عن مجمع الملك فهد ولم يعتمده المجمع. وإذا وجدت اختلافًا بينه وبين مصحفك المطبوع، فاعتمد المصحف المطبوع.</p>`,
},
};
