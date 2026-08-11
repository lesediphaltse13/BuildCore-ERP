import React from "react";
import { Navigate } from 'react-router-dom';
import { useData } from '../context/DataContext.jsx';
import { canAccessPage, defaultPathForRole, getCurrentUser } from '../engines/permissionEngine.js';

export default function ProtectedRoute({ page, children }) {
  const { rolePermissions } = useData();
  const user = getCurrentUser();

  if (!user) return <Navigate to="/login" replace />;

  if (!canAccessPage(rolePermissions, user.role, page)) {
    return <Navigate to={defaultPathForRole(rolePermissions, user.role)} replace />;
  }

  return children;
}
