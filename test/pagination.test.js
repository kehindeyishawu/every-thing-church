// Run with: npm test   (uses Node's built-in test runner, no extra packages)
const test = require("node:test");
const assert = require("node:assert");
const { pageItems } = require("../pagination.js");

test("a single page shows just that page", () => {
    assert.deepStrictEqual(pageItems(1, 1), [1]);
});

test("few pages are all shown, with no gaps", () => {
    assert.deepStrictEqual(pageItems(1, 3), [1, 2, 3]);
    assert.deepStrictEqual(pageItems(2, 4), [1, 2, 3, 4]);
});

test("pages far from the current one collapse into a gap", () => {
    assert.deepStrictEqual(pageItems(6, 12), [1, "gap", 5, 6, 7, "gap", 12]);
    assert.deepStrictEqual(pageItems(1, 12), [1, 2, "gap", 12]);
    assert.deepStrictEqual(pageItems(12, 12), [1, "gap", 11, 12]);
});

test("a gap of exactly one page shows the page instead of '…'", () => {
    assert.deepStrictEqual(pageItems(4, 12), [1, 2, 3, 4, 5, "gap", 12]);
});
