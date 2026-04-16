import React from 'react';
import Sidebar from '../components/Sidebar';
import { Outlet, useLocation } from 'react-router-dom';
import { Bell, Settings } from 'lucide-react';
import Button from '../components/ui/Button';

const DashboardLayout = () => {
    const location = useLocation();
    const pageTitle = location.pathname === '/' ? 'Overview' :
        location.pathname.slice(1).split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');

    return (
        <div className="flex min-h-screen bg-white text-gray-900 overflow-hidden">
            <Sidebar />
            <main className="flex-1 h-screen overflow-y-auto relative">
                {/* Header */}
                <header className="sticky top-0 z-50 px-8 py-6 bg-white/80 backdrop-blur-md flex justify-between items-center border-b border-gray-200">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900 tracking-tight">{pageTitle}</h2>
                        <p className="text-sm text-muted">Manage your campaigns and budget distribution</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <Button variant="ghost" className="w-10 h-10 rounded-full p-0">
                            <Bell size={20} />
                        </Button>
                        <Button variant="ghost" className="w-10 h-10 rounded-full p-0">
                            <Settings size={20} />
                        </Button>
                    </div>
                </header>

                {/* Content */}
                <div className="p-8 max-w-7xl mx-auto fade-in pb-20">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default DashboardLayout;
