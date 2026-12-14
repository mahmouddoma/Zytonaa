# Historical frontend API planning contract

> Superseded by [API_CONTRACT.md](API_CONTRACT.md), reviewed 2026-12-10. OTP routes, refresh-token JSON bodies, visibility flags, port 5123 and legacy login guidance below are obsolete. Current authentication uses username/password, mandatory initial password change and HttpOnly refresh cookies. Do not implement the historical auth design below. Production readiness remains BLOCKED; see STEP6_READINESS_REPORT.md.

Generated for the Angular frontend from the current backend source code.

- Backend project reviewed: `C:\Users\PC\Desktop\Zytonaa.Backend\src\Zytonaa.Api`
- Frontend local API base URL: `http://localhost:5123`
- API prefix: `/api`
- Total route+method entries documented: `66`
- Usable frontend endpoints: `64`
- Disabled legacy login endpoints: `2`

## Frontend Integration Rules

### Base URL

Use environment configuration:

```ts
apiUrl: 'http://localhost:5123/api'
```

For uploaded files returned as relative URLs like `/uploads/images/2026/05/file.webp`,
render them using the backend origin:

```ts
assetUrl = backendOrigin + relativeUrl
// example: http://localhost:5123/uploads/images/2026/05/file.webp
```

### Auth

Admin endpoints require:

```http
Authorization: Bearer <accessToken>
```

Access token is returned from:

```http
POST /api/auth/verify-otp
POST /api/auth/refresh-token
```

### Permissions In Token

The JWT contains these permission claims:

```txt
dashboard:read
content:write
translations:manage
messages:manage
users:manage
audit:read
```

Frontend route/sidebar guards should use these permissions.

### Success Response Shape

Most success responses are returned as raw DTOs, arrays, `PagedResult<T>`, or `204 No Content`.
They are not wrapped in `{ success, data, message }`.

### Error Response Shape

Unhandled backend exceptions are wrapped like this:

```json
{
  "success": false,
  "data": null,
  "message": "Error message",
  "errors": null
}
```

Some controller-level `BadRequest(...)` responses return plain string or `{ "message": "..." }`.
Frontend error handling should support both shapes.

### Pagination Shape

Paged endpoints return:

```ts
interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
}
```

Backend clamps `pageSize` from `1` to `200`.

### Language

Public content supports:

```txt
lang=ar
lang=en
```

If `lang` is not sent, most public endpoints default to Arabic.

### Upload Rules

Image uploads:

- Supported extensions: `.jpg`, `.jpeg`, `.png`, `.webp`
- Supported MIME types: `image/jpeg`, `image/png`, `image/webp`
- Max size: `5MB`
- Max dimensions: `4096x4096`

PDF uploads:

- Supported extension: `.pdf`
- Supported MIME type: `application/pdf`
- Max size: `20MB`

Backend validates extension, MIME type, and file signature.

---

## Endpoint Matrix

### Public Website

| Method | Endpoint | Auth | Frontend Use |
| --- | --- | --- | --- |
| GET | `/api/categories` | No | Public categories listing |
| GET | `/api/categories/{id}` | No | Category details |
| GET | `/api/products` | No | Public products listing |
| GET | `/api/products/{id}` | No | Product details |
| GET | `/api/news` | No | Public news listing |
| GET | `/api/news/{id}` | No | News details |
| GET | `/api/pdfs` | No | Public PDF/files listing |
| GET | `/api/pdfs/{id}` | No | PDF details |
| GET | `/api/main-info` | No | Public company info |
| GET | `/api/Main` | No | Legacy company info, avoid for new code |
| GET | `/api/live-edits` | No | Runtime editable page content |
| GET | `/api/translations` | No | Runtime translations |
| POST | `/api/contact-messages` | No | Contact form submit |

### Auth

| Method | Endpoint | Auth | Frontend Use |
| --- | --- | --- | --- |
| POST | `/api/auth/request-otp` | No | Send OTP to allowed admin email |
| POST | `/api/auth/verify-otp` | No | Verify OTP and receive tokens |
| POST | `/api/auth/refresh-token` | No | Rotate refresh token and receive new access token |
| GET | `/api/auth/me` | Bearer + AdminOnly | Current admin profile |
| POST | `/api/auth/logout` | No | Revoke refresh token |
| POST | `/api/auth/Auth/Login` | No | Disabled legacy login, do not use |
| POST | `/api/Auth/Login` | No | Disabled legacy login, do not use |

