import { LiveEditorService, LiveEditRecord } from './live-editor.service';
import { HttpClient } from '@angular/common/http';
import { LanguageService } from '../language/language.service';

describe('Live Editor DOM retries', () => {
  it('does not mutate matching content and still applies a snapshot when its target arrives later', () => {
    const service = new LiveEditorService({} as HttpClient, {} as LanguageService);
    const doc = document.implementation.createHTMLDocument();
    doc.body.innerHTML = '<section id="about"><h2>Current</h2></section><section id="products"><h2>Other</h2></section>';
    const edit = { selector: '#about h2', type: 'text', value: 'Current' } as LiveEditRecord;
    const heading = doc.querySelector('#about h2')!;
    const child = heading.firstChild;
    service.applyRecords([edit], doc, '/about');
    expect(heading.firstChild).toBe(child);
    service.applyRecords([{ ...edit, selector: '#products h2', value: 'Wrong section' }], doc, '/about');
    expect(doc.querySelector('#products h2')!.textContent).toBe('Other');
    service.applyRecords([{ ...edit, selector: '#about p', value: 'Updated' }], doc, '/about');
    const paragraph = doc.createElement('p');doc.querySelector('#about')!.append(paragraph);
    service.applyRecords([{ ...edit, selector: '#about p', value: 'Updated' }], doc, '/about');
    expect(paragraph.textContent).toBe('Updated');
  });
});
