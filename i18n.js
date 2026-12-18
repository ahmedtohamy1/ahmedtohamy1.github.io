// Language of this page. ar.html sets <html lang="ar" dir="rtl">; index.html is English.
export const AR = document.documentElement.lang === 'ar';

// Arabic counts: 1 and 2 have their own forms, 3 to 10 take the plural, 11 and up take the singular.
export const count = (n, one, two, few, many) => {
  if (!AR) return `${n} ${one}${n === 1 ? '' : 's'}`;
  if (n === 1) return one;
  if (n === 2) return two;
  return `${n} ${n <= 10 ? few : many}`;
};

export const G = AR ? {
  homeLabel: 'العودة إلى كل الألبومات', infoLabel: 'إظهار المعلومات أو إخفاؤها', fullLabel: 'ملء الشاشة', library: 'المكتبة', back: 'رجوع',
  thumbSize: 'حجم الصور المصغّرة', slideshow: 'عرض الشرائح', projectInfo: 'معلومات المشروع', search: 'بحث', searchLabel: 'ابحث في المشاريع',
  details: 'تفاصيل المشروع', kinds: 'نوع الشاشة', viewer: 'عارض الشاشات', closeViewer: 'إغلاق العارض', prev: 'السابق', next: 'التالي',
  scrollNext: 'تمرير للأمام', scrollPrev: 'تمرير للخلف', projects: 'المشاريع', allScreens: 'كل الشاشات', folders: 'التصنيفات', albums: 'الألبومات',
  all: 'الكل', phone: 'الموبايل', web: 'الويب', webDesktop: 'الويب وسطح المكتب', play: 'تشغيل', info: 'معلومات', type: 'النوع', role: 'الدور',
  year: 'السنة', keywords: 'كلمات مفتاحية', builtWith: 'بُني بـ', empty: (q) => `لا مشروع يطابق «${q}».`, nothing: 'لا شيء للعرض.',
  screenAria: (name, n) => `${name}، الشاشة ${n}`, screenN: (n) => `الشاشة ${n}`, of: (i, n) => `${i} من ${n}`,
  screens: (n) => count(n, 'شاشة', 'شاشتان', 'شاشات', 'شاشة'), albumsN: (n) => count(n, 'ألبوم', 'ألبومان', 'ألبومات', 'ألبوماً'),
} : {
  homeLabel: 'Back to all albums', infoLabel: 'Show or hide info', fullLabel: 'Full screen', library: 'Library', back: 'Back',
  thumbSize: 'Thumbnail size', slideshow: 'Slideshow', projectInfo: 'Project info', search: 'Search', searchLabel: 'Search projects',
  details: 'Project details', kinds: 'Screen type', viewer: 'Screen viewer', closeViewer: 'Close viewer', prev: 'Previous', next: 'Next',
  scrollNext: 'Scroll forward', scrollPrev: 'Scroll back', projects: 'Projects', allScreens: 'All Screens', folders: 'Folders', albums: 'Albums',
  all: 'All', phone: 'Phone', web: 'Web', webDesktop: 'Web & desktop', play: 'Play', info: 'Info', type: 'Type', role: 'Role',
  year: 'Year', keywords: 'Keywords', builtWith: 'Built with', empty: (q) => `No project matches “${q}”.`, nothing: 'Nothing to show.',
  screenAria: (name, n) => `${name}, screen ${n}`, screenN: (n) => `Screen ${n}`, of: (i, n) => `${i} of ${n}`,
  screens: (n) => count(n, 'screen'), albumsN: (n) => count(n, 'album'),
};
