import React, { useState, useEffect } from 'react';
import { FilePlus, Users, Calendar, Clock, Activity, FileText, User, BarChart2, Stethoscope, Heart, Clipboard, Hospital, AlertCircle, Loader2 } from 'lucide-react';
import { Link } from 'react-router';
import axios from 'axios';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';

export default function AdminDashboard() {
  const [statistics, setStatistics] = useState(null);
  const [recentActivities, setRecentActivities] = useState([]);
  const [appointmentTrends, setAppointmentTrends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Chart colors
  const COLORS = ['#00332f', '#4ade80', '#f59e0b', '#ef4444', '#8b5cf6'];

  // Fetch dashboard data
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const headers = {
        'Authorization': `Bearer ${token}`
      };

      // Fetch statistics
      const statsResponse = await axios.get(import.meta.env.VITE_ADMIN_API_URL + '/dashboard/statistics', { headers });
      const statsData = statsResponse.data;

      // Fetch recent activities
      const activitiesResponse = await axios.get(import.meta.env.VITE_ADMIN_API_URL + '/dashboard/activities', { headers });
      const activitiesData = activitiesResponse.data;

      // Fetch appointment trends
      const trendsResponse = await axios.get(import.meta.env.VITE_ADMIN_API_URL + '/dashboard/appointment-trends', { headers });
      const trendsData = trendsResponse.data;

      setStatistics(statsData.data);
      setRecentActivities(activitiesData.data || []);
      setAppointmentTrends(trendsData.data || []);
    } catch (err) {
      console.error('Dashboard data fetch error:', err);
      setError(err.response?.data?.message || err.message || 'Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Loading state
  if (loading) {
    return (
      <div className="space-y-5 max-w-full">
        <div className="flex justify-center items-center min-h-[400px]">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin text-[#00332f] mx-auto mb-4" />
            <p className="text-gray-600">Loading dashboard data...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="space-y-5 max-w-full">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
            <h3 className="text-red-800 font-medium">Error Loading Dashboard</h3>
          </div>
          <p className="text-red-700 mt-2">{error}</p>
          <button 
            onClick={fetchDashboardData}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-full">
      {/* Welcome Section */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
          <p className="text-gray-600">Welcome back, Admin! Here's what's happening with your medical practice.</p>
        </div>
        <Link to="/admin/appointments/new" className="px-4 py-2 bg-[#00332f] text-white rounded-md hover:bg-opacity-90 transition-colors flex items-center gap-2">
          <Calendar className="w-4 h-4" /> New Appointment
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Hospitals Card */}
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Hospitals</p>
              <h3 className="text-3xl font-bold text-gray-800 mt-1">{statistics?.hospitals?.total || 0}</h3>
            </div>
            <div className="p-3 bg-[#e6f0ef] rounded-full">
              <Hospital className="h-6 w-6 text-[#00332f]" />
            </div>
          </div>
          <div className="flex items-center mt-4">
            <div className={`flex items-center ${(statistics?.hospitals?.growth || 0) >= 0 ? 'text-green-500' : 'text-red-500'}`}>
              <Activity className="h-5 w-5" />
              <span className="ml-1 text-sm font-medium">{Math.abs(statistics?.hospitals?.growth || 0)}%</span>
            </div>
            <span className="ml-2 text-sm text-gray-500">from last month</span>
          </div>
        </div>

        {/* Appointments Card */}
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Appointments</p>
              <h3 className="text-3xl font-bold text-gray-800 mt-1">{statistics?.appointments?.total || 0}</h3>
            </div>
            <div className="p-3 bg-[#e6f0ef] rounded-full">
              <Calendar className="h-6 w-6 text-[#00332f]" />
            </div>
          </div>
          <div className="flex items-center mt-4">
            <div className={`flex items-center ${(statistics?.appointments?.growth || 0) >= 0 ? 'text-green-500' : 'text-red-500'}`}>
              <Activity className="h-5 w-5" />
              <span className="ml-1 text-sm font-medium">{Math.abs(statistics?.appointments?.growth || 0)}%</span>
            </div>
            <span className="ml-2 text-sm text-gray-500">from last month</span>
          </div>
        </div>

        {/* Patients Card */}
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Patients</p>
              <h3 className="text-3xl font-bold text-gray-800 mt-1">{statistics?.patients?.total || 0}</h3>
            </div>
            <div className="p-3 bg-[#e6f0ef] rounded-full">
              <Users className="h-6 w-6 text-[#00332f]" />
            </div>
          </div>
          <div className="flex items-center mt-4">
            <div className={`flex items-center ${(statistics?.patients?.growth || 0) >= 0 ? 'text-green-500' : 'text-red-500'}`}>
              <Activity className="h-5 w-5" />
              <span className="ml-1 text-sm font-medium">{Math.abs(statistics?.patients?.growth || 0)}%</span>
            </div>
            <span className="ml-2 text-sm text-gray-500">from last month</span>
          </div>
        </div>

        {/* Offers Card */}
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Offers</p>
              <h3 className="text-3xl font-bold text-gray-800 mt-1">{statistics?.offers?.total || 0}</h3>
            </div>
            <div className="p-3 bg-[#e6f0ef] rounded-full">
              <FileText className="h-6 w-6 text-[#00332f]" />
            </div>
          </div>
          <div className="flex items-center mt-4">
            <div className={`flex items-center ${(statistics?.offers?.growth || 0) >= 0 ? 'text-green-500' : 'text-red-500'}`}>
              <Activity className="h-5 w-5" />
              <span className="ml-1 text-sm font-medium">{Math.abs(statistics?.offers?.growth || 0)}%</span>
            </div>
            <span className="ml-2 text-sm text-gray-500">from last month</span>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Appointment Trends Chart */}
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <BarChart2 className="h-5 w-5 text-[#00332f]" /> Appointment Trends (Last 7 Days)
          </h3>
          <div className="h-64">
            {appointmentTrends.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={appointmentTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis 
                    dataKey="date" 
                    tick={{ fontSize: 12 }}
                    stroke="#666"
                  />
                  <YAxis 
                    tick={{ fontSize: 12 }}
                    stroke="#666"
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="count" 
                    stroke="#00332f" 
                    fill="#00332f"
                    fillOpacity={0.1}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full bg-gray-50 rounded-lg flex items-center justify-center border border-gray-100">
                <div className="text-center">
                  <Activity className="h-12 w-12 text-[#00332f] mx-auto mb-2 opacity-30" />
                  <p className="text-gray-500">No appointment trends data available</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Statistics Distribution Pie Chart */}
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <BarChart2 className="h-5 w-5 text-[#00332f]" /> System Distribution
          </h3>
          <div className="h-64">
            {statistics ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[
                      { name: 'Hospitals', value: statistics?.hospitals?.total || 0 },
                      { name: 'Appointments', value: Math.min(statistics?.appointments?.total || 0, 100) },
                      { name: 'Patients', value: Math.min(statistics?.patients?.total || 0, 100) },
                      { name: 'Offers', value: statistics?.offers?.total || 0 }
                    ]}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {[
                      { name: 'Hospitals', value: statistics?.hospitals?.total || 0 },
                      { name: 'Appointments', value: Math.min(statistics?.appointments?.total || 0, 100) },
                      { name: 'Patients', value: Math.min(statistics?.patients?.total || 0, 100) },
                      { name: 'Offers', value: statistics?.offers?.total || 0 }
                    ].map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full bg-gray-50 rounded-lg flex items-center justify-center border border-gray-100">
                <div className="text-center">
                  <BarChart2 className="h-12 w-12 text-[#00332f] mx-auto mb-2 opacity-30" />
                  <p className="text-gray-500">No statistics data available</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Additional Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Growth Trends Bar Chart */}
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Activity className="h-5 w-5 text-[#00332f]" /> Growth Trends
          </h3>
          <div className="h-64">
            {statistics ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={[
                    { name: 'Hospitals', growth: Math.abs(statistics?.hospitals?.growth || 0) },
                    { name: 'Appointments', growth: Math.abs(statistics?.appointments?.growth || 0) },
                    { name: 'Patients', growth: Math.abs(statistics?.patients?.growth || 0) },
                    { name: 'Offers', growth: Math.abs(statistics?.offers?.growth || 0) }
                  ]}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis 
                    dataKey="name" 
                    tick={{ fontSize: 12 }}
                    stroke="#666"
                  />
                  <YAxis 
                    tick={{ fontSize: 12 }}
                    stroke="#666"
                  />
                  <Tooltip 
                    contentStyle={{
                      backgroundColor: '#fff',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                    }}
                    formatter={(value) => [`${value}%`, 'Growth']}
                  />
                  <Bar 
                    dataKey="growth" 
                    fill="#00332f"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full bg-gray-50 rounded-lg flex items-center justify-center border border-gray-100">
                <div className="text-center">
                  <Activity className="h-12 w-12 text-[#00332f] mx-auto mb-2 opacity-30" />
                  <p className="text-gray-500">No growth data available</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* System Overview */}
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Hospital className="h-5 w-5 text-[#00332f]" /> System Overview
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#e6f0ef] rounded-full">
                  <Hospital className="h-4 w-4 text-[#00332f]" />
                </div>
                <span className="text-sm font-medium text-gray-700">Active Hospitals</span>
              </div>
              <span className="text-lg font-bold text-gray-800">{statistics?.hospitals?.total || 0}</span>
            </div>
            
            <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#e6f0ef] rounded-full">
                  <Calendar className="h-4 w-4 text-[#00332f]" />
                </div>
                <span className="text-sm font-medium text-gray-700">Today's Appointments</span>
              </div>
              <span className="text-lg font-bold text-gray-800">{appointmentTrends[appointmentTrends.length - 1]?.count || 0}</span>
            </div>
            
            <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#e6f0ef] rounded-full">
                  <Users className="h-4 w-4 text-[#00332f]" />
                </div>
                <span className="text-sm font-medium text-gray-700">Registered Patients</span>
              </div>
              <span className="text-lg font-bold text-gray-800">{statistics?.patients?.total || 0}</span>
            </div>
            
            <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#e6f0ef] rounded-full">
                  <FileText className="h-4 w-4 text-[#00332f]" />
                </div>
                <span className="text-sm font-medium text-gray-700">Active Offers</span>
              </div>
              <span className="text-lg font-bold text-gray-800">{statistics?.offers?.total || 0}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity Section */}
      <div className="bg-white rounded-lg shadow-md border border-gray-100 max-w-full">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-800">Recent Activity</h3>
        </div>
        <div className="divide-y divide-gray-200">
          {recentActivities.length > 0 ? (
            recentActivities.map((activity, index) => (
              <div key={activity.id || index} className="px-6 py-4 flex items-start">
                <div className="flex-shrink-0">
                  {activity.type === 'appointment' && (
                    <div className="p-2 bg-[#e6f0ef] rounded-full">
                      <Calendar className="h-5 w-5 text-[#00332f]" />
                    </div>
                  )}
                  {activity.type === 'patient' && (
                    <div className="p-2 bg-[#e6f0ef] rounded-full">
                      <User className="h-5 w-5 text-[#00332f]" />
                    </div>
                  )}
                  {activity.type === 'hospital' && (
                    <div className="p-2 bg-[#e6f0ef] rounded-full">
                      <Hospital className="h-5 w-5 text-[#00332f]" />
                    </div>
                  )}
                  {activity.type === 'offer' && (
                    <div className="p-2 bg-[#e6f0ef] rounded-full">
                      <FileText className="h-5 w-5 text-[#00332f]" />
                    </div>
                  )}
                  {activity.type === 'user' && (
                    <div className="p-2 bg-[#e6f0ef] rounded-full">
                      <User className="h-5 w-5 text-[#00332f]" />
                    </div>
                  )}
                  {!['appointment', 'patient', 'hospital', 'offer', 'user'].includes(activity.type) && (
                    <div className="p-2 bg-[#e6f0ef] rounded-full">
                      <Activity className="h-5 w-5 text-[#00332f]" />
                    </div>
                  )}
                </div>
                <div className="ml-4 flex-1">
                  <div className="flex justify-between">
                    <p className="text-sm font-medium text-gray-900">
                      {activity.title}
                    </p>
                    <p className="text-sm text-gray-500">{activity.timeAgo}</p>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    {activity.description}
                  </p>
                </div>
              </div>
            ))
          ) : (
            <div className="px-6 py-8 text-center">
              <Activity className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No recent activities found</p>
            </div>
          )}
        </div>
        {recentActivities.length > 0 && (
          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
            <button 
              onClick={fetchDashboardData}
              className="text-sm font-medium text-[#00332f] hover:text-opacity-80 transition-colors flex items-center gap-1"
            >
              Refresh Activity <Activity className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
