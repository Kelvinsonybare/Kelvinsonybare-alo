import { test } from "node:test";
import assert from "node:assert/strict";
import { authMessage, fromRow, merge, toRow, type Progress } from "./index";

const p = (bookId: string, chapterId: string, updatedAt: number): Progress => ({ bookId, chapterId, paragraph: 0, mode: "read", updatedAt });

test("local only: everything uploads", () => {
  const { merged, toUpload } = merge({ a: p("a", "a-1", 10) }, {});
  assert.equal(merged.a.chapterId, "a-1");
  assert.equal(toUpload.length, 1);
});

test("remote newer wins and nothing uploads", () => {
  const { merged, toUpload } = merge({ a: p("a", "a-1", 10) }, { a: p("a", "a-3", 20) });
  assert.equal(merged.a.chapterId, "a-3");
  assert.equal(toUpload.length, 0);
});

test("local newer wins and uploads", () => {
  const { merged, toUpload } = merge({ a: p("a", "a-4", 30) }, { a: p("a", "a-3", 20) });
  assert.equal(merged.a.chapterId, "a-4");
  assert.deepEqual(toUpload.map((x) => x.chapterId), ["a-4"]);
});

test("books from both sides are kept", () => {
  const { merged } = merge({ a: p("a", "a-1", 10) }, { b: p("b", "b-2", 5) });
  assert.deepEqual(Object.keys(merged).sort(), ["a", "b"]);
});

test("row round trip keeps the position and time", () => {
  const orig = p("salt", "salt-1", Date.parse("2026-12-09T10:00:00Z"));
  assert.deepEqual(fromRow(toRow("u1", orig)), { ...orig, status: "reading" });
});

test("finished status survives the round trip", () => {
  const done = { ...p("moon", "sun-3", Date.parse("2026-12-10T10:00:00Z")), status: "finished" as const };
  assert.equal(fromRow(toRow("u1", done))?.status, "finished");
  assert.equal(toRow("u1", p("x", "x-1", 1)).status, "reading");
});

test("auth errors read as plain words", () => {
  assert.match(authMessage({ code: "invalid_credentials" }), /don't match/);
  assert.match(authMessage({ message: "User already registered" }), /already an account/);
  assert.match(authMessage({ message: "Failed to fetch" }), /offline/);
});
