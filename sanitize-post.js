// Cleans the HTML of a blog post before it is saved.
//
// Posts are written in TinyMCE (a rich-text editor) and shown to every
// reader exactly as saved, so anything left in here runs in readers'
// browsers. Only formatting tags and safe attributes are kept: event
// handlers (onclick, onmouseover...) and javascript: links are removed,
// because anyone can create a writer account.
const sanitizeHtml = require("sanitize-html");

const options = {
    // sanitize-html's default list (paragraphs, headings, lists, links,
    // tables, quotes...) plus images, which TinyMCE can insert.
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(["img"]),
    allowedAttributes: {
        a: ["href", "title", "target", "rel"],
        img: ["src", "alt", "title", "width", "height"],
        // TinyMCE uses style for alignment, colour and indentation.
        "*": ["style", "class"],
    },
    // Links and images may only use these address types: no javascript:.
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: { img: ["http", "https"] },
};

module.exports = (html) => sanitizeHtml(html || "", options);
