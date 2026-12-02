
const express = require("express");
const cors = require("cors");
const multer = require("multer");

const app = express();

app.use(cors());

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 15 * 1024 * 1024 }
});

app.get("/", (req, res) => {
    res.send("WardrobeWise AI is running!");
});

app.post(
    "/try-on",
    upload.fields([
        { name: "person", maxCount: 1 },
        { name: "garment", maxCount: 1 }
    ]),
    async (req, res) => {
        try {
            if (!req.files.person || !req.files.garment) {
                return res.status(400).json({
                    error: "Both images are required"
                });
            }

            const form = new FormData();

            const person = req.files.person[0];
            const garment = req.files.garment[0];

            form.append(
                "person_image",
                new Blob([person.buffer], { type: person.mimetype }),
                "person.jpg"
            );

            form.append(
                "garment_image",
                new Blob([garment.buffer], { type: garment.mimetype }),
                "garment.png"
            );

            const response = await fetch(
                "https://www.tryoncloud.com/api/v1/generate",
                {
                    method: "POST",
                    headers: {
                        "X-API-KEY": process.env.TRYONCLOUD_API_KEY
                    },
                    body: form,
                    signal: AbortSignal.timeout(120000)
                }
            );

            if (!response.ok) {
                const error = await response.json();
                return res.status(response.status).json(error);
            }

            const result = Buffer.from(
                await response.arrayBuffer()
            );

            res.type("png").send(result);

        } catch (error) {
            console.error(error);
            res.status(500).json({
                error: "AI try-on failed"
            });
        }
    }
);

app.listen(process.env.PORT || 3000, () => {
    console.log("WardrobeWise backend started");
});
