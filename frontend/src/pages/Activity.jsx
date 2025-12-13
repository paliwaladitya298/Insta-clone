import React, { useEffect, useState } from "react";
import { api } from "../api";

function timeAgo(iso) {
  const d = new Date(iso);
  const diff = Math.max(0, Date.now() - d.getTime());
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${Math.max(1, mins)}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  return `${days}d`;
}

export default function Activity() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    api
      .get("/activity")
      .then((res) => mounted && setItems(res.data))
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="igPage">
      <div className="igTitleBar">Activity</div>

      {loading ? <div className="igEmpty">Loading...</div> : null}

      <div className="igList">
        {items.map((a) => {
          const actor = a.actor?.username || "unknown";
          const text =
            a.type === "like"
              ? "liked your photo"
              : a.type === "comment"
              ? "commented on your photo"
              : a.type === "follow"
              ? "started following you"
              : "did something";

          return (
            <div key={a.id} className="igActivityRow">
              <div className="igAvatar">{actor.slice(0, 1).toUpperCase()}</div>
              <div className="igActivityText">
                <div>
                  <b>{actor}</b> <span className="igMuted">{text}</span>
                </div>
                <div className="igMuted igSmall">{timeAgo(a.createdAt)}</div>
              </div>
              {a.post?.imageUrl ? (
                <img className="igThumb" src={a.post.imageUrl} alt="" />
              ) : (
                <div className="igFollowPill">Follow</div>
              )}
            </div>
          );
        })}

        {!loading && !items.length ? <div className="igEmpty">No activity yet</div> : null}
      </div>
    </div>
  );
}