### Admin Content

| Method | Endpoint | Permission | Frontend Use |
| --- | --- | --- | --- |
| GET | `/api/admin/categories` | `content:write` | Admin categories list |
| GET | `/api/admin/categories/{id}` | `content:write` | Admin category details |
| POST | `/api/admin/categories` | `content:write` | Create category |
| PUT | `/api/admin/categories/{id}` | `content:write` | Update category |
| DELETE | `/api/admin/categories/{id}` | `content:write` | Delete category |
| GET | `/api/admin/products` | `content:write` | Admin products list |
| GET | `/api/admin/products/{id}` | `content:write` | Admin product details |
| POST | `/api/admin/products` | `content:write` | Create product |
| PUT | `/api/admin/products/{id}` | `content:write` | Update product |
| DELETE | `/api/admin/products/{id}` | `content:write` | Delete product |
| GET | `/api/admin/news` | `content:write` | Admin news list |
| GET | `/api/admin/news/{id}` | `content:write` | Admin news details |
| POST | `/api/admin/news` | `content:write` | Create news |
| PUT | `/api/admin/news/{id}` | `content:write` | Update news |
| DELETE | `/api/admin/news/{id}` | `content:write` | Delete news |
| GET | `/api/admin/pdfs` | `content:write` | Admin PDF list |
| GET | `/api/admin/pdfs/{id}` | `content:write` | Admin PDF details |
| POST | `/api/admin/pdfs` | `content:write` | Create PDF record and upload file |
| PUT | `/api/admin/pdfs/{id}` | `content:write` | Update PDF |
| DELETE | `/api/admin/pdfs/{id}` | `content:write` | Delete PDF record |

### Admin Management

| Method | Endpoint | Permission | Frontend Use |
| --- | --- | --- | --- |
| GET | `/api/admin/live-edits` | `content:write` | Admin live-edit list |
| GET | `/api/admin/live-edits/{id}` | `content:write` | Live-edit details |
| POST | `/api/admin/live-edits` | `content:write` | Create live edit |
| PUT | `/api/admin/live-edits/{id}` | `content:write` | Update live edit |
| DELETE | `/api/admin/live-edits/{id}` | `content:write` | Delete live edit |
| DELETE | `/api/admin/live-edits/by-route` | `content:write` | Delete all live edits for one route |
| GET | `/api/admin/translations` | `translations:manage` | Admin translations list |
| GET | `/api/admin/translations/{id}` | `translations:manage` | Translation details |
| POST | `/api/admin/translations` | `translations:manage` | Create translation |
| PUT | `/api/admin/translations/{id}` | `translations:manage` | Update translation |
| DELETE | `/api/admin/translations/{id}` | `translations:manage` | Delete translation |
| GET | `/api/admin/contact-messages` | `messages:manage` | Admin messages list |
| GET | `/api/admin/contact-messages/{id}` | `messages:manage` | Message details |
| PUT | `/api/admin/contact-messages/{id}/status` | `messages:manage` | Update message status |
| DELETE | `/api/admin/contact-messages/{id}` | `messages:manage` | Delete message |
| POST | `/api/admin/media` | `content:write` | Upload media from admin UI |
| GET | `/api/admin/main-info` | `content:write` | Admin company info |
| PUT | `/api/admin/main-info` | `content:write` | Update company info |
| GET | `/api/admin/dashboard/overview` | `dashboard:read` | Preferred dashboard overview |
| GET | `/api/dashboard/overview` | `dashboard:read` | Dashboard alias, avoid for new code |
| GET | `/api/admin/audit-logs` | `audit:read` | Admin audit logs list |

### Admin Users

