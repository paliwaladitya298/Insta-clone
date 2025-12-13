import React, { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api";
import { getCachedUser } from "../auth";
import PostCardIG from "../components/PostCardIG.jsx";

export default function Profile() {
  const { id } = useParams();
  const me = getCachedUser();

  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const res = await api.get(`/users/${id}`);
    setData(res.data);
  }, [id]);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError("");
    load()
      .catch((e) => mounted && setError(e?.response?.data?.message || "Failed to load profile"))
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, [load]);

  async function toggleFollow() {
    if (!data?.user) return;
    setBusy(true);
    try {
      if (data.user.isFollowing) {
        await api.post(`/users/${id}/unfollow`);
      } else {
        await api.post(`/users/${id}/follow`);
      }
      await load();
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <div className="igEmpty">Loading...</div>;
  if (error) return <div className="igEmpty">{error}</div>;
  if (!data) return null;

  const isMe = me?.id === data.user.id;

  return (
    <div className="igPage">
      <div className="igProfileHeader">
        <div className="igProfileAvatar">{(data.user.username || "U").slice(0, 1).toUpperCase()}</div>
        <div className="igCounts">
          <div className="igCount">
            <div className="igCountNum">{(data.posts || []).length}</div>
            <div className="igCountLbl">Posts</div>
          </div>
          <div className="igCount">
            <div className="igCountNum">{data.user.followersCount}</div>
            <div className="igCountLbl">Followers</div>
          </div>
          <div className="igCount">
            <div className="igCountNum">{data.user.followingCount}</div>
            <div className="igCountLbl">Following</div>
          </div>
        </div>
      </div>

      <div style={{ padding: "0 14px 10px", fontWeight: 700 }}>@{data.user.username}</div>

      {!isMe ? (
        <div style={{ padding: "0 14px 14px" }}>
          <button
            className={data.user.isFollowing ? "igBtn igBtnSoft" : "igBtn igBtnGrad"}
            style={{ width: "100%" }}
            disabled={busy}
            onClick={toggleFollow}
          >
            {data.user.isFollowing ? "Unfollow" : "Follow"}
          </button>
        </div>
      ) : null}

      {(data.posts || []).length ? null : <div className="igEmpty">No posts yet</div>}

      {(data.posts || []).map((p) => (
        <PostCardIG key={p.id} post={p} onRefresh={load} />
      ))}
    </div>
  );
}
