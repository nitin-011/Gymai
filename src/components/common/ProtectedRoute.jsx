import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.jsx';

const ProtectedRoute = ({ children }) => {
    const { auth, loading } = useAuth();

    if (loading) {
        return <div>Loading...</div>; // You can replace this with a better loading spinner
    }

    if (!auth) {
        return <Navigate to="/auth" replace />;
    }

    return children;
};

export default ProtectedRoute;
