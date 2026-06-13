import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Calendar, Clock, Users, Activity, Stethoscope, Bell, FileText, CheckCircle, AlertCircle, BarChart2, Heart, TrendingUp, Download, Minus, Plus, ChevronUp, ChevronDown } from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import useAuth from '../../contexts/AuthContext';

// Color constants for charts
const CHART_COLORS = {
  primary: '#00332f',
  secondary: '#4ade80',
  accent: '#3b82f6',
  warning: '#f59e0b',
  danger: '#ef4444',
  info: '#8b5cf6',
  success: '#10b981'
};

const PIE_COLORS = ['#00332f', '#4ade80', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function ConsoleDashboard() {
  const { user } = useAuth()
  const [showBox, setShowBox] = useState(false);

  const hospitalStatus = user?.hospital?.status





  const [stats, setStats] = useState({
    appointments: { today: 0, upcoming: 0, completed: 0, cancelled: 0 },
    patients: { total: 0, new: 0, admitted: 0, discharged: 0 },
    doctors: { total: 0, available: 0, onCall: 0, onLeave: 0 },
    departments: { total: 0, active: 0 }
  });

  const [activities, setActivities] = useState([]);
  const [appointmentTrends, setAppointmentTrends] = useState([]);
  const [departmentStats, setDepartmentStats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch dashboard data
  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      // Fetch statistics
      try {
        const statsResponse = await axios.get(`${import.meta.env.VITE_CONSOLE_API_URL}/dashboard/statistics`, { headers });
        if (statsResponse.data && statsResponse.data.success) {
          setStats(statsResponse.data.data);
        }
      } catch (error) {
        console.error('Error fetching statistics:', error);
      }

      // Fetch recent activities
      try {
        const activitiesResponse = await axios.get(`${import.meta.env.VITE_CONSOLE_API_URL}/dashboard/activities?limit=5`, { headers });
        if (activitiesResponse.data && activitiesResponse.data.success) {
          setActivities(activitiesResponse.data.data);
        }
      } catch (error) {
        console.error('Error fetching activities:', error);
      }

      // Fetch appointment trends
      try {
        const trendsResponse = await axios.get(`${import.meta.env.VITE_CONSOLE_API_URL}/dashboard/trends?days=7`, { headers });
        if (trendsResponse.data && trendsResponse.data.success) {
          setAppointmentTrends(trendsResponse.data.data);
        }
      } catch (error) {
        console.error('Error fetching trends:', error);
      }

      // Fetch department statistics
      try {
        const departmentResponse = await axios.get(`${import.meta.env.VITE_CONSOLE_API_URL}/dashboard/departments`, { headers });
        if (departmentResponse.data && departmentResponse.data.success) {
          setDepartmentStats(departmentResponse.data.data);
        }
      } catch (error) {
        console.error('Error fetching department stats:', error);
      }

    } catch (err) {
      console.error('Error fetching dashboard data:', err);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  // Prepare data for charts
  const patientDistributionData = [
    { name: 'New Patients', value: stats.patients.new, color: CHART_COLORS.success },
    { name: 'Admitted', value: stats.patients.admitted, color: CHART_COLORS.warning },
    { name: 'Discharged', value: stats.patients.discharged, color: CHART_COLORS.info }
  ];

  const doctorAvailabilityData = [
    { name: 'Available', value: stats.doctors.available, color: CHART_COLORS.success },
    { name: 'On Call', value: stats.doctors.onCall, color: CHART_COLORS.accent },
    { name: 'On Leave', value: stats.doctors.onLeave, color: CHART_COLORS.warning }
  ];

  const appointmentStatusData = [
    { name: 'Completed', value: stats.appointments.completed },
    { name: 'Upcoming', value: stats.appointments.upcoming },
    { name: 'Cancelled', value: stats.appointments.cancelled }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-[#00332f]"></div>
      </div>
    );
  }


  const downloadCpalFile = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');

      const response = await fetch(`${import.meta.env.VITE_CONSOLE_API_URL}/download/cpal`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Download failed');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = 'cpal.docx';

      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

    } catch (error) {
      console.error('Error downloading file:', error);
      alert('Failed to download file. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-full p-6">



      {
        hospitalStatus === 'inactive' ?
          (
            <>

             <div className="rounded-xl border border-red-200 shadow-sm overflow-hidden">
              <div
                className="flex items-center justify-between p-6 bg-red-50 border-b border-red-100 cursor-pointer"
                onClick={() => setShowBox(!showBox)}
                role="button"
                aria-expanded={showBox}
              >
                <div className="flex items-start gap-3">
                  <AlertCircle className="h-6 w-6 text-red-600" />
                  <h2 className="text-lg font-semibold text-red-700">Account Deactivated</h2>
                </div>
                <div className="text-red-700">
                  {showBox ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </div>
              </div>

              {showBox && (
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 bg-white">
                <div className="md:col-span-2">
                  <p className="text-sm text-red-700">Please complete your registration to activate your account.</p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-gray-800 mb-2">Steps to complete registration</h3>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-800">Download the commercials format</p>
                        <p className="text-xs text-gray-500">Get the official document to fill and sign.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-800">Print on your official letterhead</p>
                        <p className="text-xs text-gray-500">Add authorized seal and signature.</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <CheckCircle className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-800">Email the completed document</p>
                        <p className="text-xs text-gray-500">Send to <span className="font-semibold">support@opiniq.in</span>.</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="rounded-lg border border-gray-200 p-4">
                    <p className="text-sm font-medium text-gray-700">Actions</p>
                    <div className="mt-3 flex flex-wrap gap-3">
                      <button
                        onClick={downloadCpalFile}
                        className="px-4 py-2 bg-[#00332f] text-white rounded-md hover:bg-[#004c47] transition flex items-center gap-2"
                      >
                        <Download size={16} />
                        Download Commercial Format
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-200">Registration pending</span>
                    <span className="text-xs text-gray-500">We’ll notify you once validation is complete.</span>
                  </div>
                </div>
              </div>
              )}
            </div>

              {/* Header Section */}
              <div className="flex justify-between items-center">
                <div>
                  <h1 className="text-2xl font-bold text-gray-800">Hospital Dashboard</h1>
                  <p className="text-gray-600">Welcome to your hospital management console</p>
                </div>
                <div className="flex space-x-3">

                  <button
                    onClick={fetchDashboardData}
                    className="px-4 py-2 bg-white border border-gray-200 rounded-md hover:bg-gray-50 transition-colors flex items-center gap-2"
                  >
                    <Activity className="w-4 h-4" /> Refresh
                  </button>
                  <button className="relative p-2 bg-white border border-gray-200 rounded-full hover:bg-gray-50">
                    <Bell className="w-5 h-5 text-gray-600" />
                    {activities.filter(a => !a.read).length > 0 && (
                      <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-md p-4">
                  <div className="flex">
                    <AlertCircle className="h-5 w-5 text-red-400" />
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-red-800">Error</h3>
                      <p className="text-sm text-red-700 mt-1">{error}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Stats Overview */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Today's Appointments */}
                <div className="bg-white rounded-lg shadow-md p-5 border border-gray-100">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm font-medium text-gray-500">Today's Appointments</p>
                      <h3 className="text-3xl font-bold text-gray-800 mt-1">{stats.appointments.today}</h3>
                    </div>
                    <div className="p-3 bg-[#e6f0ef] rounded-full">
                      <Calendar className="h-6 w-6 text-[#00332f]" />
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <div className="bg-green-50 p-2 rounded-md text-center">
                      <p className="text-xs text-gray-500">Completed</p>
                      <p className="text-sm font-semibold text-green-600">{stats.appointments.completed}</p>
                    </div>
                    <div className="bg-blue-50 p-2 rounded-md text-center">
                      <p className="text-xs text-gray-500">Upcoming</p>
                      <p className="text-sm font-semibold text-blue-600">{stats.appointments.upcoming}</p>
                    </div>
                    <div className="bg-red-50 p-2 rounded-md text-center">
                      <p className="text-xs text-gray-500">Cancelled</p>
                      <p className="text-sm font-semibold text-red-600">{stats.appointments.cancelled}</p>
                    </div>
                  </div>
                </div>

                {/* Patients */}
                <div className="bg-white rounded-lg shadow-md p-5 border border-gray-100">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm font-medium text-gray-500">Patients</p>
                      <h3 className="text-3xl font-bold text-gray-800 mt-1">{stats.patients.total}</h3>
                    </div>
                    <div className="p-3 bg-[#e6f0ef] rounded-full">
                      <Users className="h-6 w-6 text-[#00332f]" />
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <div className="bg-purple-50 p-2 rounded-md text-center">
                      <p className="text-xs text-gray-500">New</p>
                      <p className="text-sm font-semibold text-purple-600">{stats.patients.new}</p>
                    </div>
                    <div className="bg-yellow-50 p-2 rounded-md text-center">
                      <p className="text-xs text-gray-500">Admitted</p>
                      <p className="text-sm font-semibold text-yellow-600">{stats.patients.admitted}</p>
                    </div>
                    <div className="bg-indigo-50 p-2 rounded-md text-center">
                      <p className="text-xs text-gray-500">Discharged</p>
                      <p className="text-sm font-semibold text-indigo-600">{stats.patients.discharged}</p>
                    </div>
                  </div>
                </div>

                {/* Doctors */}
                <div className="bg-white rounded-lg  shadow-md p-5 border border-gray-100">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm font-medium text-gray-500">Doctors</p>
                      <h3 className="text-3xl font-bold text-gray-800 mt-1">{stats.doctors.total}</h3>
                    </div>
                    <div className="p-3 bg-[#e6f0ef] rounded-full">
                      <Stethoscope className="h-6 w-6 text-[#00332f]" />
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <div className="bg-green-50 p-2 rounded-md text-center">
                      <p className="text-xs text-gray-500">Available</p>
                      <p className="text-sm font-semibold text-green-600">{stats.doctors.available}</p>
                    </div>
                    <div className="bg-blue-50 p-2 rounded-md text-center">
                      <p className="text-xs text-gray-500">On Call</p>
                      <p className="text-sm font-semibold text-blue-600">{stats.doctors.onCall}</p>
                    </div>
                    <div className="bg-orange-50 p-2 rounded-md text-center">
                      <p className="text-xs text-gray-500">On Leave</p>
                      <p className="text-sm font-semibold text-orange-600">{stats.doctors.onLeave}</p>
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-white rounded-lg shadow-md p-5 border border-gray-100 hidden">
                  <p className="text-sm font-medium text-gray-500 mb-4">Quick Actions</p>
                  <div className="grid grid-cols-2 gap-3">
                    <button className="flex flex-col items-center justify-center p-3 bg-[#e6f0ef] rounded-md hover:bg-[#d1e5e3] transition-colors">
                      <Users className="h-5 w-5 text-[#00332f] mb-1" />
                      <span className="text-xs font-medium text-[#00332f]">Add Patient</span>
                    </button>
                    <button className="flex flex-col items-center justify-center p-3 bg-[#e6f0ef] rounded-md hover:bg-[#d1e5e3] transition-colors">
                      <Calendar className="h-5 w-5 text-[#00332f] mb-1" />
                      <span className="text-xs font-medium text-[#00332f]">Schedule</span>
                    </button>
                    <button className="flex flex-col items-center justify-center p-3 bg-[#e6f0ef] rounded-md hover:bg-[#d1e5e3] transition-colors">
                      <FileText className="h-5 w-5 text-[#00332f] mb-1" />
                      <span className="text-xs font-medium text-[#00332f]">Reports</span>
                    </button>
                    <button className="flex flex-col items-center justify-center p-3 bg-[#e6f0ef] rounded-md hover:bg-[#d1e5e3] transition-colors">
                      <Bell className="h-5 w-5 text-[#00332f] mb-1" />
                      <span className="text-xs font-medium text-[#00332f]">Alerts</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Appointment Trends */}
                <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-[#00332f]" /> Appointment Trends (7 Days)
                  </h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={appointmentTrends}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis
                          dataKey="date"
                          stroke="#666"
                          fontSize={12}
                        />
                        <YAxis stroke="#666" fontSize={12} />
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
                          stroke={CHART_COLORS.primary}
                          fill={CHART_COLORS.primary}
                          fillOpacity={0.1}
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Patient Distribution */}
                <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <Users className="h-5 w-5 text-[#00332f]" /> Patient Distribution
                  </h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={patientDistributionData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {patientDistributionData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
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
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Department Statistics */}
                <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <BarChart2 className="h-5 w-5 text-[#00332f]" /> Department Statistics
                  </h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={departmentStats}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis
                          dataKey="name"
                          stroke="#666"
                          fontSize={12}
                          angle={-45}
                          textAnchor="end"
                          height={80}
                        />
                        <YAxis stroke="#666" fontSize={12} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#fff',
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                          }}
                        />
                        <Bar dataKey="appointments" fill={CHART_COLORS.primary} radius={[4, 4, 0, 0]} />
                        <Bar dataKey="completed" fill={CHART_COLORS.success} radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Doctor Availability */}
                <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <Stethoscope className="h-5 w-5 text-[#00332f]" /> Doctor Availability
                  </h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={doctorAvailabilityData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {doctorAvailabilityData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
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
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Recent Activities */}
              <div className="bg-white rounded-lg shadow-md border border-gray-100">
                <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                  <h3 className="text-lg font-semibold text-gray-800">Recent Activities</h3>
                  <button className="text-sm font-medium text-[#00332f] hover:text-opacity-80 transition-colors">
                    View All
                  </button>
                </div>
                <div className="divide-y divide-gray-100">
                  {activities.length > 0 ? (
                    activities.map((activity) => (
                      <div key={activity.id} className="px-6 py-4 flex items-start">
                        <div className="flex-shrink-0">
                          {activity.type === 'appointment' && (
                            <div className="p-2 bg-[#e6f0ef] rounded-full">
                              <Calendar className="h-5 w-5 text-[#00332f]" />
                            </div>
                          )}
                          {activity.type === 'patient' && (
                            <div className="p-2 bg-[#e6f0ef] rounded-full">
                              <Users className="h-5 w-5 text-[#00332f]" />
                            </div>
                          )}
                          {activity.type === 'doctor' && (
                            <div className="p-2 bg-[#e6f0ef] rounded-full">
                              <Stethoscope className="h-5 w-5 text-[#00332f]" />
                            </div>
                          )}
                        </div>
                        <div className="ml-4 flex-1">
                          <div className="flex justify-between">
                            <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                            <span className="text-xs text-gray-500">{activity.timeAgo}</span>
                          </div>
                          <p className="text-sm text-gray-600 mt-1">{activity.description}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="px-6 py-8 text-center">
                      <Activity className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500">No recent activities</p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )
          :

          (
            <>



              {/* Header Section */}
              <div className="flex justify-between items-center">
                <div>
                  <h1 className="text-2xl font-bold text-gray-800">Hospital Dashboard</h1>
                  <p className="text-gray-600">Welcome to your hospital management console</p>
                </div>
                <div className="flex space-x-3">

                  <button
                    onClick={fetchDashboardData}
                    className="px-4 py-2 bg-white border border-gray-200 rounded-md hover:bg-gray-50 transition-colors flex items-center gap-2"
                  >
                    <Activity className="w-4 h-4" /> Refresh
                  </button>
                  <button className="relative p-2 bg-white border border-gray-200 rounded-full hover:bg-gray-50">
                    <Bell className="w-5 h-5 text-gray-600" />
                    {activities.filter(a => !a.read).length > 0 && (
                      <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-md p-4">
                  <div className="flex">
                    <AlertCircle className="h-5 w-5 text-red-400" />
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-red-800">Error</h3>
                      <p className="text-sm text-red-700 mt-1">{error}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Stats Overview */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Today's Appointments */}
                <div className="bg-white rounded-lg shadow-md p-5 border border-gray-100">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm font-medium text-gray-500">Today's Appointments</p>
                      <h3 className="text-3xl font-bold text-gray-800 mt-1">{stats.appointments.today}</h3>
                    </div>
                    <div className="p-3 bg-[#e6f0ef] rounded-full">
                      <Calendar className="h-6 w-6 text-[#00332f]" />
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <div className="bg-green-50 p-2 rounded-md text-center">
                      <p className="text-xs text-gray-500">Completed</p>
                      <p className="text-sm font-semibold text-green-600">{stats.appointments.completed}</p>
                    </div>
                    <div className="bg-blue-50 p-2 rounded-md text-center">
                      <p className="text-xs text-gray-500">Upcoming</p>
                      <p className="text-sm font-semibold text-blue-600">{stats.appointments.upcoming}</p>
                    </div>
                    <div className="bg-red-50 p-2 rounded-md text-center">
                      <p className="text-xs text-gray-500">Cancelled</p>
                      <p className="text-sm font-semibold text-red-600">{stats.appointments.cancelled}</p>
                    </div>
                  </div>
                </div>

                {/* Patients */}
                <div className="bg-white rounded-lg shadow-md p-5 border border-gray-100">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm font-medium text-gray-500">Patients</p>
                      <h3 className="text-3xl font-bold text-gray-800 mt-1">{stats.patients.total}</h3>
                    </div>
                    <div className="p-3 bg-[#e6f0ef] rounded-full">
                      <Users className="h-6 w-6 text-[#00332f]" />
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <div className="bg-purple-50 p-2 rounded-md text-center">
                      <p className="text-xs text-gray-500">New</p>
                      <p className="text-sm font-semibold text-purple-600">{stats.patients.new}</p>
                    </div>
                    <div className="bg-yellow-50 p-2 rounded-md text-center">
                      <p className="text-xs text-gray-500">Admitted</p>
                      <p className="text-sm font-semibold text-yellow-600">{stats.patients.admitted}</p>
                    </div>
                    <div className="bg-indigo-50 p-2 rounded-md text-center">
                      <p className="text-xs text-gray-500">Discharged</p>
                      <p className="text-sm font-semibold text-indigo-600">{stats.patients.discharged}</p>
                    </div>
                  </div>
                </div>

                {/* Doctors */}
                <div className="bg-white rounded-lg  shadow-md p-5 border border-gray-100">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm font-medium text-gray-500">Doctors</p>
                      <h3 className="text-3xl font-bold text-gray-800 mt-1">{stats.doctors.total}</h3>
                    </div>
                    <div className="p-3 bg-[#e6f0ef] rounded-full">
                      <Stethoscope className="h-6 w-6 text-[#00332f]" />
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <div className="bg-green-50 p-2 rounded-md text-center">
                      <p className="text-xs text-gray-500">Available</p>
                      <p className="text-sm font-semibold text-green-600">{stats.doctors.available}</p>
                    </div>
                    <div className="bg-blue-50 p-2 rounded-md text-center">
                      <p className="text-xs text-gray-500">On Call</p>
                      <p className="text-sm font-semibold text-blue-600">{stats.doctors.onCall}</p>
                    </div>
                    <div className="bg-orange-50 p-2 rounded-md text-center">
                      <p className="text-xs text-gray-500">On Leave</p>
                      <p className="text-sm font-semibold text-orange-600">{stats.doctors.onLeave}</p>
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="bg-white rounded-lg shadow-md p-5 border border-gray-100 hidden">
                  <p className="text-sm font-medium text-gray-500 mb-4">Quick Actions</p>
                  <div className="grid grid-cols-2 gap-3">
                    <button className="flex flex-col items-center justify-center p-3 bg-[#e6f0ef] rounded-md hover:bg-[#d1e5e3] transition-colors">
                      <Users className="h-5 w-5 text-[#00332f] mb-1" />
                      <span className="text-xs font-medium text-[#00332f]">Add Patient</span>
                    </button>
                    <button className="flex flex-col items-center justify-center p-3 bg-[#e6f0ef] rounded-md hover:bg-[#d1e5e3] transition-colors">
                      <Calendar className="h-5 w-5 text-[#00332f] mb-1" />
                      <span className="text-xs font-medium text-[#00332f]">Schedule</span>
                    </button>
                    <button className="flex flex-col items-center justify-center p-3 bg-[#e6f0ef] rounded-md hover:bg-[#d1e5e3] transition-colors">
                      <FileText className="h-5 w-5 text-[#00332f] mb-1" />
                      <span className="text-xs font-medium text-[#00332f]">Reports</span>
                    </button>
                    <button className="flex flex-col items-center justify-center p-3 bg-[#e6f0ef] rounded-md hover:bg-[#d1e5e3] transition-colors">
                      <Bell className="h-5 w-5 text-[#00332f] mb-1" />
                      <span className="text-xs font-medium text-[#00332f]">Alerts</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Appointment Trends */}
                <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-[#00332f]" /> Appointment Trends (7 Days)
                  </h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={appointmentTrends}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis
                          dataKey="date"
                          stroke="#666"
                          fontSize={12}
                        />
                        <YAxis stroke="#666" fontSize={12} />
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
                          stroke={CHART_COLORS.primary}
                          fill={CHART_COLORS.primary}
                          fillOpacity={0.1}
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Patient Distribution */}
                <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <Users className="h-5 w-5 text-[#00332f]" /> Patient Distribution
                  </h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={patientDistributionData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {patientDistributionData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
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
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Department Statistics */}
                <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <BarChart2 className="h-5 w-5 text-[#00332f]" /> Department Statistics
                  </h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={departmentStats}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                        <XAxis
                          dataKey="name"
                          stroke="#666"
                          fontSize={12}
                          angle={-45}
                          textAnchor="end"
                          height={80}
                        />
                        <YAxis stroke="#666" fontSize={12} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#fff',
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px',
                            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                          }}
                        />
                        <Bar dataKey="appointments" fill={CHART_COLORS.primary} radius={[4, 4, 0, 0]} />
                        <Bar dataKey="completed" fill={CHART_COLORS.success} radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Doctor Availability */}
                <div className="bg-white rounded-lg shadow-md p-6 border border-gray-100">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <Stethoscope className="h-5 w-5 text-[#00332f]" /> Doctor Availability
                  </h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={doctorAvailabilityData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {doctorAvailabilityData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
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
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Recent Activities */}
              <div className="bg-white rounded-lg shadow-md border border-gray-100">
                <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
                  <h3 className="text-lg font-semibold text-gray-800">Recent Activities</h3>
                  <button className="text-sm font-medium text-[#00332f] hover:text-opacity-80 transition-colors">
                    View All
                  </button>
                </div>
                <div className="divide-y divide-gray-100">
                  {activities.length > 0 ? (
                    activities.map((activity) => (
                      <div key={activity.id} className="px-6 py-4 flex items-start">
                        <div className="flex-shrink-0">
                          {activity.type === 'appointment' && (
                            <div className="p-2 bg-[#e6f0ef] rounded-full">
                              <Calendar className="h-5 w-5 text-[#00332f]" />
                            </div>
                          )}
                          {activity.type === 'patient' && (
                            <div className="p-2 bg-[#e6f0ef] rounded-full">
                              <Users className="h-5 w-5 text-[#00332f]" />
                            </div>
                          )}
                          {activity.type === 'doctor' && (
                            <div className="p-2 bg-[#e6f0ef] rounded-full">
                              <Stethoscope className="h-5 w-5 text-[#00332f]" />
                            </div>
                          )}
                        </div>
                        <div className="ml-4 flex-1">
                          <div className="flex justify-between">
                            <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                            <span className="text-xs text-gray-500">{activity.timeAgo}</span>
                          </div>
                          <p className="text-sm text-gray-600 mt-1">{activity.description}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="px-6 py-8 text-center">
                      <Activity className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500">No recent activities</p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )
      }


    </div>
  );
}
