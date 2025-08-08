import { useState, useEffect } from 'react';
import mockApiClient from '../api/mockApiClient';

const useAuth = () => {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [hasProvidedDetails, setHasProvidedDetails] = useState(false);
    const [currentUserId, setCurrentUserId] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        const checkAuthStatus = () => {
            const storedUserId = localStorage.getItem('mockUserId');
            const storedPlanDate = localStorage.getItem('mockPlanCreationDate');
            if (storedUserId) {
                setCurrentUserId(storedUserId);
                setIsLoggedIn(true);
                if (storedPlanDate) {
                    setHasProvidedDetails(true);
                }
            }
        };
        checkAuthStatus();
    }, []);

    const login = async (username, password) => {
        setIsLoading(true);
        const response = await mockApiClient.login(username, password);
        setIsLoading(false);
        if (response.success) {
            setCurrentUserId(response.userId);
            setIsLoggedIn(true);
            localStorage.setItem('mockUserId', response.userId);
            const storedPlanDate = localStorage.getItem('mockPlanCreationDate');
            if (storedPlanDate) {
                setHasProvidedDetails(true);
            }
            return { success: true, needsOnboarding: !storedPlanDate };
        }
        return { success: false, message: 'Login failed.' };
    };

    const register = async (username, password) => {
        setIsLoading(true);
        const response = await mockApiClient.register(username, password);
        setIsLoading(false);
        return response;
    };

    const logout = () => {
        localStorage.removeItem('mockUserId');
        localStorage.removeItem('mockPlanCreationDate');
        setIsLoggedIn(false);
        setHasProvidedDetails(false);
        setCurrentUserId(null);
    };

    return { isLoggedIn, hasProvidedDetails, currentUserId, isLoading, login, register, logout };
};

export default useAuth;
