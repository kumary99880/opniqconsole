import React, { useState, useEffect } from 'react';
// import { format } from 'date-fns';
import { Link } from 'react-router';
import axios from 'axios';
import {
  Plus,
  Edit,
  Trash2,
  Eye,
  Calendar,
  Clock,
  User,
  Building2,
  Stethoscope,
  Search,
  Download,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight
} from 'lucide-react';
import { format } from 'date-fns';

const statusColors = {
  scheduled: 'bg-blue-100 text-blue-800 border-blue-200',
  completed: 'bg-green-100 text-green-800 border-green-200',
  cancelled: 'bg-red-100 text-red-800 border-red-200',
  'no-show': 'bg-orange-100 text-orange-800 border-orange-200'
};

const statusIcons = {
  scheduled: '🟢',
  completed: '✅',
  cancelled: '❌',
  'no-show': '⚠️'
};

const ConsoleAppointmentList = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [appointmentToDelete, setAppointmentToDelete] = useState(null);
  const [statusCounts, setStatusCounts] = useState({
    scheduled: 0,
    completed: 0,
    cancelled: 0,
    'no-show': 0
  });
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchAppointments = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const params = {
        page,
        limit: rowsPerPage,
        ...(searchTerm && { patientSearch: searchTerm }),
        ...(statusFilter !== 'all' && { status: statusFilter })
      };

      const response = await axios.get(`${import.meta.env.VITE_CONSOLE_API_URL}/appointments`, {
        params,
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data?.success) {
        const appointmentsData = response.data.data?.docs || response.data.data || [];
        setAppointments(appointmentsData);
        setTotalCount(response.data.data?.totalDocs || response.data.data?.pagination?.total || appointmentsData.length);

        // Calculate status counts from the fetched data if API fails
        calculateStatusCounts(appointmentsData);
      } else {
        setAppointments([]);
        setTotalCount(0);
      }
    } catch (error) {
      console.error('Error fetching appointments:', error);
      setError('Failed to fetch appointments. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  // Calculate status counts from appointments data
  const calculateStatusCounts = (appointmentsData) => {
    const counts = {
      scheduled: 0,
      completed: 0,
      cancelled: 0,
      'no-show': 0
    };

    appointmentsData.forEach(appointment => {
      if (appointment.status && counts.hasOwnProperty(appointment.status)) {
        counts[appointment.status]++;
      }
    });

    setStatusCounts(counts);
  };

  // Alternative: Fetch all appointments to calculate counts (if API doesn't provide status counts)
  const fetchAllAppointmentsForCounts = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${import.meta.env.VITE_CONSOLE_API_URL}/appointments`, {
        params: { limit: 1000 }, // Get more appointments for accurate counts
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data?.success) {
        const allAppointments = response.data.data?.docs || response.data.data || [];
        calculateStatusCounts(allAppointments);
      }
    } catch (error) {
      console.error('Error fetching appointments for counts:', error);
      // If this fails, we'll rely on calculateStatusCounts from the main fetch
    }
  };

  useEffect(() => {
    fetchAppointments();
    // Try to fetch status counts separately, fallback to calculating from main data
    fetchAllAppointmentsForCounts();
  }, [page, rowsPerPage, statusFilter]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm) {
        setPage(1);
        fetchAppointments();
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const handleChangePage = (newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(1);
  };

  const handleDeleteClick = (appointment) => {
    setAppointmentToDelete(appointment);
    setDeleteModalOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${import.meta.env.VITE_CONSOLE_API_URL}/appointments/${appointmentToDelete._id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      fetchAppointments();
      // Recalculate counts after deletion
      fetchAllAppointmentsForCounts();
      setDeleteModalOpen(false);
      setAppointmentToDelete(null);
    } catch (error) {
      console.error('Error deleting appointment:', error);
      setError('Failed to delete appointment. Please try again.');
    }
  };

  const handleDeleteCancel = () => {
    setDeleteModalOpen(false);
    setAppointmentToDelete(null);
  };



  const exportAppointments = async () => {
  try {
    const token = localStorage.getItem('token'); // if auth is required
    const response = await axios.get(
      `${import.meta.env.VITE_CONSOLE_API_URL}/appointments-downloads`,
      {
        responseType: 'blob', // important for file download
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    const blob = new Blob([response.data], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });

    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `appointments-${format(new Date(), 'yyyy-MM-dd')}.xlsx`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Error downloading Excel file:', error);
  }
};


  const totalPages = Math.ceil(totalCount / rowsPerPage);
  const startIndex = (page - 1) * rowsPerPage + 1;
  const endIndex = Math.min(page * rowsPerPage, totalCount);

  return (
    <div className="space-y-6 max-w-full">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Appointments</h1>
          <p className="text-gray-600 mt-1">Manage patient appointments in your network</p>
        </div>

        {/* <Link 
          to="/console/appointments/add" 
          className="px-4 py-2 bg-[#00332f] text-white rounded-lg hover:bg-[#00332f]/90 transition-colors flex items-center gap-2"
        >
          <Plus size={18} />
          New Appointment
        </Link> */}
      </div>

      {/* Search and Filter Bar */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search patients by name or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00332f] focus:border-transparent"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00332f] focus:border-transparent bg-white"
          >
            <option value="all">All Status</option>
            <option value="scheduled">Scheduled</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
            <option value="no-show">No Show</option>
          </select>

          <button
            onClick={exportAppointments}
            className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
          >
            <Download size={16} />
            Export
          </button>

          <button
            onClick={fetchAppointments}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center gap-2"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0">
              <div className="h-5 w-5 bg-red-500 rounded-full flex items-center justify-center">
                <span className="text-white text-sm">!</span>
              </div>
            </div>
            <div className="flex-1">
              <p className="text-red-800 text-sm">{error}</p>
            </div>
            <button
              onClick={() => setError(null)}
              className="text-red-500 hover:text-red-700 transition-colors"
            >
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Status Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {Object.entries(statusCounts).map(([status, count]) => (
          <div key={status} className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold text-gray-900">{count}</p>
                <p className="text-sm text-gray-600 capitalize mt-1">{status.replace('-', ' ')}</p>
              </div>
              <div className={`p-2 rounded-lg ${statusColors[status]}`}>
                <span className="text-lg">{statusIcons[status]}</span>
              </div>
            </div>
          </div>
        ))}

        {/* Total Appointments Card */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-2xl font-bold text-gray-900">{totalCount}</p>
              <p className="text-sm text-gray-600 capitalize mt-1">Total Appointments</p>
            </div>
            <div className="p-2 rounded-lg bg-purple-100 text-purple-800 border border-purple-200">
              <span className="text-lg">📊</span>
            </div>
          </div>
        </div>
      </div>

      {/* Rest of the component remains the same */}
      {/* Appointments Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="px-6 py-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00332f] mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading appointments...</p>
          </div>
        ) : (
          <>
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Appointment List</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {appointments.length} appointment{appointments.length !== 1 ? 's' : ''} found
                    {statusFilter !== 'all' && ` (${statusFilter})`}
                  </p>
                </div>
                <div className="text-sm text-gray-500">
                  Showing {startIndex}-{endIndex} of {totalCount}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Patient & Details
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Hospital & Doctor
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Date & Time
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Created
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {appointments.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center">
                        <Calendar className="mx-auto h-12 w-12 text-gray-400" />
                        <h3 className="mt-4 text-lg font-medium text-gray-900">No appointments found</h3>
                        <p className="mt-2 text-gray-600 max-w-md mx-auto">
                          {searchTerm || statusFilter !== 'all'
                            ? 'No appointments match your current filters. Try adjusting your search criteria.'
                            : 'No appointments are currently scheduled. Get started by creating your first appointment.'
                          }
                        </p>
                        {!searchTerm && statusFilter === 'all' && (
                          <Link
                            to="/console/appointments/add"
                            className="mt-4 inline-flex items-center px-4 py-2 bg-[#00332f] text-white rounded-lg hover:bg-[#00332f]/90 transition-colors"
                          >
                            <Plus size={16} className="mr-2" />
                            Create First Appointment
                          </Link>
                        )}
                      </td>
                    </tr>
                  ) : (
                    appointments.map((appointment) => (
                      
                    <tr key={appointment._id} className="hover:bg-gray-50 transition-colors group">
                       
                        <td className="px-6 py-4">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10 bg-gradient-to-br from-[#00332f] to-[#00564f] rounded-lg flex items-center justify-center">
                              <User className="h-5 w-5 text-white" />
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-semibold text-gray-900">
                                {appointment.patient?.name || 'Unknown Patient'}
                              </div>
                              <div className="text-xs text-gray-500 mt-1">
                                {appointment.patient?.phone || 'N/A'} • {appointment.patient?.age || 'N/A'} years
                              </div>
                              <div className="text-xs text-gray-500">
                                {appointment.reason}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="space-y-2">
                            <div className="flex items-center text-sm text-gray-900">
                              <Building2 className="h-4 w-4 text-gray-400 mr-2" />
                              {appointment.hospital?.name || 'N/A'}
                            </div>
                            <div className="flex items-center text-sm text-gray-600">
                              <Stethoscope className="h-4 w-4 text-gray-400 mr-2" />
                              {appointment.doctor?.name || 'N/A'}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="space-y-1">
                            <div className="flex items-center text-sm text-gray-900">
                              <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                              {appointment.appointmentDateTime ?
                                format(new Date(appointment.appointmentDateTime), 'MMM dd, yyyy') :
                                'N/A'}
                            </div>
                            <div className="flex items-center text-sm text-gray-600">
                              <Clock className="h-4 w-4 text-gray-400 mr-2" />
                              {appointment.appointmentTime || 'N/A'}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${statusColors[appointment.status] || 'bg-gray-100 text-gray-800 border-gray-200'}`}>
                            {statusIcons[appointment.status]} {appointment.status?.charAt(0).toUpperCase() + appointment.status?.slice(1)}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          {appointment.createdAt ?
                            format(new Date(appointment.createdAt), 'MMM dd, yyyy') : 'N/A'
                          }
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end items-center space-x-2 ">
                            <Link
                              to={`/console/appointments/${appointment._id}`}
                              className="text-green-600  hover:text-green-800 p-2 rounded-lg hover:bg-gray-200 transition-colors"
                              title="View Details"
                            >
                              <div className='flex justify-center items-center gap-1  '>
                                <Eye size={16} /><p className='text-sm'>View</p>
                              </div>

                            </Link>
                           
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination - same as before */}
            {totalPages > 1 && (
              <div className="px-6 py-4 border-t border-gray-200 bg-gray-50">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="text-sm text-gray-700">
                    Showing {startIndex} to {endIndex} of {totalCount} entries
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleChangePage(1)}
                      disabled={page === 1}
                      className="p-2 rounded-lg border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                    >
                      <ChevronsLeft size={16} />
                    </button>
                    <button
                      onClick={() => handleChangePage(page - 1)}
                      disabled={page === 1}
                      className="p-2 rounded-lg border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                    >
                      <ChevronLeft size={16} />
                    </button>

                    <span className="px-3 py-1 text-sm text-gray-700">
                      Page {page} of {totalPages}
                    </span>

                    <button
                      onClick={() => handleChangePage(page + 1)}
                      disabled={page === totalPages}
                      className="p-2 rounded-lg border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                    >
                      <ChevronRight size={16} />
                    </button>
                    <button
                      onClick={() => handleChangePage(totalPages)}
                      disabled={page === totalPages}
                      className="p-2 rounded-lg border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                    >
                      <ChevronsRight size={16} />
                    </button>
                  </div>

                  <select
                    value={rowsPerPage}
                    onChange={handleChangeRowsPerPage}
                    className="px-3 py-1 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#00332f] focus:border-transparent"
                  >
                    <option value={10}>10 per page</option>
                    <option value={25}>25 per page</option>
                    <option value={50}>50 per page</option>
                    <option value={100}>100 per page</option>
                  </select>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Delete Confirmation Modal - same as before */}
      {deleteModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Delete Appointment</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete the appointment for {appointmentToDelete?.patient?.name}?
              This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={handleDeleteCancel}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete Appointment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConsoleAppointmentList;