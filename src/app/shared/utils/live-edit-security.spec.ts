import { isLiveEditImageSource, isLiveEditTextTarget } from './live-edit-security';

describe('Live Editor DOM trust boundary', () => {
  it('rejects script and stylesheet targets while preserving editable text', () => {
    for (const tag of ['script', 'style', 'iframe', 'base', 'input']) expect(isLiveEditTextTarget(document.createElement(tag))).toBe(false);
    for (const tag of ['h1', 'p', 'span', 'button']) expect(isLiveEditTextTarget(document.createElement(tag))).toBe(true);
  });
  it('rejects executable URLs and credentials in image sources', () => {
    for (const value of ['javascript:alert(1)', 'data:image/svg+xml,<svg/>', 'https://user:pass@example.invalid/image.png']) expect(isLiveEditImageSource(value)).toBe(false);
    expect(isLiveEditImageSource('/uploads/images/test.png')).toBe(true);
    expect(isLiveEditImageSource('assets/images/profilePic.png')).toBe(true);
  });
});
