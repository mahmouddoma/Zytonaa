# Historical Zytonaa .NET Backend Specification

> Historical planning input. OTP/authentication and readiness statements below are obsolete. Current implementation: username/password, restricted initial password setup and HttpOnly refresh cookies. See [API_CONTRACT.md](API_CONTRACT.md) and STEP6_READINESS_REPORT.md.

هذا الملف هو مواصفة تنفيذ الباك إند لموقع زيتونة الحالي: البورتفوليو العام + لوحة التحكم + Live Editor. الهدف أن الباك إند يكون مصدر البيانات الحقيقي بدل `localStorage`، ويدعم CRUD كامل لكل صفحات الموقع، مع تسجيل دخول للداشبورد عن طريق OTP على الإيميل.

## 1. قراءة سريعة للموقع الحالي

### صفحات البورتفوليو العامة

- `/` الصفحة الرئيسية:
  - Hero section.
  - عرض الفئات الزراعية.
  - أقسام خدمات ومميزات و CTA.
  - تعتمد على `CategoryService.getCategories()`.

- `/about` من نحن:
  - معلومات الشركة.
  - الرؤية والرسالة.
  - لماذا زيتونة.
  - مجالات الاستخدام.
  - ملفات PDF.
  - تعتمد على `PdfService.getPdfs()` ومحتوى ثابت/مترجم.

- `/products` المنتجات:
  - قائمة منتجات.
  - Modal تفاصيل المنتج.
  - زر واتساب.
  - تعتمد على `ProductService.getProducts()`.

- `/news` الأخبار:
  - قائمة أخبار ومقالات.
  - CTA للاشتراك/التواصل.
  - تعتمد على `NewsService.getNews()`.

- `/contact` تواصل معنا:
  - معلومات التواصل.
  - فورم إرسال رسالة.
  - حاليا `ContactMailService` placeholder، والمطلوب Endpoint حقيقي.

### صفحات الداشبورد

- `/admin/login`
  - تسجيل دخول بالـ OTP.
  - حاليا OTP محلي أو EmailJS، والمطلوب Backend يرسل OTP فعلا.

- `/admin/overview`
  - إحصائيات الفئات، المنتجات، الأخبار، ملفات PDF.

- `/admin/categories`
  - CRUD للفئات.
  - الحقول الحالية: `Name`, `Size`, `Image`.

- `/admin/products`
  - CRUD للمنتجات.
  - الحقول الحالية: `Name`, `Description`, `Image`.

- `/admin/news`
  - CRUD للأخبار.
  - الحقول الحالية: `Title`, `Content`, `Author`, `Image`.

- `/admin/pdfs`
  - CRUD لملفات PDF.
  - الحقول الحالية: `Name`, `File`.

- `/admin/info`
  - معلومات الشركة.
  - الحقول الحالية: الاسم، من نحن، الهدف/الغرض، اللوجو، العناوين، أرقام الهاتف.

- `/admin/pages`
  - إدارة تعديلات محتوى الصفحات الناتجة من Live Editor.

- `/admin/live-editor`
  - يفتح صفحات البورتفوليو داخل iframe.
  - المدير يضغط على نص أو صورة.
  - يتم حفظ `route`, `selector`, `type`, `label`, `value`.

## 2. التكنولوجيا المقترحة

استخدم:

- ASP.NET Core Web API (.NET 8 LTS أو .NET 9 إن كان مسموحا في السيرفر).
- Entity Framework Core.
- SQL Server كبداية، أو PostgreSQL لو الاستضافة أنسب.
- JWT Access Tokens + Refresh Tokens.
- Email provider لإرسال OTP مثل SendGrid, MailKit SMTP, Amazon SES, أو SMTP الخاص بالدومين.
- Swagger/OpenAPI للتوثيق.
- FluentValidation للتحقق من DTOs.
- File storage:
  - في البداية: `wwwroot/uploads`.
  - لاحقا: Azure Blob Storage أو S3.

## 3. Structure مقترح لمشروع .NET

يمكن تبدأ بمشروع واحد منظم، أو Clean Architecture خفيفة. للمشروع ده أنصح بالهيكل التالي:

```txt
Zytonaa.Api/
  Controllers/
    AuthController.cs
    CategoriesController.cs
    ProductsController.cs
    NewsController.cs
    PdfsController.cs
    MainInfoController.cs
    LiveEditsController.cs
    PageContentController.cs
    ContactMessagesController.cs
    TranslationsController.cs
    MediaController.cs
    DashboardController.cs

  Data/
    ZytonaaDbContext.cs
    Seed/

  Entities/
    AdminUser.cs
    OtpCode.cs
    RefreshToken.cs
    Category.cs
    Product.cs
    NewsArticle.cs
    PdfFile.cs
    MainInfo.cs
    MainInfoAddress.cs
    MainInfoPhone.cs
    LiveEdit.cs
    SiteTranslation.cs
    ContactMessage.cs
    MediaFile.cs
    AuditLog.cs

  DTOs/
    Auth/
    Categories/
    Products/
    News/
    Pdfs/
    MainInfo/
    LiveEdits/
    Contact/
    Shared/

  Services/
    Auth/
    Email/
    Files/
    Jwt/
    LiveEditor/
    Localization/

  Middleware/
    ExceptionHandlingMiddleware.cs

  appsettings.json
  Program.cs
```

