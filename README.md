# Stayverse

[![Release](https://img.shields.io/badge/release-v1.0.0-blue?logo=github)](https://stayverse-a90y.onrender.com/listings) [![Node.js](https://img.shields.io/badge/node-22.17.1-339933?logo=node.js&logoColor=white)](https://nodejs.org/) [![Express](https://img.shields.io/badge/express-5.2.1-000000?logo=express&logoColor=white)](https://expressjs.com/) [![MongoDB](https://img.shields.io/badge/mongodb-9.6.2-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)

> A modern Express-powered booking and listing platform with Cloudinary media, Mapbox geocoding, and secure user sessions.

[Live Demo](https://stayverse-a90y.onrender.com/listings)

---

## ✨ What is Stayverse?

Stayverse is a full-stack Express.js application built for travel and lodging listings. It enables authenticated users to create listings, upload images, search by location, leave reviews, and manage their own properties through a polished EJS-driven UI.

## 🚀 Core Features

- User registration, login, and logout with secure session authentication
- Listing creation, editing, deletion, and owner-only authorization
- Mapbox geocoding for location-based listings
- Cloudinary-backed image uploads via multer storage
- Review system with rating stars and author-only delete access
- Validation for listings and reviews using Joi schemas
- Flash messaging for user feedback
- MongoDB session persistence with `connect-mongo`
- Responsive Bootstrap UI with Font Awesome icons

## 🧠 Tech Stack

| Layer | Tools | Notes |
| --- | --- | --- |
| Backend | Node.js, Express 5, Passport.js | REST-style routes + middleware security |
| Database | MongoDB, Mongoose | Listings, reviews, users, sessions |
| Auth | `passport-local`, `passport-local-mongoose` | Email/username login and hashed passwords |
| Storage | Cloudinary, multer-storage-cloudinary | Media upload pipeline |
| Geocoding | Mapbox SDK | Location lookup and GeoJSON coordinates |
| Frontend | EJS, Bootstrap 5, Font Awesome | Server-rendered views and responsive UI |
| Validation | Joi | Listing + review payload validation |

## 🏗️ Architecture Overview

Stayverse is built around a classic Express MVC pattern:

- `app.js` — application entry point and middleware setup
- `routes/` — route definitions for listings, reviews, auth, profile
- `controllers/` — route handlers and business logic
- `models/` — Mongoose schema definitions for Listing, Review, User
- `views/` — EJS templates for all pages
- `public/` — static assets, CSS, and client-side JS
- `middlewares.js` — auth checks and request validation
- `cloudeConfig.js` — Cloudinary upload configuration

## 📁 Folder Structure

```text
Stayverse/
├─ app.js
├─ package.json
├─ .env
├─ cloudeConfig.js
├─ middlewares.js
├─ schema.js
├─ controllers/
│  ├─ listings.js
│  ├─ reviews.js
│  └─ users.js
├─ models/
│  ├─ listing.js
│  ├─ reviews.js
│  └─ user.js
├─ routes/
│  ├─ listing.js
│  ├─ review.js
│  ├─ profile.js
│  └─ user.js
├─ utils/
│  ├─ ExpressError.js
│  └─ wrapAsync.js
├─ views/
│  ├─ layouts/
│  ├─ listings/
│  ├─ users/
│  └─ includes/
└─ public/
   ├─ CSS/
   └─ js/
```

---

## ⚙️ Installation

```bash
cd Stayverse
npm install
```

### Run locally

```bash
node app.js
```

> Note: `package.json` currently provides `npm test` only. You can add a `start` script if preferred:

```json
"scripts": {
  "start": "node app.js",
  "test": "echo \"Error: no test specified\" && exit 1"
}
```

---

## 🔑 Environment Variables

Create a `.env` file in the project root with these values:

```env
NODE_ENV=development
ATLASDB_URL=<your-mongodb-connection-string>
SECRET=<your-session-secret>
MAP_TOKEN=<your-mapbox-access-token>
CLOUDE_NAME=<your-cloudinary-cloud-name>
CLOUDE_API_KEY=<your-cloudinary-api-key>
CLOUDE_API_SECRET=<your-cloudinary-api-secret>
```

### Minimum required env values

- `ATLASDB_URL` — MongoDB Atlas connection string.
- `SECRET` — session secret for `express-session`.
- `MAP_TOKEN` — Mapbox public access token for geocoding.
- `CLOUDE_*` — Cloudinary credentials for image upload.

---

## 🗄️ Database Setup

This project uses MongoDB with Mongoose. Models are defined in:

- `models/listing.js`
- `models/reviews.js`
- `models/user.js`

### Primary collections

| Collection | Purpose |
| --- | --- |
| `users` | authenticated user accounts |
| `listings` | stay listings with images, geo-coordinates, owner refs |
| `reviews` | user reviews with rating and author references |

### Listing schema highlights

- `geometry` stores Mapbox GeoJSON point data
- `reviews` stores ObjectId refs to review documents
- `owner` references the authenticated user
- `image` stores Cloudinary `url` and `filename`

---

## 🌐 Application Routes

### Listings

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/listings` | Show all listings |
| `GET` | `/listings/new` | Render create listing form |
| `POST` | `/listings` | Create listing with Cloudinary upload |
| `GET` | `/listings/:id` | View a single listing |
| `GET` | `/listings/:id/edit` | Render edit form (owner only) |
| `PUT` | `/listings/:id` | Update listing details |
| `DELETE` | `/listings/:id` | Delete listing |

### Reviews

| Method | Route | Description |
| --- | --- | --- |
| `POST` | `/listings/:id/reviews` | Add a new review |
| `DELETE` | `/listings/:id/reviews/:reviewId` | Delete review (author only) |

### Auth & Profile

| Method | Route | Description |
| --- | --- | --- |
| `GET` | `/signup` | Render signup page |
| `POST` | `/signup` | Register a new user |
| `GET` | `/login` | Render login page |
| `POST` | `/login` | Authenticate user |
| `GET` | `/logout` | Logout and clear session |
| `GET` | `/profile` | Display current user dashboard |

---

## 🔐 Authentication Flow

1. User registers via `/signup`.
2. Password is stored securely using `passport-local-mongoose`.
3. Login is handled by Passport local strategy.
4. Session state is stored in MongoDB via `connect-mongo`.
5. Protected routes use `middlewares.js`:
   - `isLoggedIn`
   - `isOwner`
   - `isReviewAuthor`
6. Login redirects back to the originally requested page using `saveRedirectUrl`.

---

## 🎨 UI & Screenshots

### Screenshots

> Replace these placeholders with live exports from your deployment

| Page | Screenshot |
| --- | --- |
| Home / Listings | ![Home view](./screenshots/home.png) |
| Listing detail | ![Listing detail](./screenshots/listing-show.png) |
| Add listing | ![Create listing](./screenshots/new-listing.png) |
| Profile dashboard | ![Profile](./screenshots/profile.png) |

---

## 💡 Usage Examples

### Create a listing

```bash
node app.js
```

Then visit:

```text
http://localhost:8000/listings/new
```

Fill the form with:

- Title
- Description
- Location
- Country
- Price
- Image upload

### Add a review

```text
POST /listings/:id/reviews
```

Form fields:

- `review[rating]`
- `review[comment]`

---

## 🧪 Available Scripts

| Command | Description |
| --- | --- |
| `npm install` | Install dependencies |
| `node app.js` | Start the Express server |
| `npm test` | Placeholder test command |

---

## ☁️ Deployment Guide

This app is ready for cloud deployment on platforms like Render or Heroku.

### Recommended deployment flow

1. Add env vars in your deployment dashboard.
2. Set the start command to:

```bash
node app.js
```

3. Ensure `ATLASDB_URL`, `SECRET`, `MAP_TOKEN`, and Cloudinary vars are configured.
4. Deploy and monitor logs for Mapbox or Cloudinary errors.

---

## 🛡️ Security Considerations

- Session cookies are configured as HTTP-only.
- `passport-local-mongoose` handles password hashing.
- Input validation is enforced with Joi.
- Ownership checks prevent unauthorized edits/deletes.
- Sensitive env values are kept out of source control.

## ⚡ Performance Notes

- MongoDB session storage offloads session state from memory.
- Cloudinary handles media storage and delivery.
- The app uses server-side rendering with lightweight EJS templates.
- Future improvements can include caching and pagination for large listing sets.

---

## 📈 Future Improvements

- Add listing search filters and pagination
- Add user profile settings and image avatars
- Add REST API endpoints for mobile/web clients
- Implement full test coverage
- Add rate limiting and input sanitization
- Add automated CI/CD and deployment status badges

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Submit a pull request

### Ideal contributions

- UI/UX refinements
- Feature enhancements (search, filters, booking flow)
- Database schema improvements
- Performance and security hardening

---

## 📜 License

This project is currently unlicensed. Add a LICENSE file to define your preferred open source terms.

---

## 👤 Author

**Mohan**

- GitHub: [github.com/gedelamohanrao23](https://github.com/gedelamohanrao23)
- Live app: [https://stayverse-a90y.onrender.com/listings](https://stayverse-a90y.onrender.com/listings)

---

## 🙏 Acknowledgements

- [Express](https://expressjs.com/)
- [MongoDB](https://www.mongodb.com/)
- [Passport](http://www.passportjs.org/)
- [Cloudinary](https://cloudinary.com/)
- [Mapbox](https://www.mapbox.com/)
- [Bootstrap](https://getbootstrap.com/)
- [Font Awesome](https://fontawesome.com/)
