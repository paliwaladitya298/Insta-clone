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

 router.get("/", authRequired, (req, res) => {
   const db = getDb();
   const meId = req.user.id;
   const me = db.users.find((u) => u.id === meId);

   if (!me) {
     return res.status(401).json({ message: "Invalid user" });
   }

   const followingSet = new Set(me.following || []);

   const users = db.users
     .filter((u) => u.id !== meId)
     .map((u) => ({
       id: u.id,
       username: u.username,
       followersCount: (u.followers || []).length,
       followingCount: (u.following || []).length,
       isFollowing: followingSet.has(u.id),
     }))
     .sort((a, b) => a.username.localeCompare(b.username));

   return res.json(users);
 });

router.get("/:id", authRequired, (req, res) => {
  const { id } = req.params;
  const db = getDb();
  const user = db.users.find((u) => u.id === id);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  const viewerId = req.user.id;
  const isFollowing = user.followers.includes(viewerId);

  const posts = db.posts
    .filter((p) => p.authorId === user.id)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .map((p) => enrichPost(p, db));

  return res.json({
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      followersCount: user.followers.length,
      followingCount: user.following.length,
      isFollowing,
    },
    posts,
  });
});

router.post("/:id/follow", authRequired, (req, res) => {
  const targetId = req.params.id;
  const meId = req.user.id;

  if (targetId === meId) {
    return res.status(400).json({ message: "Cannot follow yourself" });
  }

  const result = updateDb((db) => {
    const me = db.users.find((u) => u.id === meId);
    const target = db.users.find((u) => u.id === targetId);

    if (!me || !target) {
      return { error: "User not found" };
    }

    if (!me.following.includes(targetId)) {
      me.following.push(targetId);
    }

    if (!target.followers.includes(meId)) {
      target.followers.push(meId);
    }

    db.activities.push({
      id: uuidv4(),
      type: "follow",
      actorId: meId,
      targetUserId: targetId,
      postId: null,
      createdAt: new Date().toISOString(),
    });

    return { ok: true };
  });

  if (result?.error) {
    return res.status(404).json({ message: result.error });
  }

  return res.json({ ok: true });
});

router.post("/:id/unfollow", authRequired, (req, res) => {
  const targetId = req.params.id;
  const meId = req.user.id;

  const result = updateDb((db) => {
    const me = db.users.find((u) => u.id === meId);
    const target = db.users.find((u) => u.id === targetId);

    if (!me || !target) {
      return { error: "User not found" };
    }

    me.following = me.following.filter((x) => x !== targetId);
    target.followers = target.followers.filter((x) => x !== meId);

    return { ok: true };
  });

  if (result?.error) {
    return res.status(404).json({ message: result.error });
  }

  return res.json({ ok: true });
});

module.exports = router;
