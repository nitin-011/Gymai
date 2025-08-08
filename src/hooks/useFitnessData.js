import { useState, useEffect } from 'react';
import mockApiClient from '../api/mockApiClient';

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
        const dietLogs = await mockApiClient.getDietHistory();
        const workoutLogs = await mockApiClient.getWorkoutHistory();
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

        setLogs({
            diet: dietLogs.history.filter(log => new Date(log.date) >= sevenDaysAgo),
            workout: workoutLogs.history.filter(log => new Date(log.date) >= sevenDaysAgo),
        });
    };

    const fetchProfile = async () => {
        const profileData = await mockApiClient.getProfile();
        setProfile(profileData.data);
    };

    const fetchRewards = async () => {
        const rewardData = await mockApiClient.getRewardStatus();
        setRewards({
            points: rewardData.points,
            status: rewardData.rewards,
            achievements: rewardData.achievements
        });
    };

    const fetchCalendarData = async () => {
        const data = {};
        if (planCreationDate) {
            const startDate = new Date(planCreationDate);
            for (let i = 0; i < 7; i++) {
                const date = new Date(startDate);
                date.setDate(startDate.getDate() + i);
                const dateStr = date.toISOString().slice(0, 10);
                data[dateStr] = await mockApiClient.getDailyReport(dateStr);
            }
        } else {
            const today = new Date();
            for (let i = 0; i < 3; i++) {
                const date = new Date(today);
                date.setDate(today.getDate() - i);
                const dateStr = date.toISOString().slice(0, 10);
                data[dateStr] = await mockApiClient.getDailyReport(dateStr);
            }
        }
        setCalendarData(data);
    };

    const fetchAnalytics = async () => {
        const report = await mockApiClient.getWeeklyReport();
        setAnalytics(report.analytics);
    };

    const fetchDailyReport = async (date) => {
        setSelectedCalendarDate(date);
        const report = await mockApiClient.getDailyReport(date);
        setDailyReport(report);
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
