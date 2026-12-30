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
app.get("/newsFeeds", async (req, res) => {
  const limitValue = Number(req.query.limit);
  const offsetValue = Number(req.query.offset);
  const limit = Number.isSafeInteger(limitValue) && limitValue > 0 ? limitValue : onePageArticleCount;
  const offset = Number.isSafeInteger(offsetValue) && offsetValue >= 0 ? offsetValue : 0;
  try {
    const news = await newsArticleModel.find().skip(offset).limit(limit).lean();
    res.status(200).json(news);
  } catch (error) {
    res.status(500).json({ error: "Unable to fetch news" });
  }
});
// ==end==

module.exports = { app, db };
