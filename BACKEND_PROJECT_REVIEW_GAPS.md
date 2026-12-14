# Historical Backend / Frontend Review Gaps

> Historical review. OTP/authentication and implementation-gap statements below are not a description of the current source. See [API_CONTRACT.md](API_CONTRACT.md) and STEP6_READINESS_REPORT.md for the current implementation and verified limitations.

تاريخ المراجعة: 2026-05-16

هذا الملف يلخص النواقص والفجوات بعد مراجعة `BACKEND_DOTNET_SPEC.md` مع مشروع Angular الحالي. الهدف أن يكون checklist واضحة قبل تنفيذ أو تسليم الباك إند.

## ملخص سريع

المواصفة تغطي أغلب الكيانات الأساسية: Auth, Categories, Products, News, PDFs, Live Editor, Media, Translations, Contact Messages. لكن المشروع الحالي تغير بعد إلغاء صفحتي `معلومات الشركة` و `Page Content` من لوحة التحكم، والفرونت ما زال يعتمد في معظم البيانات على `localStorage` و `assets/content.json` و placeholders. لذلك أهم المطلوب هو تحديث العقد بين Angular والباك إند وتحديد ما سيبقى فعلا في لوحة التحكم.

## نواقص حرجة

- لا يوجد مشروع .NET فعلي داخل الريبو حاليا. الموجود هو ملف مواصفة فقط، ولا توجد ملفات مثل `Zytonaa.Api`, `Program.cs`, `DbContext`, migrations, controllers.
- `BACKEND_DOTNET_SPEC.md` ما زال يذكر `/admin/info` و `/admin/pages` كصفحات Dashboard مستقلة، بينما الفرونت الحالي يحولهم إلى `/admin/live-editor`.
- صفحة `Page Content` ألغيت من UI، لذلك لا نحتاج Controller مستقل باسم `PageContentController`. يكفي `LiveEditsController`.
- صفحة `معلومات الشركة` ألغيت من UI، لكن بيانات الشركة ما زالت مطلوبة في الموقع العام مثل العنوان، التليفونات، الإيميل، اللوجو، الفوتر، وصفحات About/Contact. يجب تحديد هل ستدار من `Live Editor` فقط أم من `Site Settings` API عام بدون صفحة إدارة منفصلة.
- لا يوجد `HttpInterceptor` لإضافة `Authorization: Bearer ...` تلقائيا. كل admin endpoint محمي سيحتاج token، والفرونت الحالي لا يضيفه في خدمات المنتجات/الفئات/الأخبار/PDFs.
- معظم خدمات CRUD الحالية لا تضرب API أصلا: `CategoryService`, `ProductService`, `NewsService`, `PdfService`, `LiveEditorService` تحفظ في `localStorage`.
- رفع الصور وملفات PDF حاليا يتحول إلى Base64 داخل المتصفح. المواصفة تقول لا نخزن Base64، لذلك يجب تعديل الفرونت ليستخدم multipart ويرجع URL من الباك إند.

## تحديثات مطلوبة في المواصفة

- إزالة `/admin/info` من قائمة صفحات الداشبورد أو توضيح أنه redirect إلى `/admin/live-editor`.
- إزالة `/admin/pages` من قائمة صفحات الداشبورد أو توضيح أنه redirect إلى `/admin/live-editor`.
- إزالة `PageContentController` من structure المقترح، أو تعليمه كـ optional/deprecated.
- تحديث Definition of Done: لا تذكر أن صفحة `/admin/pages` تعمل CRUD مستقل.
- تحديث قسم Main Info: إما جعله public/settings API فقط، أو إبقاء admin endpoint لكن بدون صفحة UI مستقلة في Angular.
- توضيح أن Live Editor هو المصدر الوحيد لتعديل النصوص والصور الثابتة من الداشبورد.

## Auth Contract Mismatches

الفرونت الحالي فيه مسارين Auth مختلفين:

- `AuthService.login()` يستخدم `POST {apiUrl}/Auth/Login` مع `email/password`.
- صفحة `admin-login` تستخدم `requestOtp()` و `verifyOtp()` محليا، والكود يرجع للمستخدم في dev عند عدم وجود EmailJS.
- المواصفة تقترح:
  - `POST /api/auth/request-otp`
  - `POST /api/auth/verify-otp`
  - `POST /api/auth/refresh-token`
  - `GET /api/auth/me`
  - `POST /api/auth/logout`

