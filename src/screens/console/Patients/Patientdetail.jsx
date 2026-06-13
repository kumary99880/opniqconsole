import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router';
import axios from 'axios';
import { 
  ArrowLeft, 
  Edit, 
  Calendar, 
  Phone, 
  MapPin, 
  User, 
  Clock,
  Building2,
  Stethoscope,
  FileText,
  MoreVertical,
  Download,
  Share2,
  Printer
} from 'lucide-react';
import { format } from 'date-fns';

const PatientDetail = () => {
  const { id } = useParams();
  const [patient, setPatient] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    totalAppointments: 0,
    completed: 0,
    upcoming: 0,
    cancelled: 0
  });

  const statusColors = {
    scheduled: 'bg-blue-100 text-blue-800 border-blue-200',
    completed: 'bg-green-100 text-green-800 border-green-200',
    cancelled: 'bg-red-100 text-red-800 border-red-200',
    'no-show': 'bg-orange-100 text-orange-800 border-orange-200'
  };

  const fetchPatientData = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      
      // Fetch patient details
      const patientResponse = await axios.get(`${import.meta.env.VITE_CONSOLE_API_URL}/patients/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (patientResponse.data?.success) {
        setPatient(patientResponse.data.data);
      } else {
        throw new Error('Failed to fetch patient details');
      }

      // Fetch patient appointments
      const appointmentsResponse = await axios.get(`${import.meta.env.VITE_CONSOLE_API_URL}/appointments`, {
        params: { patient: id, limit: 50 },
        headers: { Authorization: `Bearer ${token}` }
      });

      if (appointmentsResponse.data?.success) {
        const appointmentsData = appointmentsResponse.data.data?.docs || appointmentsResponse.data.data || [];
        setAppointments(appointmentsData);
        
        // Calculate stats
        const completed = appointmentsData.filter(apt => apt.status === 'completed').length;
        const upcoming = appointmentsData.filter(apt => apt.status === 'scheduled').length;
        const cancelled = appointmentsData.filter(apt => apt.status === 'cancelled' || apt.status === 'no-show').length;
        
        setStats({
          totalAppointments: appointmentsData.length,
          completed,
          upcoming,
          cancelled
        });
      }

      setLoading(false);
    } catch (error) {
      console.error('Error fetching patient data:', error);
      setError('Failed to load patient details. Please try again.');
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchPatientData();
    }
  }, [id]);

  const exportPatientData = () => {
    const data = {
      patient: patient,
      appointments: appointments,
      stats: stats
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `patient-${patient?.name}-${format(new Date(), 'yyyy-MM-dd')}.json`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const printPatientDetails = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-[#00332f] mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading patient details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
              <span className="text-white text-lg font-bold">!</span>
            </div>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Error Loading Patient</h3>
          <p className="text-gray-600 mb-6">{error}</p>
          <Link
            to="/console/patients"
            className="inline-flex items-center px-4 py-2 bg-[#00332f] text-white rounded-lg hover:bg-[#00332f]/90 transition-colors"
          >
            <ArrowLeft size={16} className="mr-2" />
            Back to Patients
          </Link>
        </div>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="bg-white rounded-xl shadow-lg p-8 max-w-md text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Patient Not Found</h3>
          <p className="text-gray-600 mb-6">The patient you're looking for doesn't exist.</p>
          <Link
            to="/console/patients"
            className="inline-flex items-center px-4 py-2 bg-[#00332f] text-white rounded-lg hover:bg-[#00332f]/90 transition-colors"
          >
            <ArrowLeft size={16} className="mr-2" />
            Back to Patients
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div className="flex items-center gap-4">
              <Link
                to="/console/patients"
                className="p-2 bg-white rounded-lg shadow-sm border border-gray-200 hover:bg-gray-50 transition-colors"
              >
                <ArrowLeft size={20} className="text-gray-600" />
              </Link>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Patient Details</h1>
                <p className="text-gray-600">Complete patient information and appointment history</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={exportPatientData}
                className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                title="Export Data"
              >
                <Download size={18} className="text-gray-600" />
              </button>
              <button
                onClick={printPatientDetails}
                className="p-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                title="Print"
              >
                <Printer size={18} className="text-gray-600" />
              </button>
              <Link
                to={`/console/patients/${id}/edit`}
                className="inline-flex items-center px-4 py-2 bg-[#00332f] text-white rounded-lg hover:bg-[#00332f]/90 transition-colors"
              >
                <Edit size={16} className="mr-2" />
                Edit Patient
              </Link>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Patient Info */}
          <div className="lg:col-span-1 space-y-6">
            {/* Patient Profile Card */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="text-center">
                <div className="w-24 h-24 bg-gradient-to-br from-[#00332f] to-[#00564f] rounded-full flex items-center justify-center mx-auto mb-4">
                  <User className="h-10 w-10 text-white" />
                </div>
                <h2 className="text-xl font-bold text-gray-900">{patient.name}</h2>
                <p className="text-gray-600">Patient ID: {patient._id.slice(-8)}</p>
                
                <div className="mt-6 space-y-3">
                  <div className="flex items-center justify-center text-gray-600">
                    <Phone size={16} className="mr-2" />
                    {patient.phone}
                  </div>
                  <div className="flex items-center justify-center text-gray-600">
                    <User size={16} className="mr-2" />
                    {patient.age} years • {patient.gender}
                  </div>
                  <div className="flex items-center justify-center text-gray-600">
                    <MapPin size={16} className="mr-2" />
                    {patient.location}
                  </div>
                </div>
              </div>
              
              <div className="mt-6 pt-6 border-t border-gray-200">
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-gray-900">{stats.totalAppointments}</div>
                    <div className="text-sm text-gray-600">Total Visits</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-600">{stats.completed}</div>
                    <div className="text-sm text-gray-600">Completed</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Appointment Summary</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Upcoming</span>
                  <span className="font-semibold text-blue-600">{stats.upcoming}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Completed</span>
                  <span className="font-semibold text-green-600">{stats.completed}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Cancelled/No Show</span>
                  <span className="font-semibold text-red-600">{stats.cancelled}</span>
                </div>
              </div>
            </div>

            {/* Patient Notes */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Medical Notes</h3>
              <div className="text-gray-500 text-sm">
                No medical notes available. Add notes during patient consultations.
              </div>
            </div>
          </div>

          {/* Right Column - Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Tabs */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
              <div className="border-b border-gray-200">
                <nav className="flex space-x-8 px-6">
                  {[
                    { id: 'overview', name: 'Overview', icon: FileText },
                    // { id: 'appointments', name: 'Appointments', icon: Calendar },
                    // { id: 'medical', name: 'Medical History', icon: Stethoscope }
                  ].map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 ${
                          activeTab === tab.id
                            ? 'border-[#00332f] text-[#00332f]'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                        }`}
                      >
                        <Icon size={16} />
                        {tab.name}
                      </button>
                    );
                  })}
                </nav>
              </div>

              <div className="p-6">
                {/* Overview Tab */}
                {activeTab === 'overview' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="bg-blue-50 rounded-lg p-4">
                        <h4 className="font-semibold text-blue-900 mb-2">Patient Information</h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-blue-700">Registration Date:</span>
                            <span className="text-blue-900">
                              {format(new Date(patient.createdAt), 'MMM dd, yyyy')}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-blue-700">Last Updated:</span>
                            <span className="text-blue-900">
                              {format(new Date(patient.updatedAt), 'MMM dd, yyyy')}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="bg-green-50 rounded-lg p-4">
                        <h4 className="font-semibold text-green-900 mb-2">Recent Activity</h4>
                        <div className="text-sm text-green-700">
                          {appointments.length > 0 
                            ? `Last appointment: ${format(new Date(appointments[0].appointmentDateTime), 'MMM dd, yyyy')}`
                            : 'No recent appointments'
                          }
                        </div>
                      </div>
                    </div>

                    {/* Recent Appointments Preview */}
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-4">Recent Appointments</h4>
                      {appointments.slice(0, 3).map((appointment) => (
                        <div key={appointment._id} className="bg-gray-50 rounded-lg p-4 mb-3">
                          <div className="flex justify-between items-start">
                            <div>
                              <div className="font-medium text-gray-900">
                                {appointment.hospital?.name || 'Unknown Hospital'}
                              </div>
                              <div className="text-sm text-gray-600 mt-1">
                                {appointment.doctor?.name || 'Unknown Doctor'} • {appointment.reason}
                              </div>
                              <div className="text-xs text-gray-500 mt-1">
                                {format(new Date(appointment.appointmentDateTime), 'MMM dd, yyyy • hh:mm a')}
                              </div>
                            </div>
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusColors[appointment.status]}`}>
                              {appointment.status}
                            </span>
                          </div>
                        </div>
                      ))}
                      {appointments.length === 0 && (
                        <div className="text-center py-8 text-gray-500">
                          <Calendar className="mx-auto h-12 w-12 text-gray-400 mb-3" />
                          <p>No appointments found</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Appointments Tab */}
                {activeTab === 'appointments' && (
                  <div>
                    <div className="flex justify-between items-center mb-6">
                      <h4 className="font-semibold text-gray-900">Appointment History</h4>
                      <Link
                        to={`/console/appointments/add?patient=${patient._id}`}
                        className="inline-flex items-center px-3 py-1 bg-[#00332f] text-white rounded-lg text-sm hover:bg-[#00332f]/90 transition-colors"
                      >
                        <Plus size={14} className="mr-1" />
                        New Appointment
                      </Link>
                    </div>

                    {appointments.length > 0 ? (
                      <div className="space-y-4">
                        {appointments.map((appointment) => (
                          <div key={appointment._id} className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                              <div className="flex-1">
                                <div className="flex items-start gap-4">
                                  <div className="flex-shrink-0">
                                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                                      <Building2 className="h-6 w-6 text-blue-600" />
                                    </div>
                                  </div>
                                  <div className="flex-1">
                                    <div className="flex flex-wrap items-center gap-2 mb-2">
                                      <h5 className="font-semibold text-gray-900">
                                        {appointment.hospital?.name || 'Unknown Hospital'}
                                      </h5>
                                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${statusColors[appointment.status]}`}>
                                        {appointment.status}
                                      </span>
                                    </div>
                                    <div className="text-sm text-gray-600 space-y-1">
                                      <div className="flex items-center gap-2">
                                        <Stethoscope size={14} />
                                        {appointment.doctor?.name || 'Unknown Doctor'}
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <Clock size={14} />
                                        {format(new Date(appointment.appointmentDateTime), 'MMM dd, yyyy • hh:mm a')}
                                      </div>
                                      <div className="text-gray-500">
                                        {appointment.reason}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Link
                                  to={`/console/appointments/${appointment._id}`}
                                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                  title="View Details"
                                >
                                  <Eye size={16} />
                                </Link>
                                <Link
                                  to={`/console/appointments/${appointment._id}/edit`}
                                  className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                  title="Edit Appointment"
                                >
                                  <Edit size={16} />
                                </Link>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <Calendar className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                        <h5 className="text-lg font-medium text-gray-900 mb-2">No Appointments</h5>
                        <p className="text-gray-600 mb-4">This patient hasn't scheduled any appointments yet.</p>
                        <Link
                          to={`/console/appointments/add?patient=${patient._id}`}
                          className="inline-flex items-center px-4 py-2 bg-[#00332f] text-white rounded-lg hover:bg-[#00332f]/90 transition-colors"
                        >
                          Schedule First Appointment
                        </Link>
                      </div>
                    )}
                  </div>
                )}

                {/* Medical History Tab */}
                {activeTab === 'medical' && (
                  <div className="text-center py-12">
                    <Stethoscope className="mx-auto h-16 w-16 text-gray-400 mb-4" />
                    <h5 className="text-lg font-medium text-gray-900 mb-2">Medical History</h5>
                    <p className="text-gray-600 mb-4">Medical history features coming soon.</p>
                    <div className="text-sm text-gray-500">
                      This section will include patient medical records, prescriptions, and treatment history.
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDetail;