import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const port = process.env.PORT || 5000;
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(express.json());

const bookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    author: { type: String, required: true, trim: true, maxlength: 100 },
    genre: { type: String, required: true, trim: true, maxlength: 40 },
    year: { type: Number, min: 0, max: 9999, default: null },
    isbn: { type: String, trim: true, maxlength: 20, default: "" },
    status: { type: String, enum: ["available", "reading", "borrowed"], default: "available" },
  },
  { timestamps: true },
);

const Book = mongoose.model("Book", bookSchema);

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", database: mongoose.connection.readyState === 1 ? "connected" : "disconnected" });
});

app.get("/api/books/summary", async (_req, res, next) => {
  try {
    const [total, reading, borrowed] = await Promise.all([
      Book.countDocuments(),
      Book.countDocuments({ status: "reading" }),
      Book.countDocuments({ status: "borrowed" }),
    ]);
    res.json({ total, reading, borrowed });
  } catch (error) {
    next(error);
  }
});

app.get("/api/books", async (req, res, next) => {
  try {
    const { search = "", genre = "", status = "" } = req.query;
    const filter = {};
    if (genre && genre !== "All books") filter.genre = genre;
    if (status) filter.status = status;
    if (search.trim()) {
      const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [{ title: new RegExp(escaped, "i") }, { author: new RegExp(escaped, "i") }];
    }
    const books = await Book.find(filter).sort({ createdAt: -1 }).lean();
    res.json(books);
  } catch (error) {
    next(error);
  }
});

app.post("/api/books", async (req, res, next) => {
  try {
    const book = await Book.create(req.body);
    res.status(201).json(book);
  } catch (error) {
    next(error);
  }
});

app.patch("/api/books/:id", async (req, res, next) => {
  try {
    const book = await Book.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!book) return res.status(404).json({ message: "Book not found." });
    res.json(book);
  } catch (error) {
    next(error);
  }
});

app.delete("/api/books/:id", async (req, res, next) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ message: "Book not found." });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

if (process.env.NODE_ENV === "production") {
  const clientDist = path.resolve(__dirname, "../dist");
  app.use(express.static(clientDist));
  app.get("/{*path}", (_req, res) => res.sendFile(path.join(clientDist, "index.html")));
}

app.use((error, _req, res, _next) => {
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ message: error.message });
  }
  console.error(error);
  res.status(500).json({ message: "Something went wrong. Please try again." });
});

async function start() {
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is required. Copy .env.example to .env and configure MongoDB.");
  }
  await mongoose.connect(process.env.MONGO_URI);
  app.listen(port, () => {
    console.log(`Library catalog API is running at http://localhost:${port}`);
  });
}

start().catch((error) => {
  console.error(`Unable to start the library catalog: ${error.message}`);
  process.exitCode = 1;
});
