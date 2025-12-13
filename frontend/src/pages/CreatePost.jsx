import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { BackIcon } from "../components/Icons.jsx";

export default function CreatePost() {
  const [imageUrl, setImageUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function onSubmit(e) {
    e?.preventDefault?.();
    setError("");
    setBusy(true);
    try {
      const res = await api.post("/posts", { imageUrl, caption });
      navigate(`/posts/${res.data.id}`);
    } catch (e2) {
      setError(e2?.response?.data?.message || "Failed to create post");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="igNewPostHeader">
        <button className="igIconBtn" onClick={() => navigate(-1)} title="Back">
          <BackIcon active />
        </button>
        <div className="igHeaderTitle">New Post</div>
        <button className="igHeaderRight" disabled={busy || !imageUrl.trim()} onClick={() => onSubmit()}>
          Share
        </button>
      </div>

      <form className="igForm" onSubmit={onSubmit}>
        <div className="igLabel">Image URL</div>
        <input
          className="igInput"
          placeholder="Paste image URL here..."
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
        />

        <div className="igLabel">Caption</div>
        <textarea
          className="igTextarea"
          placeholder="Write a caption..."
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
        />

        {error ? <div className="igError">{error}</div> : null}
      </form>
    </div>
  );
}
