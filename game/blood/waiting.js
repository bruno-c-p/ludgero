export const WAIT_DELAY = 400;
export function waitNotice(element, delay = WAIT_DELAY) {
  let timer = 0, waiting = false;
  return text => {
    if (!!text === waiting) return; waiting = !!text; clearTimeout(timer);
    if (waiting) timer = setTimeout(() => { element.hidden = false; }, delay); else element.hidden = true;
  };
}
