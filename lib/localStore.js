// Imported APIs live only in this browser: the demo needs no database or account.
const KEY = 'api-catalog:imported';

export function readImported() {
  try {
    const value = JSON.parse(window.localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function saveImported(api) {
  const list = readImported().filter((a) => a.slug !== api.slug);
  list.push(api);
  try {
    window.localStorage.setItem(KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

export function removeImported(slug) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(readImported().filter((a) => a.slug !== slug)));
    return true;
  } catch {
    return false;
  }
}
