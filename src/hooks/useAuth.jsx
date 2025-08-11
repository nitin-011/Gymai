import React, { createContext, useContext, useState, useEffect } from 'react';
import apiClient from '../api/apiClient';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [auth, setAuth] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadUserFromLocalStorage = async () => {
            const accessToken = localStorage.getItem('access_token');
            const refreshToken = localStorage.getItem('refresh_token');

            if (accessToken && refreshToken) {
                // Here, you would typically verify the token with your backend.
                // For this example, we'll assume it's valid if it exists.
                setAuth({ accessToken, refreshToken });
            }
            setLoading(false);
        };

        loadUserFromLocalStorage();
    }, []);

    const login = async (username, password) => {
        try {
            const response = await apiClient.post('/auth/login', { username, password });
            if (response.data.success) {
                const { access_token, refresh_token } = response.data;
                localStorage.setItem('access_token', access_token);
                localStorage.setItem('refresh_token', refresh_token);
                setAuth({ accessToken: access_token, refreshToken: refresh_token });
                return { success: true, message: 'Logged in successfully.' };
            }
            return { success: false, message: response.data.message };
        } catch (error) {
            console.error('Login failed:', error);
            return { success: false, message: 'Login failed. Please check your credentials.' };
        }
    };

    const logout = async () => {
        try {
            // Call the backend logout endpoint if one exists
            await apiClient.post('/auth/logout', { refresh_token: auth.refreshToken });
        } catch (error) {
            console.error('Logout call failed:', error);
        } finally {
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            setAuth(null);
        }
    };

    return (
        <AuthContext.Provider value={{ auth, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
