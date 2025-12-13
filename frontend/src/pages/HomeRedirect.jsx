import React from "react";
import { Navigate } from "react-router-dom";
import { getToken } from "../api";

export default function HomeRedirect() {
  const token = getToken();
  return <Navigate to={token ? "/" : "/login"} replace />;
}