| Method | Endpoint | Permission | Frontend Use |
| --- | --- | --- | --- |
| GET | `/api/admin/users` | `users:manage` | Admin users list |
| GET | `/api/admin/users/{id}` | `users:manage` | Admin user details |
| POST | `/api/admin/users` | `users:manage` | Create admin user |
| PUT | `/api/admin/users/{id}` | `users:manage` | Update admin user |
| DELETE | `/api/admin/users/{id}` | `users:manage` | Delete admin user |

---

## Public Endpoints

### GET `/api/categories`

Returns public categories.

Query:

```txt
lang?: string = ar
activeOnly?: boolean = true
paged?: boolean = false
page?: number = 1
pageSize?: number = 50
```

Response if `paged=false`:

```ts
CategoryPublicDto[]
```

Response if `paged=true`:

```ts
PagedResult<CategoryPublicDto>
```

DTO:

```ts
interface CategoryPublicDto {
  id: string;
  name: string;
  img?: string | null;
  imageUrl?: string | null;
  size: string;
}
```

Frontend note:

- Use in home/categories/products filter UI.
- If data grows, prefer `paged=true`.

### GET `/api/categories/{id}`

Query:

```txt
lang?: string = ar
```

Response:

```ts
CategoryPublicDto
```

### GET `/api/products`

Returns public products.

Query:

```txt
lang?: string = ar
activeOnly?: boolean = true
paged?: boolean = false
page?: number = 1
pageSize?: number = 50
```

Response:

```ts
ProductPublicDto[] | PagedResult<ProductPublicDto>
```

DTO:

```ts
interface ProductPublicDto {
  id: string;
  name: string;
  desc: string;
  img?: string | null;
}
```

Frontend note:

- Current backend does not expose `categoryId` in the public product DTO.
- Current backend does not support `categoryId` filtering on `/api/products`.

### GET `/api/products/{id}`

Query:

```txt
lang?: string = ar
```

Response:

```ts
ProductPublicDto
```

### GET `/api/news`

Query:

```txt
lang?: string = ar
publishedOnly?: boolean = true
paged?: boolean = false
page?: number = 1
pageSize?: number = 50
```

Response:

```ts
NewsPublicDto[] | PagedResult<NewsPublicDto>
```

DTO:

```ts
interface NewsPublicDto {
  id: string;
  title: string;
  content: string;
  image?: string | null;
  publishDate: string;
  author?: string | null;
}
```

### GET `/api/news/{id}`

Query:

```txt
lang?: string = ar
```

Response:

```ts
NewsPublicDto
```

### GET `/api/pdfs`

Query:

```txt
lang?: string = ar
activeOnly?: boolean = true
paged?: boolean = false
page?: number = 1
pageSize?: number = 50
```

Response:

```ts
PdfPublicDto[] | PagedResult<PdfPublicDto>
```

DTO:

```ts
interface PdfPublicDto {
  id: string;
  name: string;
  path: string;
  uploadDate: string;
}
```

Frontend note:

- `path` is the file URL, usually `/uploads/pdfs/...`.

### GET `/api/pdfs/{id}`

Query:

```txt
lang?: string = ar
```

Response:

```ts
PdfPublicDto
```

### GET `/api/main-info`

Query:

```txt
lang?: string = ar
```

Response:

```ts
interface MainInfoPublicDto {
  id: string;
  companyName: string;
  whoWeAre?: string | null;
  purpose?: string | null;
  logoUrl?: string | null;
  email?: string | null;
  whatsAppPhone?: string | null;
  facebookUrl?: string | null;
  linkedInUrl?: string | null;
  mapUrl?: string | null;
  addresses: unknown[];
  phones: unknown[];
}
```

Frontend note:

- Use this endpoint for footer, contact page, WhatsApp button, social links, and public company data.

### GET `/api/Main`

Legacy endpoint.

Query:

```txt
lang?: string = ar
```

Response:

```ts
MainInfo entity shape
```

Frontend note:

- Avoid in new frontend code.
- Use `/api/main-info` instead.

### GET `/api/live-edits`

Query:

```txt
route: string
lang?: string = ar
```

Response:

```ts
LiveEditDto[]
```

DTO:

