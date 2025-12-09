import React from 'react';
import { LayoutDashboard, Users, FolderKanban, Database } from 'lucide-react';
import { cn } from '../utils/cn';

interface LayoutProps {
    children: React.ReactNode;
    activePage: 'dashboard' | 'employees' | 'projects' | 'settings';
    onNavigate: (page: 'dashboard' | 'employees' | 'projects' | 'settings') => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activePage, onNavigate }) => {
    const navItems = [
        { id: 'dashboard', label: 'Resource Center', icon: LayoutDashboard },
        { id: 'employees', label: 'Team Members', icon: Users },
        { id: 'projects', label: 'Projects', icon: FolderKanban },
        { id: 'settings', label: 'Data & Settings', icon: Database },
    ] as const;

    return (
        <div className="flex h-screen bg-gray-50 font-sans">
            {/* Sidebar */}
            <aside className="w-72 bg-white border-r border-gray-200 flex flex-col shadow-sm z-20">
                <div className="p-6 border-b border-gray-100">
                    <div className="flex items-center gap-3 text-indigo-600">
                        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
                            <LayoutDashboard className="w-6 h-6" />
                        </div>
                        <div>
                            <span className="text-lg font-bold text-gray-900 block leading-tight">RMS</span>
                            <span className="text-xs text-gray-500 font-medium">Resource Management</span>
                        </div>
                    </div>
                </div>

                <nav className="flex-1 p-4 space-y-1.5">
                    <div className="px-3 py-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                        Main Menu
                    </div>
                    {navItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => onNavigate(item.id)}
                            className={cn(
                                "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group",
                                activePage === item.id
                                    ? "bg-indigo-50 text-indigo-700 shadow-sm"
                                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                            )}
                        >
                            <item.icon className={cn(
                                "w-5 h-5 transition-colors",
                                activePage === item.id ? "text-indigo-600" : "text-gray-400 group-hover:text-gray-600"
                            )} />
                            {item.label}
                            {activePage === item.id && (
                                <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-600"></div>
                            )}
                        </button>
                    ))}
                </nav>

                <div className="p-4 border-t border-gray-100">
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold shadow-sm">
                            U
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-900 text-sm truncate">Current User</p>
                            <p className="text-gray-500 text-xs truncate">Local Session</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto bg-gray-50/50">
                <div className="p-8 max-w-[1600px] mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default Layout;
