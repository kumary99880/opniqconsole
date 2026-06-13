import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router';
import { Edit, Eye, Trash2 } from 'lucide-react';

const LeaveList = () => {
    const [leaveData, setLeaveData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [statusFilter, setStatusFilter] = useState('all');
    const [typeFilter, setTypeFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');

    // Fetch leave data
    const fetchLeaveData = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`${import.meta.env.VITE_DOCTOR_API_URL}/leaves`,
                {
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('token')}`
                    }
                }
            );

            if (response.data.success) {
                setLeaveData(response.data.data);
            } else {
                setError('Failed to fetch leave data');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Error fetching leave data');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (leaveId) => {
        try {
            const token = localStorage.getItem("token");
            await axios.delete(`${import.meta.env.VITE_DOCTOR_API_URL}/leaves/${leaveId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            fetchLeaveData();
        } catch (err) {
            console.error(err); 
            setError("Failed to delete leave");
        }
    };

    useEffect(() => {
        fetchLeaveData();
    }, []);

    // Helper functions to replace date-fns
    const parseDate = (dateString) => {
        return new Date(dateString);
    };

    const isAfterDate = (date, compareDate) => {
        return date > compareDate;
    };

    const isBeforeDate = (date, compareDate) => {
        return date < compareDate;
    };

    const isTodayDate = (date) => {
        const today = new Date();
        return date.getDate() === today.getDate() &&
               date.getMonth() === today.getMonth() &&
               date.getFullYear() === today.getFullYear();
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    const formatWeekday = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { weekday: 'long' });
    };

    const formatTime = (timeString) => {
        if (!timeString) return '-';
        
        // Parse time string like "1:31 PM"
        const [time, modifier] = timeString.split(' ');
        let [hours, minutes] = time.split(':');
        
        hours = parseInt(hours);
        minutes = parseInt(minutes);
        
        if (modifier === 'PM' && hours < 12) hours += 12;
        if (modifier === 'AM' && hours === 12) hours = 0;
        
        const date = new Date();
        date.setHours(hours, minutes, 0, 0);
        
        return date.toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
    };

    // Filter leave dates
    const filteredLeaves = React.useMemo(() => {
        if (!leaveData?.leaveDates) return [];

        return leaveData.leaveDates.filter((leave) => {
            const leaveDate = parseDate(leave.date);
            const now = new Date();

            // Status filter
            if (statusFilter === 'upcoming' && !isAfterDate(leaveDate, now)) return false;
            if (statusFilter === 'past' && !isBeforeDate(leaveDate, now)) return false;
            if (statusFilter === 'today' && !isTodayDate(leaveDate)) return false;

            // Type filter
            if (typeFilter === 'fullDay' && !leave.isFullDay) return false;
            if (typeFilter === 'partial' && leave.isFullDay) return false;

            // Search filter
            if (searchTerm && !leave.reason.toLowerCase().includes(searchTerm.toLowerCase())) {
                return false;
            }

            return true;
        });
    }, [leaveData, statusFilter, typeFilter, searchTerm]);

    // Get active weekly leaves
    const activeWeeklyLeaves = React.useMemo(() => {
        if (!leaveData?.weeklyLeave) return [];

        const dayNames = {
            monday: 'Monday',
            tuesday: 'Tuesday',
            wednesday: 'Wednesday',
            thursday: 'Thursday',
            friday: 'Friday',
            saturday: 'Saturday',
            sunday: 'Sunday'
        };

        return Object.entries(leaveData.weeklyLeave)
            .filter(([_, isActive]) => isActive)
            .map(([day]) => dayNames[day]);
    }, [leaveData]);

    // Get status badge
    const getStatusBadge = (dateString) => {
        const date = parseDate(dateString);
        const now = new Date();

        if (isTodayDate(date)) {
            return { label: 'Today', class: 'bg-blue-100 text-blue-800' };
        } else if (isAfterDate(date, now)) {
            return { label: 'Upcoming', class: 'bg-green-100 text-green-800' };
        } else {
            return { label: 'Past', class: 'bg-gray-100 text-gray-800' };
        }
    };

    // Get type badge
    const getTypeBadge = (isFullDay) => {
        return isFullDay
            ? { label: 'Full Day', class: 'bg-purple-100 text-purple-800' }
            : { label: 'Partial Day', class: 'bg-orange-100 text-orange-800' };
    };

    if (loading) {
        return (
            <div className="max-w-7xl mx-auto p-6">
                <div className="animate-pulse">
                    <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
                        <div className="border-b border-gray-200 p-6">
                            <div className="h-6 bg-gray-200 rounded w-1/3"></div>
                        </div>
                        {[1, 2, 3, 4, 5].map((item) => (
                            <div key={item} className="border-b border-gray-200 p-6">
                                <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="max-w-8xl mx-auto p-6">
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex items-center">
                        <div className="text-red-600">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <div className="ml-3">
                            <h3 className="text-red-800 font-medium">Error</h3>
                            <p className="text-red-700 text-sm">{error}</p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!leaveData) {
        return (
            <div className="max-w-7xl mx-auto p-6">
                <div className="text-center text-gray-500">No leave data available</div>
            </div>
        );
    }

    return (
        <div className="max-w-8xl mx-auto p-6">
            {/* Header */}
            <div className='flex justify-between'>
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Leave Management</h1>
                    <p className="text-gray-600">Manage and view your scheduled leaves</p>
                </div>

                <div>
                    <Link
                        to="/doctor/leaves/add"
                        className="bg-[#00332f] hover:bg-opacity-90 text-white px-4 py-2 rounded-lg font-medium transition-colors"
                    >
                        + Add New Leave
                    </Link>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {/* Search */}
                    <div>
                        <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
                            Search Reason
                        </label>
                        <input
                            type="text"
                            id="search"
                            placeholder="Search by reason..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                    </div>

                    {/* Status Filter */}
                    <div>
                        <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
                            Status
                        </label>
                        <select
                            id="status"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="all">All Status</option>
                            <option value="upcoming">Upcoming</option>
                            <option value="past">Past</option>
                            <option value="today">Today</option>
                        </select>
                    </div>

                    {/* Type Filter */}
                    <div>
                        <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1">
                            Leave Type
                        </label>
                        <select
                            id="type"
                            value={typeFilter}
                            onChange={(e) => setTypeFilter(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                            <option value="all">All Types</option>
                            <option value="fullDay">Full Day</option>
                            <option value="partial">Partial Day</option>
                        </select>
                    </div>

                    {/* Results Count */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Results
                        </label>
                        <div className="px-3 py-2 bg-gray-50 border border-gray-300 rounded-md text-sm text-gray-600">
                            {filteredLeaves.length} leave{filteredLeaves.length !== 1 ? 's' : ''}
                        </div>
                    </div>
                </div>
            </div>

            {/* Single Day Leaves Table */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="text-xl font-semibold text-gray-900">Single Day Leaves</h2>
                </div>

                {filteredLeaves.length === 0 ? (
                    <div className="text-center py-12">
                        <div className="text-gray-400 mb-2">
                            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <p className="text-gray-500 text-lg">No leaves found</p>
                        <p className="text-gray-400 text-sm">Try adjusting your filters</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Date
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Type
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Time
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Reason
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Created On
                                    </th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredLeaves.map((leave) => {
                                    const statusBadge = getStatusBadge(leave.date);
                                    const typeBadge = getTypeBadge(leave.isFullDay);

                                    return (
                                        <tr key={leave._id} className="hover:bg-gray-50 transition-colors duration-150">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-gray-900">
                                                    {formatDate(leave.date)}
                                                </div>
                                                <div className="text-sm text-gray-500">
                                                    {formatWeekday(leave.date)}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusBadge.class}`}>
                                                    {statusBadge.label}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${typeBadge.class}`}>
                                                    {typeBadge.label}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {leave.isFullDay ? (
                                                    <span className="text-gray-400">All Day</span>
                                                ) : (
                                                    `${formatTime(leave.from)} - ${formatTime(leave.to)}`
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-900 max-w-xs">
                                                <div className="truncate" title={leave.reason}>
                                                    {leave.reason}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {formatDate(leave.createdAt)}
                                            </td>

                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                <div className="flex items-center space-x-3">
                                                    <Link
                                                        to={`/doctor/leaves/${leave._id}`}
                                                        className="text-[#00332f] hover:text-opacity-80 flex items-center space-x-1 px-2 py-1 rounded-md hover:bg-gray-100 transition-colors"
                                                        title="View Details"
                                                    >
                                                        <Eye className="w-4 h-4" />
                                                        <span>View</span>
                                                    </Link>
                                                    <Link
                                                        to={`/doctor/leave/${leave._id}/edit`}
                                                        className="text-blue-600 hover:text-blue-900 flex items-center space-x-1 px-2 py-1 rounded-md hover:bg-blue-50 transition-colors"
                                                        title="Edit Leave"
                                                    >
                                                        <Edit className="w-4 h-4" />
                                                        <span>Edit</span>
                                                    </Link>
                                                    <button
                                                        onClick={() => handleDelete(leave._id)}
                                                        className="text-red-600 hover:text-red-900 flex items-center space-x-1 px-2 py-1 rounded-md hover:bg-red-50 transition-colors"
                                                        title="Delete Leave"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                        <span>Delete</span>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Weekly Leaves Section */}
            {activeWeeklyLeaves.length > 0 && (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 mt-6">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-semibold text-gray-900">Weekly Recurring Leaves</h2>
                            <span className="bg-purple-100 text-purple-800 text-sm font-medium px-3 py-1 rounded-full">
                                {activeWeeklyLeaves.length} day{activeWeeklyLeaves.length !== 1 ? 's' : ''}
                            </span>
                        </div>
                    </div>
                    <div className="p-6">
                        <div className="flex flex-wrap gap-3">
                            {activeWeeklyLeaves.map((day) => (
                                <div
                                    key={day}
                                    className="flex items-center gap-2 bg-purple-50 border border-purple-200 rounded-full px-4 py-2"
                                >
                                    <span className="text-purple-800 font-medium">{day}</span>
                                    <span className="bg-purple-600 text-white text-xs px-2 py-1 rounded-full">
                                        Weekly
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Leave Ranges Section */}
            {leaveData.leaveRanges && leaveData.leaveRanges.length > 0 && (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 mt-6">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-semibold text-gray-900">Leave Ranges</h2>
                            <span className="bg-blue-100 text-blue-800 text-sm font-medium px-3 py-1 rounded-full">
                                {leaveData.leaveRanges.length} range{leaveData.leaveRanges.length !== 1 ? 's' : ''}
                            </span>
                        </div>
                    </div>
                    <div className="p-6">
                        <div className="space-y-4">
                            {leaveData.leaveRanges.map((range) => (
                                <div
                                    key={range._id}
                                    className="flex items-center justify-between bg-blue-50 border border-blue-200 rounded-lg px-4 py-3"
                                >
                                    <div>
                                        <span className="text-blue-800 font-medium">
                                            {formatDate(range.start)} to {formatDate(range.end)}
                                        </span>
                                        <span className="text-blue-600 text-sm ml-2">({range.reason})</span>
                                    </div>
                                    <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full">
                                        Range
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default LeaveList;