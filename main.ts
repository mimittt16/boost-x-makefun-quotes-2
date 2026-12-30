// Boost-x entry: four quote posts amplifying recent @makefunai posts.
// Each quoted post was liked before quoting, per the bounty rules.
// The post list is the single source of truth in POSTS.json; this
// entrypoint mirrors it to /output for the make.fun harness.

import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "POSTS.json");

const parsed: unknown = JSON.parse(readFileSync(source, "utf8"));
if (
  typeof parsed !== "object" ||
  parsed === null ||
  !Array.isArray((parsed as { posts?: unknown }).posts)
) {
  throw new Error("POSTS.json must be an object with a posts array");
}
const data = parsed as { posts: string[] };

const pattern = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;
const unique = new Set(data.posts);

if (data.posts.length < 1 || data.posts.length > 4) {
  throw new Error(`expected 1-4 posts, got ${data.posts.length}`);
}
if (unique.size !== data.posts.length) {
  throw new Error("duplicate post URLs are not allowed");
}
for (const url of data.posts) {
  if (!pattern.test(url)) {
    throw new Error(`not an X post URL: ${url}`);
  }
}

const outputDir = "/output";
if (!existsSync(outputDir)) {
  mkdirSync(outputDir, { recursive: true });
}
copyFileSync(source, join(outputDir, "POSTS.json"));

console.log(`boost-x entry ready: ${data.posts.length} quote posts`);
for (const url of data.posts) {
  console.log(` - ${url}`);
}
