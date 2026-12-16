// Works out which page links to show under the post list.
//
// Example with 12 pages, on page 6:  1 … 5 [6] 7 … 12
// It always shows the first and last page, the current page and one page
// either side of it. Gaps of more than one page become "…"; a gap of
// exactly one page shows that page instead (an "…" standing for a single
// page would just hide a link for no reason).
//
// Returns an array of page numbers and the string "gap", e.g.
// [1, "gap", 5, 6, 7, "gap", 12]. The template turns it into links.
function pageItems(current, total) {
    const keep = new Set([1, total, current - 1, current, current + 1]);
    const pages = [...keep].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);

    const items = [];
    pages.forEach((page, i) => {
        const previous = pages[i - 1];
        if (previous !== undefined) {
            if (page - previous === 2) items.push(previous + 1); // one missing page: show it
            else if (page - previous > 2) items.push("gap");
        }
        items.push(page);
    });
    return items;
}

module.exports = { pageItems };
