# EverythingChurch

A Christian blogging platform. Visitors read posts on the home page (newest
first, nine per page); signed-in writers create, edit and delete their own
posts from a dashboard. Built with Node.js, Express, EJS templates and MongoDB.

**Status:** finished; client work (2022–25).

## Features

- Home page with the newest posts, split into pages (`/`, `/?page=2`, ...)
- Single post pages at `/post/<id>/<title>`
- Writer accounts: sign-up and sign-in (Passport, with passwords hashed by
  passport-local-mongoose)
- Writer dashboard: all your posts with category and dates, and Edit / Delete
  for each; it becomes a list of cards on phones
- Post editor (TinyMCE) with HTML cleaned on the server (`sanitize-post.js`,
  using sanitize-html): only formatting tags and safe attributes are kept, so
  a post can't carry scripts, event handlers or `javascript:` links into other
  readers' browsers
- Request data cleaned of MongoDB operators (express-mongo-sanitize), which
  blocks query-injection tricks such as `{"$gt": ""}` in a form field
- Light and dark theme

## Run it locally

You need Node.js and a MongoDB database. The quickest local database is Docker:

```bash
docker run -d --name etc-mongo -p 27017:27017 mongo:6
```

Then:

```bash
npm install
# Settings: create a file called .env (it is git-ignored) containing:
#   DB_LINK=mongodb://127.0.0.1:27017/everything-church-dev
#   PORT=3100
npm run seed:dev   # optional: a test writer and 25 sample posts
npm start          # then open http://localhost:3100
```

`npm run seed:dev` prints the test writer's sign-in details. It only runs
against a database on your own machine, so it can't touch a live database.

## Tests

```bash
npm test
```

Runs the tests in `test/` with Node's built-in test runner (no extra packages).
They cover the page-link logic in `pagination.js` and the post cleaning in
`sanitize-post.js`.

## Where things live

| Path | What it is |
|---|---|
| `app.js` | Server setup, sign-in, the home page (with pagination) and dashboard routes |
| `routes/post.js` | Create, show, edit and delete posts |
| `routes/user.js` | Sign-up, sign-in and sign-out |
| `models.js` | The database shapes: users and blog posts |
| `middlewares.js` | "Must be signed in" and "must own this post" checks |
| `pagination.js` | Works out which page links to show (`1 … 5 6 7 … 12`) |
| `sanitize-post.js` | Cleans a post's HTML before it is saved |
| `views/` | EJS templates; `views/blocks/` holds shared pieces (header, footer, post card, page links) |
| `public/assets/` | The site template's CSS, JavaScript and images; `css/additions.css` holds the styles added on top |
| `scripts/seed-dev.js` | Fills a local database with sample data |

## How a request flows

1. A visitor opens `/?page=2`.
2. `app.js` counts the posts, works out the number of pages, and fetches the
   nine posts for page 2 (newest first).
3. `views/index.ejs` draws one card per post (`views/blocks/post-card.ejs`)
   and the page links (`views/blocks/pagination.ejs`).

## Debugging

- **"Error from DD" in the terminal:** the server couldn't reach MongoDB.
  Check `DB_LINK` in `.env` and that the database is running
  (`docker ps` should list `etc-mongo`).
- **Signed out after a restart:** sessions are kept in memory, so restarting
  the server signs everyone out.
- **A page address like `/?page=abc`** redirects to the home page, and a page
  past the end redirects to the last page. That's on purpose.
