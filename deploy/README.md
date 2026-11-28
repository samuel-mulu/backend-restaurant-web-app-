# Deploy a restaurant API (build once, deploy many times)

This folder is the **only** supported production Compose layout on `main`.

One Docker image (`restaurant-backend:<version>`) is built from the shared codebase.
Each restaurant gets its own copy of this folder (or its own `.env`) with a unique
`COMPOSE_PROJECT_NAME`, `HOST_PORT`, and `MONGO_URI`.

There is **no** MongoDB or Redis container here. Point `MONGO_URI` at the restaurant’s
existing database.

## 1. Build the shared image (once per release)

From the **repository root**:

```bash
docker build --build-arg APP_VERSION=1.0.0 -t restaurant-backend:1.0.0 .
```

Use the same version in each restaurant `.env` as `APP_VERSION`.

## 2. Prepare one restaurant (example: Bella Lounge)

```bash
cp deploy/.env.example deploy/.env
# Edit deploy/.env:
#   COMPOSE_PROJECT_NAME=bella-lounge
#   APP_VERSION=1.0.0
#   HOST_PORT=5200
#   RESTAURANT_NAME=Bella Lounge
#   MONGO_URI=...
#   JWT_*, CLOUDINARY_*, CORS_*
```

For a second restaurant, use another directory or another `.env` with a different
`COMPOSE_PROJECT_NAME` and `HOST_PORT` (for example `HOST_PORT=5201`).

## 3. Start the API

From the `deploy/` directory:

```bash
docker compose --env-file .env -f compose.yml pull   # if image is on a registry
docker compose --env-file .env -f compose.yml up -d
docker compose --env-file .env -f compose.yml ps
curl -s http://127.0.0.1:5200/health
```

Compose creates an isolated default network named after `COMPOSE_PROJECT_NAME`.
The API listens on `127.0.0.1:<HOST_PORT>` only (put HTTPS reverse proxy in front).

## 4. First-time database setup

### Indexes (recommended once per new database)

Production disables Mongoose `autoIndex`. Create missing schema indexes once:

```bash
docker compose --env-file .env -f compose.yml exec api npm run sync:indexes
```

Safe to re-run. Uses non-destructive `createIndexes()` (does not drop existing indexes).

### Owner account (idempotent)

Does **not** delete users. If an owner already exists, it exits successfully without changes.

```bash
docker compose --env-file .env -f compose.yml exec \
  -e OWNER_NAME="Bella Owner" \
  -e OWNER_PHONE="+251900000000" \
  -e OWNER_PASSWORD="CHANGE_ME_STRONG_PASSWORD" \
  -e OWNER_EMAIL="owner@example.com" \
  api npm run seed:owner
```

Login with phone + password.

## 5. Useful commands

```bash
docker compose --env-file .env -f compose.yml logs -f api
docker compose --env-file .env -f compose.yml restart api
docker compose --env-file .env -f compose.yml down
```

## Notes

- Do **not** use the retired root `docker-compose.prod.yml` (removed on `main`).
- Do not bake restaurant names, secrets, or CORS into the image — only `.env`.
- Keep each restaurant’s MongoDB database separate.
