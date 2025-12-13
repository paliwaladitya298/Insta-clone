import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";

export default function Search() {
  const [query, setQuery] = useState("");
  const [posts, setPosts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyUserId, setBusyUserId] = useState(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    Promise.all([api.get("/posts/explore"), api.get("/users")])
      .then(([postsRes, usersRes]) => {
        if (!mounted) return;
        setPosts(postsRes.data);
        setUsers(usersRes.data);
      })
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, []);

  const q = query.trim().toLowerCase();

  const filteredUsers = useMemo(() => {
    if (!q) return [];
    return users
      .filter((u) => (u.username || "").toLowerCase().includes(q))
      .slice(0, 10);
  }, [users, q]);

  const filtered = useMemo(() => {
    if (!q) return [];
    return posts.filter(
      (p) =>
        (p.caption || "").toLowerCase().includes(q) ||
        (p.author?.username || "").toLowerCase().includes(q)
    );
  }, [posts, q]);

  async function toggleFollow(u) {
    setBusyUserId(u.id);
    try {
      if (u.isFollowing) await api.post(`/users/${u.id}/unfollow`);
      else await api.post(`/users/${u.id}/follow`);
      const res = await api.get("/users");
      setUsers(res.data);
    } finally {
      setBusyUserId(null);
    }
  }

  return (
    <div className="igPage">
      <div className="igSearchBar">
        <input
          className="igInput"
          placeholder="Search users..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {loading ? <div className="igEmpty">Loading...</div> : null}

      {!loading && !q ? (
        <div className="igEmpty">Search for users or posts.</div>
      ) : null}

      {q && filteredUsers.length ? (
        <div style={{ padding: "0 2px 12px" }}>
          {filteredUsers.map((u) => (
            <div key={u.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid var(--line)" }}>
              <Link to={`/users/${u.id}`} style={{ fontWeight: 700 }}>
                {u.username}
              </Link>
              <button
                className={u.isFollowing ? "igBtn igBtnSoft" : "igBtn igBtnGrad"}
                style={{ width: 110, padding: "10px 12px", fontSize: 14 }}
                disabled={busyUserId === u.id}
                onClick={() => toggleFollow(u)}
              >
                {u.isFollowing ? "Unfollow" : "Follow"}
              </button>
            </div>
          ))}
        </div>
      ) : null}

      <div className="igGrid">
        {filtered.map((p) => (
          <Link key={p.id} to={`/posts/${p.id}`} className="igGridItem">
            <img src={p.imageUrl} alt="" />
          </Link>
        ))}
      </div>

      {!loading && q && !filtered.length ? <div className="igEmpty">No results</div> : null}
    </div>
  );
}