```ts
interface LiveEditDto {
  id: string;
  route: string;
  selector: string;
  type: 'text' | 'image' | string;
  label: string;
  value: string;
  language: string;
  isActive: boolean;
  createdAtUtc: string;
  updatedAtUtc?: string | null;
}
```

Frontend note:

- Required query `route`.
- Returns active edits for matching route and language, including `language=all`.

### GET `/api/translations`

Query:

```txt
section?: string
lang?: string = ar
```

Response:

```ts
TranslationPublicDto[]
```

DTO:

```ts
interface TranslationPublicDto {
  key: string;
  section: string;
  value: string;
}
```

Frontend note:

- Use this to replace or hydrate frontend static dictionary.
- Keep frontend fallback dictionary in case API fails.

### POST `/api/contact-messages`

Creates a public contact message.

Body:

```ts
interface ContactMessageRequest {
  name: string;
  email?: string | null;
  phone?: string | null;
  subject?: string | null;
  message: string;
}
```

Response:

```ts
ContactMessageDto
```

Validation:

- `name` is required.
- `message` is required.

---

## Auth Endpoints

### POST `/api/auth/request-otp`

Sends OTP to the configured admin email.

Body:

```ts
interface RequestOtpRequest {
  email: string;
}
```

Response:

```ts
interface RequestOtpResponse {
  sent: boolean;
  expiresInSeconds: number;
}
```

Frontend handling:

- `200`: show OTP input.
- `401`: email is not allowed or admin disabled.
- `400`: email missing or SMTP configuration issue.
- `429`: too many OTP requests.

### POST `/api/auth/verify-otp`

Verifies OTP and returns auth tokens.

Body:

```ts
interface VerifyOtpRequest {
  email: string;
  code: string;
}
```

Response:

```ts
interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresInSeconds: number;
  user: AuthUserDto;
}

interface AuthUserDto {
  id: string;
  email: string;
  displayName: string;
  roleName: string;
  permissions: string[];
}
```

Frontend handling:

- Store `accessToken` and `refreshToken`.
- Build admin guards/sidebar from `user.permissions`.

### POST `/api/auth/refresh-token`

Rotates refresh token and returns new tokens.

Body:

```ts
interface RefreshTokenRequest {
  refreshToken: string;
}
```

Response:

```ts
AuthResponse
```

Frontend handling:

- On success, replace old refresh token with the returned one.
- On `401`, logout locally.

### GET `/api/auth/me`

Requires:

```txt
Authorization: Bearer <accessToken>
Policy: AdminOnly
```

Response:

```ts
AuthUserDto
```

Frontend handling:

- Use on app boot/admin refresh to restore profile and permissions.

### POST `/api/auth/logout`

Body:

```ts
interface LogoutRequest {
  refreshToken: string;
}
```

Response:

```txt
204 No Content
```

Frontend handling:

- Always clear local auth state after calling this endpoint.

### POST `/api/auth/Auth/Login`

Disabled legacy endpoint.

Response:

```json
{
  "message": "Password login is disabled. Use /api/auth/request-otp and /api/auth/verify-otp."
}
```

Frontend handling:

- Do not use.

### POST `/api/Auth/Login`

Disabled legacy endpoint.

Response:

```json
{
  "message": "Password login is disabled. Use /api/auth/request-otp and /api/auth/verify-otp."
}
```

Frontend handling:

- Do not use.

---

## Admin Content Endpoints

All endpoints in this section require:

```txt
Authorization: Bearer <accessToken>
Permission: content:write
```

### Admin Category DTOs

```ts
interface CategoryAdminDto {
  id: string;
  nameAr: string;
  nameEn?: string | null;
  size: string;
  imageUrl?: string | null;
  displayOrder: number;
  isActive: boolean;
  createdAtUtc: string;
  updatedAtUtc?: string | null;
}

interface CategoryForm {
  name?: string;
  nameAr?: string;
  nameEn?: string;
  size?: string;
  imageUrl?: string;
  displayOrder?: number;
  isActive?: boolean;
  image?: File;
}
```

### GET `/api/admin/categories`

Query:

```txt
page?: number = 1
pageSize?: number = 50
search?: string
```

Response:

```ts
PagedResult<CategoryAdminDto>
```