المطلوب:

- حسم نظام الدخول: OTP فقط أم email/password + initial password change.
- لو OTP فقط، احذف أو عطّل `Auth/Login`, `change-password`, `change-initial-password` من الفرونت أو وثقها في الباك إند.
- لو password flow مطلوب، أضف كيانات و endpoints واضحة له في المواصفة.
- لا ترجع OTP code في response نهائيا حتى في dev إلا تحت flag صريح مثل `Auth:ExposeOtpInDevelopment`.
- إضافة interceptor في Angular لإرسال Bearer token.
- تحديد شكل response النهائي لأن الفرونت الحالي يتوقع `response.token.token`, بينما مواصفة OTP ترجع `accessToken`.

## CRUD API Mismatches

### Categories

الفرونت الحالي يرسل multipart fields:

- `Name`
- `Size`
- `Image`

المواصفة تقترح admin fields أكثر:

- `NameAr`
- `NameEn`
- `DisplayOrder`
- `IsActive`
- `Image`

المطلوب:

- دعم أسماء الحقول القديمة مؤقتا أو تعديل Angular لاستخدام الحقول الجديدة.
- public response يجب أن يبقى متوافقا مع: `id`, `name`, `img`, `imageUrl`, `size`.

### Products

الفرونت الحالي:

- `id` نوعه `number`.
- يرسل `Name`, `Description`, `Image`.
- لا يوجد `CategoryId`, `DisplayOrder`, `IsActive`, `NameAr/NameEn`.

المطلوب:

- إما إبقاء IDs كأرقام للمنتجات في public/admin DTO، أو تعديل Angular كله لقبول Guid/string.
- إضافة حقول المنتج الجديدة للواجهة لو الباك إند سيطلبها.
- دعم `desc` في public response لأن صفحات الموقع تستخدمه.

### News

الفرونت الحالي:

- يرسل `Title`, `Content`, `Author`, `Image`.
- يعرض `publishDate`.

المطلوب:

- دعم الحقول القديمة أو تعديل الواجهة إلى `TitleAr/TitleEn`, `ContentAr/ContentEn`.
- إضافة `IsPublished` و `PublishDateUtc` في UI لو ستبقى في الباك إند.

### PDFs

الفرونت الحالي:

- يرسل `Name`, `File`.
- يحفظ PDF كـ DataURL في localStorage.

المطلوب:

- endpoint multipart حقيقي يرجع `path` أو `fileUrl`.
- validation لحجم ونوع الملف.
- public response متوافق مع `id`, `name`, `path`, `uploadDate`.

## Live Editor Gaps

- `LiveEditorService` ما زال localStorage بالكامل.
- `onImageSelect()` في Live Editor يحفظ الصورة كـ DataURL في `value`.
- المواصفة تحتاج endpoint رفع صورة خاص بالـ Live Editor أو استخدام `POST /api/admin/media`.
- `LiveEditRecord` في Angular لا يحتوي `language`, `isActive`, `updatedByAdminUserId`.
- `applyToDocument()` يطبق التعديلات بعد تحميل الصفحة من localStorage فقط، ولا يجلب من API.
- الـ selector الحالي يعتمد على `nth-of-type` وهذا هش. المواصفة ذكرت `data-edit-key` لكن المشروع لم يطبقه.

المطلوب:

- إضافة `data-edit-key` للعناصر المهمة في صفحات الموقع.
- تعديل Live Editor ليحفظ selector مستقر مثل `[data-edit-key="home.hero.title"]`.
- عند اختيار صورة، ارفع الملف أولا إلى media endpoint ثم خزّن URL فقط.
- public app يجب أن يجلب edits حسب route واللغة من API أو من cache محدث.
- تحديد هل edits تطبق فوق `assets/content.json` أم فوق محتوى راجع من API.

## Content / Translations Gaps

- `ContentService` يقرأ من `assets/content.json` فقط.
- `LanguageService` يحتوي قاموس translations hardcoded داخل TypeScript.
- المواصفة تقترح `SiteTranslations`, لكن لا يوجد ربط Angular به.
- `navbar` و `footer` و `contact` تعتمد جزئيا على `assets/content.json`.

المطلوب:

