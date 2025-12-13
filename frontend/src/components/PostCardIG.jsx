import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { getCachedUser } from "../auth";
import { ChatIcon, HeartIcon } from "./Icons.jsx";

export default function PostCardIG({ post, onRefresh }) {
  const me = getCachedUser();
  const [busy, setBusy] = useState(false);

  const likedByMe = useMemo(() => {
    return (post.likes || []).includes(me?.id);
  }, [post.likes, me?.id]);

  async function toggleLike() {
    setBusy(true);
    try {
      if (likedByMe) await api.post(`/posts/${post.id}/unlike`);
      else await api.post(`/posts/${post.id}/like`);
      await onRefresh?.();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="igPost">
      <div className="igPostHeader">
        <Link className="igPostUser" to={`/users/${post.author?.id}`}>
          {post.author?.username || "unknown"}
        </Link>
        <Link className="igMuted" to={`/posts/${post.id}`} aria-label="Open post">
          ...
        </Link>
      </div>

      <Link to={`/posts/${post.id}`}>
        <img className="igPostImg" src={post.imageUrl} alt="post" />
      </Link>

      <div className="igPostActions">
        <button
          className="igInlineBtn"
          disabled={busy}
          onClick={toggleLike}
          title={likedByMe ? "Unlike" : "Like"}
        >
          <HeartIcon active color={likedByMe ? "var(--accent1)" : "#111"} />
        </button>
        <Link className="igInlineBtn" to={`/posts/${post.id}`} title="Comment">
          <ChatIcon active />
        </Link>
      </div>

      <div className="igPostMeta">
        <b>{post.likesCount ?? (post.likes || []).length}</b> likes
      </div>

      {post.caption ? (
        <div className="igPostCaption">
          <b>{post.author?.username || "unknown"}</b> {post.caption}
        </div>
      ) : null}
    </div>
  );
}
