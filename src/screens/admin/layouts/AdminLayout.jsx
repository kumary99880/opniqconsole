import React, { useState } from 'react'
import AdminSidebar from '../../components/AdminSidebar'
import { Navigate, Outlet } from 'react-router'
import useAuth from '../../../contexts/AuthContext';

export default function AdminLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);     
    const {login,loggedIn}=useAuth()
  
  return (
    !loggedIn ?<Navigate to={'/login'} /> : <div className="flex h-screen bg-white" style={{ fontFamily: '"Poppins", sans-serif' }}>
      {/* Sidebar */}
      <div className="flex-shrink-0">
        <AdminSidebar collapsed={sidebarCollapsed} setCollapsed={setSidebarCollapsed} />
      </div>
      
      {/* Main Content */}
      <div className={`flex-1 flex flex-col overflow-hidden transition-all duration-300 px-4`}>
        {/* Header */}
        <header className="bg-white border-b border-gray-200 z-10">
          <div className="px-6 py-3 flex items-center justify-between">
            <h1 className="text-lg font-medium text-gray-800">OpiniQ Admin</h1>
            
            {/* Header Right */}
            <div className="flex items-center space-x-4">
              {/* Notifications */}
              <button className="p-1 rounded-full hover:bg-gray-100">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              </button>
              
              {/* User Menu */}
              <div className="relative flex items-center">
                <div className="w-7 h-7 rounded-full bg-gray-800 flex items-center justify-center text-white text-xs mr-2">
                  A
                </div>
                <span className="text-sm font-medium text-gray-700">Admin</span>
              </div>
            </div>
          </div>
        </header>
        
        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
