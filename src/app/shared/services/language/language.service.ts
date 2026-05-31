import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { TranslationPublicDto } from '../../models/admin/admin.models';

export type AppLanguage = 'ar' | 'en';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly STORAGE_KEY = 'zytonaa_language';
  language: AppLanguage = 'ar';
  private readonly apiDictionary: Record<AppLanguage, Record<string, string>> =
    {
      ar: {},
      en: {},
    };
  private readonly loadingLanguages = new Set<AppLanguage>();

  private readonly dictionary: Record<AppLanguage, Record<string, string>> = {
    ar: {
      home: 'الرئيسية',
      about: 'من نحن',
      products: 'منتجاتنا',
      news: 'الأخبار',
      contact: 'تواصل معنا',
      orderNow: 'اطلب الآن',
      login: 'تسجيل الدخول',
      language: 'English',
      dark: 'داكن',
      light: 'فاتح',
      dashboardTitle: 'إدارة الموقع',
      brandFull: 'زيتونة للأسمدة والمخصبات الزراعية',
      address:
        '1191ش كورنيش النيل - مركز التجارة العالمي - قصر النيل - القاهرة',
      footerRights: 'جميع الحقوق محفوظة.',
      quickLinks: 'روابط سريعة',
      contactInfo: 'معلومات التواصل',
      followUs: 'تابعنا',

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
      productsSubtitle:
        'اكتشف مجموعتنا المختارة من أفضل الأسمدة والمخصبات الزراعية.',
      details: 'التفاصيل',
      viewDetails: 'عرض التفاصيل',
      orderWhatsapp: 'اطلب عبر واتساب',

      contactTitle: 'تواصل معنا',
      contactIntro:
        'يسعدنا تواصلك معنا لأي استفسار حول منتجات زيتونة أو طلب عروض خاصة للمزارع والتوزيع.',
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
      newsMainTitle:
        'تجربة حقلية تظهر زيادة 28% في إنتاج القمح باستخدام سماد زيتونة الحيوي',
      newsMainText:
        'في إحدى المزارع النموذجية، أظهر استخدام التركيبة الحيوية لزيتونة تحسنًا واضحًا في نمو الجذور وكثافة السنابل وتحمل النبات للإجهاد الحراري مقارنة بالأسمدة التقليدية.',
    },
    en: {
      home: 'Home',
      about: 'About',
      products: 'Products',
      news: 'News',
      contact: 'Contact',
      orderNow: 'Order now',
      login: 'Login',
      language: 'العربية',
      dark: 'Dark',
      light: 'Light',
      dashboardTitle: 'Site Management',
      brandFull: 'Zytonaa Fertilizers and Agricultural Biostimulants',
      address:
        '1191 Nile Corniche St. - World Trade Center - Qasr El Nile - Cairo',
      footerRights: 'All rights reserved.',
      quickLinks: 'Quick Links',
      contactInfo: 'Contact Info',
      followUs: 'Follow us',

      homeBadge: 'Better farming with Zytonaa',
      homeHeroTitle:
        'Smart fertilizer solutions\nfor soil health and crop quality',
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
      aboutSubtitle:
        'Scientific solutions to increase yield and improve crop quality',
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
      productsSubtitle:
        'Explore our selected range of fertilizers and agricultural biostimulants.',
      details: 'Details',
      viewDetails: 'View details',
      orderWhatsapp: 'Order via WhatsApp',

      contactTitle: 'Contact us',
      contactIntro:
        'We are happy to hear from you for any product inquiry or special farm and distribution offers.',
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
      newsMainTitle:
        'Field trial shows 28% wheat yield increase using Zytonaa biofertilizer',
      newsMainText:
        'In a model farm, Zytonaa biological formula improved root growth, spike density, and heat stress tolerance compared with traditional fertilizers.',
    },
  };

  private readonly adminDictionary: Record<
    AppLanguage,
    Record<string, string>
  > = {
    ar: {
      loading: 'جاري التحميل...',
      previous: 'السابق',
      next: 'التالي',
      page: 'صفحة',
      of: 'من',
      save: 'حفظ',
      saving: 'جاري الحفظ...',
      update: 'تحديث',
      create: 'إنشاء',
      edit: 'تعديل',
      delete: 'حذف',
      cancel: 'إلغاء',
      clear: 'مسح',
      filter: 'تصفية',
      refresh: 'تحديث',
      new: 'جديد',
      view: 'عرض',
      actions: 'الإجراءات',
      status: 'الحالة',
      date: 'التاريخ',
      phone: 'الهاتف',
      subject: 'الموضوع',
      required: 'مطلوب',
      closeAria: 'إغلاق',
      facebook: 'فيسبوك',
      linkedIn: 'لينكدإن',
      instagram: 'إنستجرام',
      share: 'مشاركة',
      backToTop: 'العودة للأعلى',
      adminDashboard: 'لوحة التحكم',
      adminSiteManagement: 'إدارة الموقع',
      adminOverview: 'نظرة عامة',
      adminCategories: 'الفئات',
      adminProducts: 'المنتجات',
      adminNews: 'الأخبار',
      adminPdfs: 'ملفات PDF',
      adminCompanyInfo: 'معلومات الشركة',
      adminLiveEditor: 'المحرر المباشر',
      adminMessages: 'الرسائل',
      adminTranslations: 'الترجمات',
      adminUsers: 'مديرو النظام',
      adminAuditLogs: 'سجل العمليات',
      adminLogout: 'تسجيل الخروج',
      adminWelcomeTitle: 'مرحبا في لوحة التحكم',
      adminWelcomeText: 'من هنا يمكنك إدارة محتوى الموقع بسهولة.',
      adminAddCategory: 'إضافة فئة جديدة',
      adminEditCategory: 'تعديل فئة',
      adminCategoryName: 'اسم الفئة',
      adminCategoryNamePlaceholder: 'أدخل اسم الفئة',
      adminSize: 'الحجم',
      adminSmall: 'صغير',
      adminLarge: 'كبير',
      adminImage: 'الصورة',
      adminAddProduct: 'إضافة منتج جديد',
      adminEditProduct: 'تعديل منتج',
      adminProductName: 'اسم المنتج',
      adminProductNamePlaceholder: 'أدخل اسم المنتج',
      adminDescription: 'الوصف',
      adminProductDescriptionPlaceholder: 'أدخل وصف المنتج',
      adminAddArticle: 'إضافة مقال جديد',
      adminEditArticle: 'تعديل مقال',
      adminArticleTitle: 'عنوان المقال',
      adminArticleTitlePlaceholder: 'أدخل عنوان المقال',
      adminContent: 'المحتوى',
      adminArticleContentPlaceholder: 'أدخل محتوى المقال',
      adminPublish: 'نشر',
      adminAuthor: 'المدير',
      adminAddPdf: 'إضافة ملف PDF',
      adminEditPdf: 'تعديل ملف PDF',
      adminFileName: 'اسم الملف',
      adminFileNamePlaceholder: 'أدخل اسم الملف',
      adminPdfFile: 'ملف PDF',
      adminInfoTitle: 'معلومات الشركة',
      adminInfoSubtitle:
        'إدارة بيانات الشركة العامة والعناوين والهواتف وروابط العلامة التجارية.',
      adminInfoSaved: 'تم حفظ معلومات الشركة.',
      adminBasicDetails: 'البيانات الأساسية',
      adminBasicDetailsHint: 'نصوص الملف التعريفي العامة بالعربية والإنجليزية',
      adminCompanyNameAr: 'اسم الشركة بالعربية',
      adminCompanyNameEn: 'اسم الشركة بالإنجليزية',
      adminWhoWeAreAr: 'من نحن بالعربية',
      adminWhoWeAreEn: 'من نحن بالإنجليزية',
      adminPurposeAr: 'الهدف بالعربية',
      adminPurposeEn: 'الهدف بالإنجليزية',
      adminLogoLinks: 'الشعار والروابط',
      adminLogoLinksHint: 'قنوات التواصل المستخدمة في صفحات الموقع العامة',
      adminUploadLogo: 'رفع الشعار',
      adminImageHint: 'JPG أو PNG أو WebP',
      adminExistingLogoUrl: 'رابط الشعار الحالي',
      adminWhatsappPhone: 'رقم واتساب',
      adminFacebookUrl: 'رابط فيسبوك',
      adminLinkedInUrl: 'رابط لينكدإن',
      adminMapUrl: 'رابط الخريطة',
      adminAddresses: 'العناوين',
      adminAddressesHint: 'سجلات عناوين منظمة باللغتين',
      adminAddAddress: 'إضافة عنوان',
      adminAddress: 'عنوان',
      adminRemove: 'إزالة',
      adminLine1Ar: 'السطر الأول بالعربية',
      adminLine1En: 'السطر الأول بالإنجليزية',
      adminLine2Ar: 'السطر الثاني بالعربية',
      adminLine2En: 'السطر الثاني بالإنجليزية',
      adminCityAr: 'المدينة بالعربية',
      adminCityEn: 'المدينة بالإنجليزية',
      adminStateAr: 'المحافظة بالعربية',
      adminStateEn: 'المحافظة بالإنجليزية',
      adminPrimaryAddress: 'العنوان الأساسي',
      adminPhones: 'الهواتف',
      adminPhonesHint: 'أرقام الهاتف العامة وتسمياتها',
      adminAddPhone: 'إضافة هاتف',
      adminPhone: 'هاتف',
      adminNumber: 'الرقم',
      adminLabelAr: 'التسمية بالعربية',
      adminLabelEn: 'التسمية بالإنجليزية',
      adminPrimaryPhone: 'الهاتف الأساسي',
      adminSaveCompanyInfo: 'حفظ معلومات الشركة',
      adminContactMessagesTitle: 'رسائل التواصل',
      adminContactMessagesSubtitle:
        'مراجعة رسائل نموذج الموقع ومتابعة حالة التعامل معها.',
      adminAllStatuses: 'كل الحالات',
      adminNoMessages: 'لا توجد رسائل تطابق التصفية الحالية.',
      adminStatusNew: 'جديدة',
      adminStatusRead: 'مقروءة',
      adminStatusReplied: 'تم الرد',
      adminStatusArchived: 'مؤرشفة',
      adminTranslationsSubtitle:
        'إدارة مفاتيح الترجمة الديناميكية المستخدمة في الموقع العام.',
      adminFilterBySection: 'تصفية حسب القسم',
      adminEditTranslation: 'تعديل ترجمة',
      adminCreateTranslation: 'إنشاء ترجمة',
      adminKey: 'المفتاح',
      adminSection: 'القسم',
      adminArabic: 'العربية',
      adminEnglish: 'الإنجليزية',
      adminUpdated: 'آخر تحديث',
      adminNoTranslations: 'لا توجد ترجمات.',
      adminUsersSubtitle:
        'فقط البريد الإلكتروني النشط في هذه القائمة يمكنه طلب OTP والدخول للوحة التحكم.',
      adminAddAdmin: 'إضافة مدير',
      adminEditAdmin: 'تعديل مدير',
      adminDisplayName: 'الاسم الظاهر',
      adminLastLogin: 'آخر دخول',
      adminActive: 'نشط',
      adminDisabled: 'معطل',
      adminEnable: 'تفعيل',
      adminDisable: 'تعطيل',
      adminActiveAdmin: 'مدير نشط',
      adminAuditSubtitle: 'مراجعة تغييرات الإدارة المسجلة بواسطة API.',
      adminAction: 'الإجراء',
      adminEntity: 'الكيان',
      adminEntityId: 'معرف الكيان',
      adminAdminId: 'معرف المدير',
      adminIp: 'IP',
      adminNoAuditLogs: 'لا توجد عمليات تطابق التصفية الحالية.',
      adminPageContentTitle: 'إدارة محتوى الصفحات',
      adminPageContentSubtitle:
        'إدارة تغييرات المحرر المباشر المحفوظة حسب الصفحة.',
      adminPageLabel: 'الصفحة',
      adminCreateItem: 'إنشاء عنصر',
      adminEditItem: 'تعديل عنصر',
      adminRoute: 'المسار',
      adminCssSelector: 'CSS Selector',
      adminLabel: 'التسمية',
      adminType: 'النوع',
      adminText: 'نص',
      adminValue: 'القيمة',
      adminNoPageChanges:
        'لا توجد تغييرات محفوظة لهذه الصفحة بعد. استخدم المحرر المباشر لإنشائها أسرع.',
      adminLiveEditorHint:
        'اختر الصفحة، اضغط على أي نص أو صورة داخل المعاينة، عدل المحتوى واحفظ.',
      adminSelectedElement: 'العنصر المحدد',
      adminSelectElementHint:
        'اضغط على أي نص أو صورة داخل المعاينة لبدء التعديل.',
      adminSelector: 'المحدد',
      adminSavedEdits: 'التعديلات المحفوظة',
      adminClearPage: 'مسح الصفحة',
      adminNoSavedEdits: 'لا توجد تعديلات محفوظة لهذه الصفحة.',
      adminSaveEdit: 'حفظ التعديل',
      adminSaved: 'تم الحفظ',
      adminSaveFailed: 'فشل الحفظ',
      adminPreviewTitle: 'معاينة الموقع',
      adminLoginTitle: 'لوحة تحكم المدير',
      adminLoginSubtitle: 'تسجيل الدخول باستخدام OTP عبر البريد الإلكتروني',
      adminOtp: 'OTP',
      adminOtpPlaceholder: 'كود من 6 أرقام',
      adminSendOtp: 'إرسال OTP',
      adminVerifyEnter: 'تحقق ودخول',
      adminPleaseWait: 'برجاء الانتظار...',
      adminChangeEmail: 'تغيير البريد الإلكتروني',
      adminFooter: 'إدارة زيتونة',
      adminEnterEmail: 'من فضلك أدخل بريد المدير.',
      adminOtpSent: 'تم إرسال OTP إلى بريدك الإلكتروني.',
      adminOtpDeliveryFailed: 'فشل إرسال البريد. راجع إعدادات SMTP.',
      adminTooManyOtp: 'طلبات OTP كثيرة. انتظر بضع دقائق ثم حاول مرة أخرى.',
      adminCouldNotCreateOtp: 'تعذر إنشاء OTP. حاول مرة أخرى.',
      adminInvalidOtp: 'OTP غير صحيح أو منتهي الصلاحية.',
      adminCouldNotLoadCompany: 'تعذر تحميل معلومات الشركة.',
      adminCouldNotSaveCompany: 'تعذر حفظ معلومات الشركة.',
      adminCouldNotLoadMessages: 'تعذر تحميل الرسائل.',
      adminCouldNotUpdateMessageStatus: 'تعذر تحديث حالة الرسالة.',
      adminCouldNotDeleteMessage: 'تعذر حذف الرسالة.',
      adminDeleteMessageConfirm: 'هل تريد حذف رسالة من "{name}"؟',
      adminCouldNotLoadTranslations: 'تعذر تحميل الترجمات.',
      adminTranslationRequired: 'المفتاح والقسم والقيمة العربية مطلوبة.',
      adminTranslationUpdated: 'تم تحديث الترجمة.',
      adminTranslationCreated: 'تم إنشاء الترجمة.',
      adminCouldNotSaveTranslation: 'تعذر حفظ الترجمة.',
      adminCouldNotDeleteTranslation: 'تعذر حذف الترجمة.',
      adminDeleteTranslationConfirm: 'هل تريد حذف الترجمة "{name}"؟',
      adminCouldNotLoadUsers: 'تعذر تحميل مديري النظام.',
      adminNameEmailRequired: 'الاسم والبريد الإلكتروني مطلوبان.',
      adminCouldNotSaveUser: 'تعذر حفظ المدير.',
      adminCouldNotUpdateStatus: 'تعذر تحديث الحالة.',
      adminCouldNotDeleteUser: 'تعذر حذف المدير.',
      adminDeleteUserConfirm: 'هل تريد حذف المدير "{name}"؟',
      adminCouldNotLoadAuditLogs: 'تعذر تحميل سجل العمليات.',
      adminImageUploadError: 'حدث خطأ في رفع الصورة.',
      adminRequiredImage: 'الرجاء ملء جميع الحقول واختيار صورة.',
      adminCategoryUpdateError: 'حدث خطأ أثناء تحديث الفئة.',
      adminCategoryCreateError: 'حدث خطأ أثناء إضافة الفئة.',
      adminCategoryDeleteError: 'حدث خطأ أثناء حذف الفئة.',
      adminDeleteCategoryConfirm: 'هل أنت متأكد من حذف الفئة "{name}"؟',
      adminProductUpdateError: 'حدث خطأ أثناء تحديث المنتج.',
      adminProductCreateError: 'حدث خطأ أثناء إضافة المنتج.',
      adminProductDeleteError: 'حدث خطأ أثناء حذف المنتج.',
      adminDeleteProductConfirm: 'هل أنت متأكد من حذف المنتج "{name}"؟',
      adminNewsUpdateError: 'حدث خطأ أثناء تحديث الخبر.',
      adminNewsCreateError: 'حدث خطأ أثناء إضافة الخبر.',
      adminNewsDeleteError: 'حدث خطأ أثناء حذف الخبر.',
      adminDeleteArticleConfirm: 'هل أنت متأكد من حذف المقال "{name}"؟',
      adminPdfOnly: 'الرجاء اختيار ملف PDF فقط.',
      adminRequiredPdf: 'الرجاء ملء جميع الحقول واختيار ملف PDF.',
      adminPdfUpdateError: 'حدث خطأ أثناء تحديث ملف PDF.',
      adminPdfCreateError: 'حدث خطأ أثناء إضافة ملف PDF.',
      adminPdfDeleteError: 'حدث خطأ أثناء حذف ملف PDF.',
      adminDeletePdfConfirm: 'هل أنت متأكد من حذف ملف "{name}"؟',
      contactFormSubject: 'رسالة من نموذج الموقع',
      contactSuccessMessage: 'تم إرسال رسالتك، سنعاود التواصل قريبا.',
      contactSendError: 'تعذر إرسال رسالتك. حاول مرة أخرى.',
      whatsappHello: 'مرحبا زيتونة،',
      productCatalogPdf: 'كتالوج المنتج PDF',
    },
    en: {
      loading: 'Loading...',
      previous: 'Previous',
      next: 'Next',
      page: 'Page',
      of: 'of',
      save: 'Save',
      saving: 'Saving...',
      update: 'Update',
      create: 'Create',
      edit: 'Edit',
      delete: 'Delete',
      cancel: 'Cancel',
      clear: 'Clear',
      filter: 'Filter',
      refresh: 'Refresh',
      new: 'New',
      view: 'View',
      actions: 'Actions',
      status: 'Status',
      date: 'Date',
      phone: 'Phone',
      subject: 'Subject',
      required: 'Required',
      closeAria: 'Close',
      facebook: 'Facebook',
      linkedIn: 'LinkedIn',
      instagram: 'Instagram',
      share: 'Share',
      backToTop: 'Back to top',
      adminDashboard: 'Admin Dashboard',
      adminSiteManagement: 'Site Management',
      adminOverview: 'Overview',
      adminCategories: 'Categories',
      adminProducts: 'Products',
      adminNews: 'News',
      adminPdfs: 'PDF Files',
      adminCompanyInfo: 'Company Info',
      adminLiveEditor: 'Live Editor',
      adminMessages: 'Messages',
      adminTranslations: 'Translations',
      adminUsers: 'Admin Users',
      adminAuditLogs: 'Audit Logs',
      adminLogout: 'Logout',
      adminWelcomeTitle: 'Welcome to the dashboard',
      adminWelcomeText: 'Manage all website content from one place.',
      adminAddCategory: 'Add Category',
      adminEditCategory: 'Edit Category',
      adminCategoryName: 'Category name',
      adminCategoryNamePlaceholder: 'Enter category name',
      adminSize: 'Size',
      adminSmall: 'Small',
      adminLarge: 'Large',
      adminImage: 'Image',
      adminAddProduct: 'Add Product',
      adminEditProduct: 'Edit Product',
      adminProductName: 'Product name',
      adminProductNamePlaceholder: 'Enter product name',
      adminDescription: 'Description',
      adminProductDescriptionPlaceholder: 'Enter product description',
      adminAddArticle: 'Add Article',
      adminEditArticle: 'Edit Article',
      adminArticleTitle: 'Article title',
      adminArticleTitlePlaceholder: 'Enter article title',
      adminContent: 'Content',
      adminArticleContentPlaceholder: 'Enter article content',
      adminPublish: 'Publish',
      adminAuthor: 'Admin',
      adminAddPdf: 'Add PDF',
      adminEditPdf: 'Edit PDF',
      adminFileName: 'File name',
      adminFileNamePlaceholder: 'Enter file name',
      adminPdfFile: 'PDF File',
      adminInfoTitle: 'Company Information',
      adminInfoSubtitle:
        'Manage public company details, addresses, phones, and brand links.',
      adminInfoSaved: 'Company information saved.',
      adminBasicDetails: 'Basic Details',
      adminBasicDetailsHint: 'Arabic and English public profile text',
      adminCompanyNameAr: 'Company name AR',
      adminCompanyNameEn: 'Company name EN',
      adminWhoWeAreAr: 'Who we are AR',
      adminWhoWeAreEn: 'Who we are EN',
      adminPurposeAr: 'Purpose AR',
      adminPurposeEn: 'Purpose EN',
      adminLogoLinks: 'Logo and Links',
      adminLogoLinksHint: 'Contact channels used across public pages',
      adminUploadLogo: 'Upload logo',
      adminImageHint: 'JPG, PNG, or WebP',
      adminExistingLogoUrl: 'Existing logo URL',
      adminWhatsappPhone: 'WhatsApp phone',
      adminFacebookUrl: 'Facebook URL',
      adminLinkedInUrl: 'LinkedIn URL',
      adminMapUrl: 'Map URL',
      adminAddresses: 'Addresses',
      adminAddressesHint: 'Structured bilingual address records',
      adminAddAddress: 'Add Address',
      adminAddress: 'Address',
      adminRemove: 'Remove',
      adminLine1Ar: 'Line 1 AR',
      adminLine1En: 'Line 1 EN',
      adminLine2Ar: 'Line 2 AR',
      adminLine2En: 'Line 2 EN',
      adminCityAr: 'City AR',
      adminCityEn: 'City EN',
      adminStateAr: 'State AR',
      adminStateEn: 'State EN',
      adminPrimaryAddress: 'Primary address',
      adminPhones: 'Phones',
      adminPhonesHint: 'Public phone numbers and labels',
      adminAddPhone: 'Add Phone',
      adminPhone: 'Phone',
      adminNumber: 'Number',
      adminLabelAr: 'Label AR',
      adminLabelEn: 'Label EN',
      adminPrimaryPhone: 'Primary phone',
      adminSaveCompanyInfo: 'Save Company Info',
      adminContactMessagesTitle: 'Contact Messages',
      adminContactMessagesSubtitle:
        'Review website form submissions and track their handling status.',
      adminAllStatuses: 'All statuses',
      adminNoMessages: 'No contact messages match the current filter.',
      adminStatusNew: 'New',
      adminStatusRead: 'Read',
      adminStatusReplied: 'Replied',
      adminStatusArchived: 'Archived',
      adminTranslationsSubtitle:
        'Manage dynamic translation keys used by the public website.',
      adminFilterBySection: 'Filter by section',
      adminEditTranslation: 'Edit Translation',
      adminCreateTranslation: 'Create Translation',
      adminKey: 'Key',
      adminSection: 'Section',
      adminArabic: 'Arabic',
      adminEnglish: 'English',
      adminUpdated: 'Updated',
      adminNoTranslations: 'No translations found.',
      adminUsersSubtitle:
        'Only active emails in this list can request an OTP and enter the dashboard.',
      adminAddAdmin: 'Add Admin',
      adminEditAdmin: 'Edit Admin',
      adminDisplayName: 'Display name',
      adminLastLogin: 'Last login',
      adminActive: 'Active',
      adminDisabled: 'Disabled',
      adminEnable: 'Enable',
      adminDisable: 'Disable',
      adminActiveAdmin: 'Active admin',
      adminAuditSubtitle: 'Review admin changes recorded by the API.',
      adminAction: 'Action',
      adminEntity: 'Entity',
      adminEntityId: 'Entity ID',
      adminAdminId: 'Admin ID',
      adminIp: 'IP',
      adminNoAuditLogs: 'No audit logs match the current filter.',
      adminPageContentTitle: 'Page Content CRUD',
      adminPageContentSubtitle: 'Manage saved Live Editor changes by page.',
      adminPageLabel: 'Page',
      adminCreateItem: 'Create item',
      adminEditItem: 'Edit item',
      adminRoute: 'Route',
      adminCssSelector: 'CSS Selector',
      adminLabel: 'Label',
      adminType: 'Type',
      adminText: 'Text',
      adminValue: 'Value',
      adminNoPageChanges:
        'No saved changes for this page yet. Use Live Editor to click elements and create them faster.',
      adminLiveEditorHint:
        'Choose a page, click any text or image in the preview, edit the content, and save.',
      adminSelectedElement: 'Selected element',
      adminSelectElementHint:
        'Click any text or image inside the preview to start editing.',
      adminSelector: 'Selector',
      adminSavedEdits: 'Saved edits',
      adminClearPage: 'Clear page',
      adminNoSavedEdits: 'No saved edits for this page.',
      adminSaveEdit: 'Save edit',
      adminSaved: 'Saved',
      adminSaveFailed: 'Save failed',
      adminPreviewTitle: 'Portfolio preview',
      adminLoginTitle: 'Admin Dashboard',
      adminLoginSubtitle: 'Login with email OTP',
      adminOtp: 'OTP',
      adminOtpPlaceholder: '6 digit code',
      adminSendOtp: 'Send OTP',
      adminVerifyEnter: 'Verify & Enter',
      adminPleaseWait: 'Please wait...',
      adminChangeEmail: 'Change email',
      adminFooter: 'Zytonaa Admin',
      adminEnterEmail: 'Please enter your admin email.',
      adminOtpSent: 'OTP sent to your email.',
      adminOtpDeliveryFailed: 'Email delivery failed. Check SMTP settings.',
      adminTooManyOtp:
        'Too many OTP requests. Wait a few minutes, then try again.',
      adminCouldNotCreateOtp: 'Could not create OTP. Try again.',
      adminInvalidOtp: 'Invalid or expired OTP.',
      adminCouldNotLoadCompany: 'Could not load company information.',
      adminCouldNotSaveCompany: 'Could not save company information.',
      adminCouldNotLoadMessages: 'Could not load messages.',
      adminCouldNotUpdateMessageStatus: 'Could not update message status.',
      adminCouldNotDeleteMessage: 'Could not delete message.',
      adminDeleteMessageConfirm: 'Delete message from "{name}"?',
      adminCouldNotLoadTranslations: 'Could not load translations.',
      adminTranslationRequired: 'Key, section, and Arabic value are required.',
      adminTranslationUpdated: 'Translation updated.',
      adminTranslationCreated: 'Translation created.',
      adminCouldNotSaveTranslation: 'Could not save translation.',
      adminCouldNotDeleteTranslation: 'Could not delete translation.',
      adminDeleteTranslationConfirm: 'Delete translation "{name}"?',
      adminCouldNotLoadUsers: 'Could not load admin users.',
      adminNameEmailRequired: 'Name and email are required.',
      adminCouldNotSaveUser: 'Could not save admin user.',
      adminCouldNotUpdateStatus: 'Could not update status.',
      adminCouldNotDeleteUser: 'Could not delete admin user.',
      adminDeleteUserConfirm: 'Delete admin user "{name}"?',
      adminCouldNotLoadAuditLogs: 'Could not load audit logs.',
      adminImageUploadError: 'Image upload failed.',
      adminRequiredImage: 'Please fill all fields and choose an image.',
      adminCategoryUpdateError: 'Could not update category.',
      adminCategoryCreateError: 'Could not create category.',
      adminCategoryDeleteError: 'Could not delete category.',
      adminDeleteCategoryConfirm:
        'Are you sure you want to delete category "{name}"?',
      adminProductUpdateError: 'Could not update product.',
      adminProductCreateError: 'Could not create product.',
      adminProductDeleteError: 'Could not delete product.',
      adminDeleteProductConfirm:
        'Are you sure you want to delete product "{name}"?',
      adminNewsUpdateError: 'Could not update news article.',
      adminNewsCreateError: 'Could not create news article.',
      adminNewsDeleteError: 'Could not delete news article.',
      adminDeleteArticleConfirm:
        'Are you sure you want to delete article "{name}"?',
      adminPdfOnly: 'Please choose a PDF file only.',
      adminRequiredPdf: 'Please fill all fields and choose a PDF file.',
      adminPdfUpdateError: 'Could not update PDF file.',
      adminPdfCreateError: 'Could not create PDF file.',
      adminPdfDeleteError: 'Could not delete PDF file.',
      adminDeletePdfConfirm: 'Are you sure you want to delete file "{name}"?',
      contactFormSubject: 'Website contact form',
      contactSuccessMessage: 'Your message has been sent. We will contact you soon.',
      contactSendError: 'Could not send your message. Please try again.',
      whatsappHello: 'Hello Zytonaa,',
      productCatalogPdf: 'Product Catalog PDF',
    },
  };

  constructor(private http: HttpClient) {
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

    this.loadRemoteTranslations(language);
  }

  t(key: string): string {
    return (
      this.apiDictionary[this.language][key] ||
      this.adminDictionary[this.language][key] ||
      this.dictionary[this.language][key] ||
      key
    );
  }

  refresh(): void {
    this.apiDictionary[this.language] = {};
    this.loadRemoteTranslations(this.language, true);
  }

  private readSavedLanguage(): AppLanguage {
    if (typeof window === 'undefined' || !window.localStorage) return 'ar';
    return localStorage.getItem(this.STORAGE_KEY) === 'en' ? 'en' : 'ar';
  }

  private loadRemoteTranslations(language: AppLanguage, force = false): void {
    if (!force && this.loadingLanguages.has(language)) return;
    if (!force && Object.keys(this.apiDictionary[language]).length > 0) return;

    this.loadingLanguages.add(language);
    this.http
      .get<TranslationPublicDto[]>(`${environment.apiUrl}/translations`, {
        params: { lang: language },
      })
      .subscribe({
        next: (items) => {
          this.apiDictionary[language] = items.reduce<Record<string, string>>(
            (acc, item) => {
              if (!this.shouldUseRemoteTranslation(language, item)) {
                return acc;
              }

              acc[item.key] = item.value;
              acc[`${item.section}.${item.key}`] = item.value;
              return acc;
            },
            {},
          );
        },
        error: (err) => {
          console.warn(
            'Could not load API translations; using local fallback.',
            err,
          );
          this.loadingLanguages.delete(language);
        },
        complete: () => this.loadingLanguages.delete(language),
      });
  }

  private shouldUseRemoteTranslation(
    language: AppLanguage,
    item: TranslationPublicDto,
  ): boolean {
    const value = item.value?.trim();
    if (!value) return false;
    if (language !== 'ar') return true;

    const localArabic =
      this.adminDictionary.ar[item.key] || this.dictionary.ar[item.key];
    const localEnglish =
      this.adminDictionary.en[item.key] || this.dictionary.en[item.key];

    return !localArabic || value !== localEnglish;
  }
}
