const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/users");
const postRoutes = require("./routes/posts");
const feedRoutes = require("./routes/feed");
const activityRoutes = require("./routes/activity");
const { authRequired } = require("./middleware/auth");
const { getDb } = require("./db");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ ok: true }));

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/feed", feedRoutes);
app.use("/api/activity", activityRoutes);

app.get("/api/me", authRequired, (req, res) => {
  const db = getDb();
  const me = db.users.find((u) => u.id === req.user.id);

  if (!me) {
    return res.status(401).json({ message: "Invalid user" });
  }

  return res.json({
    id: me.id,
    username: me.username,
    email: me.email,
    followersCount: me.followers.length,
    followingCount: me.following.length,
  });
});

const port = Number(process.env.PORT || 4000);

if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = "dev_secret_change_me";
}

app.listen(port, () => {
  console.log(`API running on http://localhost:${port}`);
});
