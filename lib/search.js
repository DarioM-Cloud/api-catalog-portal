/** Keep the APIs that contain every word of the query and, if given, the tag. */
export function filterApis(apis, query = '', tag = '') {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return apis.filter(
    (api) => (!tag || api.tags.includes(tag)) && words.every((w) => searchText(api).includes(w)),
  );
}

function searchText(api) {
  return [
    api.title,
    api.description,
    ...api.tags,
    ...api.endpoints.map((e) => `${e.method} ${e.path} ${e.summary}`),
  ]
    .join(' ')
    .toLowerCase();
}

export function allTags(apis) {
  return [...new Set(apis.flatMap((a) => a.tags))].sort((a, b) => a.localeCompare(b));
}

export function truncate(text, max) {
  if (!text || text.length <= max) return text;
  return `${text.slice(0, max).replace(/\s+\S*$/, '')}...`;
}