لو المشروع كبر، افصلها لاحقا إلى:

```txt
Zytonaa.Api
Zytonaa.Application
Zytonaa.Domain
Zytonaa.Infrastructure
```

لكن لا تبدأ بتعقيد زائد. المهم حاليا API ثابت وواضح.

## 4. قاعدة البيانات

استخدم `Guid` للـ Id في الجداول الجديدة، أو `int identity` لو عايز بساطة. المهم توحيد النوع في كل المشروع. أنصح بـ `Guid` للمحتوى والملفات والـ auth tokens.

### AdminUsers

مسؤولين لوحة التحكم.

| Column | Type | Notes |
| --- | --- | --- |
| Id | uniqueidentifier | PK |
| Email | nvarchar(256) | Unique, required |
| DisplayName | nvarchar(150) | required |
| RoleName | nvarchar(50) | default `Admin` |
| IsActive | bit | default true |
| CreatedAtUtc | datetime2 | required |
| UpdatedAtUtc | datetime2 | nullable |
| LastLoginAtUtc | datetime2 | nullable |

Indexes:

- Unique index على `Email`.

### OtpCodes

أكواد الدخول المؤقتة.

| Column | Type | Notes |
| --- | --- | --- |
| Id | uniqueidentifier | PK |
| Email | nvarchar(256) | required |
| CodeHash | nvarchar(500) | لا تحفظ الكود صريح |
| Purpose | nvarchar(50) | `AdminLogin` |
| ExpiresAtUtc | datetime2 | required |
| ConsumedAtUtc | datetime2 | nullable |
| Attempts | int | default 0 |
| MaxAttempts | int | default 5 |
| CreatedAtUtc | datetime2 | required |
| IpAddress | nvarchar(80) | nullable |
| UserAgent | nvarchar(500) | nullable |

Indexes:

- Index على `Email`, `Purpose`, `ExpiresAtUtc`.

### RefreshTokens

| Column | Type | Notes |
| --- | --- | --- |
| Id | uniqueidentifier | PK |
| AdminUserId | uniqueidentifier | FK AdminUsers |
| TokenHash | nvarchar(500) | required |
| ExpiresAtUtc | datetime2 | required |
| RevokedAtUtc | datetime2 | nullable |
| CreatedAtUtc | datetime2 | required |
| CreatedByIp | nvarchar(80) | nullable |

### Categories

الفئات الظاهرة في الصفحة الرئيسية والداشبورد.

| Column | Type | Notes |
| --- | --- | --- |
| Id | uniqueidentifier | PK |
| NameAr | nvarchar(200) | required |
| NameEn | nvarchar(200) | nullable |
| Size | nvarchar(30) | مثل `small`, `medium`, `large` |
| ImageUrl | nvarchar(1000) | nullable |
| DisplayOrder | int | default 0 |
| IsActive | bit | default true |
| CreatedAtUtc | datetime2 | required |
| UpdatedAtUtc | datetime2 | nullable |

### Products

| Column | Type | Notes |
| --- | --- | --- |
| Id | uniqueidentifier | PK |
| CategoryId | uniqueidentifier | nullable FK Categories |
| NameAr | nvarchar(250) | required |
| NameEn | nvarchar(250) | nullable |
| DescriptionAr | nvarchar(max) | required |
| DescriptionEn | nvarchar(max) | nullable |
| ImageUrl | nvarchar(1000) | nullable |
| DisplayOrder | int | default 0 |
| IsActive | bit | default true |
| CreatedAtUtc | datetime2 | required |
| UpdatedAtUtc | datetime2 | nullable |

Indexes:

- Index على `CategoryId`.
- Index على `IsActive`, `DisplayOrder`.

### NewsArticles

| Column | Type | Notes |
| --- | --- | --- |
| Id | uniqueidentifier | PK |
| TitleAr | nvarchar(300) | required |
| TitleEn | nvarchar(300) | nullable |
| ContentAr | nvarchar(max) | required |
| ContentEn | nvarchar(max) | nullable |
| ImageUrl | nvarchar(1000) | nullable |
| Author | nvarchar(150) | nullable |
| PublishDateUtc | datetime2 | required |
| IsPublished | bit | default true |
| CreatedAtUtc | datetime2 | required |
| UpdatedAtUtc | datetime2 | nullable |

### PdfFiles

