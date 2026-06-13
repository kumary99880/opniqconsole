import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router';
import { ArrowLeft, Calendar, Clock, User, Phone, MapPin, Hospital, FileText, AlertCircle, Edit } from 'lucide-react';
import axios from 'axios';
import { format } from 'date-fns';

export default function AppointmentDetail() {
  const { id } = useParams();
  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusUpdating, setStatusUpdating] = useState(false);

  useEffect(() => {
    fetchAppointment();
  }, [id]);

  const fetchAppointment = async () => {
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${import.meta.env.VITE_ADMIN_API_URL}/appointments/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setAppointment(response.data.data);
    } catch (err) {
      console.error('Error fetching appointment:', err);
      setError(err.response?.data?.message || 'Failed to fetch appointment details');
    } finally {
      setLoading(false);
    }
  };

  const updateAppointmentStatus = async (newStatus) => {
    setStatusUpdating(true);

    try {
      const token = localStorage.getItem('token');
      await axios.patch(
        `${import.meta.env.VITE_ADMIN_API_URL}/appointments/${id}/status`,
        { status: newStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      // Refresh appointment data
      fetchAppointment();
    } catch (err) {
      console.error('Error updating appointment status:', err);
      setError(err.response?.data?.message || 'Failed to update appointment status');
    } finally {
      setStatusUpdating(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'scheduled':
        return 'bg-blue-100 text-blue-800';
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'completed':
        return 'bg-purple-100 text-purple-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      case 'processing':
        return 'bg-gray-300 text-black';
      case 'no-show':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      // Handles ISO date like "2025-11-15T05:30:00.000Z"
      return format(parseISO(dateString), 'dd MMM yyyy'); // e.g., "15 Nov 2025"
    } catch (error) {
      console.error('Date formatting error:', error);
      return dateString;
    }
  };

  const formatTime = (timeString) => {
    if (!timeString) return 'N/A';
    try {
      const dateObj = new Date(timeString);
      return format(dateObj, 'hh:mm a'); // e.g., "10:00 AM"
    } catch (error) {
      console.error('Time formatting error:', error);
      return timeString;
    }
  };


  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="flex items-center mb-6">
          <Link to="/admin/appointments" className="btn btn-ghost btn-sm">
            <ArrowLeft size={18} />
            <span className="ml-2">Back to Appointments</span>
          </Link>
        </div>
        <div className="alert alert-error">
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      </div>
    );
  }

  if (!appointment) {
    return (
      <div className="p-6">
        <div className="flex items-center mb-6">
          <Link to="/admin/appointments" className="btn btn-ghost btn-sm">
            <ArrowLeft size={18} />
            <span className="ml-2">Back to Appointments</span>
          </Link>
        </div>
        <div className="alert alert-warning">
          <AlertCircle size={20} />
          <span>Appointment not found</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center">
          <Link to="/admin/appointments" className="btn btn-ghost btn-sm">
            <ArrowLeft size={18} />
            <span className="ml-2">Back to Appointments</span>
          </Link>
        </div>

        <div className='gap-4 flex'>
          <Link to={`/admin/appointments/${id}/edit`} className="flex gap-1 items-center rounded-sm text-white px-3 py-2 bg-[#00332f]">
            <Edit size={18} />
            <span className="ml-2 text-[14px] font-semibold">Edit Appointment</span>
          </Link>

          <Link to={`/admin/appointments/${id}/${appointment.branch._id}/reschedule`} className="flex gap-1 items-center rounded-sm text-white px-3 py-2 bg-[#00332f]">
          <Edit size={18} />
          <span className="ml-2 text-[14px] font-semibold">Reschedule Appointment</span>
        </Link>
        </div>

      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Main appointment info */}
        <div className="lg:col-span-2">
          <div className="card bg-base-100 shadow-xl">
            <div className="card-body">
              <h2 className="card-title text-2xl mb-4">Appointment Details</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <div className="flex items-center mb-4">
                    <Calendar className="mr-2 text-primary" size={20} />
                    <div>
                      <div className="text-sm text-gray-500">Date</div>
                      <div className="font-medium">{formatDate(appointment.formattedAppointmentDate)}</div>
                    </div>
                  </div>

                  <div className="flex items-center mb-4">
                    <Clock className="mr-2 text-primary" size={20} />
                    <div>
                      <div className="text-sm text-gray-500">Time</div>
                      <div className="font-medium">
                        {formatTime(appointment.formattedAppointmentTime)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center mb-4">
                    <Hospital className="mr-2 text-primary" size={20} />
                    <div>
                      <div className="text-sm text-gray-500">Hospital</div>
                      <div className="font-medium">{appointment.hospital?.name || 'N/A'}</div>
                    </div>
                  </div>

                  <div className="flex items-center mb-4">
                    <User className="mr-2 text-primary" size={20} />
                    <div>
                      <div className="text-sm text-gray-500">Doctor</div>
                      <div className="font-medium">{appointment.doctorId?.name || 'N/A'}</div>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center mb-4">
                    <FileText className="mr-2 text-primary" size={20} />
                    <div>
                      <div className="text-sm text-gray-500">Reason</div>
                      <div className="font-medium">{appointment.reason || 'N/A'}</div>
                    </div>
                  </div>

                  <div className="mb-4">
                    <div className="text-sm text-gray-500 mb-1">Notes</div>
                    <div className="p-3  rounded-lg min-h-[80px]">
                      {appointment.notes || 'No notes available'}
                    </div>
                  </div>

                  <div className="flex items-center mb-4">
                    <User className="mr-2 text-primary" size={20} />
                    <div>
                      <div className="text-sm text-gray-500">Branch</div>
                      <div className="font-medium">{appointment.branch?.name || 'N/A'}</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Patient info and status */}
        <div>
          <div className="card bg-base-100 shadow-xl mb-6">
            <div className="card-body">
              <h3 className="font-bold text-lg mb-4">Patient Information</h3>

              <div className="flex items-center mb-4">
                <User className="mr-2 text-primary" size={20} />
                <div>
                  <div className="text-sm text-gray-500">Name</div>
                  <div className="font-medium">{appointment.patient?.name || 'N/A'}</div>
                </div>
              </div>

              <div className="flex items-center mb-4">
                <div className="w-5 h-5 mr-2 flex items-center justify-center text-primary">
                  <span className="text-sm font-bold">A</span>
                </div>
                <div>
                  <div className="text-sm text-gray-500">Age</div>
                  <div className="font-medium">{appointment.patient?.age || 'N/A'}</div>
                </div>
              </div>

              <div className="flex items-center mb-4">
                <div className="w-5 h-5 mr-2 flex items-center justify-center text-primary">
                  <span className="text-sm font-bold">G</span>
                </div>
                <div>
                  <div className="text-sm text-gray-500">Gender</div>
                  <div className="font-medium">{appointment.patient?.gender || 'N/A'}</div>
                </div>
              </div>

              <div className="flex items-center mb-4">
                <Phone className="mr-2 text-primary" size={20} />
                <div>
                  <div className="text-sm text-gray-500">Phone</div>
                  <div className="font-medium">{appointment.patient?.phone || 'N/A'}</div>
                </div>
              </div>

              <div className="flex items-center mb-4">
                <MapPin className="mr-2 text-primary" size={20} />
                <div>
                  <div className="text-sm text-gray-500">Location</div>
                  <div className="font-medium">{appointment.patient?.location || 'N/A'}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="card bg-base-100 shadow-xl">
            <div className="card-body">
              <h3 className="font-bold text-lg mb-4">Appointment Status</h3>

              <div className="mb-4">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(appointment.status)}`}>
                  {appointment.status?.charAt(0).toUpperCase() + appointment.status?.slice(1) || 'Unknown'}
                </span>
              </div>

              <div className="divider">Update Status</div>

              <div className="flex flex-wrap gap-2">
                <button
                  className="btn btn-sm btn-outline btn-info"
                  disabled={appointment.status === 'scheduled' || statusUpdating}
                  onClick={() => updateAppointmentStatus('scheduled')}
                >
                  Scheduled
                </button>
                <button
                  className="btn btn-sm btn-outline btn-success"
                  disabled={appointment.status === 'confirmed' || statusUpdating}
                  onClick={() => updateAppointmentStatus('confirmed')}
                >
                  Confirmed
                </button>
                <button
                  className="btn btn-sm btn-outline btn-primary"
                  disabled={appointment.status === 'completed' || statusUpdating}
                  onClick={() => updateAppointmentStatus('completed')}
                >
                  Completed
                </button>
                <button
                  className="btn btn-sm btn-outline btn-error"
                  disabled={appointment.status === 'cancelled' || statusUpdating}
                  onClick={() => updateAppointmentStatus('cancelled')}
                >
                  Cancelled
                </button>
                <button
                  className="btn btn-sm btn-outline bg-gray-300 text-black"
                  disabled={appointment.status === 'processing' || statusUpdating}
                  onClick={() => updateAppointmentStatus('processing')}
                >
                  Processing
                </button>
                <button
                  className="btn btn-sm btn-outline btn-neutral"
                  disabled={appointment.status === 'no-show' || statusUpdating}
                  onClick={() => updateAppointmentStatus('no-show')}
                >
                  No Show
                </button>
              </div>

              {statusUpdating && (
                <div className="mt-2 text-center">
                  <span className="loading loading-spinner loading-xs"></span>
                  <span className="ml-2 text-sm">Updating...</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
