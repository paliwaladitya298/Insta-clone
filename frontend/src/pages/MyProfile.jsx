import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import { getCachedUser } from "../auth";

export default function MyProfile() {
  const meCached = getCachedUser();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    setLoading(true);

    api
      .get("/me")
      .then(async (res) => {
        const me = res.data;
        const profile = await api.get(`/users/${me.id}`);
        if (mounted) setData({ me, profile: profile.data });
      })
      .finally(() => mounted && setLoading(false));

    return () => {
      mounted = false;
    };
  }, []);

  if (loading) return <div className="igEmpty">Loading...</div>;
  if (!data) return null;

  const username = data.profile.user.username || meCached?.username || "me";
  const posts = data.profile.posts || [];

  return (
    <div className="igPage">
      <div className="igProfileTop">
        <div className="igProfileNameRow">
          <div className="igProfileHandle">{username.toLowerCase().replace(/\s+/g, "")}</div>
          <button className="igIconBtn" onClick={() => navigate("/logout")} title="Logout">
            ⚙
          </button>
        </div>

        <div className="igProfileHeader">
          <div className="igProfileAvatar">{username.slice(0, 1).toUpperCase()}</div>
          <div className="igCounts">
            <div className="igCount">
              <div className="igCountNum">{posts.length}</div>
              <div className="igCountLbl">Posts</div>
            </div>
            <div className="igCount">
              <div className="igCountNum">{data.profile.user.followersCount}</div>
              <div className="igCountLbl">Followers</div>
            </div>
            <div className="igCount">
              <div className="igCountNum">{data.profile.user.followingCount}</div>
              <div className="igCountLbl">Following</div>
            </div>
          </div>
        </div>

        <div className="igProfileDisplay">{username.split(" ")[0].toLowerCase()}</div>

        <div className="igProfileButtons">
          <button className="igBtn igBtnSoft">Edit Profile</button>
          <button className="igBtn igBtnSoft">Share Profile</button>
        </div>

        <div className="igProfileTabs">
          <div className="igProfileTab igProfileTabActive">▦</div>
          <div className="igProfileTab">▤</div>
          <div className="igProfileTab">🔖</div>
        </div>
      </div>

      {posts.length ? (
        <div className="igGrid igGridTight">
          {posts.map((p) => (
            <Link key={p.id} to={`/posts/${p.id}`} className="igGridItem igGridItemSquare">
              <img src={p.imageUrl} alt="" />
            </Link>
          ))}
        </div>
      ) : (
        <div className="igEmpty">
          <div className="igEmptyIcon">▦</div>
          <div className="igMuted">No posts yet</div>
        </div>
      )}
    </div>
  );
}
