import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/Card';
import Button from './components/ui/Button';
import Input from './components/ui/Input';
import AuthPage from './pages/AuthPage';
import OnboardingPage from './pages/OnboardingPage';
import DashboardPage from './pages/DashboardPage.jsx';
import LogsPage from './pages/LogsPage';
import CalendarPage from './pages/CalenderPage';
import RewardsPage from './pages/RewardsPage';
import AccountPage from './pages/AccountPage';
import Sidebar from './components/common/Sidebar';
import mockApiClient from './api/mockApiClients';

// SVG icons
import { MenuIcon, XIcon } from './assets/Icons';

const App = () => {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [hasProvidedDetails, setHasProvidedDetails] = useState(false);
    const [currentUserId, setCurrentUserId] = useState(null);
    const [planCreationDate, setPlanCreationDate] = useState(null);
    const [selectedTab, setSelectedTab] = useState('dashboard');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // Data states for sidebar content
    const [logs, setLogs] = useState({ diet: [], workout: [] });
    const [profile, setProfile] = useState({});
    const [rewards, setRewards] = useState({ points: 0, status: '', achievements: [] });
    const [calendarData, setCalendarData] = useState({});
    const [dailyReport, setDailyReport] = useState(null);
    const [selectedCalendarDate, setSelectedCalendarDate] = useState(null);
    const [analytics, setAnalytics] = useState(null);

    const messagesEndRef = useRef(null);

    // Auto-scroll chat to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    // Initial setup and data fetching
    useEffect(() => {
        const mockLoginCheck = async () => {
            const storedUserId = localStorage.getItem('mockUserId');
            const storedPlanDate = localStorage.getItem('mockPlanCreationDate');
            if (storedUserId) {
                setCurrentUserId(storedUserId);
                setIsLoggedIn(true);
                setHasProvidedDetails(true);
                if (storedPlanDate) {
                    setPlanCreationDate(storedPlanDate);
                }
                fetchInitialData();
            } else {
                setMessages([{
                    sender: 'ai',
                    text: 'Welcome to your AI Fitness Tracker! Please log in or register to get started.'
                }]);
            }
        };
        mockLoginCheck();
    }, []);

    const fetchInitialData = async () => {
        setIsLoading(true);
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
            setIsLoading(false);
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

    // --- Authentication Handlers ---
    const handleLogin = async (username, password) => {
        setIsLoading(true);
        const response = await mockApiClient.login(username, password);
        setIsLoading(false);
        if (response.success) {
            setCurrentUserId(response.userId);
            setIsLoggedIn(true);
            localStorage.setItem('mockUserId', response.userId);
            setMessages([]);
            const storedPlanDate = localStorage.getItem('mockPlanCreationDate');
            if (storedPlanDate) {
                setHasProvidedDetails(true);
                setPlanCreationDate(storedPlanDate);
                fetchInitialData();
            } else {
                setMessages([{
                    sender: 'ai',
                    text: 'Welcome! Please provide your details to generate your personalized fitness plan.'
                }]);
            }
        } else {
            setMessages((prev) => [...prev, { sender: 'ai', text: 'Login failed. Please try again.' }]);
        }
    };

    const handleRegister = async (username, password) => {
        setIsLoading(true);
        const response = await mockApiClient.register(username, password);
        setIsLoading(false);
        if (response.success) {
            setMessages((prev) => [...prev, { sender: 'ai', text: 'Registration successful! Please log in.' }]);
        } else {
            setMessages((prev) => [...prev, { sender: 'ai', text: 'Registration failed. Please try again.' }]);
        }
    };

    const handleUserDetailsSubmit = async (details) => {
        setIsLoading(true);
        const response = await mockApiClient.saveUserDetails(currentUserId, details);
        if (response.success) {
            const dietPlanResponse = await mockApiClient.generateDietPlan(details.goals);
            const workoutPlanResponse = await mockApiClient.generateWorkoutPlan(details.goals);

            setHasProvidedDetails(true);
            setPlanCreationDate(response.planCreationDate);
            localStorage.setItem('mockPlanCreationDate', response.planCreationDate);

            setMessages([
                { sender: 'ai', text: 'Thank you for your details! Your personalized plans are being generated.' },
                { sender: 'ai', text: `Diet Plan: ${dietPlanResponse.plan}` },
                { sender: 'ai', text: `Workout Plan: ${workoutPlanResponse.plan}` },
                { sender: 'ai', text: 'You can now check your calendar for the first week\'s plan and dashboard for analytics.' }
            ]);
            fetchInitialData();
            setSelectedTab('dashboard');
        } else {
            setMessages((prev) => [...prev, { sender: 'ai', text: 'Failed to save details. Please try again.' }]);
        }
        setIsLoading(false);
    };

    const renderContent = () => {
        if (!isLoggedIn) {
            return <AuthPage onLogin={handleLogin} onRegister={handleRegister} isLoading={isLoading} messages={messages} />;
        }
        if (!hasProvidedDetails) {
            return <OnboardingPage onSubmit={handleUserDetailsSubmit} isLoading={isLoading} messages={messages} />;
        }

        switch (selectedTab) {
            case 'dashboard':
                return <DashboardPage
                    messages={messages}
                    input={input}
                    setInput={setInput}
                    isLoading={isLoading}
                    handleSendMessage={handleSendMessage}
                    handleKeyPress={handleKeyPress}
                    messagesEndRef={messagesEndRef}
                    analytics={analytics}
                />;
            case 'logs':
                return <LogsPage logs={logs} />;
            case 'calendar':
                return <CalendarPage
                    planCreationDate={planCreationDate}
                    calendarData={calendarData}
                    dailyReport={dailyReport}
                    selectedCalendarDate={selectedCalendarDate}
                    setSelectedCalendarDate={setSelectedCalendarDate}
                    setDailyReport={setDailyReport}
                />;
            case 'rewards':
                return <RewardsPage rewards={rewards} />;
            case 'account':
                return <AccountPage profile={profile} />;
            default:
                return null;
        }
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
                const responseData = await mockApiClient.generateDietPlan('General Fitness');
                aiResponse = responseData.plan;
            } else if (lowerCaseInput.includes('log meal')) {
                const meal = lowerCaseInput.split('log meal').pop().trim();
                const responseData = await mockApiClient.logMeal(meal);
                aiResponse = responseData.message;
                fetchLogs();
            } else if (lowerCaseInput.includes('generate workout plan')) {
                const responseData = await mockApiClient.generateWorkoutPlan('Strength');
                aiResponse = responseData.plan;
            } else if (lowerCaseInput.includes('log workout')) {
                const workout = lowerCaseInput.split('log workout').pop().trim();
                const responseData = await mockApiClient.logWorkout(workout);
                aiResponse = responseData.message;
                fetchLogs();
            } else if (lowerCaseInput.includes('weekly report') || lowerCaseInput.includes('analytics')) {
                const responseData = await mockApiClient.getWeeklyReport();
                aiResponse = responseData.report;
                setAnalytics(responseData.analytics);
            } else if (lowerCaseInput.includes('log my weight')) {
                const weightMatch = lowerCaseInput.match(/(\d+(\.\d+)?)\s*k?g?/);
                const weight = weightMatch ? parseFloat(weightMatch[1]) : null;
                if (weight) {
                    const responseData = await mockApiClient.logWeight(weight);
                    aiResponse = responseData.message;
                } else {
                    aiResponse = 'Please specify the weight you want to log.';
                }
            } else if (lowerCaseInput.includes('reward status')) {
                const responseData = await mockApiClient.getRewardStatus();
                aiResponse = responseData.rewards;
                setRewards({ points: responseData.points, status: responseData.rewards, achievements: responseData.achievements });
            } else if (lowerCaseInput.includes('my profile')) {
                const responseData = await mockApiClient.getProfile();
                aiResponse = `Your profile: Name: ${responseData.data.name}, Height: ${responseData.data.height_cm}cm, Weight: ${responseData.data.weight_kg}kg, Goals: ${responseData.data.goals}`;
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

    return (
        <div className="flex h-screen bg-black text-white font-sans antialiased">
            <Sidebar
                isSidebarOpen={isSidebarOpen}
                setIsSidebarOpen={setIsSidebarOpen}
                selectedTab={selectedTab}
                setSelectedTab={setSelectedTab}
            />
            <div className="flex-1 flex flex-col p-4 md:p-6 overflow-hidden">
                <header className="flex items-center justify-between p-4 bg-gray-900 border-b-2 border-red-600 rounded-t-lg shadow-lg md:hidden mb-4">
                    <Button variant="ghost" onClick={() => setIsSidebarOpen(true)} className="p-2">
                        <MenuIcon className="h-6 w-6 text-white" />
                    </Button>
                    <h1 className="text-xl font-bold text-red-600">FIT AI</h1>
                    <div className="flex space-x-2">
                        <span className="text-sm font-semibold text-green-500">Online</span>
                    </div>
                </header>
                <main className="flex-1 overflow-y-auto">
                    {renderContent()}
                </main>
            </div>
        </div>
    );
};

export default App;
