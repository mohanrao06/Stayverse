import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Heart,
  CalendarDays,
  Compass,
  MapPin,
  BedDouble,
  Wallet,
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  Star,
  X,
  Wifi,
  Utensils,
  Snowflake,
  WashingMachine,
  Car,
  Dumbbell,
  LogOut,
  House,
  ChevronDown,
  Users,
  ShieldCheck,
  CheckCircle,
} from "lucide-react";
import City from "./City";
import "./style.css";
const money = (n) => "₹" + n.toLocaleString("en-IN");
const fields = {
  q: "",
  room: "",
  budget: "",
  gender: "",
  features: [],
  bond: "",
};
async function api(path, body) {
  const r = await fetch(
    "/api/" + path,
    body
      ? {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      : {},
  );
  const data = await r.json();
  if (!r.ok) throw Error(data.error);
  return data;
}
function Modal({ close, children }) {
  useEffect(() => {
    const el = document.querySelector("dialog");
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      onCancel={close}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <article>
        <button aria-label="Close" className="close" onClick={close}>
          <X />
        </button>
        {children}
      </article>
    </dialog>
  );
}
function App() {
  const [data, set] = useState(),
    [modal, open] = useState(""),
    [page, go] = useState("Explore"),
    [f, filter] = useState(fields),
    [sort, order] = useState("Recommended"),
    [item, select] = useState({}),
    [role, choose] = useState("user"),
    [error, warn] = useState(""),
    [busy, wait] = useState(false);
  useEffect(() => {
    api("state")
      .then(set)
      .catch(() => warn("Could not load stays. Check the server and refresh."));
  }, []);
  if (!data) return <main>{error || "Loading stays…"}</main>;
  const { user, stays, bookings, rooms, genders, amenities, demo } = data,
    admin = user?.role === "admin",
    saved = (id) => user?.saved.includes(id);
  function show(m, s = item) {
    warn("");
    select(s);
    open(data.offline && ["Login", "Sign up"].includes(m) ? "Offline" : m);
  }
  function navigate(p) {
    if (p !== "Explore" && !user) return show("Login", {});
    go(p);
    filter(fields);
    show("", {});
    window.scrollTo(0, 0);
  }
  async function act(path, body = {}, done = () => show("")) {
    if (busy) return;
    wait(true);
    warn("");
    try {
      await api(path, body);
      set(await api("state"));
      done();
    } catch (e) {
      warn(e.message);
    } finally {
      wait(false);
    }
  }
  const change = (key, val) => filter({ ...f, [key]: val });
  const results = stays.filter(
    (s) =>
      (page !== "Saved" || saved(s._id)) &&
      f.q
        .trim()
        .toLowerCase()
        .split(/\s+/)
        .every((q) =>
          [s.title, s.area, s.city].join(" ").toLowerCase().includes(q),
        ) &&
      (!f.room || s.room === f.room) &&
      (!f.gender || s.gender === f.gender) &&
      (!f.budget || s.rent <= +f.budget) &&
      (!f.bond || s.bond <= +f.bond) &&
      f.features.every((a) => s.features.includes(a)),
  );
  if (sort !== "Recommended")
    results.sort((a, b) =>
      sort === "Top rated"
        ? (b.rating || 0) - (a.rating || 0)
        : (a.rent - b.rent) * (sort === "Lowest rent" ? 1 : -1),
    );
  const options = (list) => list.map((v) => <option key={v}>{v}</option>);
  const featureBoxes = (values, controlled = false) => (
    <div className="boxes">
      {amenities.map((a) => (
        <label key={a}>
          <input
            type="checkbox"
            name="features"
            value={a}
            {...(controlled
              ? {
                  checked: values.includes(a),
                  onChange: (e) =>
                    change(
                      "features",
                      e.target.checked
                        ? [...values, a]
                        : values.filter((x) => x !== a),
                    ),
                }
              : { defaultChecked: values.includes(a) })}
          />
          {a}
        </label>
      ))}
    </div>
  );
  const tabs = admin
    ? ["Explore", "Manage stays", "Bookings"]
    : ["Explore", "Saved", "My bookings"];
  const bookingPage = page.endsWith("ookings");
  const auth = ["Login", "Sign up"].includes(modal),
    signup = modal === "Sign up";
  const terms = (s) => (
    <div className="terms">
      <span>
        Monthly rent<b>{money(s.rent)}</b>
      </span>
      <span>
        Refundable deposit<b>{money(s.deposit)}</b>
      </span>
      <span>
        Minimum stay<b>{s.bond ? s.bond + " months" : "No lock-in"}</b>
      </span>
    </div>
  );
  const photo = (s) => <img src={"/rooms/" + s.photo + ".jpg"} alt={s.title} />;
  return (
    <>
      {data.offline && (
        <div
          role="status"
          style={{ textAlign: "center", padding: 10, background: "#fff3d8" }}
        >
          Sample listings · Sign-in and bookings are temporarily unavailable.{" "}
          <a href="/">Retry</a>
        </div>
      )}
      <header>
        <div className="wrap bar">
          <button className="logo" onClick={() => navigate("Explore")}>
            <House fill="currentColor" />
            <strong>
              Stay<span>verse</span>
            </strong>
          </button>
          <nav>
            {tabs.map((p, i) => {
              const Icon = [Compass, admin ? House : Heart, CalendarDays][i];
              return (
                <button
                  key={p}
                  className={page === p ? "active" : ""}
                  onClick={() => navigate(p)}
                >
                  <Icon />
                  {p}
                </button>
              );
            })}
          </nav>
          <div className="account">
            {user ? (
              <>
                <b>{user.username}</b>
                <button
                  title="Log out"
                  onClick={() => act("logout", {}, () => navigate("Explore"))}
                >
                  <LogOut />
                </button>
              </>
            ) : (
              <>
                <button onClick={() => show("Login", {})}>Log in</button>
                <button className="primary" onClick={() => show("Sign up", {})}>
                  Sign up
                </button>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="wrap">
        {page === "Explore" && (
          <section className="hero">
            <City />
            <div className="intro">
              <h1>
                Find your <em>next stay.</em>
              </h1>
              <p>Discover furnished PGs and rooms for monthly rent.</p>
              <form
                className="search"
                onSubmit={(e) => {
                  e.preventDefault();
                  document
                    .querySelector(".heading")
                    .scrollIntoView({ behavior: "smooth" });
                }}
              >
                <label>
                  <MapPin />
                  <span>
                    Location
                    <input
                      placeholder="City or locality"
                      value={f.q}
                      onChange={(e) => change("q", e.target.value)}
                    />
                  </span>
                </label>
                <label>
                  <BedDouble />
                  <span>
                    Room type
                    <select
                      value={f.room}
                      onChange={(e) => change("room", e.target.value)}
                    >
                      <option value="">Any type</option>
                      {options(rooms)}
                    </select>
                  </span>
                  <ChevronDown />
                </label>
                <label>
                  <Wallet />
                  <span>
                    Budget
                    <select
                      value={f.budget}
                      onChange={(e) => change("budget", e.target.value)}
                    >
                      <option value="">Any budget</option>
                      {[8000, 10000, 12000, 15000, 20000].map((n) => (
                        <option key={n} value={n}>
                          Up to {money(n)}
                        </option>
                      ))}
                    </select>
                  </span>
                  <ChevronDown />
                </label>
                <button className="primary">
                  <Search />
                  Search
                </button>
              </form>
              <div className="popular">
                Popular
                {[...new Set(stays.map((s) => s.city))].slice(0, 5).map((c) => (
                  <button
                    className={f.q === c ? "chosen" : ""}
                    key={c}
                    onClick={() => change("q", f.q === c ? "" : c)}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}
        <div className="heading">
          <h2>
            {page === "Explore"
              ? f === fields
                ? "Explore stays"
                : "Matching stays"
              : page}{" "}
            <small>{bookingPage ? bookings.length : results.length}</small>
          </h2>
          {!bookingPage && (
            <div className="controls">
              {admin && (
                <button className="primary" onClick={() => show("Edit", {})}>
                  + Add stay
                </button>
              )}
              {f !== fields && (
                <button onClick={() => filter(fields)}>Clear</button>
              )}
              <button onClick={() => show("Filters")}>
                <SlidersHorizontal />
                Filters
              </button>
              <label>
                <ArrowUpDown />
                <select
                  aria-label="Sort stays"
                  value={sort}
                  onChange={(e) => order(e.target.value)}
                >
                  {options([
                    "Recommended",
                    "Lowest rent",
                    "Highest rent",
                    "Top rated",
                  ])}
                </select>
                <ChevronDown />
              </label>
            </div>
          )}
        </div>
        {!modal && error && <p role="alert">{error}</p>}
        {bookingPage ? (
          bookings.map((b) => (
            <section className="record" key={b._id}>
              <h3>
                {b.title} · {b.city}
              </h3>
              <p>
                {admin && b.user + " · "}Move-in {b.date} ·{" "}
                {b.cancelled ? "Cancelled" : "Confirmed"} · Demo
              </p>
              {terms(b)}
              {!b.cancelled && (
                <button onClick={() => show("Cancel booking", b)}>
                  Cancel booking
                </button>
              )}
            </section>
          ))
        ) : (
          <div className="grid">
            {results.map((s) => (
              <section className="card" key={s._id}>
                <div className="picture">
                  {photo(s)}
                  <b className={"tag g" + genders.indexOf(s.gender)}>
                    {s.gender}
                  </b>
                  {!admin && (
                    <button
                      className="heart"
                      aria-label={"Save " + s.title}
                      aria-pressed={!!saved(s._id)}
                      onClick={() =>
                        user
                          ? act("save/" + s._id, { saved: !saved(s._id) })
                          : show("Login", s)
                      }
                    >
                      <Heart fill={saved(s._id) ? "currentColor" : "none"} />
                    </button>
                  )}
                </div>
                <div className="info">
                  <div className="line">
                    <button
                      className="title"
                      onClick={() => show("Details", s)}
                    >
                      {s.title}
                    </button>
                    {s.rating && (
                      <b>
                        <Star />
                        {s.rating}
                      </b>
                    )}
                  </div>
                  <p>
                    <MapPin />
                    {s.area}, {s.city}
                  </p>
                  <div className="features">
                    <span>
                      <BedDouble />
                      {s.room}
                    </span>
                    {s.features.slice(0, 2).map((a) => {
                      const Icon = [
                        Wifi,
                        Utensils,
                        Snowflake,
                        WashingMachine,
                        Car,
                        Dumbbell,
                      ][amenities.indexOf(a)];
                      return (
                        <span key={a}>
                          <Icon />
                          {a}
                        </span>
                      );
                    })}
                  </div>
                  <div className="line price">
                    <span>
                      <strong>{money(s.rent)}</strong> / month
                    </span>
                    <em>{s.bond ? s.bond + " mo. min" : "No lock-in"}</em>
                  </div>
                </div>
              </section>
            ))}
          </div>
        )}
        {!(bookingPage ? bookings : results).length && (
          <div className="empty">
            <h3>
              {bookingPage
                ? "No bookings yet"
                : page === "Saved"
                  ? "No saved stays match"
                  : "No matching stays"}
            </h3>
            <button className="primary" onClick={() => navigate("Explore")}>
              Explore all stays
            </button>
          </div>
        )}
      </main>
      {modal && (
        <Modal close={() => show("")}>
          {modal === "Offline" && (
            <>
              <h2>Accounts temporarily unavailable</h2>
              <p>
                You can still explore sample stays. Please try again later to
                sign in, save or book a room.
              </p>
            </>
          )}
          {auth && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                act(
                  "auth",
                  {
                    ...Object.fromEntries(new FormData(e.target)),
                    role,
                    signup,
                  },
                  () => (item._id ? show("Details") : navigate("Explore")),
                );
              }}
            >
              <h2>
                {signup ? "Create renter account" : "Log in to Stayverse"}
              </h2>
              {!signup && (
                <div className="tabs">
                  {["user", "admin"].map((v, i) => (
                    <button
                      type="button"
                      className={role === v ? "primary" : ""}
                      key={v}
                      onClick={() => choose(v)}
                    >
                      {i ? <ShieldCheck /> : <Users />}
                      {i ? "Admin" : "Renter"}
                    </button>
                  ))}
                </div>
              )}
              {!demo && !signup && role === "admin" && (
                <p>
                  Only the site owner can create admin accounts. Use the admin
                  credentials configured on the hosting service. Public signup
                  creates a renter account.
                </p>
              )}
              {demo && !signup && (
                <p>
                  Demo login ·{" "}
                  {role === "admin" ? "admin / admin123" : "renter / renter123"}
                </p>
              )}
              <label>
                Username
                <input name="username" required />
              </label>
              {signup && (
                <label>
                  Email
                  <input type="email" name="email" required />
                </label>
              )}
              <label>
                Password
                <input
                  type="password"
                  minLength={signup ? 8 : 1}
                  required
                  name="password"
                />
              </label>
              <button className="primary" disabled={busy}>
                {modal}
              </button>
              <button
                type="button"
                onClick={() => {
                  choose("user");
                  show(signup ? "Login" : "Sign up");
                }}
              >
                {signup
                  ? "Already registered? Log in"
                  : "Create renter account"}
              </button>
            </form>
          )}
          {modal === "Filters" && (
            <>
              <h2>Filters</h2>
              <label>
                Residents
                <select
                  value={f.gender}
                  onChange={(e) => change("gender", e.target.value)}
                >
                  <option value="">All</option>
                  {options(genders)}
                </select>
              </label>
              <label>
                Maximum lock-in
                <select
                  value={f.bond}
                  onChange={(e) => change("bond", e.target.value)}
                >
                  <option value="">Any duration</option>
                  <option value="0">No lock-in</option>
                  <option value="3">3 months</option>
                  <option value="6">6 months</option>
                </select>
              </label>
              <h3>Included amenities</h3>
              {featureBoxes(f.features, true)}
              <button className="primary" onClick={() => show("")}>
                Show {results.length} stays
              </button>
              <button onClick={() => filter(fields)}>Reset all</button>
            </>
          )}
          {modal === "Details" && (
            <>
              {photo(item)}
              <h2>{item.title}</h2>
              <p>
                {item.area}, {item.city} · {item.gender} · {item.room}
              </p>
              {terms(item)}
              <p>Furnished · {item.features.join(" · ")}</p>
              {admin ? (
                <>
                  <button className="primary" onClick={() => show("Edit")}>
                    Edit stay
                  </button>
                  <button onClick={() => show("Archive stay")}>
                    Archive stay
                  </button>
                </>
              ) : !user ? (
                <button className="primary" onClick={() => show("Login")}>
                  Log in to book
                </button>
              ) : bookings.some((b) => !b.cancelled && b.stay === item._id) ? (
                <button
                  className="primary"
                  onClick={() => navigate("My bookings")}
                >
                  View my booking
                </button>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    act(
                      "book/" + item._id,
                      {
                        date: e.target.date.value,
                        rent: item.rent,
                        deposit: item.deposit,
                        bond: item.bond,
                      },
                      () => show("Booked"),
                    );
                  }}
                >
                  <label>
                    Move-in date
                    <input
                      type="date"
                      required
                      name="date"
                      min={new Date(Date.now() + 19800000)
                        .toISOString()
                        .slice(0, 10)}
                    />
                  </label>
                  <p>
                    First month + deposit · {money(item.rent + item.deposit)}
                    <br />
                    Demo only. No payment will be taken.
                  </p>
                  <button className="primary" disabled={busy}>
                    Confirm demo booking
                  </button>
                </form>
              )}
            </>
          )}
          {modal === "Booked" && (
            <>
              <CheckCircle />
              <h2>Demo booking confirmed</h2>
              <p>{item.title} · No money was charged.</p>
              <button
                className="primary"
                onClick={() => navigate("My bookings")}
              >
                View my bookings
              </button>
            </>
          )}
          {["Archive stay", "Cancel booking"].includes(modal) && (
            <>
              <h2>{modal}?</h2>
              <p>{item.title}</p>
              <button
                className="primary"
                onClick={() =>
                  modal === "Archive stay"
                    ? act("admin/stays", { id: item._id, archive: true })
                    : act("cancel/" + item._id)
                }
              >
                {modal}
              </button>
            </>
          )}
          {modal === "Edit" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const values = new FormData(e.target);
                act("admin/stays", {
                  id: item._id,
                  ...Object.fromEntries(values),
                  features: values.getAll("features"),
                });
              }}
            >
              <h2>{item._id ? "Edit" : "Add"} stay</h2>
              {[
                "title",
                "area",
                "city",
                "rent",
                "deposit",
                "bond",
                "photo",
              ].map((k, i) => (
                <label key={k}>
                  {
                    [
                      "Name",
                      "Locality",
                      "City",
                      "Monthly rent (₹)",
                      "Deposit (₹)",
                      "Minimum months",
                      "Room photo (1–12)",
                    ][i]
                  }
                  <input
                    name={k}
                    required
                    type={i < 3 ? "text" : "number"}
                    min={i === 6 ? 1 : 0}
                    max={i === 6 ? 12 : undefined}
                    defaultValue={item[k]}
                  />
                </label>
              ))}
              <label>
                Room
                <select name="room" defaultValue={item.room}>
                  {options(rooms)}
                </select>
              </label>
              <label>
                Residents
                <select name="gender" defaultValue={item.gender}>
                  {options(genders)}
                </select>
              </label>
              {featureBoxes(item.features || [])}
              <button className="primary">Save stay</button>
            </form>
          )}
          {error && <p role="alert">{error}</p>}
        </Modal>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
