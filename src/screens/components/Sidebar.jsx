import React, { useState } from 'react'
import { Link, useLocation } from 'react-router'
import useAuth from '../../contexts/AuthContext';
import { Images, Stethoscope } from 'lucide-react';

export default function Sidebar() {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const { user } = useAuth()

  const [active, setActive] = useState(false)

  const isPasswordChanged = user?.isPasswordChanged

  // Menu items with icons
  const menuItems = [
    {
      title: 'Dashboard',
      path: '/console/dashboard',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
        </svg>
      )
    },



    // branches
    {
      title: 'Branches',
      path: '/console/branches',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
        </svg>
      )
    },

    // doctors
    {
      title: 'Doctors',
      path: '/console/doctors',
      // icon:'🩺'
      icon: <Stethoscope className="w-5 h-5 text-gray-600" />
    },

    // doctors
    {
      title: 'Patients',
      path: '/console/patients',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      )
    },


    {
      title: 'Appointments',
      path: '/console/appointments',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      )
    },

    {
      title: 'Offers',
      path: '/console/offers',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
        </svg>
      )
    },

    {
      title: 'Reports',
      path: '/console/reports',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      )
    },

    {
      title: 'Change Password',
      path: '/console/change-password',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
        </svg>
      )
    },

  ];

  return (
    <div
      className={`h-screen bg-white shadow-lg transition-all duration-300 ${collapsed ? 'w-20' : 'w-64'}`}
      style={{ fontFamily: '"Poppins", sans-serif' }}
    >
      {/* Logo and Toggle */}
      <div className="flex items-center justify-between p-4 border-b border-b-neutral-200">
        {!collapsed && (
          <div className="flex items-center">
            <img
              src="/images/logo1.jpeg"
              alt="OpiniQ Logo"
              className="h-12 mr-2"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = '/favicon.ico';
              }}
            />
          </div>
        )}
        {collapsed && (
          <img
            src="/images/logo1.jpeg"
            alt="OpiniQ Logo"
            className="h-8 mx-auto"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = '/favicon.ico';
            }}
          />
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1 rounded-full hover:bg-gray-100"
        >
          {collapsed ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            </svg>
          )}
        </button>
      </div>

      {/* Navigation Menu */}
      {
        isPasswordChanged === false ? (<div></div>) :

          (
            <nav className="mt-6">
              <ul>
                {menuItems.map((item, index) => {
                  const isActive = location.pathname === item.path;
                  return (
                    <li key={index} className="mb-2 px-4">
                      <Link
                        to={item.path}
                        className={`flex items-center py-3 px-4 rounded-lg transition-colors ${isActive
                          ? 'bg-[#00332f] text-white'
                          : 'text-gray-600 hover:bg-gray-100'
                          }`}
                      >
                        <span className="mr-3">{item.icon}</span>
                        {!collapsed && <span>{item.title}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          )
      }







      {/* User Profile Section */}
      <div className={`absolute bottom-0 w-64 p-4 border-t border-t-neutral-200 ${collapsed ? 'px-2' : ''}`}>
        <div className={`flex ${collapsed ? 'justify-center' : 'items-center'}`}>

          {/* ✅ Fixed-size perfect circle */}
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[#00332f] flex items-center justify-center text-white font-medium">
            {user?.name?.[0]?.toUpperCase()}
          </div>

          {!collapsed && (
            <div className="ml-3 overflow-hidden">
              <p className="text-sm font-medium truncate">{user?.name}</p>
              <p className="text-xs text-gray-500 truncate">{user?.username}</p>
            </div>
          )}
        </div>

        {!collapsed && (
          <button
            onClick={() => logout()}
            className="mt-4 w-full flex items-center justify-center py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5 mr-2"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              />
            </svg>
            Logout
          </button>
        )}
      </div>

    </div>
  )
}
