import { useState, useEffect } from 'react';
import apiClient from '../api/apiClient';

const useFitnessData = (isLoggedIn, currentUserId, planCreationDate) => {
    const [logs, setLogs] = useState({ diet: [], workout: [] });
    const [profile, setProfile] = useState({});
    const [rewards, setRewards] = useState({ points: 0, status: '', achievements: [] });
    const [calendarData, setCalendarData] = useState({});
    const [analytics, setAnalytics] = useState(null);
    const [isLoadingData, setIsLoadingData] = useState(false);
    const [dailyReport, setDailyReport] = useState(null);
    const [selectedCalendarDate, setSelectedCalendarDate] = useState(null);

    const fetchInitialData = async () => {
        if (!isLoggedIn) return;
        setIsLoadingData(true);
        try {
            await Promise.all([
                fetchLogs(),
                fetchProfile(),
                fetchRewards(),
                fetchCalendarData(),
                fetchAnalytics()
            ]);
        } catch (error) {
            console.error('Failed to fetch initial data:', error);
        } finally {
            setIsLoadingData(false);
        }
    };

    const fetchLogs = async () => {
        try {
            const dietResponse = await apiClient.get('/diet/logs/me');
            const workoutResponse = await apiClient.get('/workout/history/me');
            
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
            setLogs({
                diet: dietResponse.data.history.filter(log => new Date(log.date) >= sevenDaysAgo),
                workout: workoutResponse.data.history.filter(log => new Date(log.date) >= sevenDaysAgo),
            });
        } catch (error) {
            console.error('Failed to fetch logs:', error);
            setLogs({ diet: [], workout: [] });
        }
    };
    
    const fetchProfile = async () => {
        try {
            const response = await apiClient.get('/user/profile/me');
            setProfile(response.data.data);
        } catch (error) {
            console.error('Failed to fetch profile:', error);
            setProfile({});
        }
    };
    
    const fetchRewards = async () => {
        try {
            const response = await apiClient.get('/reward/status/me');
            setRewards({
                points: response.data.points,
                status: response.data.rewards,
                achievements: response.data.achievements
            });
        } catch (error) {
            console.error('Failed to fetch rewards:', error);
            setRewards({ points: 0, status: '', achievements: [] });
        }
    };
    
    const fetchCalendarData = async () => {
        const data = {};
        if (planCreationDate) {
            const startDate = new Date(planCreationDate);
            for (let i = 0; i < 7; i++) {
                const date = new Date(startDate);
                date.setDate(startDate.getDate() + i);
                const dateStr = date.toISOString().slice(0, 10);
                try {
                    const response = await apiClient.get(`/progress/daily-report?date=${dateStr}`);
                    data[dateStr] = response.data;
                } catch (error) {
                    console.error(`Failed to fetch daily report for ${dateStr}:`, error);
                    data[dateStr] = { workout: 'No data.', meals: ['No data.'] };
                }
            }
        } else {
            const today = new Date();
            for (let i = 0; i < 3; i++) {
                const date = new Date(today);
                date.setDate(today.getDate() - i);
                const dateStr = date.toISOString().slice(0, 10);
                try {
                    const response = await apiClient.get(`/progress/daily-report?date=${dateStr}`);
                    data[dateStr] = response.data;
                } catch (error) {
                    console.error(`Failed to fetch daily report for ${dateStr}:`, error);
                    data[dateStr] = { workout: 'No data.', meals: ['No data.'] };
                }
            }
        }
        setCalendarData(data);
    };
    
    const fetchAnalytics = async () => {
        try {
            const response = await apiClient.get('/progress/weekly-report');
            setAnalytics(response.data.analytics);
        } catch (error) {
            console.error('Failed to fetch analytics:', error);
            setAnalytics(null);
        }
    };
    
    const fetchDailyReport = async (date) => {
        setSelectedCalendarDate(date);
        try {
            const response = await apiClient.get(`/progress/daily-report?date=${date}`);
            setDailyReport(response.data);
        } catch (error) {
            console.error('Failed to fetch daily report:', error);
            setDailyReport({ workout: 'No data.', meals: ['No data.'] });
        }
    };
    
    useEffect(() => {
        if (isLoggedIn && currentUserId) {
            fetchInitialData();
        }
    }, [isLoggedIn, currentUserId, planCreationDate]);
    
    return {
        logs,
        profile,
        rewards,
        calendarData,
        analytics,
        dailyReport,
        selectedCalendarDate,
        isLoadingData,
        fetchInitialData,
        fetchDailyReport,
        fetchLogs
    };
};

export default useFitnessData;
