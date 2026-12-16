const express = require("express");
const app = express();
const mongoose = require("mongoose");
const methodOverride = require("method-override");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const mongoSanitize = require('express-mongo-sanitize');
const flash = require("connect-flash");
const { user, blogPost } = require("./models.js")
const { isLoggedIn } = require("./middlewares.js");
const { pageItems } = require("./pagination.js");
const dayjs = require("dayjs");
const userRoutes = require("./routes/user");
const postRoutes = require("./routes/post");

// config
require("dotenv").config()
app.use(express.static(__dirname + "/public/"))
app.set("view engine", "ejs")
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));

// Database connection via mongoose
mongoose.set('strictQuery', false)
mongoose.connect(process.env.DB_LINK)
    .then(() => { console.log("Connected To DB") })
    .catch(err => {
        console.log("Error from DD:", err.message)
    })

app.use(
    mongoSanitize({
        onSanitize: ({ req, key }) => {
            console.warn(`This request[${key}] is sanitized`, req);
        },
    }),
);

// passport & connect-flash config
app.use(flash());
app.use(require("express-session")({
    secret: "good",
    resave: false,
    saveUninitialized: false
}))

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(user.authenticate()));
passport.serializeUser(user.serializeUser());
passport.deserializeUser(user.deserializeUser())
// ********************

// Passing global Values Into Routes
app.use((req, res, next) => {
    res.locals.currentUser = req.user;
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    next();
});
// ***************

// route listeners
// Home page: newest posts first, 9 per page (three rows of three cards).
// The page number comes from the address: "/" is page 1, "/?page=2" is page 2.
const POSTS_PER_PAGE = 9;
app.get("/", async (req, res) => {
    try {
        const totalPosts = await blogPost.countDocuments();
        const totalPages = Math.max(1, Math.ceil(totalPosts / POSTS_PER_PAGE));

        // Tidy up odd addresses instead of showing an empty or broken page:
        // "?page=abc", "?page=0" and "?page=1" go to "/", and a page past
        // the end goes to the last page.
        let currentPage = 1;
        if (req.query.page !== undefined) {
            const requested = Number(req.query.page);
            if (!Number.isInteger(requested) || requested <= 1) return res.redirect("/");
            if (requested > totalPages) {
                // Page 1's address is plain "/", so send it there directly
                // rather than to "/?page=1" (which would redirect a second time).
                return res.redirect(totalPages === 1 ? "/" : `/?page=${totalPages}`);
            }
            currentPage = requested;
        }

        // Sorted by _id: MongoDB ids start with their creation time, so this
        // is reliable even for old posts whose dateCreated is wrong (see models.js).
        const foundPosts = await blogPost
            .find({})
            .sort({ _id: -1 })
            .skip((currentPage - 1) * POSTS_PER_PAGE)
            .limit(POSTS_PER_PAGE);

        res.render("index", {
            blogPosts: foundPosts,
            currentPage,
            totalPages,
            pageItems: pageItems(currentPage, totalPages),
        });
    } catch (err) {
        console.error("Home page failed:", err.message);
        res.status(500).send("Sorry, the posts couldn't be loaded. Please try again later.");
    }
})
app.get("/contact", (req, res) => {
    res.render("contact-page")
})
app.get("/etc_admin", (req, res) => {
    res.render("login-page")
})
app.get("/signup", (req, res) => {
    res.render("signup-page")
})
// Dashboard: the signed-in writer's own posts, newest first, with dates
// already formatted for the table (e.g. "Mar 4, 2025").
app.get("/dashboard", isLoggedIn, async (req, res) => {
    try {
        const foundPosts = await blogPost.find({ authorId: req.user.id }).sort({ _id: -1 });
        const posts = foundPosts.map((post) => ({
            id: post.id,
            title: post.title,
            url: `/post/${post.id}/${encodeURIComponent(post.title)}`,
            category: post.category,
            created: dayjs(post.dateCreated).format("MMM D, YYYY"),
            updated: dayjs(post.lastUpdated).format("MMM D, YYYY"),
        }));
        res.render("dashboard", { posts });
    } catch (err) {
        console.error("Dashboard failed:", err.message);
        res.status(500).send("Sorry, your dashboard couldn't be loaded. Please try again later.");
    }
})
// app.get("/sample", (req, res)=>{
//     res.render("sample")
// })
app.use(userRoutes)
app.use("/post", postRoutes)
app.use((req, res, next) => {
    res.status(404).render("404-page")
})

// Server initialization
app.listen(process.env.PORT || 3000, () => {
    console.log(`Server has started running on ${process.env.PORT || 3000}`)
})