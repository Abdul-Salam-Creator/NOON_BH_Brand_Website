# NOON_BH commerce backend

Express/Mongoose API and static-site server for the NOON_BH storefront. The backend is the source of truth for products, stock, cart contents, order prices, user accounts, and enquiries.

## Requirements

- Node.js 20 or newer and npm.
- MongoDB Atlas, or a local MongoDB replica set. **Order placement and cancellation use transactions** so inventory and orders cannot drift apart. A standalone local MongoDB server is not sufficient.

## Local setup (Windows / PowerShell)

From the project root:

```powershell
Copy-Item backend\.env.example backend\.env
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Copy the generated value into `JWT_SECRET` in `backend\.env`. Set `MONGO_URI` to your MongoDB Atlas connection string, or use the local replica-set URI already in `.env.example`. Never commit `.env`.

For a local MongoDB installation, start the database with a persistent data directory and replica-set name:

```powershell
New-Item -ItemType Directory -Force C:\data\noon-bh
mongod --dbpath C:\data\noon-bh --replSet rs0
```

In another terminal, initialize the replica set once:

```powershell
mongosh --eval "rs.initiate()"
```

Then install dependencies and prepare the local catalogue/admin account:

```powershell
cd backend
npm.cmd install
npm.cmd run seed
```

For the first administrator, set `ADMIN_NAME`, `ADMIN_EMAIL`, and a unique `ADMIN_PASSWORD` (at least 12 characters) in `.env`, then run:

```powershell
npm.cmd run create-admin
```

Remove the administrator password from `.env` after the bootstrap. Start the website and API together:

```powershell
npm.cmd start
```

Open [http://localhost:5000](http://localhost:5000). The server exposes the frontend from the sibling `frontend/` folder, API at `/api`, and uploaded product images at `/uploads/products/`. The static frontend can also be previewed separately; its API base is automatically set to port 5000, and its origin must be listed in `CORS_ORIGINS`.

The seed command inserts eight **development catalogue examples** (including editorial image references) and is idempotent: existing SKU records and inventory are left unchanged. Replace the sample product information and photos with approved NOON_BH assets before launch.

## Configuration

| Variable | Purpose |
| --- | --- |
| `PORT` | HTTP port (default `5000`). |
| `MONGO_URI` | MongoDB connection string. |
| `JWT_SECRET` | Private signing secret; at least 32 characters. |
| `JWT_EXPIRES_IN` | Session token lifetime (default `1d`). |
| `COOKIE_SECURE` | Set `true` behind HTTPS in production. |
| `COOKIE_SAME_SITE` | Session cookie same-site policy (default `lax`). |
| `CORS_ORIGINS` | Comma-separated, exact browser origins allowed to call the API with credentials. |
| `TRUST_PROXY` | Set `true` only when deployed behind a trusted reverse proxy, so client IP rate limits use the forwarded address. |
| `UPLOAD_DIR` | Optional absolute product-image storage path. |
| `MAX_UPLOAD_BYTES` | Per-image upload limit (default 5 MiB). |
| `ENABLE_COD` | Enable cash on delivery (default `true`). |
| `PAYMENT_PROVIDER` | Must remain `none` until a real verified provider adapter/webhook is integrated. |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_SECURE`, `SMTP_FROM`, `CONTACT_TO_EMAIL` | Optional SMTP notification settings. Contact messages are stored even when notification delivery fails. |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | One-time administrator bootstrap inputs. |

The browser session is an `HttpOnly` cookie. JWT signing keys and any future payment credentials belong only in the backend environment, never in the frontend.

## API

All JSON errors use `{ "error": "...", "details"?: [...] }`. Product prices and order amounts are in BHD, with three decimal places.

