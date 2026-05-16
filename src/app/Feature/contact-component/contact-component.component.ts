import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ContentService } from '../../shared/services/content/content.service';
import { ContactMailService } from '../../shared/services/contact-mail/contact-mail.service';
import { TranslatePipe } from '../../shared/pipes/translate.pipe';

interface ContactInfo {
  address: string;
  email: string;
  phones: string[];
}

@Component({
  selector: 'app-contact-component',
  imports: [CommonModule, FormsModule, TranslatePipe],
  templateUrl: './contact-component.component.html',
  styleUrls: ['./contact-component.component.css'],
})
export class ContactComponentComponent {
  model = { name: '', email: '', message: '' };

  title = '';
  intro = '';
  info: ContactInfo = { address: '', email: '', phones: [] };
  mapUrl = '';

  labels = { name: 'Name', email: 'Email', message: 'Message' };

  placeholders = {
    name: 'Full name',
    email: 'name@example.com',
    message: 'Write your message here...',
  };

  buttons = { send: 'Send', cancel: 'Cancel' };
  successMessage = 'Your message has been sent.';
  isSending = false;

  constructor(
    private content: ContentService,
    private mailService: ContactMailService
  ) {
    this.content.getSection<any>('contact').subscribe((c) => {
      if (!c) return;

      this.title = c.title || this.title;
      this.intro = c.intro || this.intro;

      const ci = c.info || {};
      this.info = {
        address: ci.address || this.info.address,
        email: ci.email || this.info.email,
        phones: Array.isArray(ci.phones)
          ? ci.phones
          : [ci.phone].filter((x: string) => !!x),
      };

      this.mapUrl = c.mapUrl || this.mapUrl;
      this.labels = c.form?.labels || this.labels;
      this.placeholders = c.form?.placeholders || this.placeholders;
      this.buttons = c.form?.buttons || this.buttons;
      this.successMessage = c.form?.successMessage || this.successMessage;
    });
  }

  submitEmail() {
    if (!this.model.name || !this.model.email || !this.model.message) return;

    this.isSending = true;
    this.mailService
      .sendMessage({
        name: this.model.name,
        email: this.model.email,
        subject: 'Website contact form',
        message: this.model.message,
      })
      .subscribe({
        next: () => {
          this.isSending = false;
          alert(this.successMessage);
          this.model = { name: '', email: '', message: '' };
        },
        error: (err) => {
          console.error('Contact message error:', err);
          this.isSending = false;
          alert('Could not send your message. Please try again.');
        },
      });
  }

  submitWhatsApp() {
    if (!this.model.name || !this.model.message) return;

    const text = encodeURIComponent(
      `Hello Zytonaa,\nName: ${this.model.name}\n\n${this.model.message}`
    );

    const phone = '201066670226';
    window.open(`https://wa.me/${phone}?text=${text}`, '_blank');
  }
}
