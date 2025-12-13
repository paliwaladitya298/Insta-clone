const express = require("express");
const { getDb } = require("../db");
const { authRequired } = require("../middleware/auth");

const router = express.Router();

function enrichPost(post, db) {
  const author = db.users.find((u) => u.id === post.authorId);
  const comments = (post.comments || []).map((c) => {
    const commentAuthor = db.users.find((u) => u.id === c.authorId);
    return {
      ...c,
      author: commentAuthor ? { id: commentAuthor.id, username: commentAuthor.username } : null,
    };
  });

  return {
    ...post,
    author: author ? { id: author.id, username: author.username } : null,
    comments,
    likesCount: (post.likes || []).length,
    commentsCount: comments.length,
  };
}

router.get("/", authRequired, (req, res) => {
  const db = getDb();
  const me = db.users.find((u) => u.id === req.user.id);

  if (!me) {
    return res.status(401).json({ message: "Invalid user" });
  }

  const followingSet = new Set(me.following || []);

  const feed = db.posts
    .filter((p) => followingSet.has(p.authorId))
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .map((p) => enrichPost(p, db));

  return res.json(feed);
});

module.exports = router;
