// Native drag auto-scroll varies by browser. Move the relevant scroll area while
// a dragged card is near an edge, and stop as soon as the card leaves or drops.
export function createCardDragScroll(getScroller = () => window) {
  let frame = 0;
  let step = 0;

  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
  }

  function scroll() {
    const scroller = getScroller();
    const top = scroller === window ? window.scrollY : scroller.scrollTop;
    scroller.scrollBy({ top: step, behavior: 'instant' });
    const next = scroller === window ? window.scrollY : scroller.scrollTop;
    frame = next === top ? 0 : requestAnimationFrame(scroll);
  }

  function track(event) {
    const scroller = getScroller();
    const area = scroller === window ? { top: 0, bottom: window.innerHeight } : scroller?.getBoundingClientRect();
    if (!area || event.clientY < area.top || event.clientY > area.bottom) return stop();
    const edge = Math.min(112, (area.bottom - area.top) / 4);
    if (!edge) return stop();
    const distance = event.clientY < area.top + edge
      ? event.clientY - area.top - edge
      : Math.max(0, event.clientY - (area.bottom - edge));
    step = Math.round(16 * distance / edge);
    if (!step) stop();
    else if (!frame) frame = requestAnimationFrame(scroll);
  }

  return { track, stop };
}
