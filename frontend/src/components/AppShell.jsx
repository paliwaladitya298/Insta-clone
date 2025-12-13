import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import BottomNav from "./BottomNav.jsx";
import { fetchMe, getCachedUser } from "../auth";
import { ChatIcon } from "./Icons.jsx";

export default function AppShell({ children }) {
  const [me, setMe] = useState(getCachedUser());
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    let mounted = true;
    fetchMe()
      .then((u) => mounted && setMe(u))
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [location.pathname]);

  return (
    <div className="igViewport">
      <div className="igApp">
        <div className="igTopBar">
          <Link className="igLogo" to="/">
            Instagram
          </Link>
          <button className="igIconBtn" onClick={() => navigate("/activity")} title="Activity">
            <ChatIcon active={false} />
          </button>
        </div>

        <div className="igContent">{children}</div>

        <BottomNav />
      </div>
    </div>
  );
}
