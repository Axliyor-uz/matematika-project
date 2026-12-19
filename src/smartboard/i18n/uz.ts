import type { BoardDictionary } from "./en";

const uz: BoardDictionary = {
  title: "Aqlli matematika doskasi",
  tagline: "Yozing va grafik hamda 3D shakllarni ko‘ring",
  tools: {
    select: "Tanlash / siljitish", pen: "Qalam", highlighter: "Marker", eraser: "O‘chirg‘ich", lasso: "Lasso",
    text: "Matn maydoni", pan: "Surish", undo: "Bekor qilish", redo: "Qaytarish", delete: "O‘chirish",
    eraserStroke: "Chiziqni butunlay o‘chirish", eraserPartial: "Chiziqning bir qismini o‘chirish", color: "Rang", width: "Qalinlik",
  },
  top: {
    back: "Orqaga", theme: "Mavzu", dark: "Bo‘r doskasi", light: "Qog‘oz", panel: "Yon panel", export: "Eksport", png: "PNG rasm", pdf: "PDF",
    share: "Ko‘rish havolasi", shareDone: "Havola nusxalandi", shareFail: "Havola yaratib bo‘lmadi", typeEq: "Tenglama kiritish",
    demo: "Demoni ko‘rish", newPage: "Yangi sahifa", closePage: "Sahifani yopish", page: "Sahifa", clear: "Sahifani tozalash", fit: "Ko‘rinishni tiklash",
    readOnly: "Faqat ko‘rish", copy: "Nusxasini tahrirlash",
  },
  ai: {
    open: "AI yordamchi", recognize: "Formulani tanish", plot: "Grafik chizish", make3d: "3D qilish", cleanup: "Shaklni tekislash", explain: "Qadamni tushuntirish",
    nothing: "Avval biror narsa chizing yoki lasso bilan o‘rang.", noMath: "Hali chizadigan narsa yo‘q. Avval formulani taniting.", noShape: "Tanlanganda shakl topilmadi.",
    working: "O‘qiyapman…",
  },
  chip: {
    title: "To‘g‘rimi?", confidence: "Ishonch", lowConfidence: "Ishonchim komil emas. Eng yaqin variant:", edit: "Tahrirlash", typeInstead: "Qo‘lda yozish",
    confirm: "Grafik chizish", cancel: "Bekor qilish", unavailable: "Qo‘lyozmani tanish bu serverda sozlanmagan. Formulani qo‘lda kiriting.",
    placeholder: "y = x^2 - 3", failed: "O‘qib bo‘lmadi. Formulani qo‘lda kiriting.", invalid: "Bu formulani chizib bo‘lmaydi. Yozuvni tekshiring.",
    rateLimited: "So‘rovlar juda ko‘p. Bir daqiqa kuting.",
  },
  graph: {
    title: "Grafik", params: "Parametrlar", play: "Animatsiya", pause: "To‘xtatish", add: "Tenglama qo‘shish", remove: "O‘chirish",
    root: "ildiz", min: "minimum", max: "maksimum", intersection: "kesishish", pin: "Yon panelga mahkamlash", reset: "Ko‘rinishni tiklash",
    hide: "Ko‘rsatish / yashirish", invalid: "Chizib bo‘lmaydi", min_: "min", max_: "maks",
  },
  solid: {
    title: "3D shakl", labels: "Harflar", hidden: "Ko‘rinmas qirralar punktir", plane: "Tekislik qo‘shish", drawCut: "Kesim chizig‘ini chizish", reset: "Ko‘rinishni tiklash",
    measure: "O‘lchash", dist: "Masofa", angle: "Burchak", clearMeasure: "Tozalash", pickPoints: "Shaklda 3 ta nuqtani tanlang (uchi, o‘rtasi yoki qirraning uchdan biri)",
    pickMeasure: "Masofa uchun 2 ta, burchak uchun 3 ta nuqta tanlang", rotatePlane: "Tekislikni aylantirish", rotateSolid: "Shaklni aylantirish",
    presets: "Tayyor kesimlar", triangle: "Uchburchak", rectangle: "To‘rtburchak", pentagon: "Beshburchak", hexagon: "Oltiburchak",
    edge: "Qirra a", removePlane: "Tekislikni olib tashlash", delete: "O‘chirish", solids: "Shakl",
    names: { cube: "Kub", cuboid: "To‘g‘ri burchakli parallelepiped", tetrahedron: "Tetraedr", pyramid: "Piramida", prism: "Prizma" },
  },
  section: {
    title: "Kesim", none: "Tekislik shaklni kesmaydi.", point: "Tekislik faqat bitta uchga tegadi.", segment: "Tekislik faqat qirraga tegadi.",
    angles: "Burchaklar", sides: "Tomonlar", area: "Yuza", shape: "Shakl",
    triangle: "Uchburchak", quadrilateral: "To‘rtburchak", pentagon: "Beshburchak", hexagon: "Oltiburchak", polygon: "{n} burchak",
    equilateral: "teng tomonli uchburchak", isosceles: "teng yonli uchburchak", right: "to‘g‘ri burchakli uchburchak", scalene: "turli tomonli uchburchak",
    square: "kvadrat", rectangle: "to‘g‘ri to‘rtburchak", rhombus: "romb", parallelogram: "parallelogramm", trapezoid: "trapetsiya",
    regular: "muntazam {name}", irregular: "{name}",
  },
  panel: { title: "Mahkamlangan", empty: "Grafik yoki shaklni mahkamlang, u shu yerda qoladi.", insert: "Doskaga qo‘yish", remove: "Olib tashlash", pinNote: "Tanlanganni mahkamlash" },
  explain: {
    title: "Qadamni tushuntirish", offline: "AI siz qisqa tahlil (serverda kalit yo‘q)", roots: "Ildizlar (y = 0 bo‘lgan joy)", min: "Eng quyi nuqta", max: "Eng yuqori nuqta",
    params: "{names} slayderini siljiting va egri chiziq qanday o‘zgarishini kuzating.", none: "ekranda yo‘q", cross: "Egri chiziqlar quyidagi nuqtalarda kesishadi", close: "Yopish",
    solids: "Qaysi shakl?", noGraph: "Avval grafik chizing, keyin tushuntirishni so‘rang.",
  },
  text: { placeholder: "Bu yerga yozing…" },
  demo: { running: "Demo ketmoqda…", stop: "To‘xtatish", intro: "Qarang: qo‘lyozma grafikka, chizma esa 3D kubga aylanadi." },
  empty: { hint: "Qalam, barmoq yoki sichqoncha bilan yozing yoki chizing.", demo: "Demoni ko‘rish" },
  errors: { storage: "Avtosaqlash mavjud emas" },
};
export default uz;
