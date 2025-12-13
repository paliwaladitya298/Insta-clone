import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api";
import { getCachedUser } from "../auth";
import { ChatIcon, HeartIcon } from "../components/Icons.jsx";

export default function PostDetail() {
  const { id } = useParams();
  const me = getCachedUser();

  const [post, setPost] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [comment, setComment] = useState("");

  const likedByMe = useMemo(() => {
    return (post?.likes || []).includes(me?.id);
  }, [post?.likes, me?.id]);

  const load = useCallback(async () => {
    const res = await api.get(`/posts/${id}`);
    setPost(res.data);
  }, [id]);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError("");
    load()
      .catch((e) => mounted && setError(e?.response?.data?.message || "Failed to load post"))
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, [load]);

  async function toggleLike() {
    if (!post) return;
    setBusy(true);
    try {
      if (likedByMe) await api.post(`/posts/${post.id}/unlike`);
      else await api.post(`/posts/${post.id}/like`);
      await load();
    } finally {
      setBusy(false);
    }
  }

  async function addComment() {
    if (!comment.trim()) return;
    setBusy(true);
    try {
      await api.post(`/posts/${id}/comments`, { text: comment });
      setComment("");
      await load();
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <div className="igEmpty">Loading...</div>;
  if (error) return <div className="igEmpty">{error}</div>;
  if (!post) return null;

  return (
    <div>
      <div className="igPostHeader">
        <Link className="igPostUser" to={`/users/${post.author?.id}`}>
          {post.author?.username || "unknown"}
        </Link>
        <span className="igMuted igSmall">{new Date(post.createdAt).toLocaleString()}</span>
      </div>

      <img className="igPostImg" src={post.imageUrl} alt="post" />

      <div className="igPostActions">
        <button className="igInlineBtn" disabled={busy} onClick={toggleLike} title={likedByMe ? "Unlike" : "Like"}>
          <HeartIcon active color={likedByMe ? "var(--accent1)" : "#111"} />
        </button>
        <button className="igInlineBtn" disabled title="Comments">
          <ChatIcon active />
        </button>
      </div>

      <div className="igPostMeta">
        <b>{(post.likes || []).length}</b> likes
      </div>

      {post.caption ? (
        <div className="igPostCaption">
          <b>{post.author?.username || "unknown"}</b> {post.caption}
        </div>
      ) : null}

      <div className="igPage" style={{ paddingTop: 8 }}>
        <div className="igFieldRow" style={{ marginBottom: 10 }}>
          <input
            className="igInput"
            placeholder="Add a comment..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
        </div>
        <button className={"igBtn " + (comment.trim() ? "igBtnGrad" : "igBtnSoft")} disabled={busy || !comment.trim()} onClick={addComment}>
          Send
        </button>

        <div style={{ height: 12 }} />

        {(post.comments || []).map((c) => (
          <div key={c.id} style={{ padding: "10px 0", borderBottom: "1px solid var(--line)" }}>
            <b>{c.author?.username || "unknown"}</b> <span className="igMuted">{c.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
