import React, { useState, useEffect, useRef } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AuthPage from './pages/AuthPage';
import OnboardingPage from './pages/OnboardingPage';
import DashboardPage from './pages/DashboardPage';
import LogsPage from './pages/LogsPage';
import CalendarPage from './pages/CalenderPage';
import RewardsPage from './pages/RewardsPage';
import AccountPage from './pages/AccountPage';
import Sidebar from './components/common/Sidebar';
import Header from './components/common/Header';
import ProtectedRoute from './components/common/ProtectedRoute';
import { useAuth } from './hooks/useAuth';
import useFitnessData from './hooks/useFitnessData';
import apiClient from './api/apiClient';


const App = () => {
    const { auth, loading, login, register, logout } = useAuth();
    const [hasProvidedDetails, setHasProvidedDetails] = useState(false);
    const [planCreationDate, setPlanCreationDate] = useState(null);

    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const {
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
    } = useFitnessData(auth, planCreationDate, !!auth);

    const messagesEndRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    useEffect(() => {
        if (!auth && !loading) {
            setMessages([{
                sender: 'ai',
                text: 'Welcome to your AI Fitness Tracker! Please log in or register to get started.'
            }]);
        }
    }, [auth, loading]);

    useEffect(() => {
        const storedPlanDate = localStorage.getItem('mockPlanCreationDate');
        if (storedPlanDate) {
            setHasProvidedDetails(true);
            setPlanCreationDate(storedPlanDate);
        }
    }, [auth]);

    const handleLogin = async (username, password) => {
        setIsLoading(true);
        const response = await login(username, password);
        setIsLoading(false);
        if (response.success) {
            const storedPlanDate = localStorage.getItem('mockPlanCreationDate');
            if (storedPlanDate) {
                setHasProvidedDetails(true);
                setPlanCreationDate(storedPlanDate);
                fetchInitialData();
            } else {
                setHasProvidedDetails(false);
                setMessages([{
                    sender: 'ai',
                    text: 'Welcome! Please provide your details to generate your personalized fitness plan.'
                }]);
            }
        } else {
            setMessages((prev) => [...prev, { sender: 'ai', text: response.message }]);
        }
    };

    const handleRegister = async (username, password) => {
        setIsLoading(true);
        const response = await register(username, password);
        setIsLoading(false);
        if (response.success) {
            setMessages((prev) => [...prev, { sender: 'ai', text: 'Registration successful! Please log in.' }]);
        } else {
            setMessages((prev) => [...prev, { sender: 'ai', text: response.message }]);
        }
    };

    const handleUserDetailsSubmit = async (details) => {
        setIsLoading(true);
        const response = await apiClient.post('/user/details', details);
        if (response.data.success) {
            const dietPlanResponse = await apiClient.post('/diet/generate-plan', { goals: details.goals });
            const workoutPlanResponse = await apiClient.post('/workout/generate-plan', { goals: details.goals });

            setHasProvidedDetails(true);
            setPlanCreationDate(response.data.planCreationDate);
            localStorage.setItem('mockPlanCreationDate', response.data.planCreationDate);

            setMessages([
                { sender: 'ai', text: 'Thank you for your details! Your personalized plans are being generated.' },
                { sender: 'ai', text: `Diet Plan: ${dietPlanResponse.data.plan}` },
                { sender: 'ai', text: `Workout Plan: ${workoutPlanResponse.data.plan}` },
                { sender: 'ai', text: 'You can now check your calendar for the first week\'s plan and dashboard for analytics.' }
            ]);
            fetchInitialData();
        } else {
            setMessages((prev) => [...prev, { sender: 'ai', text: 'Failed to save details. Please try again.' }]);
        }
        setIsLoading(false);
    };

    const handleSendMessage = async () => {
        if (input.trim() === '') return;
        const userMessage = { sender: 'user', text: input };
        setMessages((prevMessages) => [...prevMessages, userMessage]);
        setInput('');
        setIsLoading(true);
        let aiResponse = 'I am sorry, I do not understand that request. Please try asking to log a workout, get a report, or generate a plan.';
        const lowerCaseInput = input.toLowerCase();

        try {
            if (lowerCaseInput.includes('generate diet plan')) {
                const responseData = await apiClient.post('/diet/generate-plan', { goals: 'General Fitness' });
                aiResponse = responseData.data.plan;
            } else if (lowerCaseInput.includes('log meal')) {
                const meal = lowerCaseInput.split('log meal').pop().trim();
                const responseData = await apiClient.post('/diet/log', { mealDescription: meal });
                aiResponse = responseData.data.message;
                fetchLogs();
            } else if (lowerCaseInput.includes('generate workout plan')) {
                const responseData = await apiClient.post('/workout/generate-plan', { goals: 'Strength' });
                aiResponse = responseData.data.plan;
            } else if (lowerCaseInput.includes('log workout')) {
                const workout = lowerCaseInput.split('log workout').pop().trim();
                const responseData = await apiClient.post('/workout/log', { workoutDescription: workout });
                aiResponse = responseData.data.message;
                fetchLogs();
            } else if (lowerCaseInput.includes('weekly report') || lowerCaseInput.includes('analytics')) {
                const responseData = await apiClient.get('/progress/weekly-report');
                aiResponse = responseData.data.report;
                setAnalytics(responseData.data.analytics);
            } else if (lowerCaseInput.includes('log my weight')) {
                const weightMatch = lowerCaseInput.match(/(\d+(\.\d+)?)\s*k?g?/);
                const weight = weightMatch ? parseFloat(weightMatch[1]) : null;
                if (weight) {
                    const responseData = await apiClient.post('/progress/weight/log', { weight });
                    aiResponse = responseData.data.message;
                } else {
                    aiResponse = 'Please specify the weight you want to log.';
                }
            } else if (lowerCaseInput.includes('reward status')) {
                const responseData = await apiClient.get('/reward/status/me');
                aiResponse = responseData.data.rewards;
                setRewards({ points: responseData.data.points, status: responseData.data.rewards, achievements: responseData.data.achievements });
            } else if (lowerCaseInput.includes('my profile')) {
                const responseData = await apiClient.get('/user/profile/me');
                aiResponse = `Your profile: Name: ${responseData.data.data.name}, Height: ${responseData.data.data.height_cm}cm, Weight: ${responseData.data.data.weight_kg}kg, Goals: ${responseData.data.data.goals}`;
            }
        } catch (error) {
            console.error('API call failed:', error);
            aiResponse = 'Sorry, something went wrong. Please try again.';
        } finally {
            setTimeout(() => {
                const aiMessage = { sender: 'ai', text: aiResponse };
                setMessages((prevMessages) => [...prevMessages, aiMessage]);
                setIsLoading(false);
            }, 1000);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleSendMessage();
        }
    };

    const MainLayout = () => (
        <>
            <Sidebar isSidebarOpen={isSidebarOpen} setIsSidebarOpen={setIsSidebarOpen} />
            <div className="flex-1 flex flex-col p-4 md:p-6 overflow-hidden">
                <Header onMenuClick={() => setIsSidebarOpen(true)} title="FIT AI" />
                <main className="flex-1 overflow-y-auto">
                    <Routes>
                        <Route path="dashboard" element={
                            <ProtectedRoute>
                                <DashboardPage messages={messages} input={input} setInput={setInput} isLoading={isLoading} handleSendMessage={handleSendMessage} handleKeyPress={handleKeyPress} messagesEndRef={messagesEndRef} analytics={analytics} />
                            </ProtectedRoute>
                        } />
                        <Route path="logs" element={
                            <ProtectedRoute>
                                <LogsPage logs={logs} />
                            </ProtectedRoute>
                        } />
                        <Route path="calendar" element={
                            <ProtectedRoute>
                                <CalendarPage planCreationDate={planCreationDate} calendarData={calendarData} dailyReport={dailyReport} selectedCalendarDate={selectedCalendarDate} setDailyReport={fetchDailyReport} />
                            </ProtectedRoute>
                        } />
                        <Route path="rewards" element={
                            <ProtectedRoute>
                                <RewardsPage rewards={rewards} />
                            </ProtectedRoute>
                        } />
                        <Route path="account" element={
                            <ProtectedRoute>
                                <AccountPage profile={profile} />
                            </ProtectedRoute>
                        } />
                        <Route path="*" element={<Navigate to="/dashboard" />} />
                    </Routes>
                </main>
            </div>
        </>
    );

    return (
        <div className="flex h-screen bg-black text-white font-sans antialiased">
            <Routes>
                <Route path="/" element={!auth ? <Navigate to="/auth" /> : hasProvidedDetails ? <Navigate to="/dashboard" /> : <Navigate to="/onboarding" />} />
                <Route path="/auth" element={!auth ? <AuthPage onLogin={handleLogin} onRegister={handleRegister} isLoading={isLoading} messages={messages} /> : <Navigate to="/dashboard" />} />
                <Route path="/onboarding" element={auth && !hasProvidedDetails ? <OnboardingPage onSubmit={handleUserDetailsSubmit} isLoading={isLoading} messages={messages} /> : <Navigate to="/dashboard" />} />
                <Route path="/*" element={auth && hasProvidedDetails ? <MainLayout /> : <Navigate to="/auth" />} />
            </Routes>
        </div>
    );
};

export default App;