ملفات PDF المستخدمة في صفحة About والداشبورد.

| Column | Type | Notes |
| --- | --- | --- |
| Id | uniqueidentifier | PK |
| NameAr | nvarchar(250) | required |
| NameEn | nvarchar(250) | nullable |
| FileUrl | nvarchar(1000) | required |
| OriginalFileName | nvarchar(300) | required |
| MimeType | nvarchar(100) | default `application/pdf` |
| SizeBytes | bigint | required |
| DisplayOrder | int | default 0 |
| IsActive | bit | default true |
| UploadedAtUtc | datetime2 | required |

### MainInfo

جدول Singleton لمعلومات الشركة. يكون فيه صف واحد فقط.

| Column | Type | Notes |
| --- | --- | --- |
| Id | uniqueidentifier | PK |
| CompanyNameAr | nvarchar(250) | required |
| CompanyNameEn | nvarchar(250) | nullable |
| WhoWeAreAr | nvarchar(max) | nullable |
| WhoWeAreEn | nvarchar(max) | nullable |
| PurposeAr | nvarchar(max) | nullable |
| PurposeEn | nvarchar(max) | nullable |
| LogoUrl | nvarchar(1000) | nullable |
| Email | nvarchar(256) | nullable |
| WhatsAppPhone | nvarchar(50) | nullable |
| FacebookUrl | nvarchar(1000) | nullable |
| LinkedInUrl | nvarchar(1000) | nullable |
| MapUrl | nvarchar(1000) | nullable |
| CreatedAtUtc | datetime2 | required |
| UpdatedAtUtc | datetime2 | nullable |

### MainInfoAddresses

| Column | Type | Notes |
| --- | --- | --- |
| Id | uniqueidentifier | PK |
| MainInfoId | uniqueidentifier | FK MainInfo |
| Line1Ar | nvarchar(300) | required |
| Line1En | nvarchar(300) | nullable |
| Line2Ar | nvarchar(300) | nullable |
| Line2En | nvarchar(300) | nullable |
| CityAr | nvarchar(120) | nullable |
| CityEn | nvarchar(120) | nullable |
| StateAr | nvarchar(120) | nullable |
| StateEn | nvarchar(120) | nullable |
| IsPrimary | bit | default false |
| DisplayOrder | int | default 0 |

### MainInfoPhones

| Column | Type | Notes |
| --- | --- | --- |
| Id | uniqueidentifier | PK |
| MainInfoId | uniqueidentifier | FK MainInfo |
| Number | nvarchar(50) | required |
| LabelAr | nvarchar(100) | nullable |
| LabelEn | nvarchar(100) | nullable |
| IsPrimary | bit | default false |
| DisplayOrder | int | default 0 |

### LiveEdits

التعديلات الناتجة من Live Editor.

| Column | Type | Notes |
| --- | --- | --- |
| Id | uniqueidentifier | PK |
| Route | nvarchar(100) | `/`, `/about`, `/products`, `/news`, `/contact` |
| Selector | nvarchar(1500) | CSS selector |
| Type | nvarchar(30) | `text` أو `image` |
| Label | nvarchar(300) | اسم مقروء للعنصر |
| Value | nvarchar(max) | النص الجديد أو رابط الصورة |
| Language | nvarchar(10) | `ar`, `en`, أو `all` |
| IsActive | bit | default true |
| CreatedAtUtc | datetime2 | required |
| UpdatedAtUtc | datetime2 | nullable |
| UpdatedByAdminUserId | uniqueidentifier | nullable FK AdminUsers |

Indexes:

- Unique index مقترح على `Route`, `Selector`, `Language`.

### SiteTranslations

لإدارة ترجمة النصوص العامة بدل ما تفضل hardcoded في Angular.

| Column | Type | Notes |
| --- | --- | --- |
| Id | uniqueidentifier | PK |
| Key | nvarchar(200) | Unique, مثل `home`, `productsTitle` |
| Section | nvarchar(100) | مثل `navbar`, `home`, `about` |
| Ar | nvarchar(max) | required |
| En | nvarchar(max) | nullable |
| UpdatedAtUtc | datetime2 | nullable |

### ContactMessages

رسائل صفحة تواصل معنا.

| Column | Type | Notes |
| --- | --- | --- |
| Id | uniqueidentifier | PK |
| Name | nvarchar(200) | required |
| Email | nvarchar(256) | nullable |
| Phone | nvarchar(50) | nullable |
| Subject | nvarchar(250) | nullable |
| Message | nvarchar(max) | required |
| Source | nvarchar(50) | default `Website` |
| Status | nvarchar(30) | `New`, `Read`, `Replied`, `Archived` |
| CreatedAtUtc | datetime2 | required |
| ReadAtUtc | datetime2 | nullable |

### MediaFiles

سجل لكل صورة أو ملف مرفوع.

