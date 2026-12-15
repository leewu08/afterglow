// 두 겹은 텍스트, 세 겹은 코드가 생성한 HTML 또는 이미 이스케이프한 값이다.
function view(path, fields = {}) {
  if (!Object.hasOwn(templates, path)) throw Error("템플릿 없음 " + path);
  return templates[path].replace(
    /\{\{\{(\w+)\}\}\}|\{\{(\w+)\}\}/g,
    (_, html, text) => {
      const key = html || text;
      if (!Object.hasOwn(fields, key)) throw Error(path + " 값 누락 " + key);
      const value = String(fields[key]);
      return html ? value : escapeText(value);
    },
  );
}
function escapeText(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
