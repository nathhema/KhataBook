# Mini Khata Book

Simple ledger app for shopkeepers. React + Tailwind UI with Node/Express + MySQL backend.

## Run locally

1. MySQL: create database `mini_khata_book` and set creds in `server/.env` (copy from `.env.example`).
2. Start backend:
   ```bash
   cd server
   npm i
   cp .env.example .env
   npm run dev
   ```
3. Start frontend:
   ```bash
   cd ../client
   npm i
   npm run dev
   ```

Open `http://localhost:5173`.

