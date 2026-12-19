export interface Category {
  id?: any;
  name: string;
  img?: string;
  imageUrl?: string;
  size: string;
  displayOrder?: number;
  isActive?: boolean;
  nameAr?: string;
  nameEn?: string | null;
  createdAtUtc?: string;
  updatedAtUtc?: string | null;
}

export interface Product {
  id: any;
  name: string;
  desc: string;
  img: string;
  categoryId?: string | null;
  nameAr?: string;
  nameEn?: string | null;
  descriptionAr?: string;
  descriptionEn?: string | null;
  imageUrl?: string | null;
  displayOrder?: number;
  isActive?: boolean;
  createdAtUtc?: string;
  updatedAtUtc?: string | null;
}

export interface NewsArticle {
  id?: string;
  title: string;
  content: string;
  image: string;
  publishDate: Date | string;
  author?: string;
  titleAr?: string;
  titleEn?: string | null;
  contentAr?: string;
  contentEn?: string | null;
  imageUrl?: string | null;
  publishDateUtc?: string;
  isPublished?: boolean;
  createdAtUtc?: string;
  updatedAtUtc?: string | null;
}

export interface PdfFile {
  id?: string;
  name: string;
  path: string;
  uploadDate?: Date | string;
  nameAr?: string;
  nameEn?: string | null;
  fileUrl?: string;
  originalFileName?: string;
  mimeType?: string;
  sizeBytes?: number;
  displayOrder?: number;
  isActive?: boolean;
  uploadedAtUtc?: string;
}

export interface AdminUser {
  username: string;
  password: string;
}

export interface AddressDto {
  line1: string;
  line2?: string;
  city: string;
  state: string;
  isPrimary: boolean;
}

export interface PhoneDto {
  number: string;
  isPrimary: boolean;
}

export interface MainInfo {
  name: string;
  whoWeAre: string;
  purpose: string;
  logo?: File;
  addresses: AddressDto[];
  phones: PhoneDto[];
}

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
}

export interface CategoryAdminDto {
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

export interface ProductAdminDto {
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

export interface NewsAdminDto {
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

export interface PdfAdminDto {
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

export interface MainInfoAddressDto {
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

export interface MainInfoPhoneDto {
  id?: string | null;
  number: string;
  labelAr?: string | null;
  labelEn?: string | null;
  isPrimary: boolean;
  displayOrder: number;
}

export interface MainInfoAdminDto {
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
  instagramUrl?: string | null;
  linkedInUrl?: string | null;
  mapUrl?: string | null;
  addresses: MainInfoAddressDto[];
  phones: MainInfoPhoneDto[];
}

export interface MainInfoPublicDto {
  id: string;
  companyName: string;
  whoWeAre?: string | null;
  purpose?: string | null;
  logoUrl?: string | null;
  email?: string | null;
  whatsAppPhone?: string | null;
  facebookUrl?: string | null;
  instagramUrl?: string | null;
  linkedInUrl?: string | null;
  mapUrl?: string | null;
  addresses: Array<{
    line1?: string | null;
    line2?: string | null;
    city?: string | null;
    state?: string | null;
    isPrimary?: boolean;
    displayOrder?: number;
  }>;
  phones: Array<{
    number?: string | null;
    label?: string | null;
    isPrimary?: boolean;
    displayOrder?: number;
  }>;
}

export interface MainInfoUpdatePayload {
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
  instagramUrl?: string | null;
  linkedInUrl?: string | null;
  mapUrl?: string | null;
  logo?: File | null;
  addresses: MainInfoAddressDto[];
  phones: MainInfoPhoneDto[];
}

export interface TranslationDto {
  id: string;
  key: string;
  section: string;
  ar: string;
  en?: string | null;
  updatedAtUtc?: string | null;
}

export interface TranslationRequest {
  key: string;
  section: string;
  ar: string;
  en?: string | null;
}

export interface TranslationPublicDto {
  key: string;
  section: string;
  value: string;
}

export type ContactMessageStatus = 'New' | 'Read' | 'Replied' | 'Archived';

export interface ContactMessageDto {
  id: string;
  name: string;
  email?: string | null;
  phone?: string | null;
  subject?: string | null;
  message: string;
  source: string;
  status: ContactMessageStatus;
  createdAtUtc: string;
  readAtUtc?: string | null;
}

export interface AuditLogDto {
  id: string;
  adminUserId?: string | null;
  action: string;
  entityName?: string | null;
  entityId?: string | null;
  detailsJson?: string | null;
  createdAtUtc: string;
  ipAddress?: string | null;
}

export interface MediaFileDto {
  id: string;
  url: string;
  originalFileName: string;
  mimeType: string;
  sizeBytes: number;
  kind: string;
}

export interface DashboardOverviewDto {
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

export interface AdminUserManagementDto {
  isPrimary?: boolean;
  version: string;
  id: string;
  email: string;
  username: string | null;
  displayName: string;
  roleName: string;
  isActive: boolean;
  createdAtUtc: string;
  updatedAtUtc?: string | null;
  lastLoginAtUtc?: string | null;
}

export interface AdminUserUpsertRequest {
  email: string;
  displayName: string;
  isActive: boolean;
  temporaryPassword?: string;
  username?: string;
}