### GET `/api/admin/categories/{id}`

Response:

```ts
CategoryAdminDto
```

### POST `/api/admin/categories`

Content type:

```txt
multipart/form-data
```

Body:

```ts
CategoryForm
```

Required:

- `nameAr` or legacy `name`

Response:

```ts
CategoryAdminDto
```

### PUT `/api/admin/categories/{id}`

Content type:

```txt
multipart/form-data
```

Body:

```ts
CategoryForm
```

Response:

```ts
CategoryAdminDto
```

### DELETE `/api/admin/categories/{id}`

Response:

```txt
204 No Content
```

### Admin Product DTOs

```ts
interface ProductAdminDto {
  id: string;
  categoryId?: string | null;
  nameAr: string;
  nameEn?: string | null;
  descriptionAr: string;
  descriptionEn?: string | null;
  imageUrl?: string | null;
  displayOrder: number;
  isActive: boolean;
  createdAtUtc: string;
  updatedAtUtc?: string | null;
}

interface ProductForm {
  categoryId?: string;
  name?: string;
  nameAr?: string;
  nameEn?: string;
  description?: string;
  descriptionAr?: string;
  descriptionEn?: string;
  imageUrl?: string;
  displayOrder?: number;
  isActive?: boolean;
  image?: File;
}
```

### GET `/api/admin/products`

Query:

```txt
page?: number = 1
pageSize?: number = 50
search?: string
```

Response:

```ts
PagedResult<ProductAdminDto>
```

### GET `/api/admin/products/{id}`

Response:

```ts
ProductAdminDto
```

### POST `/api/admin/products`

Content type:

```txt
multipart/form-data
```

Required:

- `nameAr` or legacy `name`
- `descriptionAr` or legacy `description`

Response:

```ts
ProductAdminDto
```

### PUT `/api/admin/products/{id}`

Content type:

```txt
multipart/form-data
```

Response:

```ts
ProductAdminDto
```

### DELETE `/api/admin/products/{id}`

Response:

```txt
204 No Content
```

### Admin News DTOs

```ts
interface NewsAdminDto {
  id: string;
  titleAr: string;
  titleEn?: string | null;
  contentAr: string;
  contentEn?: string | null;
  imageUrl?: string | null;
  author?: string | null;
  publishDateUtc: string;
  isPublished: boolean;
  createdAtUtc: string;
  updatedAtUtc?: string | null;
}

interface NewsForm {
  title?: string;
  titleAr?: string;
  titleEn?: string;
  content?: string;
  contentAr?: string;
  contentEn?: string;
  author?: string;
  publishDateUtc?: string;
  isPublished?: boolean;
  imageUrl?: string;
  image?: File;
}
```

### GET `/api/admin/news`

Query:

```txt
page?: number = 1
pageSize?: number = 50
search?: string
```

Response:

```ts
PagedResult<NewsAdminDto>
```

### GET `/api/admin/news/{id}`

Response:

```ts
NewsAdminDto
```

### POST `/api/admin/news`

Content type:

```txt
multipart/form-data
```

Required:

- `titleAr` or legacy `title`
- `contentAr` or legacy `content`

Response:

```ts
NewsAdminDto
```

### PUT `/api/admin/news/{id}`

Content type:

```txt
multipart/form-data
```

Response:

```ts
NewsAdminDto
```

### DELETE `/api/admin/news/{id}`

Response:

```txt
204 No Content
```

### Admin PDF DTOs

```ts
interface PdfAdminDto {
  id: string;
  nameAr: string;
  nameEn?: string | null;
  fileUrl: string;
  originalFileName: string;
  mimeType: string;
  sizeBytes: number;
  displayOrder: number;
  isActive: boolean;
  uploadedAtUtc: string;
}

interface PdfForm {
  name?: string;
  nameAr?: string;
  nameEn?: string;
  displayOrder?: number;
  isActive?: boolean;
  file?: File;
}
```

### GET `/api/admin/pdfs`

Query:

```txt
page?: number = 1
pageSize?: number = 50
search?: string
```

Response:

```ts
PagedResult<PdfAdminDto>
```