| Column | Type | Notes |
| --- | --- | --- |
| Id | uniqueidentifier | PK |
| OriginalFileName | nvarchar(300) | required |
| StoredFileName | nvarchar(300) | required |
| Url | nvarchar(1000) | required |
| MimeType | nvarchar(100) | required |
| SizeBytes | bigint | required |
| Kind | nvarchar(50) | `Image`, `Pdf`, `Logo`, `LiveEditorImage` |
| CreatedAtUtc | datetime2 | required |
| CreatedByAdminUserId | uniqueidentifier | nullable |

### AuditLogs

مهم للداشبورد لمعرفة من عدل ماذا.

| Column | Type | Notes |
| --- | --- | --- |
| Id | uniqueidentifier | PK |
| AdminUserId | uniqueidentifier | nullable |
| Action | nvarchar(100) | `CreateProduct`, `DeleteNews` |
| EntityName | nvarchar(100) | nullable |
| EntityId | nvarchar(100) | nullable |
| DetailsJson | nvarchar(max) | nullable |
| CreatedAtUtc | datetime2 | required |
| IpAddress | nvarchar(80) | nullable |

## 5. مبدأ الترجمة والـ direction

العربي هو الأساسي. أي API يرجع بيانات عامة يجب يدعم:

- Query string: `?lang=ar` أو `?lang=en`.
- أو Header: `Accept-Language: ar-EG`.

الأسهل مع Angular الحالي:

```http
GET /api/products?lang=ar
GET /api/products?lang=en
```

في الـ public DTO رجع أسماء موحدة تناسب الواجهة الحالية:

```json
{
  "id": "guid",
  "name": "اسم المنتج حسب اللغة",
  "desc": "الوصف حسب اللغة",
  "img": "https://domain.com/uploads/images/product.webp"
}
```

وفي الـ admin DTO رجع اللغتين:

```json
{
  "id": "guid",
  "nameAr": "حلول أسمدة ذكية",
  "nameEn": "Smart Fertilizer Solutions",
  "descriptionAr": "...",
  "descriptionEn": "...",
  "imageUrl": "..."
}
```

الـ `dir` نفسه مسؤولية Frontend، لكن الباك إند لازم يرجع اللغة المطلوبة بوضوح. Angular يستخدم:

- `ar` => `dir="rtl"`
- `en` => `dir="ltr"`

## 6. Endpoints المطلوبة

كل Endpoint إدارية تحتاج:

```http
Authorization: Bearer {accessToken}
```

### Auth OTP

#### Request OTP

```http
POST /api/auth/request-otp
Content-Type: application/json
```

Request:

```json
{
  "email": "admin@zytonaa.com"
}
```

Response:

```json
{
  "sent": true,
  "expiresInSeconds": 300
}
```

ملاحظات:

- لا ترجع الكود في production.
- اسمح فقط بإيميلات موجودة في `AdminUsers` و `IsActive = true`.
- Rate limit: لا يزيد عن 3 محاولات إرسال في 10 دقائق لنفس الإيميل/IP.
- الكود 6 أرقام، صالح 5 دقائق.
- احفظ `CodeHash` وليس الكود نفسه.

#### Verify OTP

```http
POST /api/auth/verify-otp
Content-Type: application/json
```

Request:

```json
{
  "email": "admin@zytonaa.com",
  "code": "123456"
}
```

Response:

```json
{
  "accessToken": "jwt",
  "refreshToken": "refresh-token",
  "expiresInSeconds": 3600,
  "user": {
    "id": "guid",
    "email": "admin@zytonaa.com",
    "displayName": "Admin",
    "roleName": "Admin",
    "permissions": [
      "dashboard:read",
      "content:write"
    ]
  }
}
```

#### Refresh Token

```http
POST /api/auth/refresh-token
```

Request:

```json
{
  "refreshToken": "refresh-token"
}
```

#### Current User

```http
GET /api/auth/me
```

#### Logout

```http
POST /api/auth/logout
```

Request:

```json
{
  "refreshToken": "refresh-token"
}
```

### Dashboard Overview

```http
GET /api/dashboard/overview
```

Response:

```json
{
  "categoriesCount": 6,
  "productsCount": 12,
  "newsCount": 4,
  "pdfsCount": 3,
  "contactMessagesCount": 10,
  "unreadContactMessagesCount": 2
}
```

### Categories CRUD

Public:

```http
GET /api/categories?lang=ar&activeOnly=true
GET /api/categories/{id}?lang=ar
```

Admin:

```http
GET /api/admin/categories
GET /api/admin/categories/{id}
POST /api/admin/categories
PUT /api/admin/categories/{id}
DELETE /api/admin/categories/{id}
```

Current Angular compatibility multipart fields:

```txt
Name
Size
Image
```

Recommended admin multipart fields:

```txt
NameAr
NameEn
Size
DisplayOrder
IsActive
Image
```

