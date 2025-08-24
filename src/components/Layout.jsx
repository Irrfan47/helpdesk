import React, { useState } from 'react';
import logo from '../assets/Logo Nurkamal final.jpg';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  HelpCircle, 
  Home, 
  Ticket, 
  Users, 
  Settings, 
  LogOut,
  Plus,
  Mail,
  Phone,
  MapPin,
  Menu,
  X
} from 'lucide-react';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: Home, current: location.pathname === '/dashboard' },
    { name: 'Tickets', href: '/tickets', icon: Ticket, current: location.pathname.startsWith('/tickets') },
  ];

  // Only show Users tab for admin, not staff
  if (user?.role === 'admin') {
    navigation.push(
      { name: 'Users', href: '/users', icon: Users, current: location.pathname === '/users' }
    );
  }

  if (user?.role === 'ruser' || user?.role === 'leader') {
    navigation.push(
      { name: 'Create Ticket', href: '/create-ticket', icon: Plus, current: location.pathname === '/create-ticket' }
    );
  }

  // Add Change Password tab for all users
  navigation.push(
    { name: 'Change Password', href: '/change-password', icon: Settings, current: location.pathname === '/change-password' }
  );

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Mobile menu overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-gray-600 bg-opacity-75 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex h-16 md:h-24 items-center justify-center border-b border-gray-200 px-4">
          <div className="flex items-center space-x-2">
            <img src={logo} alt="Helpdesk Logo" className="h-12 md:h-20 w-auto rounded" />
            <span className="text-lg md:text-xl font-bold text-gray-900">HelpDesk</span>
          </div>
        </div>
        
        <nav className="mt-4 md:mt-8 px-4">
          <ul className="space-y-2">
            {navigation.map((item) => (
              <li key={item.name}>
                <button
                  onClick={() => {
                    navigate(item.href);
                    setSidebarOpen(false); // Close sidebar on mobile after navigation
                  }}
                  className={`w-full flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                    item.current
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }`}
                >
                  <item.icon className="mr-3 h-5 w-5" />
                  {item.name}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {/* User info and logout */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
          <div className="flex items-center space-x-3 mb-3">
            <div className="bg-blue-100 h-8 w-8 rounded-full flex items-center justify-center">
              <span className="text-blue-600 font-medium text-sm">
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-xs text-gray-500 truncate">
                {user?.role === 'ruser' ? 'Regular User' : user?.role}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 rounded-md transition-colors"
          >
            <LogOut className="mr-3 h-4 w-4" />
            Sign out
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-64 flex-1 flex flex-col">
        {/* Mobile header */}
        <div className="lg:hidden bg-white border-b border-gray-200 px-4 py-3">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-gray-500 hover:text-gray-700 focus:outline-none focus:text-gray-700"
            >
              <Menu className="h-6 w-6" />
            </button>
            <div className="flex items-center space-x-2">
              <img src={logo} alt="Helpdesk Logo" className="h-8 w-auto rounded" />
              <span className="text-lg font-bold text-gray-900">HelpDesk</span>
            </div>
            <div className="w-6"></div> {/* Spacer for centering */}
          </div>
        </div>

        <main className="py-4 md:py-8 px-4 md:px-8 flex-1">
          {children}
        </main>
        
        {/* Contact Information Footer */}
        <footer className="bg-white border-t border-gray-200 px-4 md:px-8 py-6">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
              {/* Company Info */}
              <div className="flex flex-col md:flex-row items-center md:items-start space-y-3 md:space-y-0 md:space-x-3">
                <img src={logo} alt="Helpdesk Logo" className="h-16 md:h-24 w-auto rounded" />
                <div className="text-center md:text-left">
                  <h3 className="text-base md:text-lg font-semibold text-gray-900">Nurkamal HelpDesk</h3>
                  <p className="text-xs md:text-sm text-gray-600">Professional IT Support Solutions</p>
                </div>
              </div>
              
              {/* Contact Information */}
              <div className="space-y-3">
                <h4 className="text-xs md:text-sm font-semibold text-gray-900 uppercase tracking-wide">Contact Information</h4>
                <div className="space-y-2">
                  <div className="flex items-center space-x-3">
                    <Mail className="h-4 w-4 text-blue-600 flex-shrink-0" />
                    <span className="text-xs md:text-sm text-gray-600 break-all">helpdesk@nurkamal.com.my</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Phone className="h-4 w-4 text-blue-600 flex-shrink-0" />
                    <span className="text-xs md:text-sm text-gray-600">04-736 4966</span>
                  </div>
                  <div className="flex items-start space-x-3">
                    <MapPin className="h-4 w-4 text-blue-600 flex-shrink-0 mt-0.5" />
                    <span className="text-xs md:text-sm text-gray-600">260E, Jln Datuk Kumbar, 05300 Alor Setar, Kedah</span>
                  </div>
                </div>
              </div>
              
              {/* Support Hours */}
              <div className="space-y-3">
                <h4 className="text-xs md:text-sm font-semibold text-gray-900 uppercase tracking-wide">Support Hours</h4>
                <div className="space-y-1">
                  <p className="text-xs md:text-sm text-gray-600">Saturday - Thursday: 9:00 AM - 5:00 PM</p>
                  <p className="text-xs md:text-sm text-gray-600">Friday: Closed</p>
                </div>
              </div>
            </div>
            
            {/* Bottom Bar */}
            <div className="mt-6 md:mt-8 pt-4 md:pt-6 border-t border-gray-200">
              <div className="flex flex-col md:flex-row justify-between items-center space-y-2 md:space-y-0">
                <p className="text-xs md:text-sm text-gray-500 text-center md:text-left">
                  © 2025 Nurkamal HelpDesk. All rights reserved.
                </p>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default Layout;