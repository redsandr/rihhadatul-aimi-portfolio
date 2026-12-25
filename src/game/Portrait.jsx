import { useLayoutEffect, useRef } from "react";

const ready = new Map();
const fetchPicture = (src) => {
  if (!ready.has(src)) {
    const img = new Image();
    img.src = src;
    ready.set(src, img.decode().then(() => img));
    ready.get(src).then(
      (done) => (ready.get(src).done = done),
      () => ready.delete(src),
    );
    if (ready.size > 400) ready.delete(ready.keys().next().value);
  }
  return ready.get(src);
};
// A face that changes eight times a second. An <img> can be empty for a moment
// each time its picture changes, and then the face blinks out of the box. This
// one keeps the old face until the new one is there to be drawn.
export function Portrait({ src }) {
  const at = useRef(null);
  useLayoutEffect(() => {
    let gone = false;
    const put = (img) => {
      const c = at.current;
      if (gone || !c) return;
      if (c.width !== img.width || c.height !== img.height) Object.assign(c, { width: img.width, height: img.height });
      const g = c.getContext("2d");
      g.clearRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0);
    };
    const coming = fetchPicture(src);
    if (coming.done) put(coming.done);
    else coming.then(put, () => {});
    return () => (gone = true);
  }, [src]);
  return <canvas ref={at} width="100" height="100" aria-hidden="true" />;
}
