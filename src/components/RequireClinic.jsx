import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';

const RequireClinic = ({ children }) => {
  const location = useLocation();
  const clinicId = (() => {
    try {
      return localStorage.getItem('optaria_clinic_id') || '';
    } catch {
      return '';
    }
  })();

  if (!clinicId) {
    return <Navigate to="/intro" replace state={{ from: location.pathname }} />;
  }
  return children;
};

export default RequireClinic;

