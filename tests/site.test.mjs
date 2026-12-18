// Structural and content tests for the standalone Terms & Conditions site.
// Run with: npm test   (uses the built-in Node test runner, no dependencies)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const html = readFileSync(join(root, "index.html"), "utf8");
const css = readFileSync(join(root, "assets/css/styles.css"), "utf8");

const article = html.match(/<article class="prose-legal">([\s\S]*?)<\/article>/)?.[1] ?? "";
const toc = html.match(/<ol class="toc-list"[^>]*>([\s\S]*?)<\/ol>/)?.[1] ?? "";
const text = (s) => s.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();

// Section order and headings exactly as on the reference page.
const expectedSections = [
  ["about", "About these terms"],
  ["service", "The service"],
  ["eligibility", "Who can use the app"],
  ["profile", "Your profile"],
  ["parents", "Parent and guardian linking"],
  ["location", "Location sharing"],
  ["confirmation", "Trip confirmation"],
  ["accuracy", "GPS and accuracy limits"],
  ["notifications", "Notifications"],
  ["availability", "Service availability"],
  ["acceptable-use", "Acceptable use"],
  ["feedback", "Feedback"],
  ["third-party", "Third-party services"],
  ["ending", "Ending your use"],
  ["liability", "Disclaimer and liability"],
  ["changes", "Changes to these terms"],
  ["contact", "Contact"],
];

test("index.html is the Terms & Conditions page", () => {
  assert.match(html, /<title>Terms &amp; Conditions · NSU Bus Notify<\/title>/);
  assert.match(html, /<h1 class="page-title">Terms &amp; Conditions<\/h1>/);
  assert.match(html, /Last updated 14 December 2026\./);
});

test("article sections appear in the reference order with matching headings", () => {
  const found = [...article.matchAll(/<h2 id="([^"]+)">([^<]+)<\/h2>/g)].map((m) => [m[1], m[2]]);
  assert.deepEqual(found, expectedSections);
});

test("table of contents lists every section in order", () => {
  const links = [...toc.matchAll(/<a href="#([^"]+)">([^<]+)<\/a>/g)].map((m) => [m[1], m[2]]);
  assert.deepEqual(links, expectedSections);
});

test("every in-page anchor link points to an existing id", () => {
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  const anchors = [...html.matchAll(/href="#([^"]*)"/g)].map((m) => m[1]);
  assert.ok(anchors.length > 0);
  for (const a of anchors) assert.ok(ids.has(a), `Missing target for #${a}`);
});

test("ids are unique", () => {
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length);
});

test("student-project disclaimer is present", () => {
  assert.ok(text(html).includes(
    "NSU Bus Notify is a student project built for CSE299 at North South University. It is not an official North South University service."
  ));
  assert.ok(text(article).includes(
    "The app is a student project built for CSE299 at North South University. It is not an official North South University service"
  ));
});

test("no placeholder, draft or review notices", () => {
  const plain = text(html).toLowerCase();
  for (const banned of ["lorem ipsum", "needs review", "draft", "todo", "tbd", "placeholder", "coming soon"]) {
    assert.ok(!plain.includes(banned), `Found banned text: ${banned}`);
  }
});

test("no links to separate local pages (single-page site)", () => {
  const local = [...html.matchAll(/href="(\/[^"]*)"/g)].map((m) => m[1]);
  assert.deepEqual(local, []);
});

test("external links opened in a new tab are safe", () => {
  for (const m of html.matchAll(/<a [^>]*target="_blank"[^>]*>/g)) {
    assert.match(m[0], /rel="noopener noreferrer"/);
  }
});

test("all referenced local assets exist", () => {
  const refs = [
    ...[...html.matchAll(/(?:src|href)="(assets\/[^"]+)"/g)].map((m) => m[1]),
    ...[...css.matchAll(/url\("\.\.\/([^"]+)"\)/g)].map((m) => "assets/" + m[1]),
  ];
  assert.ok(refs.length >= 6);
  for (const r of refs) assert.ok(existsSync(join(root, r)), `Missing asset: ${r}`);
});

test("responsive viewport meta and breakpoints are present", () => {
  assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1"/);
  for (const bp of ["40rem", "48rem", "64rem"]) assert.ok(css.includes(`(min-width: ${bp})`), bp);
});

test("vercel.json is valid JSON", () => {
  const cfg = JSON.parse(readFileSync(join(root, "vercel.json"), "utf8"));
  assert.equal(cfg.cleanUrls, true);
});
