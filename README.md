# Stayverse

A student MERN project for people moving cities for work or study. Compare monthly paying guest (PG) accommodation by locality, room sharing, rent, deposit, minimum stay and included amenities.

## Local demo

Use Node 22.17+ and a running MongoDB service on 127.0.0.1 port 27017.

1. Run `npm ci` after cloning.
2. Run `npm run demo` and visit http://127.0.0.1:8080.
3. Select Renter and enter renter / renter123. Save a stay, choose a move-in date and confirm a simulated reservation. Cancel it from My bookings.
4. Log out and select Admin with admin / admin123. Add or edit a furnished stay, archive it or inspect all bookings. Photo numbers correspond to the 12 local Unsplash images in public/rooms.

Demo mode binds to loopback and stores data in stayverse_local_demo. Use only fictional information. Listings, terms and ratings are examples. Reservations have no payment or inventory integration.

## How it works

React renders the search page and dialogs in src/main.jsx. Vite builds dist. Express serves the build and JSON routes from app.js. MongoDB stores users, sessions, stays and bookings. Passport Local Mongoose handles password hashing. Registration always creates renters. The server checks roles and preserves the agreed monthly terms when booking.

Run `npm test` for integration checks against a temporary local database. Restart the demo to rebuild after source changes.

## Configured database

For `npm start`, set ATLASDB_URL and SECRET in .env. To provision an administrator set ADMIN_USERNAME and ADMIN_PASSWORD to a new username and a strong password before startup. Existing usernames are never promoted. Keep .env private. This mode seeds sample stays when the stays collection is empty. The original users collection remains compatible. Old nightly listings and reviews remain separate. Maps, uploads and review submission are outside the current demo.

## Render deployment

Connect the main branch. Use Node 22.17 or newer, build command `npm ci && npm run build` and start command `node app.js`. The previous /listings URL redirects to the home page. Render supplies PORT.

In the Render service, open Environment and set ATLASDB_URL, SECRET, ADMIN_USERNAME and ADMIN_PASSWORD. Choose a new username and a unique password of 12–128 characters. Save and deploy. Log in through Log in → Admin. The first startup creates the account in MongoDB. After successful login you can remove the two ADMIN variables. Changing the password variable later does not reset an existing account. Never commit .env or use the demo passwords on Render.
