import React from "react";
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children }) {
  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
  
  return currentUser ? children : <Navigate to="/login" replace />;
}
