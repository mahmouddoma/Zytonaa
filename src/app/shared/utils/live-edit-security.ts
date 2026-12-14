export function isLiveEditTextTarget(element: Element): boolean {
  return element.matches('h1,h2,h3,h4,h5,h6,p,span,a,button,li,label') &&
    !element.closest('script,style,head,iframe,object,template');
}

export function isLiveEditImageSource(value: string): boolean {
  try {
    const url = new URL(value, window.location.origin);
    return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password;
  } catch { return false; }
}