### GET `/api/admin/pdfs/{id}`

Response:

```ts
PdfAdminDto
```

### POST `/api/admin/pdfs`

Content type:

```txt
multipart/form-data
```

Required:

- `nameAr` or legacy `name`
- `file`

Response:

```ts
PdfAdminDto
```

### PUT `/api/admin/pdfs/{id}`

Content type:

```txt
multipart/form-data
```

Response:

```ts
PdfAdminDto
```

### DELETE `/api/admin/pdfs/{id}`

Response:

```txt
204 No Content
```

Frontend note:

- This deletes the database record.
- Do not assume the physical uploaded file is removed from disk.

---

## Admin Live Edits

Requires:

```txt
Authorization: Bearer <accessToken>
Permission: content:write
```

DTO:

```ts
interface LiveEditRequest {
  route: string;
  selector: string;
  type: 'text' | 'image';
  label: string;
  value: string;
  language?: string | null;
  isActive?: boolean | null;
}
```

Allowed routes:

```txt
/
/about
/products
/news
/contact
```

Allowed types:

```txt
text
image
```

### GET `/api/admin/live-edits`

Query:

```txt
route?: string
```

Response:

```ts
LiveEditDto[]
```

### GET `/api/admin/live-edits/{id}`

Response:

```ts
LiveEditDto
```

### POST `/api/admin/live-edits`

Body:

```ts
LiveEditRequest
```

Response:

```ts
LiveEditDto
```

### PUT `/api/admin/live-edits/{id}`

Body:

```ts
LiveEditRequest
```

Response:

```ts
LiveEditDto
```

### DELETE `/api/admin/live-edits/{id}`

Response:

```txt
204 No Content
```

### DELETE `/api/admin/live-edits/by-route`

Query:

```txt
route: string
```

Response:

```txt
204 No Content
```

---

## Admin Translations

Requires:

```txt
Authorization: Bearer <accessToken>
Permission: translations:manage
```

DTO:

```ts
interface TranslationDto {
  id: string;
  key: string;
  section: string;
  ar: string;
  en?: string | null;
  updatedAtUtc?: string | null;
}

interface TranslationRequest {
  key: string;
  section: string;
  ar: string;
  en?: string | null;
}
```

### GET `/api/admin/translations`

Query:

```txt
page?: number = 1
pageSize?: number = 100
section?: string
```

Response:

```ts
PagedResult<TranslationDto>
```

### GET `/api/admin/translations/{id}`

Response:

```ts
TranslationDto
```

### POST `/api/admin/translations`

Body:

```ts
TranslationRequest
```

Response:

```ts
TranslationDto
```

### PUT `/api/admin/translations/{id}`

Body:

```ts
TranslationRequest
```

Response:

```ts
TranslationDto
```

### DELETE `/api/admin/translations/{id}`

Response:

```txt
204 No Content
```

---

## Admin Contact Messages

Requires:

```txt
Authorization: Bearer <accessToken>
Permission: messages:manage
```

DTO:

```ts
interface ContactMessageDto {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  subject?: string | null;
  message: string;
  source: string;
  status: 'New' | 'Read' | 'Replied' | 'Archived' | string;
  createdAtUtc: string;
  readAtUtc?: string | null;
}

interface ContactStatusRequest {
  status: 'New' | 'Read' | 'Replied' | 'Archived';
}
```

### GET `/api/admin/contact-messages`

Query:

```txt
page?: number = 1
pageSize?: number = 50
status?: New | Read | Replied | Archived
```

Response:

```ts
PagedResult<ContactMessageDto>
```

### GET `/api/admin/contact-messages/{id}`

Response:

```ts
ContactMessageDto
```

### PUT `/api/admin/contact-messages/{id}/status`

Body:

```ts
ContactStatusRequest
```

Response:

```ts
ContactMessageDto
```

### DELETE `/api/admin/contact-messages/{id}`

Response:

```txt
204 No Content
```

---

## Admin Media

Requires:

```txt
Authorization: Bearer <accessToken>
Permission: content:write
```

### POST `/api/admin/media`

Content type:

```txt
multipart/form-data
```

Body:

