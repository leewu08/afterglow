// 로컬 개발용. 공개 배포 시 인증과 요청 제한을 추가한다.
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { appendFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
const html = readFileSync(
  new URL("../index.html", import.meta.url),
  "utf8",
).replace(
  'const appConfig = {"apiBase":""};',
  'const appConfig = {"apiBase":"/api"};',
);
const recipes = new Set(
  JSON.parse(
    readFileSync(new URL("../src/data/recipes.json", import.meta.url), "utf8"),
  ).map((d) => d.slug),
);
const log =
  process.env.SUGGESTIONS_FILE ||
  new URL("./suggestions.jsonl", import.meta.url);
createServer(async (req, res) => {
  const json = (status, data) => {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(data));
  };
  if (req.method === "GET" && ["/", "/index.html"].includes(req.url)) {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    return res.end(html);
  }
  if (req.method !== "POST" || req.url !== "/api/suggestions")
    return json(404, { error: "not_found" });
  if (!req.headers["content-type"]?.startsWith("application/json"))
    return json(415, { error: "json_required" });
  try {
    const chunks = [];
    let total = 0;
    for await (const chunk of req) {
      total += chunk.length;
      if (total > 16384) return json(413, { error: "too_large" });
      chunks.push(chunk);
    }
    const { recipe, message } = JSON.parse(Buffer.concat(chunks).toString());
    if (
      !recipes.has(recipe) ||
      typeof message !== "string" ||
      !message.trim() ||
      message.length > 2000
    )
      return json(400, { error: "invalid_suggestion" });
    const id = randomUUID();
    await appendFile(
      log,
      JSON.stringify({
        id,
        recipe,
        message: message.trim(),
        at: new Date().toISOString(),
      }) + "\n",
      { mode: 0o600 },
    );
    json(201, { id });
  } catch (e) {
    json(e instanceof SyntaxError || e instanceof TypeError ? 400 : 500, {
      error: "request_failed",
    });
  }
}).listen(Number(process.env.PORT || 4173), "127.0.0.1", () =>
  console.log("Afterglow 개발 서버 실행 중"),
);
