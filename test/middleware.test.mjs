// Every path answers 404 with the plain page. Run: node --test test/
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => readFileSync(path.join(root, f), "utf8");

// The repo has no package.json, so load the ES module source through a data: URL.
const { default: middleware, config, NOT_FOUND_HTML } = await import(
  "data:text/javascript;base64," + Buffer.from(read("middleware.js")).toString("base64")
);

const TARGET_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="robots" content="noindex">
<title>404</title>
</head>
<body>
<h1>404</h1>
<p>Page not found.</p>
<p>For help, email <a href="mailto:support@viewnot.com">support@viewnot.com</a>.</p>
</body>
</html>
`;

test("matcher covers every path", () => {
  assert.deepEqual(config.matcher, ["/:path*"]);
});

test("every path answers 404 with the plain page", async () => {
  for (const p of ["/", "/index", "/index.html", "/privacy", "/privacy.html", "/vercel.json", "/no/such/page", "/api/x", "/?q=1"]) {
    const res = await middleware(new Request(`https://www.viewnot.com${p}`));
    assert.equal(res.status, 404, p);
    assert.equal(res.headers.get("content-type"), "text/html; charset=utf-8", p);
    assert.equal(res.headers.get("cache-control"), "no-store", p);
    assert.equal(res.headers.get("x-robots-tag"), "noindex", p);
    assert.equal(res.headers.get("retry-after"), null, p);
    assert.equal(res.headers.get("x-middleware-next"), null, p);
    assert.equal(await res.text(), TARGET_HTML, p);
  }
});

test("index.html is the same page; no name outside the support email, nothing external", () => {
  const html = read("index.html");
  assert.equal(html, TARGET_HTML);
  assert.equal(NOT_FOUND_HTML, html);
  assert.equal(html.replaceAll("support@viewnot.com", "").match(/viewnot/i), null);
  assert.doesNotMatch(html, /paused|whatnot|legal|privacy/i);
  assert.doesNotMatch(html, /<script|<link |<img |<iframe|<style|https?:\/\//i);
  const hrefs = [...html.matchAll(/href="([^"]*)"/g)].map((m) => m[1]);
  assert.deepEqual(hrefs, ["mailto:support@viewnot.com"]);
});
