require("dotenv").config({ quiet: true });
const express = require("express"),
  mongoose = require("mongoose"),
  session = require("express-session");
const MongoStore = require("connect-mongo").default;
const User = require("./models/user");
const {
  Stay,
  Booking,
  samples,
  rules,
  rooms,
  genders,
  amenities,
} = require("./models/stay");

const demo = process.argv.includes("--demo");
function check(ok, message, status = 400) {
  if (!ok) throw Object.assign(new Error(message), { status });
}
async function databaseApp() {
  const app = express();
  let uri = process.env.ATLASDB_URL;
  if (demo) uri = "mongodb://127.0.0.1:27017/stayverse_local_demo";
  if (!uri || (!demo && !process.env.SECRET))
    throw Error("Set ATLASDB_URL and SECRET or use npm run demo");
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
    maxPoolSize: 5,
  });
  await Booking.createIndexes();
  if (!(await Stay.exists({}))) {
    // Concurrent cold starts must seed the same documents.
    await Stay.bulkWrite(
      samples.map((stay, i) => ({
        updateOne: {
          filter: {
            _id: new mongoose.Types.ObjectId(
              (i + 1).toString(16).padStart(24, "0"),
            ),
          },
          update: { $setOnInsert: stay },
          upsert: true,
        },
      })),
    );
  }
  async function account(username, password, role) {
    if (username && password && !(await User.exists({ username })))
      await User.register(
        new User({ username, role, email: username + "@example.test" }),
        password,
      );
  }
  if (demo) {
    await account("admin", "admin123", "admin");
    await account("renter", "renter123", "user");
  } else
    await account(
      process.env.ADMIN_USERNAME,
      process.env.ADMIN_PASSWORD,
      "admin",
    );
  app.use(
    "/api",
    express.json(),
    session({
      secret: demo ? require("crypto").randomUUID() : process.env.SECRET,
      store: MongoStore.create({ client: mongoose.connection.getClient() }),
      resave: false,
      saveUninitialized: false,
      cookie: { httpOnly: true, sameSite: "lax", maxAge: 604800000 },
    }),
    async (req, res, next) => {
      res.set("Cache-Control", "no-store");
      if (req.session.uid) req.user = await User.findById(req.session.uid);
      next();
    },
  );
  app.get("/api/state", async ({ user }, res) => {
    const admin = user?.role === "admin";
    res.json({
      demo,
      rooms,
      genders,
      amenities,
      user: user && {
        username: user.username,
        role: user.role,
        saved: user.saved,
      },
      stays: await Stay.find({ archived: { $ne: true } }).sort({ _id: 1 }),
      bookings: user
        ? await Booking.find(admin ? {} : { user: user.username }).sort({
            _id: -1,
          })
        : [],
    });
  });
  app.post("/api/auth", async (req, res) => {
    const { username, password, role, email, signup } = req.body;
    check(
      typeof username === "string" &&
        username.length &&
        typeof password === "string" &&
        password.length <= 128,
      "Enter your username and password",
    );
    let user;
    if (signup) {
      check(
        /^[a-zA-Z0-9_-]{3,32}$/.test(username) &&
          password.length >= 8 &&
          typeof email === "string" &&
          /^\S+@\S+\.\S+$/.test(email),
        "Use a valid email, a 3–32 character username and at least 8 password characters",
      );
      check(!(await User.exists({ username })), "Username taken");
      user = await User.register(new User({ username, email }), password);
    } else {
      user = (await User.authenticate()(username, password)).user;
      check(
        user && user.role === role,
        "Check your role, username and password",
        401,
      );
    }
    await new Promise((resolve, reject) =>
      req.session.regenerate((err) => (err ? reject(err) : resolve())),
    );
    req.session.uid = user.id;
    res.json({});
  });
  app.post("/api/logout", (req, res) =>
    req.session.destroy(() => res.json({})),
  );
  app.use("/api", (req, res, next) => {
    check(req.user, "Sign in first", 401);
    next();
  });
  app.post("/api/admin/stays", async ({ user, body }, res) => {
    check(user.role === "admin", "Admin only", 403);
    const { id, archive, ...fields } = body;
    if (archive) {
      check(mongoose.isObjectIdOrHexString(id), "Invalid stay");
      await Stay.findByIdAndUpdate(id, { archived: true });
    } else {
      const { value, error } = rules.validate(fields);
      check(!error, error?.message);
      if (id) await Stay.findByIdAndUpdate(id, value);
      else await Stay.create(value);
    }
    res.json({});
  });
  app.post("/api/cancel/:id", async ({ user, params }, res) => {
    const result = await Booking.updateOne(
      {
        _id: params.id,
        ...(user.role === "admin" ? {} : { user: user.username }),
      },
      { cancelled: true },
    );
    check(result.matchedCount, "Booking unavailable", 404);
    res.json({});
  });
  app.post("/api/:action/:id", async ({ params, user, body }, res) => {
    check(user.role === "user", "Renters only", 403);
    const stay = await Stay.findOne({
      _id: params.id,
      archived: { $ne: true },
    });
    check(stay, "Stay unavailable", 404);
    if (params.action === "save")
      await User.updateOne(
        { _id: user.id },
        { [body.saved ? "$addToSet" : "$pull"]: { saved: stay.id } },
      );
    else {
      const { date } = body;
      check(
        params.action === "book" &&
          typeof date === "string" &&
          /^\d{4}-\d\d-\d\d$/.test(date) &&
          !isNaN(Date.parse(date)) &&
          new Date(date).toISOString().startsWith(date) &&
          date >= new Date(Date.now() + 19800000).toISOString().slice(0, 10),
        "Select today or a future date",
      );
      const { title, area, city, rent, deposit, bond } = stay;
      check(
        body.rent === rent && body.deposit === deposit && body.bond === bond,
        "Terms changed. Refresh before booking.",
      );
      await Booking.create({
        user: user.username,
        stay: stay.id,
        title,
        area,
        city,
        rent,
        deposit,
        bond,
        date,
        cancelled: false,
      });
    }
    res.json({});
  });
  app.use((err, req, res, next) => {
    if (err.code === 11000)
      return res.status(409).json({ error: "Already booked or registered" });
    res
      .status(err.status || 500)
      .json({ error: err.status ? err.message : "Unable to complete request" });
  });
  return app;
}
async function start() {
  const app = express();
  let backend,
    connecting,
    retryAt = 0;
  async function connect() {
    try {
      backend = await databaseApp();
    } catch (err) {
      if (!process.env.RENDER) throw err;
      console.error("Database unavailable", err.name, err.code);
      retryAt = Date.now() + 60000;
    } finally {
      connecting = null;
    }
  }
  await connect();
  app.use(express.static(require("path").join(__dirname, "dist")));
  app.get("/listings", (req, res) => res.redirect("/"));
  app.use((req, res, next) => {
    if (backend && mongoose.connection.readyState === 1)
      return backend(req, res, next);
    if (!backend && !connecting && Date.now() >= retryAt)
      connecting = connect();
    res.set("Cache-Control", "no-store");
    if (req.method === "GET" && req.path === "/api/state")
      return res.json({
        offline: true,
        rooms,
        genders,
        amenities,
        bookings: [],
        stays: samples.map((s, i) => ({ ...s, _id: "sample-" + i })),
      });
    res
      .status(503)
      .json({ error: "Database unavailable. Please try again later." });
  });
  return app.listen(
    process.env.PORT || 8080,
    demo ? "127.0.0.1" : undefined,
    () =>
      console.log("Stayverse http://127.0.0.1:" + (process.env.PORT || 8080)),
  );
}
if (
  require.main === module &&
  process.env.RENDER &&
  !require("fs").existsSync("dist/index.html")
) {
  require("child_process").execFileSync(
    process.execPath,
    ["node_modules/vite/bin/vite.js", "build"],
    { stdio: "inherit" },
  );
}
if (require.main === module)
  start().catch((err) => {
    console.error(
      err.name,
      "Startup failed. Check MongoDB and environment settings.",
    );
    process.exit(1);
  });
module.exports = start;
