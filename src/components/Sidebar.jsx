import React from 'react';
import { LayoutDashboard, Linkedin, Search, Share2, MessageSquare, PieChart, Wallet } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import clsx from 'clsx';

const Sidebar = () => {
  const navItems = [
    { icon: LayoutDashboard, label: 'Overview', path: '/' },
    { icon: Linkedin, label: 'LinkedIn', path: '/linkedin' },
    { icon: Search, label: 'Google Ads', path: '/google-ads' },
    { icon: Share2, label: 'Meta', path: '/meta' },
    { icon: MessageSquare, label: 'Reddit', path: '/reddit' },
    { icon: PieChart, label: 'Summary', path: '/summary' },
  ];

  return (
    <aside className="w-72 h-[calc(100vh-2rem)] m-4 flex flex-col sticky top-4">
      {/* Logo Area */}
      <div className="glass-panel rounded-2xl p-6 mb-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center shadow-neon">
          <Wallet className="text-white" size={20} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight leading-none">Dapper.</h1>
          <p className="text-xs text-muted font-medium mt-1">Media Planner</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="glass-panel rounded-2xl flex-1 p-4 space-y-2 overflow-y-auto">
        <div className="px-4 py-2 text-xs font-bold text-gray-400 uppercase tracking-wider">Menu</div>
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200 group relative overflow-hidden',
                isActive
                  ? 'bg-primary/10 text-primary shadow-none'
                  : 'text-gray-500 hover:text-primary hover:bg-gray-100'
              )
            }
          >
            {({ isActive }) => (
              <>
                <div className={clsx(
                  "absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 rounded-r-full bg-primary transition-all duration-300",
                  isActive ? "opacity-100" : "opacity-0 -translate-x-full"
                )} />
                <item.icon
                  size={20}
                  className={clsx("transition-colors", isActive ? "text-primary" : "group-hover:text-primary")}
                />
                <span className="font-medium">{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* User Profile / Footer */}
      <div className="glass-panel rounded-2xl p-4 mt-4">
        <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-100 to-white border border-gray-200 flex items-center justify-center">
            <span className="font-bold text-sm">CP</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">Cristhian Beltran</p>
            <p className="text-xs text-muted truncate">Planner</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
