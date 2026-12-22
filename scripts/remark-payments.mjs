/**
 * Removes <SiPaiement id="…"> blocks for methods that are switched off, at
 * compile time.
 *
 * Doing this in the React component is not enough. The guide body renders
 * inside a client component, so React serialises the children of every element
 * into the RSC payload that ships with the page — a block that renders `null`
 * still leaves its text in the page source, where anyone reading the source,
 * and any crawler that parses it, can find the name of a method the owner has
 * hidden. Dropping the node from the MDX tree is the only way the text never
 * reaches the browser at all.
 *
 * It also means a disabled method costs nothing in bundle size.
 */
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

/** Re-read per compilation, so a rebuild after an admin save picks up the change. */
function enabledIds() {
  const path = require.resolve('../src/data/payment-methods.json');
  delete require.cache[path];
  return new Set(
    require('../src/data/payment-methods.json')
      .filter((m) => m.enabled)
      .map((m) => m.id),
  );
}

export default function remarkPayments() {
  return (tree, file) => {
    const enabled = enabledIds();

    const walk = (node) => {
      if (!Array.isArray(node.children)) return;
      node.children = node.children.filter((child) => {
        if (child.type !== 'mdxJsxFlowElement' || child.name !== 'SiPaiement') return true;
        const attr = (child.attributes ?? []).find((a) => a.name === 'id');
        const id = typeof attr?.value === 'string' ? attr.value : undefined;
        if (!id) {
          file.fail('<SiPaiement> needs a literal id, e.g. <SiPaiement id="flouci">.', child);
        }
        return enabled.has(id);
      });
      node.children.forEach(walk);
    };

    walk(tree);
  };
}
