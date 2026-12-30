const express = require("express");
const app = express();

const config = require("./config.json");

//== connect to database
const mongoURI =
  config.MONGODB_URI || "mongodb://localhost:27017" + "/newsFeed";

let mongoose = require("mongoose");
const newsArticleModel = require("./model");

mongoose.connect(mongoURI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});
const db = mongoose.connection;
db.on("error", (err) => console.log(err));
db.once("open", () => console.log("connected to database"));

const onePageArticleCount = 10;

// Parse JSON bodies (as sent by API clients)
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).send("hello world!");
});

// your code here!
const parsePagination = (value, fallback, minimum) => { if (typeof value !== "string" || !/^\d+$/.test(value)) return fallback; const number = Number(value); return Number.isSafeInteger(number) && number >= minimum ? number : fallback; };
app.get("/newsFeeds", async (req, res) => { const limit = parsePagination(req.query.limit, onePageArticleCount, 1); const offset = parsePagination(req.query.offset, 0, 0); try { const records = await newsArticleModel.find({}).skip(offset).limit(limit).lean(); res.status(200).json(records); } catch (err) { res.status(500).json({ error: "Failed to fetch news" }); } });
// ==end==

module.exports = { app, db };
