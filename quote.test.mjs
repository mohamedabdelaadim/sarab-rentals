// node quote.test.mjs
import assert from "node:assert/strict";
import { days } from "./src/quote.js";

assert.equal(days("2027-01-10", "2027-01-13"), 3);
assert.equal(days("2027-02-27", "2027-03-01"), 2);
assert.equal(days("2027-01-10", "2027-01-10"), 0);
assert.equal(days("2027-01-13", "2027-01-10"), 0);
assert.equal(days("", ""), 0);
console.log("ok");
