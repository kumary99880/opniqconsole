import React, { useState, useRef, useEffect } from 'react';
import { Navigate, Outlet, useNavigate } from 'react-router';
import useAuth from '../../../contexts/AuthContext';
import Sidebar from '../../components/Sidebar';

export default function ConsoleLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const { loggedIn, user, logout } = useAuth();
  const navigate = useNavigate();


  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setUserDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    setUserDropdownOpen(false);
  };

  const handleChangePassword = () => {
    navigate('/console/change-password');
    setUserDropdownOpen(false);
  };

  console.log("Logged user:", user);

  
  if (!loggedIn) {
    return <Navigate to="/login" replace />;
  }

  
  if (!user) {
    return null;
  }

  if (user.isPasswordChanged === false) {
    return <Navigate to="/console/change-password" replace />;
  }


  if (user.role === "Admin") {
    return <Navigate to="/admin/dashboard" replace />;
  }
  // else if (user.role === "Hospital Admin"){
  //    return <Navigate to="/console/dashboard" replace />;
  // }
  //  else if (user.role === "Doctor"){
  //    return <Navigate to="/doctor/dashboard" replace />;
  // }




  return (
    <div className="flex h-screen bg-white" style={{ fontFamily: '"Poppins", sans-serif' }}>
      {/* Sidebar */}
      <div className="flex-shrink-0">
        <Sidebar collapsed={sidebarCollapsed} setCollapsed={setSidebarCollapsed} />
      </div>

      {/* Main Content */}
      <div className={`flex-1 flex flex-col overflow-hidden transition-all duration-300 px-4`}>
        
        {/* Header */}
        <header className="bg-white border-b border-gray-200 z-10">
          <div className="px-6 py-3 flex items-center justify-between">
            <h1 className="text-lg font-medium text-gray-800">OpiniQ Admin</h1>

            {/* Right Menu */}
            <div className="flex items-center space-x-4">
              
              {/* Notifications */}
              <button className="p-1 rounded-full hover:bg-gray-100">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-600" fill="none"
                     viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
                </svg>
              </button>

              {/* User Menu */}
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 transition-colors duration-200"
                >
                  <div className="w-7 h-7 rounded-full bg-gray-800 flex items-center justify-center text-white text-xs">
                    {user?.name ? user.name.charAt(0).toUpperCase() : 'A'}
                  </div>
                  <span className="text-sm font-medium text-gray-700">{user?.name || 'Admin'}</span>
                  <svg className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${userDropdownOpen ? 'rotate-180' : ''}`}
                       fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M19 9l-7 7-7-7"/>
                  </svg>
                </button>

                {/* Dropdown */}
                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50">
                    <button
                      onClick={handleChangePassword}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center space-x-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"/>
                      </svg>
                      <span>Change Password</span>
                    </button>

                    <hr className="my-1 border-gray-200" />

                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
                      </svg>
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>

      </div>
    </div>
  );
}



