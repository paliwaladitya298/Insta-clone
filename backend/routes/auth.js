const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");
const { updateDb } = require("../db");

const router = express.Router();

function signToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

router.post("/signup", (req, res) => {
  const { username, email, password } = req.body || {};

  if (!username || !email || !password) {
    return res.status(400).json({ message: "username, email, password required" });
  }

  const normalizedEmail = String(email).trim().toLowerCase();

  const result = updateDb((db) => {
    const existing = db.users.find((u) => u.email === normalizedEmail);
    if (existing) {
      return { error: "Email already in use" };
    }

    const passwordHash = bcrypt.hashSync(password, 10);
    const user = {
      id: uuidv4(),
      username: String(username).trim(),
      email: normalizedEmail,
      passwordHash,
      followers: [],
      following: [],
      createdAt: new Date().toISOString(),
    };

    db.users.push(user);
    return { user };
  });

  if (result?.error) {
    return res.status(409).json({ message: result.error });
  }

  const token = signToken(result.user);

  return res.json({
    token,
    user: { id: result.user.id, username: result.user.username, email: result.user.email },
  });
});

router.post("/login", (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ message: "email and password required" });
  }

  const normalizedEmail = String(email).trim().toLowerCase();

  let foundUser = null;
  updateDb((db) => {
    foundUser = db.users.find((u) => u.email === normalizedEmail) || null;
  });

  if (!foundUser) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const ok = bcrypt.compareSync(password, foundUser.passwordHash);
  if (!ok) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const token = signToken(foundUser);
  return res.json({
    token,
    user: { id: foundUser.id, username: foundUser.username, email: foundUser.email },
  });
});

module.exports = router;
