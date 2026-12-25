import type { ComponentProps, FC } from 'react';

/** Marks an element once it scrolls into view. Where the browser can't tell, it counts as seen. */
const watch = (node: HTMLElement | null) => {
  if (!node) return;
  if (typeof IntersectionObserver === 'undefined') {
    node.dataset.seen = '';
    return;
  }
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      node.dataset.seen = '';
      observer.disconnect();
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.05 },
  );
  observer.observe(node);
  return () => observer.disconnect();
};

/** What waits inside (`stand-up`, `laughing`, `reveal`) starts when the visitor gets here. */
const Seen: FC<ComponentProps<'div'>> = (props) => <div ref={watch} {...props} />;

export default Seen;