```ts
interface MediaUploadForm {
  file: File;
  kind?: 'Image' | 'Logo' | 'Pdf' | string;
}
```

Response:

```ts
interface MediaFileDto {
  id: string;
  url: string;
  originalFileName: string;
  mimeType: string;
  sizeBytes: number;
  kind: string;
}
```

Frontend note:

- Use `kind=Pdf` only for PDFs.
- Images and logos are saved under `/uploads/images/...`.
- PDFs are saved under `/uploads/pdfs/...`.

---

## Admin Main Info

Requires:

```txt
Authorization: Bearer <accessToken>
Permission: content:write
```

DTO:

```ts
interface MainInfoAddressDto {
  id?: string | null;
  line1Ar: string;
  line1En?: string | null;
  line2Ar?: string | null;
  line2En?: string | null;
  cityAr?: string | null;
  cityEn?: string | null;
  stateAr?: string | null;
  stateEn?: string | null;
  isPrimary: boolean;
  displayOrder: number;
}

interface MainInfoPhoneDto {
  id?: string | null;
  number: string;
  labelAr?: string | null;
  labelEn?: string | null;
  isPrimary: boolean;
  displayOrder: number;
}

interface MainInfoAdminDto {
  id: string;
  companyNameAr: string;
  companyNameEn?: string | null;
  whoWeAreAr?: string | null;
  whoWeAreEn?: string | null;
  purposeAr?: string | null;
  purposeEn?: string | null;
  logoUrl?: string | null;
  email?: string | null;
  whatsAppPhone?: string | null;
  facebookUrl?: string | null;
  linkedInUrl?: string | null;
  mapUrl?: string | null;
  addresses: MainInfoAddressDto[];
  phones: MainInfoPhoneDto[];
}
```

### GET `/api/admin/main-info`

Response:

```ts
MainInfoAdminDto
```

### PUT `/api/admin/main-info`

Content type:

```txt
multipart/form-data
```

Body:

```ts
interface MainInfoForm {
  companyNameAr?: string;
  companyNameEn?: string;
  whoWeAreAr?: string;
  whoWeAreEn?: string;
  purposeAr?: string;
  purposeEn?: string;
  logoUrl?: string;
  email?: string;
  whatsAppPhone?: string;
  facebookUrl?: string;
  linkedInUrl?: string;
  mapUrl?: string;
  addressesJson?: string; // JSON array of MainInfoAddressDto
  phonesJson?: string; // JSON array of MainInfoPhoneDto
  logo?: File;
}
```

Response:

```ts
MainInfoAdminDto
```

Frontend note:

- Send `addressesJson` and `phonesJson` as JSON strings in `FormData`.
- When these fields are sent, backend replaces existing addresses/phones.

---

## Dashboard

Requires:

```txt
Authorization: Bearer <accessToken>
Permission: dashboard:read
```

### GET `/api/admin/dashboard/overview`

Preferred endpoint for frontend.

Response:

```ts
interface DashboardOverviewDto {
  categoriesCount: number;
  productsCount: number;
  newsCount: number;
  pdfsCount: number;
  contactMessagesCount: number;
  newContactMessagesCount: number;
  liveEditsCount: number;
  translationsCount: number;
  generatedAtUtc: string;
}
```

### GET `/api/dashboard/overview`

Alias for the same dashboard response.

Frontend note:

- Avoid for new code.
- Use `/api/admin/dashboard/overview`.

---

## Admin Users

Requires:

```txt
Authorization: Bearer <accessToken>
Permission: users:manage
```

DTO:

```ts
interface AdminUserManagementDto {
  id: string;
  email: string;
  displayName: string;
  roleName: string;
  isActive: boolean;
  createdAtUtc: string;
  updatedAtUtc?: string | null;
  lastLoginAtUtc?: string | null;
}

interface AdminUserUpsertRequest {
  email: string;
  displayName: string;
  isActive: boolean;
}
```

### GET `/api/admin/users`

Response:

```ts
AdminUserManagementDto[]
```

### GET `/api/admin/users/{id}`

Response:

```ts
AdminUserManagementDto
```

### POST `/api/admin/users`

