const test = require("node:test"),
  assert = require("node:assert/strict"),
  mongoose = require("mongoose");
const db =
  "stayverse_test_" + require("crypto").randomUUID().replaceAll("-", "");
Object.assign(process.env, {
  ATLASDB_URL: "mongodb://127.0.0.1:27017/" + db,
  SECRET: db,
  PORT: "0",
  ADMIN_USERNAME: "manager",
  ADMIN_PASSWORD: "test-admin",
});
test("Renter and admin workflows", async (t) => {
  const server = await require("./app")();
  t.after(async () => {
    server.close();
    if (mongoose.connection.name === db)
      await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });
  let cookie = "";
  async function call(path, body, status = 200) {
    const r = await fetch(
      "http://127.0.0.1:" + server.address().port + "/api/" + path,
      {
        headers: { cookie, "content-type": "application/json" },
        method: body ? "POST" : "GET",
        body: JSON.stringify(body),
      },
    );
    cookie = r.headers.get("set-cookie")?.split(";")[0] || cookie;
    const result = await r.json();
    assert.equal(r.status, status, result.error || path);
    return result;
  }
  const s = (await call("state")).stays[0];
  await call("admin/stays", {}, 401);
  await call("auth", {
    signup: true,
    username: "student",
    password: "test-user",
    email: "a@example.test",
    role: "admin",
  });
  await call("admin/stays", {}, 403);
  await call("save/" + s._id, { saved: true });
  assert.deepEqual((await call("state")).user.saved, [s._id]);
  const terms = {
    date: "2099-01-01",
    rent: s.rent,
    deposit: s.deposit,
    bond: s.bond,
  };
  await call("book/" + s._id, { ...terms, date: "2020-01-01" }, 400);
  await call("book/" + s._id, terms);
  await call("book/" + s._id, terms, 409);
  const booking = (await call("state")).bookings[0];
  await call("cancel/" + booking._id, {});
  await call("logout", {});
  await call("auth", {
    username: "manager",
    password: "test-admin",
    role: "admin",
  });
  assert.equal((await call("state")).bookings[0].cancelled, true);
  const { _id, rating, __v, ...stay } = s;
  await call("admin/stays", stay);
  await call("admin/stays", { ...stay, id: _id, title: "Test edit" });
  assert.equal((await call("state")).stays[0].title, "Test edit");
  await call("admin/stays", { id: _id, archive: true });
  assert.equal((await call("state")).stays.length, 12);
});
