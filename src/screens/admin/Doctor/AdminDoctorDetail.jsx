import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router';
import axios from 'axios';
import { ArrowLeft, Edit, UserCheck, UserX, Trash2, Eye } from 'lucide-react';
import { format } from 'date-fns';

const AdminDoctorDetail = () => {
  const { id } = useParams();

  const navigate = useNavigate();

  const [doctor, setDoctor] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [leaveDates, setLeaveDates] = useState([]);
  const [leaveRanges, setLeaveRanges] = useState([]);
  const [weeklyLeave, setWeeklyLeave] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [activetab, setActivetab] = useState("Informations");

  useEffect(() => {
    fetchDoctor();
    fetchAppointments();

  }, [id]);


  const fetchAppointments = async () => {

    try {
      const token = localStorage.getItem('token');


      const response = await axios.get(`${import.meta.env.VITE_ADMIN_API_URL}/appointments/?doctor=${id}`, {

        headers: { Authorization: `Bearer ${token}` }
      });

      const responseData = response.data;

      if (responseData?.data?.docs && Array.isArray(responseData.data.docs)) {
        const docs = responseData.data.docs;

        const doctor = docs[0]?.doctor;

        setAppointments(docs);
        setLeaveDates(doctor?.leaveDates || []);
        setLeaveRanges(doctor?.leaveRanges || []);
        setWeeklyLeave(doctor?.weeklyLeave || {});
      }



      setError(null);
    } catch (error) {
      console.error('Error fetching appointments:', error);
      setError('Failed to fetch appointments. Please try again later.');
      setAppointments([]);
    }
  };





  const fetchDoctor = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem('token');
      const response = await axios.get(`${import.meta.env.VITE_ADMIN_API_URL}/doctors/${id}`, {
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
        await axios.put(`${import.meta.env.VITE_ADMIN_API_URL}/doctors/${id}/status`,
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
        await axios.delete(`${import.meta.env.VITE_ADMIN_API_URL}/doctors/${id}`, {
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

  // Get active days count for summary
  const getActiveDaysCount = (weeklySlots) => {
    if (!weeklySlots) return 0;

    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    return days.filter(day => weeklySlots[day]?.isActive).length;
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

  const getTimeSlotDisplay = (timeSlots) => {
    if (!timeSlots) return 'Not specified';

    // Handle new format (array of objects with from/to/category properties)
    if (Array.isArray(timeSlots)) {
      const validSlots = timeSlots.filter(slot => slot.from && slot.to);
      if (validSlots.length === 0) return ['Not specified'];

      // Group slots by category
      const groupedSlots = validSlots.reduce((acc, slot) => {
        const category = slot.category || 'morning';
        if (!acc[category]) {
          acc[category] = [];
        }
        acc[category].push(`${formatTime(slot.from)} - ${formatTime(slot.to)}`);
        return acc;
      }, {});


      const getWeeklySlotsDisplay = (weeklySlots) => {
        if (!weeklySlots || typeof weeklySlots !== "object") return [];

        return Object.keys(weeklySlots).map((day) => {
          const d = weeklySlots[day] || {};

          return {
            day: day.charAt(0).toUpperCase() + day.slice(1),
            isActive: d.isActive || false,
            from: d.from || "",
            to: d.to || "",
            interval: d.interval || 0,
            slots: Array.isArray(d.slots) ? d.slots : []
          };
        });
      };



      // Get active days count for summary
      const getActiveDaysCount = (weeklySlots) => {
        if (!weeklySlots) return 0;

        const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
        return days.filter(day => weeklySlots[day]?.isActive).length;
      };

      // Format display with category headers
      const categoryOrder = ['morning', 'afternoon', 'evening', 'night'];
      const categoryLabels = {
        morning: 'Morning',
        afternoon: 'Afternoon',
        evening: 'Evening',
        night: 'Night'
      };

      const formattedSlots = [];
      categoryOrder.forEach(category => {
        if (groupedSlots[category] && groupedSlots[category].length > 0) {
          formattedSlots.push(`${categoryLabels[category]}: ${groupedSlots[category].join(', ')}`);
        }
      });

      return formattedSlots.length > 0 ? formattedSlots : ['Not specified'];
    }

    // Handle old format (morning/afternoon/evening objects) for backward compatibility
    const slots = [];
    if (timeSlots.morning?.start && timeSlots.morning?.end) {
      slots.push(`Morning: ${formatTime(timeSlots.morning.start)} - ${formatTime(timeSlots.morning.end)}`);
    }
    if (timeSlots.afternoon?.start && timeSlots.afternoon?.end) {
      slots.push(`Afternoon: ${formatTime(timeSlots.afternoon.start)} - ${formatTime(timeSlots.afternoon.end)}`);
    }
    if (timeSlots.evening?.start && timeSlots.evening?.end) {
      slots.push(`Evening: ${formatTime(timeSlots.evening.start)} - ${formatTime(timeSlots.evening.end)}`);
    }

    return slots.length > 0 ? slots : ['Not specified'];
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
          onClick={() => navigate('/admin/doctors')}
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
          onClick={() => navigate('/admin/doctors')}
          className="mt-4 bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
          Back to List
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate('/admin/doctors')}
        className="bg-[#00332f]  text-white px-4 py-1 rounded-lg font-medium transition-colors flex items-center space-x-2"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to List</span>
      </button>
      <div className='flex gap-2 justify-start'>


        <button
          onClick={() => setActivetab('Informations')}
          className={` ${activetab === "Informations" ? "bg-[#00332f] text-white" : "bg-gray-200 text-gray-400"} cursor-pointer   px-4 py-2 rounded-lg font-medium transition-colors 
          flex items-center space-x-2`}
        >
          {/* <ArrowLeft className="w-4 h-4" /> */}
          <span>Informations</span>
        </button>

        <button
          onClick={() => setActivetab('Appointments')}
          className={`${activetab === "Appointments" ? "bg-[#00332f] text-white" : "bg-gray-200 text-gray-400"} cursor-pointer  px-4 py-2 rounded-lg 
          font-medium transition-colors flex items-center space-x-2`}
        >
          {/* <ArrowLeft className="w-4 h-4" /> */}
          <span>Appointments</span>
        </button>


        <button
          onClick={() => setActivetab('Leaves')}
          className={`${activetab === "Leaves" ? "bg-[#00332f] text-white" : "bg-gray-200 text-gray-400"} cursor-pointer  px-4 py-2 rounded-lg 
          font-medium transition-colors flex items-center space-x-2`}
        >

          <span>Leave</span>
        </button>
      </div>



      {/* active tab */}

      {
        activetab === "Informations" && (
          <>
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start">
              <div className="flex  items-center space-x-4">
                <div className=" rounded-full overflow-hidden">
                  {doctor.profileImage ? (
                    <img
                      className="w-16 h-16 aspect-square shrink-0 rounded-full object-cover border-2 border-gray-200"
                      src={doctor.profileImage}
                      alt={doctor.name}
                    />
                  ) : (
                    <div className="w-16 h-16 aspect-square shrink-0 rounded-full bg-[#00332f] flex items-center justify-center text-white">
                      <span className="text-xl font-bold">
                        {doctor?.name?.charAt(0)?.toUpperCase()}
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

              <div className="flex space-x-3">

                <Link
                  to={`/console/doctors/${id}/edit`}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2"
                >
                  <Edit className="w-4 h-4" />
                  <span>Edit Doctor</span>
                </Link>
                {doctor.status === 'active' ? (
                  <button
                    onClick={() => handleStatusChange('inactive')}
                    disabled={actionLoading}
                    className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center space-x-2"
                  >
                    <UserX className="w-4 h-4" />
                    <span>{actionLoading ? 'Processing...' : 'Deactivate'}</span>
                  </button>
                ) : (
                  <button
                    onClick={() => handleStatusChange('active')}
                    disabled={actionLoading}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center space-x-2"
                  >
                    <UserCheck className="w-4 h-4" />
                    <span>{actionLoading ? 'Processing...' : 'Activate'}</span>
                  </button>
                )}
                <button
                  onClick={handleDelete}
                  disabled={actionLoading}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center space-x-2"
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

            {/* Availability Information */}
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Availability</h2>

              {/* Active Days Summary */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-500 mb-2">
                  Active Days ({getActiveDaysCount(doctor.weeklySlots)}/7)
                </label>
                <div className="flex flex-wrap gap-2">
                  {doctor?.weeklySlots ? (
                    Object.entries(doctor.weeklySlots).map(([day, data]) => (
                      <span
                        key={day}
                        className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${data?.isActive
                          ? 'bg-[#00332f] text-white'
                          : 'bg-gray-100 text-gray-500'
                          }`}
                      >
                        {day.charAt(0).toUpperCase() + day.slice(1)}
                        {data?.isActive ? ' ✓' : ''}
                      </span>
                    ))
                  ) : (
                    <span className="text-sm text-gray-500">No availability data</span>
                  )}

                </div>
              </div>



              <div>
                <label className="block text-sm font-medium text-gray-500 mb-2">
                  Time Slots
                </label>

                {/* <div className="space-y-3">
                  {getWeeklySlotsDisplay(doctor.weeklySlots).map((slotInfo, index) => (
                    <div
                      key={index}
                      className="text-sm bg-gray-50 px-4 py-3 rounded-lg border"
                    >
                     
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

                    
                      {!slotInfo.isActive ? (
                        <p className="text-xs text-gray-500">No slots available</p>
                      ) : (
                        <>
                     
                          <p className="text-xs text-gray-600 mb-1">
                            <span className="font-semibold">Main Time:</span>{" "}
                            {slotInfo.from} – {slotInfo.to}
                          </p>

                        
                          <p className="text-xs text-gray-600 mb-2">
                            <span className="font-semibold">Interval:</span>{" "}
                            {slotInfo.interval} minutes
                          </p>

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
                </div> */}
              </div>

            </div>

            {/* Account Information */}
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Account Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* <div>
                  <label className="block text-sm font-medium text-gray-500">Created At</label>
                  <p className="mt-1 text-sm text-gray-900">{formatDate(doctor.createdAt)}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">Last Updated</label>
                  <p className="mt-1 text-sm text-gray-900">{formatDate(doctor.updatedAt)}</p>
                </div> */}
                <div>
                  <label className="block text-sm font-medium text-gray-500">User ID</label>
                  <p className="mt-1 text-sm text-gray-900 font-mono">{doctor.user_id || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500">Doctor ID</label>
                  <p className="mt-1 text-sm text-gray-900 font-mono">{doctor._id}</p>
                </div>
              </div>
            </div>
          </>
        )
      }


      {
        activetab === "Appointments" && (
          <>
            {/* Appointments Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              {loading ? (
                <div className="px-6 py-10 text-center">
                  <svg className="animate-spin mx-auto h-10 w-10 text-[#00332f]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <p className="mt-2 text-sm text-gray-500">Loading appointments...</p>
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Patient
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Phone
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Doctor
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Hospital
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Branch
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Location
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Time
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Reason
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>

                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            CreateAt
                          </th>

                        </tr>
                      </thead>

                      <tbody>
                        {appointments.length > 0 ? (
                          appointments.map((item) => (
                            <tr key={item._id} className="border-b border-gray-200">

                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{item.patient?.name || "--"}</td>
                              <td className='px-6 whitespace-normal text-sm text-gray-900 '>{item.patient?.phone || "--"}</td>
                              <td className='px-6 whitespace-normal text-sm text-gray-900 '>{item.doctor?.name || "--"}</td>
                              <td className='px-6 whitespace-normal text-sm text-gray-900 '>{item.hospital?.name || "--"}</td>
                              <td className='px-6 whitespace-normal text-sm text-gray-900 '>{item.branch?.name || "--"}</td>
                              <td className='px-6 whitespace-normal text-sm text-gray-900 '>{item.patient?.location || "--"}</td>
                              <td className='px-6 whitespace-normal text-sm text-gray-900 '>{item.formattedAppointmentTime || "--"}</td>
                              <td className='px-6 whitespace-normal text-sm text-gray-900 '>{item.reason || "--"}</td>
                              <td className="px-6 whitespace-normal text-sm text-gray-900">{item.status}</td>
                              <td className="px-6 whitespace-normal text-sm text-gray-900"> {formatDate(item.createdAt)}</td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan="9" className="text-center py-4 text-gray-500">
                              No Appointments Found
                            </td>
                          </tr>
                        )}
                      </tbody>


                    </table>
                  </div>


                </>
              )}
            </div>
          </>
        )
      }

      {
        activetab === "Leaves" && (
          <div className="p-4 space-y-6">

            {/* --- Single Day Leaves --- */}
            <div>
              <h2 className="text-lg font-semibold mb-2">Single Day Leaves</h2>

              {leaveDates.length === 0 ? (
                <p className="text-gray-500 text-sm">No single-day leaves found.</p>
              ) : (
                <ul className="space-y-2">
                  {leaveDates.map((leave) => (
                    <li
                      key={leave._id}
                      className="p-3 bg-gray-100 rounded-lg border border-gray-300 text-sm"
                    >
                      <p><strong>Date:</strong> {leave.date}</p>
                      <p><strong>Full Day:</strong> {leave.isFullDay ? "Yes" : "No"}</p>
                      {!leave.isFullDay && (
                        <p>
                          <strong>Time:</strong> {leave.from} - {leave.to}
                        </p>
                      )}
                      <p><strong>Reason:</strong> {leave.reason}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>


            {/* --- Leave Ranges --- */}
            <div>
              <h2 className="text-lg font-semibold mb-2">Leave Ranges</h2>

              {leaveRanges.length === 0 ? (
                <p className="text-gray-500 text-sm">No leave ranges found.</p>
              ) : (
                <ul className="space-y-2">
                  {leaveRanges.map((range) => (
                    <li
                      key={range._id}
                      className="p-3 bg-gray-100 rounded-lg border border-gray-300 text-sm"
                    >
                      <p>
                        <strong>From:</strong> {range.start} <strong>To:</strong> {range.end}
                      </p>
                      <p><strong>Reason:</strong> {range.reason}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>


            {/* --- Weekly Leave --- */}
            {/* <div>
              <h2 className="text-lg font-semibold mb-2">Weekly Leave</h2>

              <ul className="space-y-2">
                {Object.entries(weeklyLeave).map(([day, value]) => (
                  <li
                    key={day}
                    className="p-2 bg-gray-100 rounded-md border border-gray-300 text-sm flex justify-between"
                  >
                    <span className="capitalize">{day}</span>
                    <span>{value ? "Leave" : "Available"}</span>
                  </li>
                ))}
              </ul>
            </div> */}

          </div>
        )
      }


    </div>
  );
};

export default AdminDoctorDetail;