Public response compatible with current Angular:

```json
{
  "id": "guid",
  "name": "مبيدات حشرية",
  "img": "/uploads/images/category.webp",
  "imageUrl": "/uploads/images/category.webp",
  "size": "large",
  "displayOrder": 1,
  "isActive": true
}
```

### Products CRUD

Public:

```http
GET /api/products?lang=ar&activeOnly=true
GET /api/products/{id}?lang=ar
```

Admin:

```http
GET /api/admin/products
GET /api/admin/products/{id}
POST /api/admin/products
PUT /api/admin/products/{id}
DELETE /api/admin/products/{id}
```

Current Angular compatibility multipart fields:

```txt
Name
Description
Image
```

Recommended admin multipart fields:

```txt
CategoryId
NameAr
NameEn
DescriptionAr
DescriptionEn
DisplayOrder
IsActive
Image
```

Public response compatible with current Angular:

```json
{
  "id": "guid",
  "name": "سماد حيوي",
  "desc": "وصف المنتج حسب اللغة",
  "img": "/uploads/images/product.webp"
}
```

### News CRUD

Public:

```http
GET /api/news?lang=ar&publishedOnly=true
GET /api/news/{id}?lang=ar
```

Admin:

```http
GET /api/admin/news
GET /api/admin/news/{id}
POST /api/admin/news
PUT /api/admin/news/{id}
DELETE /api/admin/news/{id}
```

Current Angular compatibility multipart fields:

```txt
Title
Content
Author
Image
```

Recommended admin multipart fields:

```txt
TitleAr
TitleEn
ContentAr
ContentEn
Author
PublishDateUtc
IsPublished
Image
```

Public response:

```json
{
  "id": "guid",
  "title": "عنوان الخبر",
  "content": "المحتوى",
  "image": "/uploads/images/news.webp",
  "publishDate": "2026-05-08T10:00:00Z",
  "author": "Admin"
}
```

### PDFs CRUD

Public:

```http
GET /api/pdfs?lang=ar&activeOnly=true
GET /api/pdfs/{id}?lang=ar
```

Admin:

```http
GET /api/admin/pdfs
GET /api/admin/pdfs/{id}
POST /api/admin/pdfs
PUT /api/admin/pdfs/{id}
DELETE /api/admin/pdfs/{id}
```

Current Angular compatibility multipart fields:

```txt
Name
File
```

Recommended admin multipart fields:

```txt
NameAr
NameEn
DisplayOrder
IsActive
File
```

Public response:

```json
{
  "id": "guid",
  "name": "بروفايل الشركة",
  "path": "/uploads/pdfs/company-profile.pdf",
  "uploadDate": "2026-05-08T10:00:00Z"
}
```

### Main Info

Public:

```http
GET /api/main-info?lang=ar
```

Admin:

```http
GET /api/admin/main-info
PUT /api/admin/main-info
```

Current Angular had `/api/Main`; يمكن تعمل alias:

```http
GET /api/Main
POST /api/Main
```

Recommended multipart fields:

```txt
CompanyNameAr
CompanyNameEn
WhoWeAreAr
WhoWeAreEn
PurposeAr
PurposeEn
Email
WhatsAppPhone
FacebookUrl
LinkedInUrl
MapUrl
Logo
AddressesJson
PhonesJson
```

Example `AddressesJson`:

```json
[
  {
    "line1Ar": "1191 ش كورنيش النيل",
    "line1En": "1191 Nile Corniche St.",
    "cityAr": "القاهرة",
    "cityEn": "Cairo",
    "stateAr": "القاهرة",
    "stateEn": "Cairo",
    "isPrimary": true,
    "displayOrder": 1
  }
]
```

### Live Editor CRUD

Public apply edits:

```http
GET /api/live-edits?route=/about&lang=ar
```

Admin:

```http
GET /api/admin/live-edits
GET /api/admin/live-edits?route=/about
GET /api/admin/live-edits/{id}
POST /api/admin/live-edits
PUT /api/admin/live-edits/{id}
DELETE /api/admin/live-edits/{id}
DELETE /api/admin/live-edits/by-route?route=/about
```

Request:

```json
{
  "route": "/about",
  "selector": "app-root > main:nth-of-type(1) > section:nth-of-type(1) > h1:nth-of-type(1)",
  "type": "text",
  "label": "عنوان الصفحة",
  "value": "زيتونة للأسمدة والمخصبات الزراعية",
  "language": "ar"
}
```

Response:

```json
{
  "id": "guid",
  "route": "/about",
  "selector": "...",
  "type": "text",
  "label": "عنوان الصفحة",
  "value": "زيتونة للأسمدة والمخصبات الزراعية",
  "language": "ar",
  "updatedAtUtc": "2026-05-08T10:00:00Z"
}
```

