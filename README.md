# NOON_BH Website

The project is split into two folders:

- `frontend/` — HTML, CSS, JavaScript, and product image assets.
- `backend/` — Express/Mongoose API, database models, uploads, and server.

## Run locally

Requirements: Node.js 20+ and MongoDB Atlas or a local MongoDB replica set.

1. Copy `backend/.env.example` to `backend/.env`.
2. Set `JWT_SECRET` in `backend/.env` to a unique secret of at least 32 characters. Set `MONGO_URI` to your database connection string.
3. In PowerShell, install backend packages and start the application:

   ```powershell
   cd backend
   npm.cmd install
   npm.cmd start
   ```

4. Open [http://localhost:5000](http://localhost:5000).

The backend serves the frontend on the same origin. API routes are under `/api`; uploaded product images are served under `/uploads/products/`. For database seeding, run `npm.cmd run seed` from `backend/`.

See [backend/README.md](./backend/README.md) for environment settings, administrator setup, API routes, and test instructions. Never commit `backend/.env`.
