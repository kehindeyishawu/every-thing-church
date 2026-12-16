const mongoose = require("mongoose");
const passportLocalMongoose = require("passport-local-mongoose");

// user schema
const userSchema = new mongoose.Schema(
    {
        email: String,
        firstName: { type: String, required: true },
        lastName: { type: String, required: true },
        phoneNo: { type: String, required: true },
        password: String,
        status: { type: String, default: "writer" },
        isVerified: { type: Boolean, default: false },
        // Date.now, not new Date(): new Date() runs once when the server
        // starts, so every record made before a restart got the same date.
        dateCreated: { type: Date, default: Date.now }
    }
)

userSchema.plugin(passportLocalMongoose)
// ***********************

const blogPostSchema = new mongoose.Schema({
    title: { type: String, required: true },
    titleImage:  String,
    summary: {type: String, required: true},
    author: { type: String, required: true },
    authorId: { type: String, required: true },
    category: { type: String, required: true },
    contentBody: { type: String, required: true },
    // Date.now (a function, called for each new post), not new Date()
    // (worked out once at server start, so every post got the same date)
    dateCreated: { type: Date, default: Date.now },
    lastUpdated: { type: Date, default: Date.now }
})

const models = {
    user: mongoose.model("user", userSchema),
    blogPost: mongoose.model("blogpost", blogPostSchema)
}



module.exports = models;