import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormArray,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MainInfoService } from '../../../shared/services/main-info/main-info.service';
import {
  MainInfoAddressDto,
  MainInfoAdminDto,
  MainInfoPhoneDto,
  MainInfoUpdatePayload,
} from '../../../shared/models/admin/admin.models';
import { toBackendAssetUrl } from '../../../shared/utils/api-url';
import { LanguageService } from '../../../shared/services/language/language.service';
import { TranslatePipe } from '../../../shared/pipes/translate.pipe';
import { isAllowedImageFile } from '../../../shared/utils/file-validation';
import { logError } from '../../../shared/utils/logger';

@Component({
  selector: 'app-admin-info',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslatePipe],
  templateUrl: './admin-info.component.html',
  styleUrls: ['./admin-info.component.css'],
})
export class AdminInfoComponent implements OnInit {
  infoForm!: FormGroup;
  selectedLogo: File | null = null;
  selectedLogoPreview = '';
  isLoading = false;
  isSaving = false;
  submitSuccess = false;
  submitError = '';

  constructor(
    private fb: FormBuilder,
    private mainInfoService: MainInfoService,
    private languageService: LanguageService
  ) {}

  t(key: string): string {
    return this.languageService.t(key);
  }

  ngOnInit(): void {
    this.initForm();
    this.loadInfo();
  }

  get addresses(): FormArray {
    return this.infoForm.get('addresses') as FormArray;
  }

  get phones(): FormArray {
    return this.infoForm.get('phones') as FormArray;
  }

  initForm(): void {
    this.infoForm = this.fb.group({
      companyNameAr: ['', Validators.required],
      companyNameEn: [''],
      whoWeAreAr: [''],
      whoWeAreEn: [''],
      purposeAr: [''],
      purposeEn: [''],
      logoUrl: [''],
      email: ['', Validators.email],
      whatsAppPhone: [''],
      facebookUrl: [''],
      instagramUrl: [''],
      linkedInUrl: [''],
      mapUrl: [''],
      addresses: this.fb.array([]),
      phones: this.fb.array([]),
    });
  }

  loadInfo(): void {
    this.isLoading = true;
    this.submitError = '';

    this.mainInfoService.getInfo().subscribe({
      next: (info) => {
        if (info) {
          this.patchForm(info);
        } else {
          this.addAddress();
          this.addPhone();
        }
        this.isLoading = false;
      },
      error: (err) => {
        logError('Could not load main info', err);
        this.submitError = this.t('adminCouldNotLoadCompany');
        this.isLoading = false;
      },
    });
  }

  patchForm(info: MainInfoAdminDto): void {
    this.infoForm.patchValue({
      companyNameAr: info.companyNameAr || '',
      companyNameEn: info.companyNameEn || '',
      whoWeAreAr: info.whoWeAreAr || '',
      whoWeAreEn: info.whoWeAreEn || '',
      purposeAr: info.purposeAr || '',
      purposeEn: info.purposeEn || '',
      logoUrl: info.logoUrl || '',
      email: info.email || '',
      whatsAppPhone: info.whatsAppPhone || '',
      facebookUrl: info.facebookUrl || '',
      instagramUrl: info.instagramUrl || '',
      linkedInUrl: info.linkedInUrl || '',
      mapUrl: info.mapUrl || '',
    });

    this.selectedLogoPreview = toBackendAssetUrl(info.logoUrl || '');
    this.addresses.clear();
    this.phones.clear();

    if (info.addresses?.length) {
      info.addresses.forEach((address) => this.addAddress(address));
    } else {
      this.addAddress();
    }

    if (info.phones?.length) {
      info.phones.forEach((phone) => this.addPhone(phone));
    } else {
      this.addPhone();
    }
  }

