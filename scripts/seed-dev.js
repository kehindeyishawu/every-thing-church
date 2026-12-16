// Fills a LOCAL development database with a test writer and sample posts,
// so the home page pagination and the dashboard can be tried without the
// real database. Run with: npm run seed:dev
//
// Safety: it refuses to run unless DB_LINK points at this machine
// (localhost / 127.0.0.1), so it can never touch the live database.
// It deletes and recreates only the test writer and that writer's posts.
require("dotenv").config();
const mongoose = require("mongoose");
const { user, blogPost } = require("../models.js");

const TEST_USERNAME = "writer@example.com";
const TEST_PASSWORD = "password123"; // local test account only
const POST_COUNT = 25;
const categories = ["Faith", "Love", "Prayer", "Worship", "Community"];

async function main() {
    const link = process.env.DB_LINK || "";
    if (!/^mongodb:\/\/(localhost|127\.0\.0\.1)[:/]/.test(link)) {
        console.error("Refusing to seed: DB_LINK must point at a local MongoDB (localhost or 127.0.0.1).");
        process.exit(1);
    }
    await mongoose.connect(link);

    // Start clean: remove the previous test writer and their posts
    const old = await user.findOne({ username: TEST_USERNAME });
    if (old) {
        await blogPost.deleteMany({ authorId: old.id });
        await user.deleteOne({ _id: old._id });
    }

    const writer = await user.register(
        new user({ username: TEST_USERNAME, firstName: "Test", lastName: "Writer", phoneNo: "0000000000" }),
        TEST_PASSWORD,
    );

    // Oldest first, a day apart, so "newest first" ordering is easy to check
    const start = Date.now() - POST_COUNT * 24 * 60 * 60 * 1000;
    for (let i = 1; i <= POST_COUNT; i++) {
        const date = new Date(start + i * 24 * 60 * 60 * 1000);
        await blogPost.create({
            title: `Sample post number ${i}`,
            titleImage: `/assets/images/c${((i - 1) % 6) + 1}.jpg`,
            summary: `This is the summary of sample post ${i}, used to test the home page and dashboard.`,
            author: "Test Writer",
            authorId: writer.id,
            category: categories[i % categories.length],
            contentBody: `<p>Body of sample post ${i}.</p>`,
            dateCreated: date,
            lastUpdated: date,
        });
    }

    console.log(`Seeded ${POST_COUNT} posts. Log in at /etc_admin as ${TEST_USERNAME} / ${TEST_PASSWORD}`);
    await mongoose.disconnect();
}

main().catch((err) => {
    console.error("Seeding failed:", err.message);
    process.exit(1);
});