ملاحظة مهمة: لو `type = image`، يفضل الـ value يكون URL لصورة مرفوعة، وليس Base64. اعمل Endpoint رفع صورة للـ Live Editor.

### Page Content

صفحة `/admin/pages` ممكن تستخدم نفس جدول `LiveEdits`. لذلك لا تحتاج جدول منفصل. فقط اعمل Endpoints فلترة حسب `route`.

### Site Translations CRUD

لأن الموقع فيه عربي/إنجليزي، والداشبورد مطلوب يتحكم في الصفحات، يفضل نقل الترجمات من Angular إلى الباك إند تدريجيا.

Public:

```http
GET /api/translations?lang=ar
GET /api/translations?section=navbar&lang=en
```

Admin:

```http
GET /api/admin/translations
GET /api/admin/translations/{id}
POST /api/admin/translations
PUT /api/admin/translations/{id}
DELETE /api/admin/translations/{id}
```

Request:

```json
{
  "key": "productsTitle",
  "section": "products",
  "ar": "منتجاتنا للبيع المميزة",
  "en": "Our Featured Products"
}
```

### Contact Messages

Public:

```http
POST /api/contact-messages
```

Request:

```json
{
  "name": "Mahmoud",
  "email": "mahmoud@example.com",
  "phone": "+201000000000",
  "subject": "طلب عرض سعر",
  "message": "عايز أعرف أسعار المنتجات"
}
```

Admin:

```http
GET /api/admin/contact-messages
GET /api/admin/contact-messages/{id}
PUT /api/admin/contact-messages/{id}/status
DELETE /api/admin/contact-messages/{id}
```

Status request:

```json
{
  "status": "Read"
}
```

### Media Upload

عام للداشبورد:

```http
POST /api/admin/media
Content-Type: multipart/form-data
```

Fields:

```txt
File
Kind
```

Response:

```json
{
  "id": "guid",
  "url": "/uploads/images/2026/05/file.webp",
  "originalFileName": "image.png",
  "mimeType": "image/webp",
  "sizeBytes": 123456,
  "kind": "Image"
}
```

## 7. قواعد رفع الملفات

Images:

- الامتدادات: `.jpg`, `.jpeg`, `.png`, `.webp`.
- الحد الأقصى: 5MB.
- يفضل تحويل الصور إلى WebP.
- اعمل sanitize لاسم الملف.
- لا تثق في الامتداد فقط، تحقق من MIME type.

PDF:

- الامتداد: `.pdf`.
- MIME: `application/pdf`.
- الحد الأقصى: 20MB.

مسارات مقترحة:

```txt
wwwroot/uploads/images/yyyy/MM/{guid}.webp
wwwroot/uploads/pdfs/yyyy/MM/{guid}.pdf
```

في Response رجع URL كامل أو relative URL. Angular الحالي يقدر يتعامل مع:

```txt
/uploads/images/product.webp
```

أو:

```txt
https://api.domain.com/uploads/images/product.webp
```

## 8. DTOs مهمة

### PagedResult

استخدمها في القوائم الإدارية:

```csharp
public sealed class PagedResult<T>
{
    public IReadOnlyList<T> Items { get; init; } = [];
    public int Page { get; init; }
    public int PageSize { get; init; }
    public int TotalCount { get; init; }
}
```

### ApiResponse

اختياري، لكن مفيد لتوحيد الأخطاء:

```csharp
public sealed class ApiResponse<T>
{
    public bool Success { get; init; }
    public T? Data { get; init; }
    public string? Message { get; init; }
    public IReadOnlyDictionary<string, string[]>? Errors { get; init; }
}
```

### Product Public DTO

```csharp
public sealed class ProductPublicDto
{
    public Guid Id { get; init; }
    public string Name { get; init; } = string.Empty;
    public string Desc { get; init; } = string.Empty;
    public string? Img { get; init; }
}
```

### Product Admin DTO

```csharp
public sealed class ProductAdminDto
{
    public Guid Id { get; init; }
    public Guid? CategoryId { get; init; }
    public string NameAr { get; init; } = string.Empty;
    public string? NameEn { get; init; }
    public string DescriptionAr { get; init; } = string.Empty;
    public string? DescriptionEn { get; init; }
    public string? ImageUrl { get; init; }
    public int DisplayOrder { get; init; }
    public bool IsActive { get; init; }
}
```

## 9. Validation

قواعد عامة:

- `NameAr`, `TitleAr` مطلوبة.
- العربي هو fallback لو الإنجليزي فارغ.
- لا تسمح بـ HTML خطير في النصوص. استخدم sanitizer أو خزّن plain text.
- `DisplayOrder` رقم موجب أو صفر.
- `route` في Live Editor لازم يكون من القائمة:
  - `/`
  - `/about`
  - `/products`
  - `/news`
  - `/contact`
- `type` في Live Editor:
  - `text`
  - `image`
- `selector` لا يزيد عن 1500 حرف.
- `value` لا يكون فارغا.

