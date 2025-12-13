import React, { useCallback, useEffect, useState } from "react";
import { api } from "../api";
import PostCardIG from "../components/PostCardIG.jsx";

export default function Feed() {
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setError("");
    const res = await api.get("/feed");
    setPosts(res.data);
  }, []);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    load()
      .catch((e) => mounted && setError(e?.response?.data?.message || "Failed to load feed"))
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, [load]);

  return (
    <div>
      {loading ? <div className="igEmpty">Loading...</div> : null}
      {error ? <div className="igEmpty">{error}</div> : null}

      {!loading && !posts.length ? (
        <div className="igEmpty">
          <div style={{ fontSize: 18, marginBottom: 6, color: "#555" }}>No posts in your feed yet.</div>
          <div>Follow some users or create your first post!</div>
        </div>
      ) : null}

      {posts.map((p) => (
        <PostCardIG key={p.id} post={p} onRefresh={load} />
      ))}
    </div>
  );
}