- إضافة endpoint عام مثل `GET /api/site-content?lang=ar` أو `GET /api/translations`.
- تحديد استراتيجية واضحة:
  - إما API واحد يرجع كل محتوى الموقع.
  - أو endpoints منفصلة: navbar/footer/contact/translations.
- تعديل `ContentService` ليستخدم `environment.apiUrl` مع fallback اختياري للملف المحلي أثناء التطوير.
- seed محتوى `assets/content.json` في قاعدة البيانات.

## Main Info Gaps

- `MainInfoService` الحالي يجهز `apiUrl = /Main` لكنه لا يستخدمه، ويحفظ في localStorage.
- صفحة `admin-info` ما زالت موجودة كملفات، لكنها خرجت من السايدبار والراوت يحول إلى live-editor.
- معلومات الشركة في الفوتر والاتصال لا تزال مهمة ولا يجب أن تختفي من الباك إند.

المطلوب:

- حسم هل `MainInfo` سيبقى كجدول singleton للقراءة العامة فقط.
- لو سيتم تعديله من Live Editor فقط، لا تستخدمه لتعديل كل الحقول المركبة مثل addresses/phones لأن Live Editor مناسب للنصوص والصور وليس البيانات المنظمة.
- الأفضل إبقاء `GET /api/main-info?lang=ar` للموقع العام، وتأجيل admin UI الخاص به أو دمجه لاحقا في صفحة Settings.

## Contact Gaps

- `ContactMailService` يستخدم placeholder ثابت: `https://your-api-url.com/api/contact/send`.
- صفحة Contact فعليا تستخدم `mailto:` و WhatsApp مباشرة، ولا تستدعي `sendMessage()`.
- المواصفة تحتوي `POST /api/contact-messages`.

المطلوب:

- تعديل صفحة Contact لتستخدم `ContactMailService.sendMessage()`.
- تغيير الخدمة إلى `${environment.apiUrl}/contact-messages`.
- دعم حقول `phone` و `subject` لو ستبقى في DTO.
- إضافة admin UI أو endpoint لقراءة الرسائل لو مطلوب إدارتها من الداشبورد.

## Dashboard / Weather Gaps

- يوجد `AdminWeatherComponent` و `WeatherService` يستخدم `/WeatherForecast`.
- الراوت الحالي لا يحتوي `/admin/weather` في الداشبورد.
- المواصفة لا تذكر weather module.

المطلوب:

- لو weather مجرد sample من ASP.NET template، احذفه من الفرونت والمواصفة.
- لو مطلوب فعلا، أضف endpoint واضح وراوت وسايدبار وداتا موديل.

## Frontend Integration Gaps

- `provideHttpClient()` لا يحتوي interceptors.
- لا توجد centralized API error handling.
- لا توجد refresh-token retry logic.
- `environment.ts` و `environment.development.ts` كلاهما `production: false` ويستخدمان IP محلي `http://192.168.1.8:8011/api`.
- لا توجد production environment واضحة لدومين API.
- لا توجد DTO adapters موحدة لتحويل admin/public responses.
- يوجد `AdminService` قديم مبني على localStorage وما زال injectable رغم أن صفحات كثيرة تستخدم services منفصلة.

المطلوب:

- إضافة `auth.interceptor.ts`.
- إضافة `api-error.interceptor.ts` أو error handler.
- تحديث environments:
  - development: localhost أو IP dev.
  - production: دومين API الحقيقي.
- حذف أو deprecate `AdminService` بعد نقل CRUD إلى HTTP.
- توحيد IDs في الموديلات: Guid/string أو number، وليس خليط.

## File Storage / Media Gaps

- لا يوجد عقد واضح لكيفية بناء URL النهائي إذا رجع الباك إند relative path.
- لا يوجد media cleanup عند حذف منتج/خبر/PDF.
- لا يوجد ذكر thumbnail generation أو image dimensions.
- لا يوجد antivirus أو content scanning للملفات.

المطلوب:

- أضف `MediaUrlPipe` أو helper في Angular إذا كان الباك إند يرجع relative paths.
- في الباك إند: عند استبدال صورة، إما حذف القديمة أو وضع job تنظيف.
- حفظ `OriginalFileName`, `StoredFileName`, `Kind`, `OwnerEntity`, `OwnerEntityId`.