## 10. Security

- JWT قصير العمر: 30-60 دقيقة.
- Refresh token أطول: 7-30 يوم.
- خزّن refresh token كـ hash.
- OTP:
  - صالح 5 دقائق.
  - 6 أرقام.
  - hash في قاعدة البيانات.
  - max attempts = 5.
  - rate limit.
- CORS:
  - Development: `http://localhost:4200`.
  - Production: دومين الموقع فقط.
- لا تحفظ Base64 صور في قاعدة البيانات.
- لا تجعل `/uploads` يسمح بتنفيذ ملفات.
- أضف global exception handler يرجع JSON واضح.

## 11. ربط Angular الحالي بالباك إند

القيمة الحالية:

```ts
environment.apiUrl = 'http://192.168.1.8:8011/api'
```

بعد تنفيذ الباك إند:

- `ProductService` يرجع لاستخدام `HttpClient`:
  - `GET /api/products?lang=ar`
  - `POST /api/admin/products`
  - `PUT /api/admin/products/{id}`
  - `DELETE /api/admin/products/{id}`

- `CategoryService`:
  - `GET /api/categories?lang=ar`
  - `POST /api/admin/categories`
  - `PUT /api/admin/categories/{id}`
  - `DELETE /api/admin/categories/{id}`

- `NewsService`:
  - `GET /api/news?lang=ar`
  - `POST /api/admin/news`
  - `PUT /api/admin/news/{id}`
  - `DELETE /api/admin/news/{id}`

- `PdfService`:
  - `GET /api/pdfs?lang=ar`
  - `POST /api/admin/pdfs`
  - `PUT /api/admin/pdfs/{id}`
  - `DELETE /api/admin/pdfs/{id}`

- `MainInfoService`:
  - `GET /api/main-info?lang=ar`
  - `PUT /api/admin/main-info`

- `AuthService`:
  - بدلا من local OTP:
    - `POST /api/auth/request-otp`
    - `POST /api/auth/verify-otp`
    - `POST /api/auth/refresh-token`
    - `GET /api/auth/me`
    - `POST /api/auth/logout`

- `LiveEditorService`:
  - بدلا من `localStorage`:
    - `GET /api/live-edits?route=/about&lang=ar`
    - `GET /api/admin/live-edits?route=/about`
    - `POST /api/admin/live-edits`
    - `PUT /api/admin/live-edits/{id}`
    - `DELETE /api/admin/live-edits/{id}`

## 12. Compatibility مهم مع الكود الحالي

الكود الحالي أحيانا يستخدم أسماء:

- Product:
  - `name`
  - `desc`
  - `img`

- Category:
  - `name`
  - `img`
  - `imageUrl`
  - `size`

- News:
  - `title`
  - `content`
  - `image`
  - `publishDate`
  - `author`

- Pdf:
  - `name`
  - `path`
  - `uploadDate`

لذلك في Public APIs رجع هذه الأسماء كما هي. أما Admin APIs فممكن ترجع أسماء أوضح مثل `nameAr`, `nameEn`, `imageUrl`.

## 13. Seeding أولي

اعمل seed عند أول تشغيل:

- Admin user:
  - Email من `appsettings` أو environment variable.
  - مثال: `ADMIN_EMAIL=admin@zytonaa.com`.

- MainInfo row واحد.

- Translations الأساسية للـ navbar/footer/home/about/products/news/contact.

- Categories/products/news/pdfs الافتراضية الموجودة حاليا في Angular services، حتى يظهر الموقع من قاعدة البيانات من أول تشغيل.

## 14. ترتيب التنفيذ المقترح

1. إنشاء مشروع ASP.NET Core Web API.
2. إعداد EF Core + SQL Server/PostgreSQL.
3. إنشاء Entities و DbContext و migrations.
4. تنفيذ Auth OTP:
   - request OTP.
   - verify OTP.
   - JWT.
   - refresh token.
5. تنفيذ File Upload service.
6. تنفيذ CRUD:
   - Categories.
   - Products.
   - News.
   - PDFs.
   - MainInfo.
7. تنفيذ ContactMessages.
8. تنفيذ LiveEdits.
9. تنفيذ SiteTranslations.
10. تنفيذ Dashboard overview.
11. إعداد CORS و Swagger.
12. تعديل Angular services من `localStorage` إلى HTTP.
13. اختبار كامل للداشبورد والبورتفوليو.

