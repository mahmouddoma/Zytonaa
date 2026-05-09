import { Injectable } from '@angular/core';

export type AppLanguage = 'ar' | 'en';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly STORAGE_KEY = 'zytonaa_language';
  language: AppLanguage = 'ar';

  private readonly dictionary: Record<AppLanguage, Record<string, string>> = {
    ar: {
      home: 'الرئيسية',
      about: 'من نحن',
      products: 'منتجاتنا',
      contact: 'تواصل معنا',
      orderNow: 'اطلب الآن',
      login: 'تسجيل الدخول',
      language: 'English',
      dark: 'داكن',
      light: 'فاتح',
      dashboardTitle: 'إدارة الموقع',
      brandFull: 'زيتونة للأسمدة والمخصبات الزراعية',
      address: '1191ش كورنيش النيل - مركز التجارة العالمي - قصر النيل - القاهرة',
      footerRights: 'جميع الحقوق محفوظة.',
      quickLinks: 'روابط سريعة',
      contactInfo: 'معلومات التواصل',
      followUs: 'تابعنا',
      newsletter: 'النشرة البريدية',
      newsletterSub: 'اشترك ليصلك كل جديد',
      emailPlaceholder: 'بريدك الإلكتروني',
      subscribe: 'اشترك',

      homeBadge: 'زراعتك أجود مع زيتونة',
      homeHeroTitle: 'حلول أسمدة ذكية\nلصحة التربة وجودة المحصول',
      homeHeroSubtitle:
        'نوفر منتجات وأساليب تغذية نباتية مستدامة، مدعومة بخبرة ميدانية وفريق دعم فني متخصص.',
      browseProducts: 'تصفح المنتجات',
      homeIntroTitle: 'زيتونة للكيماويات والحلول الزراعية',
      homeIntroP1:
        'نقدم مجموعة وفيرة من المنتجات الزراعية التي تتضمن المبيدات الحشرية والمبيدات الفطرية ومبيدات الحشائش ومبيدات النيماتودا، وكذلك أكثر من 100 منتج من الأسمدة والصحة العامة.',
      homeIntroP2:
        'نعمل مع كبرى الشركات العالمية لتقديم أفضل التكنولوجيا الزراعية في السوق المصري.',
      servicesTitle: 'خدماتنا للمزارع والموزعين',
      servicesSubtitle:
        'نقدم حلولاً متكاملة لتحسين الإنتاج الزراعي من خلال تركيبات أسمدة عالية الجودة ودعم فني متخصص.',
      service1Title: 'توريد أسمدة ومخصبات',
      service1Desc:
        'نوفر مجموعة واسعة من الأسمدة العضوية والكيميائية والمخصبات الزراعية عالية الجودة مع توريد سريع ومستمر.',
      service2Title: 'خطط تغذية نباتية متكاملة',
      service2Desc:
        'نصمم برامج تسميد مخصصة بناءً على نوع التربة والمحصول والظروف المناخية لتحقيق أفضل إنتاجية.',
      service3Title: 'الدعم الفني والاستشارات',
      service3Desc:
        'فريق متخصص جاهز لتقديم المشورة وحل المشكلات الزراعية ميدانيًا وعن بُعد.',
      service4Title: 'توصيات بيئية ومستدامة',
      service4Desc:
        'نقدم حلولاً زراعية صديقة للبيئة تحافظ على صحة التربة والموارد الطبيعية.',
      certifiedProducts: 'منتجات معتمدة ومضمونة',
      fastSupply: 'توريد سريع ومستمر',
      competitivePrices: 'أسعار تنافسية',
      soilAnalysis: 'تحليل شامل للتربة',
      customPrograms: 'برامج مخصصة لكل محصول',
      regularFollowup: 'متابعة دورية',
      freeConsulting: 'استشارات مجانية',
      fieldVisits: 'زيارات ميدانية',
      support247: 'دعم فني على مدار الساعة',
      ecoSolutions: 'حلول صديقة للبيئة',
      sustainableResources: 'إدارة موارد مستدامة',
      organicCertificates: 'شهادات عضوية',
      ctaSalesTitle: 'ابدأ موسمك بقوة',
      ctaSalesDesc:
        'اكتشف تشكيلة واسعة من الأسمدة والمبيدات المتخصصة لضمان أفضل إنتاجية لمحصولك.',
      ctaSupportTitle: 'دعم فني متخصص',
      ctaSupportDesc:
        'فريق من المهندسين الزراعيين جاهز للرد على استفساراتك وتقديم جداول تسميد مخصصة.',

      aboutTitle: 'زيتونة للأسمدة والمخصبات الزراعية',
      aboutSubtitle: 'حلول علمية لزيادة الإنتاج وتحسين جودة المحصول',
      aboutWhoTitle: 'من نحن',
      aboutWhoText:
        'شركة زيتونة شركة مصرية متخصصة في إنتاج وتوريد الأسمدة والمخصبات الزراعية، نعمل على تقديم حلول تغذية نباتية متكاملة تعتمد على الأسس العلمية الحديثة والتجارب الحقلية الواقعية بهدف مساعدة المزارع على تحقيق أعلى إنتاجية ممكنة بأفضل جودة.',
      visionTitle: 'رؤيتنا',
      visionText:
        'أن نكون من الشركات الرائدة في مجال الأسمدة والمخصبات الزراعية داخل السوق المصري.',
      missionTitle: 'رسالتنا',
      mission1: 'تحسين النمو الخضري والجذري',
      mission2: 'رفع كفاءة امتصاص العناصر',
      mission3: 'زيادة مقاومة الإجهادات',
      whyTitle: 'لماذا زيتونة؟',
      why1: 'سريعة الامتصاص',
      why2: 'توصيات علمية دقيقة',
      why3: 'نتائج واضحة في الحقل',
      why4: 'تناسب مختلف المحاصيل',
      why5: 'دعم فني متخصص',
      why6: 'جودة مضمونة',
      brochuresTitle: 'نشرات المنتجات',
      brochuresSubtitle: 'حمل الكتالوجات الفنية لمنتجاتنا',
      viewCatalog: 'عرض الكتالوج',
      previewDownload: 'اضغط للمعاينة والتحميل',
      catalogPreview: 'معاينة الكتالوج',
      downloadPdf: 'تحميل PDF',
      close: 'إغلاق',
      usageTitle: 'مجالات الاستخدام',
      fieldCrops: 'المحاصيل الحقلية',
      vegetableCrops: 'محاصيل الخضر',
      fruitCrops: 'محاصيل الفاكهة',
      medicinalPlants: 'النباتات الطبية',
      qualityTitle: 'التزامنا بالجودة',
      quality1: 'اختيار خامات عالية الكفاءة',
      quality2: 'الالتزام بمعايير التصنيع الآمن',
      quality3: 'اختبار فعالية المنتجات',
      quality4: 'المتابعة الفنية بعد الاستخدام',

      productsTitle: 'منتجاتنا السبع المميزة',
      productsSubtitle: 'اكتشف مجموعتنا المختارة من أفضل الأسمدة والمخصبات الزراعية.',
      details: 'التفاصيل',
      viewDetails: 'عرض التفاصيل',
      orderWhatsapp: 'اطلب عبر واتساب',

      contactTitle: 'تواصل معنا',
      contactIntro: 'يسعدنا تواصلك معنا لأي استفسار حول منتجات زيتونة أو طلب عروض خاصة للمزارع والتوزيع.',
      name: 'الاسم',
      email: 'البريد الإلكتروني',
      message: 'الرسالة',
      fullName: 'الاسم الكامل',
      writeMessage: 'اكتب رسالتك هنا...',
      sendEmail: 'إرسال عبر البريد',
      sendWhatsapp: 'إرسال عبر واتساب',
      newsBadge: 'آخر أخبار التغذية النباتية',
      newsTitle: 'مستجدات عالم الأسمدة الذكية وخصوبة التربة',
      newsSubtitle:
        'تابع أحدث الابتكارات والتجارب الميدانية ونصائح الخبراء لزيادة إنتاجية محاصيلك مع حلول زيتونة المستدامة.',
      featuredReport: 'تقرير مميز',
      newsMainTitle: 'تجربة حقلية تظهر زيادة 28% في إنتاج القمح باستخدام سماد زيتونة الحيوي',
      newsMainText:
        'في إحدى المزارع النموذجية، أظهر استخدام التركيبة الحيوية لزيتونة تحسنًا واضحًا في نمو الجذور وكثافة السنابل وتحمل النبات للإجهاد الحراري مقارنة بالأسمدة التقليدية.',
      subscribeNewsTitle: 'اشترك في موجز أخبار الأسمدة الذكية من زيتونة',
      subscribeNewsText:
        'نصائح شهرية وتحديثات المنتجات وتجارب حقلية حقيقية تساعدك على اتخاذ قرارات تسميد أدق.',
    },
    en: {
      home: 'Home',
      about: 'About',
      products: 'Products',
      contact: 'Contact',
      orderNow: 'Order now',
      login: 'Login',
      language: 'العربية',
      dark: 'Dark',
      light: 'Light',
      dashboardTitle: 'Site Management',
      brandFull: 'Zytonaa Fertilizers and Agricultural Biostimulants',
      address: '1191 Nile Corniche St. - World Trade Center - Qasr El Nile - Cairo',
      footerRights: 'All rights reserved.',
      quickLinks: 'Quick Links',
      contactInfo: 'Contact Info',
      followUs: 'Follow us',
      newsletter: 'Newsletter',
      newsletterSub: 'Subscribe for updates',
      emailPlaceholder: 'Your email',
      subscribe: 'Subscribe',

      homeBadge: 'Better farming with Zytonaa',
      homeHeroTitle: 'Smart fertilizer solutions\nfor soil health and crop quality',
      homeHeroSubtitle:
        'We provide sustainable plant nutrition products and programs backed by field experience and specialist technical support.',
      browseProducts: 'Browse products',
      homeIntroTitle: 'Zytonaa for chemicals and agricultural solutions',
      homeIntroP1:
        'We offer a wide range of agricultural products including insecticides, fungicides, herbicides, nematicides, fertilizers, and public health solutions.',
      homeIntroP2:
        'We work with leading global companies to bring reliable agricultural technology to the Egyptian market.',
      servicesTitle: 'Services for farmers and distributors',
      servicesSubtitle:
        'Integrated solutions to improve agricultural production through high-quality fertilizer formulas and specialist technical support.',
      service1Title: 'Fertilizer and biostimulant supply',
      service1Desc:
        'A wide range of high-quality organic and chemical fertilizers with fast and consistent supply.',
      service2Title: 'Integrated plant nutrition plans',
      service2Desc:
        'Custom fertilization programs based on soil, crop type, and climate conditions.',
      service3Title: 'Technical support and consulting',
      service3Desc:
        'Specialists ready to provide field and remote advice for crop problems and production strategies.',
      service4Title: 'Sustainable recommendations',
      service4Desc:
        'Environment-friendly agricultural solutions that protect soil health and natural resources.',
      certifiedProducts: 'Certified products',
      fastSupply: 'Fast and continuous supply',
      competitivePrices: 'Competitive prices',
      soilAnalysis: 'Complete soil analysis',
      customPrograms: 'Crop-specific programs',
      regularFollowup: 'Regular follow-up',
      freeConsulting: 'Free consultations',
      fieldVisits: 'Field visits',
      support247: '24/7 technical support',
      ecoSolutions: 'Eco-friendly solutions',
      sustainableResources: 'Sustainable resource management',
      organicCertificates: 'Organic certificates',
      ctaSalesTitle: 'Start your season strong',
      ctaSalesDesc:
        'Explore a wide range of specialized fertilizers and crop protection products for better productivity.',
      ctaSupportTitle: 'Specialized technical support',
      ctaSupportDesc:
        'Agricultural engineers are ready to answer your questions and provide tailored fertilization schedules.',

      aboutTitle: 'Zytonaa Fertilizers and Agricultural Biostimulants',
      aboutSubtitle: 'Scientific solutions to increase yield and improve crop quality',
      aboutWhoTitle: 'Who we are',
      aboutWhoText:
        'Zytonaa is an Egyptian company specialized in producing and supplying fertilizers and agricultural biostimulants. We provide integrated plant nutrition solutions based on modern science and real field trials to help farmers achieve higher productivity and better quality.',
      visionTitle: 'Our Vision',
      visionText:
        'To become one of the leading fertilizer and biostimulant companies in the Egyptian market.',
      missionTitle: 'Our Mission',
      mission1: 'Improve vegetative and root growth',
      mission2: 'Increase nutrient absorption efficiency',
      mission3: 'Improve stress tolerance',
      whyTitle: 'Why Zytonaa?',
      why1: 'Fast absorption',
      why2: 'Accurate scientific recommendations',
      why3: 'Clear field results',
      why4: 'Suitable for different crops',
      why5: 'Specialized technical support',
      why6: 'Guaranteed quality',
      brochuresTitle: 'Product Brochures',
      brochuresSubtitle: 'Download technical catalogs for our products',
      viewCatalog: 'View catalog',
      previewDownload: 'Preview and download',
      catalogPreview: 'Catalog preview',
      downloadPdf: 'Download PDF',
      close: 'Close',
      usageTitle: 'Usage Areas',
      fieldCrops: 'Field crops',
      vegetableCrops: 'Vegetable crops',
      fruitCrops: 'Fruit crops',
      medicinalPlants: 'Medicinal plants',
      qualityTitle: 'Our Quality Commitment',
      quality1: 'Selecting high-efficiency raw materials',
      quality2: 'Following safe manufacturing standards',
      quality3: 'Testing product effectiveness',
      quality4: 'Technical follow-up after use',

      productsTitle: 'Our Featured Products',
      productsSubtitle: 'Explore our selected range of fertilizers and agricultural biostimulants.',
      details: 'Details',
      viewDetails: 'View details',
      orderWhatsapp: 'Order via WhatsApp',

      contactTitle: 'Contact us',
      contactIntro: 'We are happy to hear from you for any product inquiry or special farm and distribution offers.',
      name: 'Name',
      email: 'Email',
      message: 'Message',
      fullName: 'Full name',
      writeMessage: 'Write your message here...',
      sendEmail: 'Send by email',
      sendWhatsapp: 'Send by WhatsApp',
      newsBadge: 'Latest plant nutrition news',
      newsTitle: 'Updates from smart fertilizers and soil fertility',
      newsSubtitle:
        'Follow the latest innovations, field trials, and expert tips to increase crop productivity with sustainable Zytonaa solutions.',
      featuredReport: 'Featured report',
      newsMainTitle: 'Field trial shows 28% wheat yield increase using Zytonaa biofertilizer',
      newsMainText:
        'In a model farm, Zytonaa biological formula improved root growth, spike density, and heat stress tolerance compared with traditional fertilizers.',
      subscribeNewsTitle: 'Subscribe to Zytonaa smart fertilizer news',
      subscribeNewsText:
        'Monthly tips, product updates, and real field trials that help you make better fertilization decisions.',
    },
  };

  constructor() {
    const saved = this.readSavedLanguage();
    this.setLanguage(saved);
  }

  toggle(): void {
    this.setLanguage(this.language === 'ar' ? 'en' : 'ar');
  }

  setLanguage(language: AppLanguage): void {
    this.language = language;

    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
      document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
      document.body.classList.toggle('lang-ar', language === 'ar');
      document.body.classList.toggle('lang-en', language === 'en');
    }

    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(this.STORAGE_KEY, language);
    }
  }

  t(key: string): string {
    return this.dictionary[this.language][key] || key;
  }

  private readSavedLanguage(): AppLanguage {
    if (typeof window === 'undefined' || !window.localStorage) return 'ar';
    return localStorage.getItem(this.STORAGE_KEY) === 'en' ? 'en' : 'ar';
  }
}
