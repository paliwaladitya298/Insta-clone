const express = require("express");
const { getDb } = require("../db");
const { authRequired } = require("../middleware/auth");

const router = express.Router();

router.get("/", authRequired, (req, res) => {
  const db = getDb();
  const meId = req.user.id;

  const activities = (db.activities || [])
    .filter((a) => a.targetUserId === meId)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .slice(0, 50)
    .map((a) => {
      const actor = db.users.find((u) => u.id === a.actorId);
      const post = a.postId ? db.posts.find((p) => p.id === a.postId) : null;

      return {
        ...a,
        actor: actor ? { id: actor.id, username: actor.username } : null,
        post: post ? { id: post.id, imageUrl: post.imageUrl } : null,
      };
    });

  return res.json(activities);
});

module.exports = router;
