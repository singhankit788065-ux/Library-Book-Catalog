# Reading Room — Library Book Catalog

A personal library manager built with React, Vite, Express, and MongoDB. Add and edit books, search by title or author, filter by genre or reading status, and keep track of books on your shelf, in progress, or on loan.

## Requirements

- Node.js 20 or newer
- MongoDB running locally, or a MongoDB Atlas connection string

## Get started

1. Install dependencies:

   ```sh
   npm install
   ```

2. Create your local environment file:

   ```sh
   copy .env.example .env
   ```

   On macOS/Linux, use `cp .env.example .env`.

3. Make sure MongoDB is running. The default connection is `mongodb://127.0.0.1:27017/library_book_catalog`. To use Atlas, replace `MONGO_URI` in `.env` with your connection string.

4. Start the API and frontend together:

   ```sh
   npm run dev
   ```

   Open the Vite URL shown in the terminal (normally `http://localhost:5173`).

## Production

```sh
npm run build
npm start
```

Set `NODE_ENV=production` and configure `MONGO_URI` in the deployment environment. The Express server serves the built React app and API from the same origin.

## API

- `GET /api/books?search=&genre=&status=` — list and filter books
- `GET /api/books/summary` — collection-wide book counts
- `POST /api/books` — add a book
- `PATCH /api/books/:id` — update book details or status
- `DELETE /api/books/:id` — remove a book
- `GET /api/health` — check API and database connection status
