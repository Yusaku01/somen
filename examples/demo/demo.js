import { defineFlowElements } from '../../packages/core/dist/index.js';

// Copy the authored HTML before the custom elements add layout attributes.
for (const code of document.querySelectorAll('pre code')) {
  const markup = code.closest('section').querySelector('flow-diagram').outerHTML;
  const indent = markup.match(/\n *(?=<\/flow-diagram>$)/)?.[0] ?? '\n';
  code.textContent = markup.replaceAll(indent, '\n');
}
defineFlowElements();
