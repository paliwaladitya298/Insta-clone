const express = require("express");
const { v4: uuidv4 } = require("uuid");
const { updateDb, getDb } = require("../db");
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

router.get("/explore", authRequired, (req, res) => {
  const db = getDb();

  const posts = db.posts
    .slice()
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .map((p) => enrichPost(p, db));

  return res.json(posts);
});

router.post("/", authRequired, (req, res) => {
  const { imageUrl, caption } = req.body || {};

  if (!imageUrl) {
    return res.status(400).json({ message: "imageUrl required" });
  }

  const created = updateDb((db) => {
    const post = {
      id: uuidv4(),
      authorId: req.user.id,
      imageUrl: String(imageUrl).trim(),
      caption: caption ? String(caption).trim() : "",
      likes: [],
      comments: [],
      createdAt: new Date().toISOString(),
    };

    db.posts.push(post);
    return post;
  });

  const db = getDb();
  return res.status(201).json(enrichPost(created, db));
});

router.get("/:id", authRequired, (req, res) => {
  const db = getDb();
  const post = db.posts.find((p) => p.id === req.params.id);

  if (!post) {
    return res.status(404).json({ message: "Post not found" });
  }

  return res.json(enrichPost(post, db));
});

router.post("/:id/like", authRequired, (req, res) => {
  const postId = req.params.id;
  const userId = req.user.id;

  const result = updateDb((db) => {
    const post = db.posts.find((p) => p.id === postId);
    if (!post) return { error: "Post not found" };

    post.likes = post.likes || [];
    if (!post.likes.includes(userId)) {
      post.likes.push(userId);

      if (post.authorId !== userId) {
        db.activities.push({
          id: uuidv4(),
          type: "like",
          actorId: userId,
          targetUserId: post.authorId,
          postId,
          createdAt: new Date().toISOString(),
        });
      }
    }

    return { ok: true };
  });

  if (result?.error) {
    return res.status(404).json({ message: result.error });
  }

  return res.json({ ok: true });
});

router.post("/:id/unlike", authRequired, (req, res) => {
  const postId = req.params.id;
  const userId = req.user.id;

  const result = updateDb((db) => {
    const post = db.posts.find((p) => p.id === postId);
    if (!post) return { error: "Post not found" };

    post.likes = (post.likes || []).filter((x) => x !== userId);
    return { ok: true };
  });

  if (result?.error) {
    return res.status(404).json({ message: result.error });
  }

  return res.json({ ok: true });
});

router.post("/:id/comments", authRequired, (req, res) => {
  const postId = req.params.id;
  const { text } = req.body || {};

  if (!text) {
    return res.status(400).json({ message: "text required" });
  }

  const result = updateDb((db) => {
    const post = db.posts.find((p) => p.id === postId);
    if (!post) return { error: "Post not found" };

    post.comments = post.comments || [];
    const comment = {
      id: uuidv4(),
      authorId: req.user.id,
      text: String(text).trim(),
      createdAt: new Date().toISOString(),
    };

    post.comments.push(comment);

    if (post.authorId !== req.user.id) {
      db.activities.push({
        id: uuidv4(),
        type: "comment",
        actorId: req.user.id,
        targetUserId: post.authorId,
        postId,
        createdAt: new Date().toISOString(),
      });
    }

    return { ok: true };
  });

  if (result?.error) {
    return res.status(404).json({ message: result.error });
  }

  const db = getDb();
  const post = db.posts.find((p) => p.id === postId);
  return res.status(201).json(enrichPost(post, db));
});

module.exports = router;
