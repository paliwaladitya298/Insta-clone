import React from "react";
import { NavLink } from "react-router-dom";
import { HeartIcon, HomeIcon, PlusIcon, SearchIcon, UserIcon } from "./Icons.jsx";

function Tab({ to, children }) {
  return (
    <NavLink
      to={to}
      end={to === "/"}
      className={({ isActive }) => `igTab ${isActive ? "igTabActive" : ""}`}
    >
      {({ isActive }) => React.cloneElement(children, { active: isActive })}
    </NavLink>
  );
}

export default function BottomNav() {
  return (
    <div className="igBottomNav">
      <div className="igBottomNavInner">
        <Tab to="/">
          <HomeIcon />
        </Tab>
        <Tab to="/search">
          <SearchIcon />
        </Tab>
        <Tab to="/create">
          <div className="igPlusWrap">
            <PlusIcon active />
          </div>
        </Tab>
        <Tab to="/activity">
          <HeartIcon />
        </Tab>
        <Tab to="/me">
          <UserIcon />
        </Tab>
      </div>
    </div>
  );
}
