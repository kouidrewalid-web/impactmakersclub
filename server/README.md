# Impact Makers Club — central server (central-backend-v13)

Zero-dependency Node >= 20 REST API: auth (scrypt + HMAC tokens, first user =
admin, guest identities), members directory/search, posts/comments/reactions,
initiatives, messages, friend requests/blocks, notifications, news/activities/
media (API-ready). Data in `$DATA_DIR/db.json` (atomic writes).

Run: `JWT_SECRET=... DATA_DIR=./data node index.js` — see `../docs/DEPLOY_AR.md`.