| Method and path | Access | Purpose |
| --- | --- | --- |
| `GET /api/health` | Public | API/database readiness. |
| `GET /api/products?q=&category=&page=&limit=` | Public | Search, filter, and paginate the catalogue. |
| `GET /api/products/:id` | Public | Product details. |
| `POST /api/products` | Admin | Create a product; JSON or multipart with up to 8 `images` files. |
| `PUT /api/products/:id` | Admin | Update product/inventory; optional multipart image uploads. |
| `DELETE /api/products/:id` | Admin | Delete a product. |
| `POST /api/auth/register` | Public, rate-limited | Create a customer account. Password must be 10+ characters with uppercase, lowercase, number, and symbol. |
| `POST /api/auth/login` | Public, rate-limited | Sign in and set the HttpOnly session cookie. |
| `GET /api/auth/profile` | Signed in | Read the current user profile. |
| `POST /api/auth/logout` | Signed in | Clear the session cookie. |
| `GET /api/cart` | Signed in | Read the server-side cart. |
| `POST /api/cart/items` | Signed in | Add an in-stock product/variant. |
| `PUT /api/cart` | Signed in | Replace cart items (used to merge the guest bag after sign-in). |
| `PATCH /api/cart/items/:productId` | Signed in | Change a line quantity. |
| `DELETE /api/cart/items/:productId?size=&colour=` | Signed in | Remove a cart line. |
| `POST /api/orders` | Signed in | Place an order from server cart or product IDs. Server loads prices, checks variants/stock, and decrements inventory in one transaction. |
| `GET /api/orders/mine` | Signed in | Order history. |
| `GET /api/orders/mine/:id` | Owner | Read one owned order. |
| `POST /api/contact` | Public, rate-limited | Validate/store an enquiry; a hidden `website` honeypot filters basic bots. |
| `GET /api/contact?page=&limit=` | Admin | Paginated customer enquiries. |
| `GET /api/appointments/availability?date=YYYY-MM-DD` | Public | List open one-hour slots in Bahrain local time (10:00–17:00). |
| `POST /api/appointments` | Public, rate-limited | Request a styling, collection viewing, or custom order appointment. A unique date/time index prevents double bookings. SMTP optionally notifies `CONTACT_TO_EMAIL`. |
| `GET /api/appointments?date=YYYY-MM-DD` | Admin | Review appointment requests; records begin in `requested` status and need staff confirmation. |
| `GET /api/admin/dashboard` | Admin | Product/order/customer totals, paid sales, stock alerts, and order status breakdown. |
| `GET /api/admin/customers?page=&limit=` | Admin | Paginated customer directory with no password data. |
| `GET /api/orders` | Admin | Paginated order management list. |
| `PATCH /api/orders/:id/status` | Admin | Change order status; paid status updates are restricted to COD orders pending manual collection confirmation. Cancellation restores inventory transactionally. |

Example product creation:

```json
{
  "name": "Safa Jalabiya",
  "description": "A considered Omani-inspired occasion piece.",
  "price": 68.000,
  "category": "Omani Jalabiyas",
  "images": ["https://example.com/approved-product-image.webp"],
  "sizes": ["S", "M", "L"],
  "colours": ["Ivory", "Sand"],
  "stock": 12,
  "SKU": "NOON-JAL-SAF-002"
}
```

`POST /api/orders` accepts `paymentMethod: "cod"` only. An `online` request receives HTTP 503 until a provider is integrated; the API has no public path that marks an online payment paid. The current storefront collects delivery details and uses cash on delivery. Shipping charges are not configured, so the displayed order amount is the product subtotal.

## Frontend integration

The pages in `frontend-site/` now load their products from MongoDB, use the backend cart for signed-in shoppers, retain a local guest bag until sign-in, and use server-calculated order totals for checkout. Registration/login use the HttpOnly cookie; contact enquiries are submitted to `/api/contact`.

To use a different backend base URL, define `window.NOON_API_BASE` before loading `js/api.js`, for example `https://shop.example.com/api`. When using the static preview on port 8000, set its origin in `CORS_ORIGINS`; `credentials: include` is required for the session cookie.

## Tests

```powershell
cd backend
npm.cmd test
```

The unit tests cover server-owned price calculations, three-decimal BHD arithmetic, variants, and rejected order input. To smoke-test a running server:

```powershell
Invoke-RestMethod http://localhost:5000/api/health
Invoke-RestMethod http://localhost:5000/api/products
```

Integration checkout tests require a reachable MongoDB replica set and a seeded catalogue.

## Operational security notes

- Admin privileges are assigned only by the bootstrap script or an existing administrator; registration cannot select a role.
- Password hashes use bcrypt. Password hashes are excluded from normal user queries.
- CORS origins are explicit; the API and authentication endpoints are rate-limited.
- Product uploads accept JPEG, PNG, and WebP files only, with randomized names and a configurable size limit.
- Use HTTPS, a strong unique JWT secret, restricted MongoDB credentials/network access, and a shared rate-limit store when deploying multiple API instances.