Body:

```ts
AdminUserUpsertRequest
```

Response:

```ts
AdminUserManagementDto
```

Validation:

- Email must be in backend `Admin:AllowedEmails`.
- Duplicate email returns `400`.

### PUT `/api/admin/users/{id}`

Body:

```ts
AdminUserUpsertRequest
```

Response:

```ts
AdminUserManagementDto
```

### DELETE `/api/admin/users/{id}`

Response:

```txt
204 No Content
```

Validation:

- Current logged-in admin cannot delete themselves.
- At least one active admin must remain.

---

## Audit Logs

Requires:

```txt
Authorization: Bearer <accessToken>
Permission: audit:read
```

DTO:

```ts
interface AuditLogDto {
  id: string;
  adminUserId?: string | null;
  action: string;
  entityName?: string | null;
  entityId?: string | null;
  detailsJson?: string | null;
  createdAtUtc: string;
  ipAddress?: string | null;
}
```

### GET `/api/admin/audit-logs`

Query:

```txt
page?: number = 1
pageSize?: number = 50
action?: string
entityName?: string
adminUserId?: string
```

Response:

```ts
PagedResult<AuditLogDto>
```

Frontend note:

- `action` is stored like `POST /api/admin/categories`, not as `Create`.
- `action` filter uses substring matching.
- `entityName` filter uses exact matching.

---

## Static Files

Uploaded files are not controller endpoints, but frontend must support them.

URL examples:

```txt
GET /uploads/images/2026/05/{fileName}.webp
GET /uploads/pdfs/2026/05/{fileName}.pdf
```

Frontend note:

- Backend returns relative URLs.
- Prefix them with backend origin.
- Static files include `X-Content-Type-Options: nosniff`.

---

## Recommended Frontend Jira Tasks

### Epic: API Foundation

- Create shared `ApiService` or endpoint constants using `environment.apiUrl`.
- Add auth interceptor for `Authorization: Bearer <accessToken>`.
- Add refresh-token flow on `401`.
- Add shared error parser supporting wrapped and plain backend errors.
- Add `PagedResult<T>` model.
- Add asset URL helper for `/uploads/...`.

### Epic: Public Website API Integration

- Replace static categories/products/news/pdfs with public API endpoints.
- Use `lang` from `LanguageService`.
- Add pagination support where lists can grow.
- Wire contact form to `POST /api/contact-messages`.
- Load main info from `GET /api/main-info`.
- Load translations from `GET /api/translations` with fallback dictionary.
- Load live edits from `GET /api/live-edits?route=...`.

### Epic: Admin Auth

- Use OTP-only login flow.
- Remove or ignore password-login UI.
- Store `accessToken`, `refreshToken`, `AuthUserDto`.
- Implement `/api/auth/me` restore.
- Implement logout with `/api/auth/logout`.

### Epic: Admin Permissions

- Build frontend permission constants:
  - `dashboard:read`
  - `content:write`
  - `translations:manage`
  - `messages:manage`
  - `users:manage`
  - `audit:read`
- Protect admin routes by permission.
- Hide sidebar links if user does not have permission.

### Epic: Admin Content Management

- Integrate admin categories CRUD.
- Integrate admin products CRUD.
- Integrate admin news CRUD.
- Integrate admin PDFs CRUD.
- Use `FormData` for all create/update endpoints with files.
- Preview uploaded/returned images and PDFs.

### Epic: Admin Operations

- Integrate dashboard overview.
- Integrate contact messages list/status/delete.
- Integrate translations CRUD.
- Integrate live edits CRUD.
- Integrate main info editor.
- Integrate admin users management.
- Integrate audit logs page.

---

## Known Backend Limitations For Frontend Awareness

- Public products do not include `categoryId`.
- Public products do not support `categoryId` query filtering.
- Legacy `/api/Main` exists but should not be used by new frontend code.
- Legacy password login endpoints exist but are disabled.
- Physical uploaded files may remain on disk after deleting DB records.
- No newsletter endpoint exists.
- No weather endpoint exists.
- No role/permission management endpoint exists; permissions are hardcoded in token.
- No health-check endpoint exists.