  addAddress(address?: MainInfoAddressDto): void {
    const fullAddress = this.fullAddressText(address);

    this.addresses.push(
      this.fb.group({
        id: [address?.id || null],
        line1Ar: [fullAddress, Validators.required],
        line1En: [''],
        line2Ar: [''],
        line2En: [''],
        cityAr: [''],
        cityEn: [''],
        stateAr: [''],
        stateEn: [''],
        isPrimary: [address?.isPrimary ?? false],
        displayOrder: [address?.displayOrder ?? this.addresses.length],
      })
    );
  }

  removeAddress(index: number): void {
    this.addresses.removeAt(index);
    this.reorder(this.addresses);
  }

  addPhone(phone?: MainInfoPhoneDto): void {
    this.phones.push(
      this.fb.group({
        id: [phone?.id || null],
        number: [phone?.number || '', Validators.required],
        labelAr: [phone?.labelAr || ''],
        labelEn: [phone?.labelEn || ''],
        isPrimary: [phone?.isPrimary ?? false],
        displayOrder: [phone?.displayOrder ?? this.phones.length],
      })
    );
  }

  removePhone(index: number): void {
    this.phones.removeAt(index);
    this.reorder(this.phones);
  }

  onLogoSelect(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    if (!isAllowedImageFile(file)) {
      this.selectedLogo = null;
      this.selectedLogoPreview = '';
      this.submitError = this.t('adminImageUploadError');
      return;
    }

    this.selectedLogo = file;
    const reader = new FileReader();
    reader.onload = () => {
      this.selectedLogoPreview = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  }

  onSubmit(): void {
    if (this.infoForm.invalid) {
      this.infoForm.markAllAsTouched();
      return;
    }

    this.isSaving = true;
    this.submitSuccess = false;
    this.submitError = '';

    this.mainInfoService.updateInfo(this.toPayload()).subscribe({
      next: (info) => {
        this.patchForm(info);
        this.selectedLogo = null;
        this.submitSuccess = true;
        this.isSaving = false;
        setTimeout(() => (this.submitSuccess = false), 3000);
      },
      error: (err) => {
        logError('Could not save main info', err);
        this.submitError =
          err?.error?.message || err?.error || this.t('adminCouldNotSaveCompany');
        this.isSaving = false;
      },
    });
  }

  private toPayload(): MainInfoUpdatePayload {
    const value = this.infoForm.value;

    return {
      companyNameAr: value.companyNameAr,
      companyNameEn: value.companyNameEn,
      whoWeAreAr: value.whoWeAreAr,
      whoWeAreEn: value.whoWeAreEn,
      purposeAr: value.purposeAr,
      purposeEn: value.purposeEn,
      logoUrl: value.logoUrl,
      email: value.email,
      whatsAppPhone: value.whatsAppPhone,
      facebookUrl: value.facebookUrl,
      instagramUrl: value.instagramUrl,
      linkedInUrl: value.linkedInUrl,
      mapUrl: value.mapUrl,
      logo: this.selectedLogo,
      addresses: this.toAddressPayload(value.addresses ?? []),
      phones: value.phones,
    };
  }

  private toAddressPayload(addresses: MainInfoAddressDto[]): MainInfoAddressDto[] {
    return addresses.map((address, index) => {
      const fullAddress = this.clean(address.line1Ar);
      return {
        id: address.id,
        line1Ar: fullAddress,
        line1En: fullAddress,
        line2Ar: '',
        line2En: '',
        cityAr: '',
        cityEn: '',
        stateAr: '',
        stateEn: '',
        isPrimary: address.isPrimary,
        displayOrder: address.displayOrder ?? index,
      };
    });
  }

  private fullAddressText(address?: MainInfoAddressDto): string {
    if (!address) return '';

    return [
      address.line1Ar || address.line1En,
      address.line2Ar || address.line2En,
      address.cityAr || address.cityEn,
      address.stateAr || address.stateEn,
    ]
      .map((part) => this.clean(part))
      .filter(Boolean)
      .join(' - ');
  }

  private clean(value: string | null | undefined): string {
    return (value ?? '').trim();
  }

  private reorder(array: FormArray): void {
    array.controls.forEach((control, index) => {
      control.get('displayOrder')?.setValue(index);
    });
  }
}
