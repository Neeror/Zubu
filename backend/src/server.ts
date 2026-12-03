import Fastify from "fastify";
import cors from "@fastify/cors";
import cookie from "@fastify/cookie";
import rateLimit from "@fastify/rate-limit";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import dotenv from "dotenv";
dotenv.config();
const app = Fastify({ logger: true, bodyLimit: 4096 });
await app.register(cors, {
  origin: [
    "http://127.0.0.1:5173",
    "http://localhost:5173",
    "http://127.0.0.1:4173",
    "http://localhost:4173",
  ],
  credentials: true,
});
await app.register(cookie);
await app.register(rateLimit, { max: 5, timeWindow: 60000 });
const file = path.resolve("data/db.json");
fs.mkdirSync(path.dirname(file), { recursive: true });
type DB = {
  appointments: any[];
  services: any[];
  doctors: any[];
  admin?: { username: string; password: string };
  sessions: Record<string, string>;
};
function db(): DB {
  if (!fs.existsSync(file))
    fs.writeFileSync(
      file,
      JSON.stringify({
        appointments: [],
        services: [],
        doctors: [],
        sessions: {},
      }),
    );
  return JSON.parse(fs.readFileSync(file, "utf8"));
}
function save(d: DB) {
  fs.writeFileSync(file, JSON.stringify(d, null, 2));
}
const catalog = JSON.parse(
  fs.readFileSync(
    new URL("../../frontend/src/catalog.json", import.meta.url),
    "utf8",
  ),
);
const doctors = JSON.parse(
  fs.readFileSync(
    new URL("../../frontend/src/doctors.json", import.meta.url),
    "utf8",
  ),
).items;
if (process.argv.includes("--setup")) {
  const d = db();
  d.services = catalog.categories.flatMap((c: any) =>
    c.services.map((s: any) => ({
      ...s,
      categoryId: c.id,
      categoryName: c.name,
      categoryTitle: c.title,
    })),
  );
  if (!d.doctors.length) d.doctors = doctors;
  save(d);
  console.log("Local demo data initialized");
  process.exit(0);
}
if (process.argv.includes("--admin-setup")) {
  const d = db();
  if (!d.admin) {
    const username = process.env.ADMIN_USERNAME || "admin",
      password =
        process.env.ADMIN_PASSWORD ||
        crypto.randomBytes(18).toString("base64url");
    if (process.env.ADMIN_PASSWORD && password.length < 12)
      throw Error("ADMIN_PASSWORD must be at least 12 chars");
    d.admin = {
      username,
      password: crypto
        .scryptSync(password, "emal-local-salt", 64)
        .toString("hex"),
    };
    save(d);
    fs.mkdirSync("data", { recursive: true });
    fs.writeFileSync(
      "data/admin-access.txt",
      `username=${username}\npassword=${password}\n`,
      { mode: 0o600 },
    );
    console.log("New admin credentials saved to data/admin-access.txt");
  } else console.log("Admin already exists");
  process.exit(0);
}
app.get("/api/health", async () => ({ status: "ok" }));
app.get("/api/catalog", async () => {
  const d = db();
  const groups = catalog.categories.map((c: any) => ({
    ...c,
    services: c.services.map((s: any) => ({
      ...s,
      price: d.services.find((x: any) => x.id === s.id)?.price ?? s.price,
    })),
  }));
  return { demoPrices: true, categories: groups };
});
app.get("/api/doctors", async () => ({ items: db().doctors }));
app.post("/api/appointments", async (req, reply) => {
  const b = req.body as any,
    keys = [
      "requestId",
      "name",
      "phone",
      "directionId",
      "preferredDate",
      "consent",
    ];
  if (
    !b ||
    Object.keys(b).length !== 6 ||
    keys.some((k) => !(k in b)) ||
    b.consent !== true
  )
    return reply.code(400).send({ message: "Некорректные данные" });
  const d = db(),
    digits = String(b.phone).replace(/\D/g, "");
  if (
    String(b.name).trim().length < 2 ||
    /[\x00-\x1f]/.test(b.name) ||
    digits.length !== 12 ||
    !digits.startsWith("380") ||
    !/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(b.requestId) ||
    (b.directionId &&
      !catalog.categories.some((c: any) => c.id === b.directionId))
  )
    return reply.code(400).send({ message: "Некорректные данные" });
  const phone = "+380" + digits.slice(3),
    hash = crypto
      .createHash("sha256")
      .update(
        [String(b.name).trim(), phone, b.directionId, b.preferredDate].join(
          "|",
        ),
      )
      .digest("hex"),
    existing = d.appointments.find((x) => x.id === b.requestId);
  if (existing)
    return existing.hash === hash
      ? reply.code(200).send({ id: existing.id, status: "received" })
      : reply.code(409).send({ message: "Request ID conflict" });
  const row = {
    id: b.requestId,
    name: String(b.name).trim(),
    phone,
    directionId: b.directionId,
    preferredDate: b.preferredDate,
    consent: 1,
    doctorId: "",
    createdAt: new Date().toISOString(),
    hash,
  };
  d.appointments.unshift(row);
  save(d);
  return reply.code(201).send({ id: row.id, status: "received" });
});
function auth(req: any) {
  const token = req.cookies.emal_admin_session,
    d = db();
  return token &&
    d.sessions[crypto.createHash("sha256").update(token).digest("hex")]
    ? d
    : null;
}
app.post(
  "/api/admin/login",
  { config: { rateLimit: { max: 5, timeWindow: 60000 } } },
  async (req: any, reply) => {
    const b = req.body || {},
      d = db(),
      candidate = crypto.scryptSync(
        String(b.password || ""),
        "emal-local-salt",
        64,
      );
    if (
      !d.admin ||
      b.username !== d.admin.username ||
      !crypto.timingSafeEqual(candidate, Buffer.from(d.admin.password, "hex"))
    )
      return reply.code(401).send({ message: "Неверный логин или пароль" });
    const token = crypto.randomBytes(32).toString("base64url");
    d.sessions[crypto.createHash("sha256").update(token).digest("hex")] =
      String(Date.now() + 28800000);
    save(d);
    reply.setCookie("emal_admin_session", token, {
      httpOnly: true,
      path: "/api/admin",
      sameSite: "lax",
      secure: false,
      maxAge: 28800,
    });
    return { username: d.admin.username };
  },
);
app.get("/api/admin/session", async (req: any, reply) => {
  if (!auth(req)) return reply.code(401).send({ message: "Unauthorized" });
  return { status: "ok", username: db().admin?.username };
});
app.post("/api/admin/logout", async (req: any, reply) => {
  const token = req.cookies.emal_admin_session,
    d = db();
  if (token)
    delete d.sessions[crypto.createHash("sha256").update(token).digest("hex")];
  save(d);
  reply.clearCookie("emal_admin_session", { path: "/api/admin" });
  return { status: "ok" };
});
app.get("/api/admin/appointments", async (req: any, reply) => {
  if (!auth(req)) return reply.code(401).send({ message: "Unauthorized" });
  const d = db(),
    q = String(req.query.search || "").toLowerCase(),
    items = d.appointments.filter((x) =>
      (x.name + x.phone).toLowerCase().includes(q),
    ),
    page = Math.max(1, Number(req.query.page) || 1);
  return {
    items: items.slice((page - 1) * 20, page * 20),
    total: items.length,
    page,
  };
});
app.patch("/api/admin/services/:id", async (req: any, reply) => {
  if (!auth(req)) return reply.code(401).send({ message: "Unauthorized" });
  const d = db(),
    s = d.services.find((x) => x.id === (req.params as any).id),
    price = (req.body as any)?.price;
  if (!s) return reply.code(404).send({ message: "Not found" });
  if (!Number.isInteger(price) || price < 0 || price > 10000000)
    return reply.code(400).send({ message: "Invalid price" });
  s.price = price;
  save(d);
  return { item: s };
});
app.get("/api/admin/doctors", async (req: any, reply) => {
  if (!auth(req)) return reply.code(401).send({ message: "Unauthorized" });
  return { items: db().doctors };
});
app.post("/api/admin/doctors", async (req: any, reply) => {
  if (!auth(req)) return reply.code(401).send({ message: "Unauthorized" });
  const d = db(),
    item = { ...(req.body as object), id: crypto.randomUUID() };
  d.doctors.push(item);
  save(d);
  return reply.code(201).send({ item });
});
app.delete("/api/admin/doctors/:id", async (req: any, reply) => {
  if (!auth(req)) return reply.code(401).send({ message: "Unauthorized" });
  const d = db();
  d.doctors = d.doctors.filter((x) => x.id !== (req.params as any).id);
  save(d);
  return { status: "ok" };
});
app.listen({ host: "127.0.0.1", port: 3001 });
