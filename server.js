const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json({ limit: "20mb" }));

app.get("/", (req, res) => {
    res.send("WardrobeWise AI Backend is running!");
});

app.listen(process.env.PORT || 3000, () => {
    console.log("WardrobeWise backend started");
});