## 15. appsettings مثال

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Server=.;Database=ZytonaaDb;Trusted_Connection=True;TrustServerCertificate=True"
  },
  "Jwt": {
    "Issuer": "Zytonaa",
    "Audience": "Zytonaa.Admin",
    "SigningKey": "<set-in-secret-store>",
    "AccessTokenMinutes": 60,
    "RefreshTokenDays": 14
  },
  "Admin": {
    "InitialEmail": "admin@zytonaa.com",
    "InitialDisplayName": "Zytonaa Admin"
  },
  "Email": {
    "Provider": "Smtp",
    "FromEmail": "no-reply@zytonaa.com",
    "FromName": "Zytonaa",
    "SmtpHost": "smtp.example.com",
    "SmtpPort": 587,
    "SmtpUsername": "username",
    "SmtpPassword": "<set-in-secret-store>",
    "UseSsl": true
  },
  "FileStorage": {
    "BaseUrl": "https://api.zytonaa.com",
    "RootPath": "wwwroot/uploads",
    "MaxImageMb": 5,
    "MaxPdfMb": 20
  },
  "Cors": {
    "AllowedOrigins": [
      "http://localhost:4200",
      "https://zytonaa.com"
    ]
  }
}
```

## 16. مثال Entity مختصر

```csharp
public sealed class Product
{
    public Guid Id { get; set; }
    public Guid? CategoryId { get; set; }
    public Category? Category { get; set; }

    public string NameAr { get; set; } = string.Empty;
    public string? NameEn { get; set; }
    public string DescriptionAr { get; set; } = string.Empty;
    public string? DescriptionEn { get; set; }
    public string? ImageUrl { get; set; }

    public int DisplayOrder { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAtUtc { get; set; }
    public DateTime? UpdatedAtUtc { get; set; }
}
```

## 17. مثال Controller signatures

```csharp
[ApiController]
[Route("api/products")]
public sealed class ProductsController : ControllerBase
{
    [HttpGet]
    public Task<ActionResult<IReadOnlyList<ProductPublicDto>>> GetPublic(
        [FromQuery] string lang = "ar",
        [FromQuery] bool activeOnly = true)
    {
        throw new NotImplementedException();
    }

    [HttpGet("{id:guid}")]
    public Task<ActionResult<ProductPublicDto>> GetPublicById(
        Guid id,
        [FromQuery] string lang = "ar")
    {
        throw new NotImplementedException();
    }
}

[ApiController]
[Route("api/admin/products")]
[Authorize]
public sealed class AdminProductsController : ControllerBase
{
    [HttpGet]
    public Task<ActionResult<PagedResult<ProductAdminDto>>> GetAdmin(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] string? search = null)
    {
        throw new NotImplementedException();
    }

    [HttpPost]
    [Consumes("multipart/form-data")]
    public Task<ActionResult<ProductAdminDto>> Create([FromForm] ProductCreateRequest request)
    {
        throw new NotImplementedException();
    }

    [HttpPut("{id:guid}")]
    [Consumes("multipart/form-data")]
    public Task<ActionResult<ProductAdminDto>> Update(Guid id, [FromForm] ProductUpdateRequest request)
    {
        throw new NotImplementedException();
    }

    [HttpDelete("{id:guid}")]
    public Task<IActionResult> Delete(Guid id)
    {
        throw new NotImplementedException();
    }
}
```

## 18. ملاحظات خاصة بالـ Live Editor

الـ Live Editor الحالي بيبني CSS selector من DOM. ده شغال، لكنه حساس لو HTML اتغير. أفضل تحسين في Frontend لاحقا:

- أضف `data-edit-key` للعناصر المهمة.
- مثال:

```html
<h1 data-edit-key="home.hero.title">...</h1>
```

وقتها LiveEdit يحفظ:

```json
{
  "route": "/",
  "selector": "[data-edit-key='home.hero.title']",
  "type": "text",
  "value": "..."
}
```

هذا أقوى من `nth-of-type` وأسهل في الصيانة.

## 19. Status codes

- `200 OK`: قراءة أو تحديث ناجح.
- `201 Created`: إنشاء ناجح.
- `204 No Content`: حذف ناجح.
- `400 Bad Request`: validation error.
- `401 Unauthorized`: لا يوجد token أو OTP خطأ.
- `403 Forbidden`: صلاحيات غير كافية.
- `404 Not Found`: العنصر غير موجود.
- `429 Too Many Requests`: محاولات OTP كثيرة.
- `500 Internal Server Error`: خطأ غير متوقع.

## 20. Definition of Done

الباك إند يعتبر جاهزا عندما:

- Swagger يعرض كل Endpoints.
- OTP يصل للإيميل ولا يتم كشفه في response.
- المدير يدخل بالـ OTP ويحصل على JWT.
- كل صفحات الداشبورد تعمل CRUD حقيقي من قاعدة البيانات.
- البورتفوليو يقرأ البيانات من API وليس localStorage.
- رفع الصور والـ PDF يعمل مع validation.
- Live Editor يحفظ ويطبق التعديلات من API.
- العربي والإنجليزي يرجعوا من API حسب `lang`.
- CORS يعمل مع `localhost:4200`.
- توجد migrations و seed data.
- توجد حماية للـ admin endpoints.
