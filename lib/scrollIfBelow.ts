/**
 * Scrolls to an element that is below the visible part of the page. On a phone,
 * the details of a chosen row are far below it, and choosing would seem to do nothing.
 */
export function scrollIfBelow(element: HTMLElement | null) {
  if (element && element.getBoundingClientRect().top > window.innerHeight * 0.85) element.scrollIntoView();
}
