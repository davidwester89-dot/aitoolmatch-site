// Merkicoon op een wit tegeltje, gebruikt op de homepage (js/home.js). Vector waar die er is, anders het icoon uit /logos/.
export const VECTOR = new Set(['buffer', 'calendly', 'canva', 'chatgpt', 'claude', 'copilot', 'deepl', 'gemini', 'googlecloudtranslate', 'hootsuite', 'hostinger', 'hubspot', 'intercom', 'lechat', 'make', 'n8n', 'pitch', 'powerautomate', 'powerbi', 'wix', 'wordpress']);
export const icoon = (id) => `<span class="icoon" data-id="${id}"><img src="${VECTOR.has(id) ? `/img/icoon/${id}.svg` : `/logos/${id}.webp`}" alt="" width="64" height="64" decoding="async"></span>`;
