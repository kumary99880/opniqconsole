import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router';
import axios from 'axios';
import {
  Building,
  Building2,
  Calendar,
  Clock,
  Eye,
  MapPin,
  Phone,
  Stethoscope,
  User,
  Users,
  Mail,
  Globe,
  Edit,
  Plus,
  Activity
} from 'lucide-react';
import { format } from 'date-fns';

export default function HospitalDetail() {
  const { id } = useParams();
  const [hospital, setHospital] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [branches, setBranches] = useState([]);
  const [statistics, setStatistics] = useState({
    totalBranches: 0,
    activeBranches: 0,
    totalAppointments: 0,
    todayAppointments: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  // Status configuration for appointments
  const statusColors = {
    scheduled: 'bg-blue-100 text-blue-800 border-blue-200',
    confirmed: 'bg-green-100 text-green-800 border-green-200',
    completed: 'bg-gray-100 text-gray-800 border-gray-200',
    cancelled: 'bg-red-100 text-red-800 border-red-200',
    pending: 'bg-yellow-100 text-yellow-800 border-yellow-200'
  };

  const statusIcons = {
    scheduled: '⏰',
    confirmed: '✅',
    completed: '✓',
    cancelled: '❌',
    pending: '⏳'
  };

  // Fetch hospital data and related information
  useEffect(() => {
    const fetchHospitalData = async () => {
      try {
        setLoading(true);
        setError(null);

        const token = localStorage.getItem('token');

        // Fetch hospital details
        const hospitalResponse = await axios.get(
          `${import.meta.env.VITE_ADMIN_API_URL}/hospitals/${id}`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );

        if (hospitalResponse.data?.success) {
          setHospital(hospitalResponse.data.data);
        } else {
          throw new Error('Failed to load hospital data');
        }

        // Fetch branches
        const branchResponse = await axios.get(
          `${import.meta.env.VITE_ADMIN_API_URL}/hospitals/${id}/branches`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );

        if (branchResponse.data?.success) {
          const branchesData = branchResponse.data.data?.docs || [];
          setBranches(branchesData);

          // Calculate active branches
          const activeBranches = branchesData.filter(branch =>
            branch.status === 'active' || branch.status === undefined
          ).length;

          setStatistics(prev => ({
            ...prev,
            totalBranches: branchesData.length,
            activeBranches
          }));
        }

        // Fetch appointments
        const appointmentsResponse = await axios.get(
          `${import.meta.env.VITE_ADMIN_API_URL}/hospitals/${id}/appointments`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );

        if (appointmentsResponse.data?.success) {
          const appointmentsData = appointmentsResponse.data.data?.docs || [];
          setAppointments(appointmentsData);

          // Calculate today's appointments
          const today = new Date().toDateString();
          const todayAppointments = appointmentsData.filter(appointment => {
            const appointmentDate = new Date(appointment.appointmentDate || appointment.appointmentDateTime).toDateString();
            return appointmentDate === today;
          }).length;

          setStatistics(prev => ({
            ...prev,
            totalAppointments: appointmentsData.length,
            todayAppointments
          }));
        }

      } catch (err) {
        console.error('Error fetching hospital data:', err);
        setError(err.response?.data?.message || 'Failed to load hospital data');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchHospitalData();
    }
  }, [id]);

  // Loading component
  const LoadingSpinner = () => (
    <div className="flex justify-center items-center h-64">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#00332f]"></div>
    </div>
  );

  // Error component
  const ErrorMessage = ({ message }) => (
    <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
      <div className="flex items-center">
        <div className="flex-shrink-0">
          <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
          </svg>
        </div>
        <div className="ml-3">
          <p className="text-sm text-red-700">{message}</p>
        </div>
      </div>
    </div>
  );

  // Not found component
  const NotFoundMessage = () => (
    <div className="bg-yellow-50 border-l-4 border-yellow-500 p-4 rounded-lg">
      <div className="flex items-center">
        <div className="flex-shrink-0">
          <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        </div>
        <div className="ml-3">
          <p className="text-sm text-yellow-700">Hospital not found</p>
        </div>
      </div>
    </div>
  );

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!hospital) return <NotFoundMessage />;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex flex-col lg:flex-row lg:justify-between lg:items-start space-y-4 lg:space-y-0">
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-2">
                <h1 className="text-3xl font-bold text-gray-900">{hospital.name}</h1>
                <span className={`px-3 py-1 inline-flex text-sm leading-5 font-medium rounded-full ${hospital.status === 'active'
                  ? 'bg-green-100 text-green-800'
                  : 'bg-red-100 text-red-800'
                  }`}>
                  {hospital.status?.charAt(0).toUpperCase() + hospital.status?.slice(1) || 'Unknown'}
                </span>
              </div>
              <p className="text-lg text-gray-600 mb-4">{hospital.user?.username}</p>

              {/* Quick Info */}
              <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                {hospital.phone && (
                  <div className="flex items-center">
                    <Phone className="w-4 h-4 mr-1" />
                    {hospital.phone}
                  </div>
                )}
                {hospital.email && (
                  <div className="flex items-center">
                    <Mail className="w-4 h-4 mr-1" />
                    {hospital.email}
                  </div>
                )}
                <div className="flex items-center">
                  <Calendar className="w-4 h-4 mr-1" />
                  Created {hospital.createdAt ? new Date(hospital.createdAt).toLocaleDateString() : 'N/A'}
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                to={`/admin/hospitals/${hospital._id}/edit`}
                className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#00332f] transition-colors"
              >
                <Edit className="-ml-1 mr-2 h-4 w-4" />
                Edit Hospital
              </Link>
              {hospital.website && (
                <a
                  href={hospital.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-[#00332f] hover:bg-opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#00332f] transition-colors"
                >
                  <Globe className="-ml-1 mr-2 h-4 w-4" />
                  Visit Website
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Branches */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Building2 className="w-5 h-5 text-blue-600" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Branches</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {statistics.totalBranches}
                </p>
              </div>
            </div>
          </div>

          {/* Active Branches */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                  <Activity className="w-5 h-5 text-green-600" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Active Branches</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {statistics.activeBranches}
                </p>
              </div>
            </div>
          </div>

          {/* Total Appointments */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-purple-600" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Appointments</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {statistics.totalAppointments}
                </p>
              </div>
            </div>
          </div>

          {/* Today's Appointments */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Clock className="w-5 h-5 text-orange-600" />
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Today's Appointments</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {statistics.todayAppointments}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8 px-6">
              {[
                { id: 'overview', label: 'Overview', icon: Building },
                { id: 'branch', label: `Branches (${branches.length})`, icon: Building2 },
                { id: 'appointment', label: `Appointments (${appointments.length})`, icon: Calendar },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center ${activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                >
                  <tab.icon size={16} className="mr-2" />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Hospital Details */}
            <div className="lg:col-span-2 space-y-6">
              {/* Overview Card */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Hospital Overview</h2>
                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500 mb-2">Description</h3>
                    <p className="text-gray-900 leading-relaxed">
                      {hospital.description || 'No description available'}
                    </p>
                  </div>

                  {hospital.specialties && hospital.specialties.length > 0 && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-500 mb-3">Specialties</h3>
                      <div className="flex flex-wrap gap-2">
                        {hospital.specialties.map((specialty, index) => (
                          <span key={index} className="px-3 py-1 text-sm rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                            {specialty}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column - Contact & Additional Info */}
            <div className="space-y-6">
              {/* Contact Information */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Contact Information</h2>
                <div className="space-y-4">
                  {hospital.phone && (
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                          <Phone className="w-4 h-4 text-blue-600" />
                        </div>
                      </div>
                      <div className="ml-3">
                        <p className="text-sm font-medium text-gray-500">Phone</p>
                        <p className="text-gray-900">{hospital.phone}</p>
                      </div>
                    </div>
                  )}

                  {hospital.email && (
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                          <Mail className="w-4 h-4 text-green-600" />
                        </div>
                      </div>
                      <div className="ml-3">
                        <p className="text-sm font-medium text-gray-500">Email</p>
                        <p className="text-gray-900">{hospital.email}</p>
                      </div>
                    </div>
                  )}

                  {hospital.website && (
                    <div className="flex items-center">
                      <div className="flex-shrink-0">
                        <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                          <Globe className="w-4 h-4 text-purple-600" />
                        </div>
                      </div>
                      <div className="ml-3">
                        <p className="text-sm font-medium text-gray-500">Website</p>
                        <a
                          href={hospital.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 transition-colors"
                        >
                          {hospital.website}
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Quick Actions</h2>
                <div className="space-y-3">
                  <Link
                    to={`/admin/hospitals/${hospital._id}/edit`}
                    className="w-full inline-flex items-center justify-center px-4 py-2 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#00332f] transition-colors"
                  >
                    <Edit className="-ml-1 mr-2 h-4 w-4" />
                    Edit Hospital Details
                  </Link>

                  <Link
                    to={`/admin/hospitals/${hospital._id}/branches/create`}
                    className="w-full inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-[#00332f] hover:bg-opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#00332f] transition-colors"
                  >
                    <Plus className="-ml-1 mr-2 h-4 w-4" />
                    Add New Branch
                  </Link>

                  <Link
                    to={`/admin/hospitals/${hospital._id}/reset-password`}
                    className="w-full inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-[#00332f] hover:bg-opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#00332f] transition-colors"
                  >
                    {/* <Plus className="-ml-1 mr-2 h-4 w-4" /> */}
                    Reset Password
                  </Link>

                  <Link
                    to={`/admin/appointments?hospital_id=${hospital._id}`}
                    className="w-full inline-flex items-center justify-center px-4 py-2 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#00332f] transition-colors"
                  >
                    <Calendar className="-ml-1 mr-2 h-4 w-4" />
                    View Appointments
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Branches Tab */}
        {activeTab === 'branch' && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-900">Hospital Branches</h2>
              <Link
                to={`/admin/hospitals/${hospital._id}/branches/create`}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-lg text-white bg-[#00332f] hover:bg-opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#00332f] transition-colors"
              >
                <Plus className="-ml-1 mr-2 h-4 w-4" />
                Add New Branch
              </Link>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Branch Details
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Location
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Contact
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {branches.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-6 py-12 text-center">
                          <Building2 className="mx-auto h-12 w-12 text-gray-400" />
                          <h3 className="mt-4 text-lg font-medium text-gray-900">No branches found</h3>
                          <p className="mt-2 text-gray-600 max-w-md mx-auto">
                            Get started by creating the first branch for this hospital.
                          </p>
                        </td>
                      </tr>
                    ) : (
                      branches.map((branch) => (
                        <tr key={branch._id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-10 w-10 bg-gradient-to-br from-[#00332f] to-[#00564f] rounded-lg flex items-center justify-center">
                                <Building2 className="h-5 w-5 text-white" />
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-semibold text-gray-900">
                                  {branch.name || 'Unnamed Branch'}
                                </div>
                                <div className="text-xs text-gray-500">
                                  ID: {branch._id?.substring(0, 8)}...
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center text-sm text-gray-900">
                              <MapPin className="h-4 w-4 text-gray-400 mr-2 flex-shrink-0" />
                              <div>
                                <div>{branch.city || 'N/A'}, {branch.state || 'N/A'}</div>
                                <div className="text-xs text-gray-500">PIN: {branch.pinCode || 'N/A'}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center text-sm text-gray-900">
                              <Phone className="h-4 w-4 text-gray-400 mr-2" />
                              {branch.contact || 'N/A'}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${branch.status === 'active'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-red-100 text-red-800'
                              }`}>
                              {branch.status === 'active' ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <div className='flex '>

                              <Link
                                to={`/admin/branches/${branch._id}`}
                                className="text-[#00332f] hover:text-opacity-80 flex items-center space-x-1 px-3 py-2 rounded-md hover:bg-gray-100 transition-colors"
                              >
                                <Eye className="w-4 h-4" />
                                <span>View</span>
                              </Link>

                              <Link
                                to={`/admin/branches/${branch._id}/edit`}
                                className="text-[#00332f] hover:text-opacity-80 flex items-center space-x-1 px-3 py-2 rounded-md hover:bg-gray-100 transition-colors"
                              >
                                <Edit className="w-4 h-4" />
                                <span>Edit</span>
                              </Link>
                            </div>

                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Appointments Tab */}
        {activeTab === 'appointment' && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-gray-900">Hospital Appointments</h2>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Patient & Details
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Doctor & Branch
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Date & Time
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {appointments.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="px-6 py-12 text-center">
                          <Calendar className="mx-auto h-12 w-12 text-gray-400" />
                          <h3 className="mt-4 text-lg font-medium text-gray-900">No appointments found</h3>
                          <p className="mt-2 text-gray-600 max-w-md mx-auto">
                            No appointments have been scheduled for this hospital yet.
                          </p>
                        </td>
                      </tr>
                    ) : (
                      appointments.map((appointment) => (
                        <tr key={appointment._id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-10 w-10 bg-gradient-to-br from-[#00332f] to-[#00564f] rounded-lg flex items-center justify-center">
                                <User className="h-5 w-5 text-white" />
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-semibold text-gray-900">
                                  {appointment.user_id?.name || 'Unknown Patient'}
                                </div>
                                <div className="text-xs text-gray-500 mt-1">
                                  {appointment.user_id?.phone || 'N/A'}
                                </div>
                                <div className="text-xs text-gray-500">
                                  {appointment.reason || 'No reason provided'}
                                </div>
                              </div>
                            </div>
                          </td>

                          <td className="px-6 py-4">
                            <div className="space-y-2">
                              <div className="flex items-center text-sm text-gray-900">
                                <Stethoscope className="h-4 w-4 text-gray-400 mr-2" />
                                {appointment.doctor?.name || 'N/A'}
                              </div>
                              <div className="flex items-center text-sm text-gray-600">
                                <Building2 className="h-4 w-4 text-gray-400 mr-2" />
                                {appointment.branch?.name || 'N/A'}
                              </div>
                            </div>
                          </td>

                          <td className="px-6 py-4">
                            <div className="space-y-1">
                              <div className="flex items-center text-sm text-gray-900">
                                <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                                {appointment.appointmentDateTime
                                  ? format(new Date(appointment.appointmentDateTime), 'MMM dd, yyyy')
                                  : 'N/A'}
                              </div>
                              <div className="flex items-center text-sm text-gray-600">
                                <Clock className="h-4 w-4 text-gray-400 mr-2" />
                                {appointment.appointmentTime || 'N/A'}
                              </div>
                            </div>
                          </td>

                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[appointment.status] || 'bg-gray-100 text-gray-800'
                              }`}>
                              {statusIcons[appointment.status]} {appointment.status?.charAt(0).toUpperCase() + appointment.status?.slice(1) || 'Unknown'}
                            </span>
                          </td>

                          <td className="px-6 py-4 text-right">
                            <Link
                              to={`/console/appointments/${appointment._id}`}
                              className="inline-flex items-center text-green-600 hover:text-green-800 px-3 py-2 rounded-md hover:bg-gray-100 transition-colors"
                            >
                              <Eye className="w-4 h-4 mr-1" />
                              View
                            </Link>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}