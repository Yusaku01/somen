import { defineFlowElements, parseDocument, toMarkup } from '../../../packages/core/dist/index.js';
import project from './request-flow.json' with { type: 'json' };

document.querySelector('#diagram').innerHTML = toMarkup(parseDocument(project));
defineFlowElements();
