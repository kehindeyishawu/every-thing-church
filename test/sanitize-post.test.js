const test = require("node:test");
const assert = require("node:assert");
const sanitizePost = require("../sanitize-post");

test("keeps the formatting TinyMCE produces", () => {
    const html = '<h2 style="text-align: center;">Title</h2><p><strong>Bold</strong> <em>and</em> <a href="https://example.com" target="_blank" rel="noopener">a link</a></p><ul><li>One</li></ul><blockquote>Quote</blockquote><img src="https://example.com/a.jpg" alt="A picture">';
    const clean = sanitizePost(html);
    // sanitize-html tidies spacing (style="text-align:center", <img ... />),
    // so check that each piece survives rather than comparing character by character.
    for (const piece of ['style="text-align:center"', "<strong>Bold</strong>", 'href="https://example.com"', 'target="_blank"', "<li>One</li>", "<blockquote>Quote</blockquote>", 'src="https://example.com/a.jpg"', 'alt="A picture"']) {
        assert.ok(clean.includes(piece), `missing: ${piece}`);
    }
});

test("removes scripts, event handlers and javascript: links", () => {
    const html = '<p onmouseover="alert(1)">Hi</p><a href="javascript:alert(1)" onclick="x()">link</a><img src="x" onerror="alert(1)"><script>bad()</script>';
    const clean = sanitizePost(html);
    assert.doesNotMatch(clean, /on[a-z]+=|javascript:|<script/i);
    assert.match(clean, /<p>Hi<\/p>/);
});