## Security Gaps

- تخزين access token في localStorage يعرضه لـ XSS. لو المشروع صغير يمكن قبوله مؤقتا، لكن يجب توثيق المخاطرة.
- لا يوجد CSRF strategy لو سيتم استخدام cookies.
- لا يوجد Content Security Policy.
- لا يوجد audit trail مفصل في Angular actions.
- لا يوجد rate limiting عام للـ admin endpoints غير OTP.
- لا يوجد lockout واضح بعد فشل OTP/Password.

المطلوب:

- تحديد token storage strategy.
- إضافة rate limit على login و upload و contact messages.
- إضافة audit logs لكل create/update/delete.
- إضافة CORS production origins فقط.
- منع HTML في Live Editor text أو sanitize صارم.

## Data / Seed Gaps

- البيانات الافتراضية موجودة في أكثر من مكان:
  - `assets/content.json`
  - `AdminService`
  - `CategoryService`
  - `ProductService`
  - `NewsService`
  - `PdfService`
- بعض النصوص في الملفات ظاهرة كـ mojibake داخل الكود، مثل `Ø²ÙŠ...`.

المطلوب:

- اختيار مصدر seed واحد.
- تنظيف encoding للنصوص العربية في ملفات TypeScript و JSON إذا كانت محفوظة فعلا بشكل mojibake.
- seed البيانات الحالية من assets والصور والـ PDFs داخل DB.
- إضافة migration و seed idempotent لا يكرر البيانات عند كل تشغيل.

## Backend Implementation Checklist

- إنشاء مشروع `Zytonaa.Api`.
- إضافة EF Core و DbContext و migrations.
- تنفيذ Auth النهائي المتفق عليه.
- تنفيذ media upload قبل CRUD الصور/PDF.
- تنفيذ public endpoints:
  - `GET /api/categories`
  - `GET /api/products`
  - `GET /api/news`
  - `GET /api/pdfs`
  - `GET /api/main-info`
  - `GET /api/live-edits`
  - `POST /api/contact-messages`
- تنفيذ admin endpoints:
  - `/api/admin/categories`
  - `/api/admin/products`
  - `/api/admin/news`
  - `/api/admin/pdfs`
  - `/api/admin/live-edits`
  - `/api/admin/media`
  - `/api/admin/dashboard`
- إضافة Swagger.
- إضافة validation و global exception middleware.
- إضافة seed data.
- إضافة CORS.
- إضافة static file serving لـ uploads.
- إضافة tests على الأقل للـ Auth و uploads و CRUD الأساسي.

## Angular Migration Checklist

- إضافة HTTP services حقيقية بدلا من localStorage services.
- إضافة auth interceptor.
- تحديث `admin-login` لاستخدام OTP API الحقيقي.
- تحديث `ProductService`, `CategoryService`, `NewsService`, `PdfService`.
- تحديث `LiveEditorService` لاستخدام API.
- تحديث `ContactMailService`.
- تحديث `ContentService` أو `LanguageService` حسب قرار translations.
- إزالة أو أرشفة صفحات وخدمات غير مستخدمة:
  - `admin-page-content` إن لم تعد مطلوبة.
  - `admin-info` إن لم تعد مطلوبة.
  - `admin-weather` إن كانت sample.
  - `AdminService` القديم إن لم يعد مستخدما.

## قرار معماري مطلوب قبل التنفيذ

قبل كتابة الباك إند، لازم تحسم 4 قرارات:

1. هل تسجيل الدخول OTP فقط أم Password + OTP؟
2. هل محتوى الموقع سيأتي من `LiveEdits` فقط أم من `SiteContent/Translations` ثم LiveEdits كطبقة تعديل؟
3. هل `MainInfo` سيبقى بيانات منظمة أم سيتم استبداله بتعديلات Live Editor؟
4. هل IDs ستكون `Guid` في كل النظام أم نلتزم بأرقام لبعض الكيانات لتوافق Angular الحالي؟

أفضل اختيار للمشروع الحالي:

- OTP فقط للمدير.
- DB tables منظمة للمنتجات والفئات والأخبار والـ PDFs وبيانات الاتصال.
- Live Editor لتعديل النصوص والصور الثابتة فقط.
- `Guid` في الباك إند، مع تعديل Angular models لقبول `string`.
