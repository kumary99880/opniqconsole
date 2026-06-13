

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router';
import axios from 'axios';
import { ArrowLeft, Edit, UserCheck, UserX, Trash2, Facebook, Instagram, Youtube, Linkedin } from 'lucide-react';

const DoctorDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchDoctor();
  }, [id]);

  const fetchDoctor = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem('token');
      const response = await axios.get(`${import.meta.env.VITE_CONSOLE_API_URL}/doctors/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.data?.success) {
        setDoctor(response.data.data);
      }
    } catch (err) {
      console.error('Error fetching doctor:', err);
      setError(err.response?.data?.message || 'Failed to fetch doctor details. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    if (window.confirm(`Are you sure you want to ${newStatus} this doctor?`)) {
      setActionLoading(true);
      try {
        const token = localStorage.getItem('token');
        await axios.put(`${import.meta.env.VITE_CONSOLE_API_URL}/doctors/${id}/status`,
          { status: newStatus },
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }
        );

        // Update local state
        setDoctor(prev => ({ ...prev, status: newStatus }));
      } catch (err) {
        console.error('Error updating doctor status:', err);
        setError('Failed to update doctor status. Please try again.');
      } finally {
        setActionLoading(false);
      }
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this doctor? This action cannot be undone.')) {
      setActionLoading(true);
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`${import.meta.env.VITE_CONSOLE_API_URL}/doctors/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        navigate('/console/doctors');
      } catch (err) {
        console.error('Error deleting doctor:', err);
        setError('Failed to delete doctor. Please try again.');
        setActionLoading(false);
      }
    }
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      active: 'bg-green-100 text-green-800',
      inactive: 'bg-gray-100 text-gray-800',
      suspended: 'bg-red-100 text-red-800'
    };

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusClasses[status] || 'bg-gray-100 text-gray-800'}`}>
        {status?.charAt(0).toUpperCase() + status?.slice(1)}
      </span>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (timeString) => {
    if (!timeString) return '';
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  // New function to handle weeklySlots format
  // const getWeeklySlotsDisplay = (weeklySlots) => {
  //   if (!weeklySlots) return [];

  //   const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  //   const dayLabels = {
  //     monday: 'Monday',
  //     tuesday: 'Tuesday',
  //     wednesday: 'Wednesday',
  //     thursday: 'Thursday',
  //     friday: 'Friday',
  //     saturday: 'Saturday',
  //     sunday: 'Sunday'
  //   };

  //   const activeDays = days.filter(day => weeklySlots[day]?.isActive);

  //   if (activeDays.length === 0) {
  //     return ['No active days'];
  //   }

  //   return activeDays.map(day => {
  //     const dayData = weeklySlots[day];
  //     const slots = dayData.slots || [];

  //     if (slots.length === 0) {
  //       return `${dayLabels[day]}: No slots defined`;
  //     }

  //     // Group consecutive slots if possible, or show individual slots
  //     const slotDisplay = slots.map(slot =>
  //       `${formatTime(slot.from)} - ${formatTime(slot.to)}`
  //     ).join(', ');

  //     return `${dayLabels[day]}: ${slotDisplay}`;
  //   });
  // };

  const getWeeklySlotsDisplay = (weeklySlots) => {
  return Object.keys(weeklySlots).map((day) => {
    const d = weeklySlots[day];
    return {
      day: day.charAt(0).toUpperCase() + day.slice(1),
      ...d
    };
  });
};

  // Get active days count for summary
  const getActiveDaysCount = (weeklySlots) => {
    if (!weeklySlots) return 0;

    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    return days.filter(day => weeklySlots[day]?.isActive).length;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#00332f]"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <div className="bg-red-50 border-l-4 border-red-500 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
        <button
          onClick={() => navigate('/console/doctors')}
          className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
          Back to List
        </button>
      </div>
    );
  }

  if (!doctor) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900">Doctor not found</h3>
        <p className="text-gray-500 mt-2">The doctor you're looking for doesn't exist.</p>
        <button
          onClick={() => navigate('/console/doctors')}
          className="mt-4 bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
          Back to List
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex md:flex-row flex-col gap-4 justify-between items-start">
        <div className="flex items-center space-x-4">
          <div className="h-16 w-16 rounded-full overflow-hidden">
            {doctor.profileImage ? (
              <img
                className="h-16 w-16 object-cover border-2 border-gray-200"
                src={doctor.profileImage}
                alt={doctor.name}
              />
            ) : (
              <div className="h-16 w-16 rounded-full bg-[#00332f] flex items-center justify-center">
                <span className="text-xl font-bold text-white">
                  {doctor.name?.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{doctor.name}</h1>
            <p className="text-gray-600">{doctor.specialization}</p>
            <div className="mt-2">{getStatusBadge(doctor.status)}</div>
          </div>
        </div>

        <div className="flex md:flex-row flex-col space-y-2 space-x-3">
          <button
            onClick={() => navigate('/console/doctors')}
            className="bg-gray-500 hover:bg-gray-600 h-[40px] text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to List</span>
          </button>
          <Link
            to={`/console/doctors/${id}/edit`}
            className="bg-blue-600 hover:bg-blue-700 h-[40px] text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
          >
            <Edit className="w-4 h-4" />
            <span>Edit Doctor</span>
          </Link>
          {doctor.status === 'active' ? (
            <button
              onClick={() => handleStatusChange('inactive')}
              disabled={actionLoading}
              className="bg-yellow-600 hover:bg-yellow-700 h-[40px] text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center space-x-2"
            >
              <UserX className="w-4 h-4" />
              <span>{actionLoading ? 'Processing...' : 'Deactivate'}</span>
            </button>
          ) : (
            <button
              onClick={() => handleStatusChange('active')}
              disabled={actionLoading}
              className="bg-green-600 hover:bg-green-700 h-[40px] text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center space-x-2"
            >
              <UserCheck className="w-4 h-4" />
              <span>{actionLoading ? 'Processing...' : 'Activate'}</span>
            </button>
          )}
          <button
            onClick={handleDelete}
            disabled={actionLoading}
            className="bg-red-600 hover:bg-red-700 text-white px-4 h-[40px]   rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center space-x-2"
          >
            <Trash2 className="w-4 h-4" />
            <span>{actionLoading ? 'Processing...' : 'Delete'}</span>
          </button>
        </div>
      </div>

      {/* Basic Information */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-500">Email</label>
            <p className="mt-1 text-sm text-gray-900">{doctor.email || 'N/A'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Phone</label>
            <p className="mt-1 text-sm text-gray-900">{doctor.phone || 'N/A'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Gender</label>
            <p className="mt-1 text-sm text-gray-900 capitalize">{doctor.gender || 'N/A'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Date of Birth</label>
            <p className="mt-1 text-sm text-gray-900">{formatDate(doctor.date_of_birth)}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Hospital</label>
            <p className="mt-1 text-sm text-gray-900">{doctor.hospital_id?.name || 'N/A'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Branch</label>
            <p className="mt-1 text-sm text-gray-900">{doctor.branch_id?.name || 'N/A'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Status</label>
            <div className="mt-1">{getStatusBadge(doctor.status)}</div>
          </div>
        </div>

        <div className="mt-6">
          <label className="block text-sm font-medium text-gray-500">Address</label>
          <p className="mt-1 text-sm text-gray-900">{doctor.address || 'N/A'}</p>
        </div>
      </div>

      {/* Professional Information */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Professional Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-500">Specialization</label>
            <p className="mt-1 text-sm text-gray-900">{doctor.specialization || 'N/A'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Qualification</label>
            <p className="mt-1 text-sm text-gray-900">{doctor.qualification || 'N/A'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Experience</label>
            <p className="mt-1 text-sm text-gray-900">{doctor.experience ? `${doctor.experience} years` : 'N/A'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">License Number</label>
            <p className="mt-1 text-sm text-gray-900">{doctor.license_number || 'N/A'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Consultation Fee</label>
            <p className="mt-1 text-sm text-gray-900">
              {doctor.consultation_fee ? `₹${doctor.consultation_fee}` : 'N/A'}
            </p>
          </div>
        </div>
      </div>

      {/* Social Profiles */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Social Profiles</h2>
        {(!doctor.facebook && !doctor.instagram && !doctor.youtube && !doctor.linkedin) ? (
          <p className="text-sm text-gray-500">No social profiles added.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {doctor.facebook && (
              <a
                href={doctor.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-2 px-3 py-2 rounded-md border hover:bg-blue-50 transition-colors"
              >
                <Facebook className="w-4 h-4 text-blue-600" />
                <span className="text-sm text-gray-700 truncate">Facebook</span>
              </a>
            )}
            {doctor.instagram && (
              <a
                href={doctor.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-2 px-3 py-2 rounded-md border hover:bg-pink-50 transition-colors"
              >
                <Instagram className="w-4 h-4 text-pink-600" />
                <span className="text-sm text-gray-700 truncate">Instagram</span>
              </a>
            )}
            {doctor.youtube && (
              <a
                href={doctor.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-2 px-3 py-2 rounded-md border hover:bg-red-50 transition-colors"
              >
                <Youtube className="w-4 h-4 text-red-600" />
                <span className="text-sm text-gray-700 truncate">YouTube</span>
              </a>
            )}
            {doctor.linkedin && (
              <a
                href={doctor.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center space-x-2 px-3 py-2 rounded-md border hover:bg-sky-50 transition-colors"
              >
                <Linkedin className="w-4 h-4 text-sky-700" />
                <span className="text-sm text-gray-700 truncate">LinkedIn</span>
              </a>
            )}
          </div>
        )}
      </div>

      {/* Availability Information */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Availability</h2>

        {/* Active Days Summary */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-500 mb-2">
            Active Days ({getActiveDaysCount(doctor.weeklySlots)}/7)
          </label>
          <div className="flex flex-wrap gap-2">
            {doctor.weeklySlots ? (
              Object.entries(doctor.weeklySlots).map(([day, data]) => (
                <span
                  key={day}
                  className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${data.isActive
                      ? 'bg-[#00332f] text-white'
                      : 'bg-gray-100 text-gray-500'
                    }`}
                >
                  {day.charAt(0).toUpperCase() + day.slice(1)}
                  {data.isActive && ' ✓'}
                </span>
              ))
            ) : (
              <span className="text-sm text-gray-500">No availability data</span>
            )}
          </div>
        </div>

        {/* Detailed Time Slots */}
        {/* <div>
          <label className="block text-sm font-medium text-gray-500 mb-2">Time Slots</label>
          <div className="space-y-3">
            {getWeeklySlotsDisplay(doctor.weeklySlots).map((slotInfo, index) => (
              <div key={index} className="text-sm text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                {slotInfo.from}jdhjk
                {slotInfo}
              </div>
            ))}
          </div>
        </div> */}

        <div>
          <label className="block text-sm font-medium text-gray-500 mb-2">
            Time Slots
          </label>

          <div className="space-y-3">
            {getWeeklySlotsDisplay(doctor.weeklySlots).map((slotInfo, index) => (
              <div
                key={index}
                className="text-sm bg-gray-50 px-4 py-3 rounded-lg border"
              >
                {/* DAY NAME + Active Badge */}
                <div className="flex justify-between items-center mb-1">
                  <span className="font-semibold">{slotInfo.day}</span>

                  {slotInfo.isActive ? (
                    <span className="text-green-600 text-xs bg-green-100 px-2 py-0.5 rounded-full">
                      Active
                    </span>
                  ) : (
                    <span className="text-red-600 text-xs bg-red-100 px-2 py-0.5 rounded-full">
                      Inactive
                    </span>
                  )}
                </div>

                {/* If inactive – show no data */}
                {!slotInfo.isActive ? (
                  <p className="text-xs text-gray-500">No slots available</p>
                ) : (
                  <>
                    {/* Main Range */}
                    <p className="text-xs text-gray-600 mb-1">
                      <span className="font-semibold">Main Time:</span>{" "}
                      {slotInfo.from} – {slotInfo.to}
                    </p>

                    {/* Interval */}
                    <p className="text-xs text-gray-600 mb-2">
                      <span className="font-semibold">Interval:</span>{" "}
                      {slotInfo.interval} minutes
                    </p>

                    {/* Sub Slots */}
                    <div className="grid grid-cols-2 gap-2">
                      {slotInfo.slots.map((s, i) => (
                        <div
                          key={i}
                          className="text-xs bg-white border px-2 py-1 rounded"
                        >
                          {s.from} – {s.to}
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Account Information */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Account Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-500">Created At</label>
            <p className="mt-1 text-sm text-gray-900">{formatDate(doctor.createdAt)}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Last Updated</label>
            <p className="mt-1 text-sm text-gray-900">{formatDate(doctor.updatedAt)}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Username</label>
            <p className="mt-1 text-sm text-gray-900 font-mono">{doctor.user_id?.username || 'N/A'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Doctor ID</label>
            <p className="mt-1 text-sm text-gray-900 font-mono">{doctor._id}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDetail;