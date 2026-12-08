import { prepareFind } from './search.js';

let find;
let initializing;

async function loadIndex(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error('Search index unavailable');
  const { metadata, index } = await response.json();
  find = prepareFind(metadata, index);
}

self.onmessage = async ({ data }) => {
  try {
    initializing ??= loadIndex(data.url);
    await initializing;
    if (data.type === 'search') self.postMessage({ number: data.number, ids: find(data.query) });
  } catch {
    self.postMessage({ number: data.number, failed: true });
  }
};
