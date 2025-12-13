import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { fetchMe, getCachedUser, logout } from "../auth";

export default function Layout({ children }) {
  const [me, setMe] = useState(getCachedUser());
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    fetchMe()
      .then((u) => mounted && setMe(u))
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="container">
      <div className="nav">
        <Link className="brand" to="/">
          Mini Instagram
        </Link>
        <div className="navLinks">
          <Link className="btn" to="/create">
            Create
          </Link>
          {me ? (
            <>
              <span className="pill">@{me.username || "me"}</span>
              <button
                className="btn btnDanger"
                onClick={() => {
                  logout();
                  navigate("/login");
                }}
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link className="btn" to="/login">
                Login
              </Link>
              <Link className="btn btnPrimary" to="/signup">
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
      {children}
    </div>
  );
}
