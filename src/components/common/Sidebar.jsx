import React from 'react';
import Button from '../ui/Button';
import { HomeIcon, LogIcon, CalendarIcon, RewardIcon, UserIcon, XIcon } from '../../assets/Icons';

const Sidebar = ({ isSidebarOpen, setIsSidebarOpen, selectedTab, setSelectedTab }) => {
    return (
        <nav
            className={`fixed inset-y-0 left-0 transform ${
                isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
            } md:relative md:translate-x-0 w-64 bg-gray-900 p-4 transition-transform duration-300 ease-in-out z-50 flex flex-col justify-between border-r-2 border-red-600 shadow-xl`}
        >
            <div>
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-bold text-red-600">FIT AI</h1>
                    <Button variant="ghost" onClick={() => setIsSidebarOpen(false)} className="md:hidden p-2">
                        <XIcon className="h-6 w-6 text-white"/>
                    </Button>
                </div>
                <ul className="space-y-2">
                    <li className="group">
                        <Button onClick={() => setSelectedTab('dashboard')} className={`w-full flex items-center p-3 rounded-lg font-semibold transition-colors duration-200 ${selectedTab === 'dashboard' ? 'bg-red-600 text-white' : 'text-gray-300 hover:bg-gray-800'}`}>
                            <HomeIcon />
                            <span className="ml-3">Dashboard</span>
                        </Button>
                    </li>
                    <li className="group">
                        <Button onClick={() => setSelectedTab('logs')} className={`w-full flex items-center p-3 rounded-lg font-semibold transition-colors duration-200 ${selectedTab === 'logs' ? 'bg-red-600 text-white' : 'text-gray-300 hover:bg-gray-800'}`}>
                            <LogIcon />
                            <span className="ml-3">Previous Logs</span>
                        </Button>
                    </li>
                    <li className="group">
                        <Button onClick={() => setSelectedTab('calendar')} className={`w-full flex items-center p-3 rounded-lg font-semibold transition-colors duration-200 ${selectedTab === 'calendar' ? 'bg-red-600 text-white' : 'text-gray-300 hover:bg-gray-800'}`}>
                            <CalendarIcon />
                            <span className="ml-3">Calendar</span>
                        </Button>
                    </li>
                    <li className="group">
                        <Button onClick={() => setSelectedTab('rewards')} className={`w-full flex items-center p-3 rounded-lg font-semibold transition-colors duration-200 ${selectedTab === 'rewards' ? 'bg-red-600 text-white' : 'text-gray-300 hover:bg-gray-800'}`}>
                            <RewardIcon />
                            <span className="ml-3">Reward Points</span>
                        </Button>
                    </li>
                </ul>
            </div>
            <div>
                <Button onClick={() => setSelectedTab('account')} className={`w-full flex items-center p-3 rounded-lg font-semibold transition-colors duration-200 ${selectedTab === 'account' ? 'bg-red-600 text-white' : 'text-gray-300 hover:bg-gray-800'}`}>
                    <UserIcon />
                    <span className="ml-3">Account</span>
                </Button>
            </div>
        </nav>
    );
};

export default Sidebar;
