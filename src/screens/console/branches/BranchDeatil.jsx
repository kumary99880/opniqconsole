import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router';
import {
  ArrowLeft,
  MapPin,
  Phone,
  Globe,
  Building,
  Mail,
  Navigation,
  Clock,
  Edit,
  Users,
  Activity,
  Home,
  Calendar,
  Eye,
  Trash2
} from 'lucide-react';
import axios from 'axios';
import { format } from 'date-fns';

export default function BranchDetail() {
  const { id } = useParams();
  const [branch, setBranch] = useState(null);
  const [patient, setPatient] = useState([]); // Initialize as empty array
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchBranch();
  }, [id]);

  const fetchBranch = async () => {
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${import.meta.env.VITE_CONSOLE_API_URL}/branches/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const patientResponse = await axios.get(
        `${import.meta.env.VITE_CONSOLE_API_URL}/branches/${id}/patients`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const patientData = patientResponse.data.data?.docs || [];
      setPatient(patientData);
      setBranch(response.data.data);
    } catch (err) {
      console.error('Error fetching branch:', err);
      setError(err.response?.data?.message || 'Failed to fetch branch details');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'badge badge-success';
      case 'inactive':
        return 'badge badge-error';
      case 'pending':
        return 'badge badge-warning';
      default:
        return 'badge badge-ghost';
    }
  };

  const getHomeServiceColor = (homeService) => {
    return homeService ? 'badge badge-primary' : 'badge badge-ghost';
  };

  const getGenderBadge = (gender) => {
    let badgeClass = 'badge ';
    switch (gender?.toLowerCase()) {
      case 'male':
        badgeClass += 'badge-info';
        break;
      case 'female':
        badgeClass += 'badge-secondary';
        break;
      case 'other':
        badgeClass += 'badge-accent';
        break;
      default:
        badgeClass += 'badge-ghost';
    }
    return <div className={badgeClass}>{gender || 'Unknown'}</div>;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return format(new Date(dateString), 'PPP');
    } catch (error) {
      return dateString;
    }
  };

  const handleDelete = async (patientId) => {
    if (!window.confirm('Are you sure you want to delete this patient?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.delete(
        `${import.meta.env.VITE_CONSOLE_API_URL}/patients/${patientId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      
      // Refresh the patient list
      fetchBranch();
      
      // Show success message
      alert('Patient deleted successfully');
    } catch (err) {
      console.error('Error deleting patient:', err);
      alert('Failed to delete patient');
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
          <Link to="/console/branches" className="btn btn-ghost btn-sm">
            <ArrowLeft size={18} />
            <span className="ml-2">Back to Branches</span>
          </Link>
        </div>
        <div className="alert alert-error">
          <span>{error}</span>
        </div>
      </div>
    );
  }

  if (!branch) {
    return (
      <div className="p-6">
        <div className="flex items-center mb-6">
          <Link to="/console/branches" className="btn btn-ghost btn-sm">
            <ArrowLeft size={18} />
            <span className="ml-2">Back to Branches</span>
          </Link>
        </div>
        <div className="alert alert-warning">
          <span>Branch not found</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center">
          <Link to="/console/branches" className="btn btn-ghost btn-sm">
            <ArrowLeft size={18} />
            <span className="ml-2">Back to Branches</span>
          </Link>
        </div>
      </div>

      {/* Branch Header Card */}
      <div className="card bg-base-100 shadow-xl mb-6">
        <div className="card-body">
          <div className="flex flex-col md:flex-row md:items-center justify-between">
            <div className="flex items-start space-x-4">
              <div className="avatar placeholder">
                <div className="bg-primary flex items-center justify-center text-primary-content rounded-full w-16">
                  <span className="text-4xl">
                    {branch.name?.charAt(0) || 'B'}
                  </span>
                </div>
              </div>
              <div>
                <h1 className="text-3xl font-bold mb-2">{branch.name}</h1>
                <div className="flex flex-wrap gap-2 mb-2">
                  <div className={getStatusColor(branch.status)}>
                    {branch.status?.charAt(0).toUpperCase() + branch.status?.slice(1)}
                  </div>
                  <div className={getHomeServiceColor(branch.homeService)}>
                    {branch.homeService ? 'Home Service Available' : 'No Home Service'}
                  </div>
                </div>
                <p className="text-gray-600 flex items-center">
                  <Building size={16} className="mr-1" />
                  Part of {branch.hospital_id?.name || 'Hospital'}
                </p>
              </div>
            </div>

            <div className="mt-4 md:mt-0">
              <div className="stats shadow">
                <div className="stat">
                  <div className="stat-title">Total Patients</div>
                  <div className="stat-value text-lg">{patient.length}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs tabs-boxed mb-6">
        <button
          className={`tab ${activeTab === 'overview' ? 'tab-active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <Building size={16} className="mr-2" />
          Overview
        </button>
        <button
          className={`tab ${activeTab === 'hospital' ? 'tab-active' : ''}`}
          onClick={() => setActiveTab('hospital')}
        >
          <Users size={16} className="mr-2" />
          Hospital Info
        </button>
        <button
          className={`tab ${activeTab === 'location' ? 'tab-active' : ''}`}
          onClick={() => setActiveTab('location')}
        >
          <MapPin size={16} className="mr-2" />
          Location
        </button>
        <button
          className={`tab ${activeTab === 'patient' ? 'tab-active' : ''}`}
          onClick={() => setActiveTab('patient')}
        >
          <Users size={16} className="mr-2" />
          Patients ({patient.length})
        </button>
      </div>

      {/* Tab Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Contact Information */}
              <div className="card bg-base-100 shadow">
                <div className="card-body">
                  <h2 className="card-title text-xl mb-4">Contact Information</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center">
                      <Phone className="mr-3 text-primary" size={20} />
                      <div>
                        <div className="text-sm text-gray-500">Phone</div>
                        <div className="font-medium">{branch.contact || 'N/A'}</div>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <Mail className="mr-3 text-primary" size={20} />
                      <div>
                        <div className="text-sm text-gray-500">Hospital Email</div>
                        <div className="font-medium">{branch.hospital_id?.email || 'N/A'}</div>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <Globe className="mr-3 text-primary" size={20} />
                      <div>
                        <div className="text-sm text-gray-500">Website</div>
                        <div className="font-medium">
                          {branch.hospital_id?.website ? (
                            <a
                              href={branch.hospital_id.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="link link-primary"
                            >
                              {branch.hospital_id.website}
                            </a>
                          ) : 'N/A'}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <Home className="mr-3 text-primary" size={20} />
                      <div>
                        <div className="text-sm text-gray-500">Home Service</div>
                        <div className="font-medium">
                          {branch.homeService ? 'Available' : 'Not Available'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Address Information */}
              <div className="card bg-base-100 shadow">
                <div className="card-body">
                  <h2 className="card-title text-xl mb-4">Address</h2>
                  <div className="space-y-3">
                    <div className="flex items-start">
                      <MapPin className="mr-3 text-primary mt-1" size={20} />
                      <div>
                        <div className="font-medium">{branch.address}</div>
                        <div className="text-gray-600">
                          {branch.city}, {branch.state} - {branch.pinCode}
                        </div>
                      </div>
                    </div>
                    {branch.latitude && branch.longitude && (
                      <div className="flex items-center mt-4">
                        <Navigation className="mr-2 text-primary" size={16} />
                        <span className="text-sm text-gray-600">
                          Coordinates: {branch.latitude.toFixed(6)}, {branch.longitude.toFixed(6)}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'hospital' && branch.hospital_id && (
            <div className="card bg-base-100 shadow">
              <div className="card-body">
                <h2 className="card-title text-xl mb-4">Hospital Information</h2>
                <div className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-lg mb-2">{branch.hospital_id.name}</h3>
                    <div className={getStatusColor(branch.hospital_id.status) + ' mb-3'}>
                      {branch.hospital_id.status?.charAt(0).toUpperCase() + branch.hospital_id.status?.slice(1)}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center">
                      <Mail className="mr-3 text-primary" size={20} />
                      <div>
                        <div className="text-sm text-gray-500">Email</div>
                        <div className="font-medium">{branch.hospital_id.email || 'N/A'}</div>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <Phone className="mr-3 text-primary" size={20} />
                      <div>
                        <div className="text-sm text-gray-500">Hospital Phone</div>
                        <div className="font-medium">{branch.hospital_id.phone || 'N/A'}</div>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <Globe className="mr-3 text-primary" size={20} />
                      <div>
                        <div className="text-sm text-gray-500">Website</div>
                        <div className="font-medium">
                          {branch.hospital_id.website ? (
                            <a
                              href={branch.hospital_id.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="link link-primary"
                            >
                              Visit Website
                            </a>
                          ) : 'N/A'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {branch.hospital_id.description && (
                    <div>
                      <h4 className="font-semibold mb-2">Description</h4>
                      <p className="text-gray-700 leading-relaxed">
                        {branch.hospital_id.description}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'location' && (
            <div className="card bg-base-100 shadow">
              <div className="card-body">
                <h2 className="card-title text-xl mb-4">Location Details</h2>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm text-gray-500 mb-1">Full Address</div>
                      <div className="font-medium">{branch.address}</div>
                      <div className="text-gray-600">
                        {branch.city}, {branch.state}
                      </div>
                      <div className="text-gray-600">PIN: {branch.pinCode}</div>
                    </div>
                    <div>
                      <div className="text-sm text-gray-500 mb-1">Coordinates</div>
                      <div className="font-mono text-sm">
                        {branch.latitude ? branch.latitude.toFixed(6) : 'N/A'}, {branch.longitude ? branch.longitude.toFixed(6) : 'N/A'}
                      </div>
                    </div>
                  </div>

                  {/* Map Placeholder */}
                  <div className="mt-4">
                    <div className="bg-gray-200 rounded-lg h-64 flex items-center justify-center">
                      <div className="text-center">
                        <MapPin size={32} className="mx-auto text-gray-400 mb-2" />
                        <p className="text-gray-500">Map View</p>
                        <p className="text-sm text-gray-400">
                          {branch.latitude && branch.longitude
                            ? `Coordinates: ${branch.latitude.toFixed(6)}, ${branch.longitude.toFixed(6)}`
                            : 'No coordinates available'
                          }
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'patient' && (
            <div className="card bg-base-100 shadow">
              <div className="card-body">
                <h2 className="card-title text-xl mb-4">
                  Patients ({patient.length})
                </h2>
                
                {patient.length === 0 ? (
                  <div className="text-center py-8">
                    <Users size={48} className="mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-500">No patients found for this branch</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Patient
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Contact & Location
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Age & Gender
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Created Date
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {patient.map((patientItem) => (
                          <tr key={patientItem._id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <div className="flex-shrink-0 h-10 w-10">
                                  <div className="h-10 w-10 rounded-full bg-[#00332f] flex items-center justify-center">
                                    <span className="text-sm font-medium text-white">
                                      {patientItem.name?.charAt(0).toUpperCase()}
                                    </span>
                                  </div>
                                </div>
                                <div className="ml-4">
                                  <div className="text-sm font-medium text-gray-900">{patientItem.name}</div>
                                  <div className="text-sm text-gray-500">ID: {patientItem._id?.substring(0, 8)}...</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-gray-900 flex items-center space-x-1 mb-1">
                                <Phone className="w-4 h-4 text-gray-400" />
                                <span>{patientItem.phone || 'N/A'}</span>
                              </div>
                              <div className="text-sm text-gray-500 flex items-center space-x-1">
                                <MapPin className="w-4 h-4 text-gray-400" />
                                <span>{patientItem.location || 'N/A'}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900 mb-1">{patientItem.age || 'N/A'} years</div>
                              {getGenderBadge(patientItem.gender)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900 flex items-center space-x-1">
                                <Calendar className="w-4 h-4 text-gray-400" />
                                <span>{formatDate(patientItem.createdAt)}</span>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <div className="flex items-center space-x-3">
                                <Link
                                  to={`/console/patients/${patientItem._id}`}
                                  className="text-[#00332f] hover:text-opacity-80 flex items-center space-x-1 px-2 py-1 rounded-md hover:bg-gray-100 transition-colors"
                                  title="View Details"
                                >
                                  <Eye className="w-4 h-4" />
                                  <span>View</span>
                                </Link>
                                
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status Card */}
          <div className="card bg-base-100 shadow">
            <div className="card-body">
              <h3 className="font-bold text-lg mb-4">Branch Status</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Status</span>
                  <div className={getStatusColor(branch.status)}>
                    {branch.status?.charAt(0).toUpperCase() + branch.status?.slice(1)}
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Home Service</span>
                  <div className={getHomeServiceColor(branch.homeService)}>
                    {branch.homeService ? 'Yes' : 'No'}
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Patients</span>
                  <div className="font-medium">{patient.length}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Metadata Card */}
          <div className="card bg-base-100 shadow">
            <div className="card-body">
              <h3 className="font-bold text-lg mb-4">Metadata</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Created</span>
                  <span className="font-medium">{formatDate(branch.createdAt)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Last Updated</span>
                  <span className="font-medium">{formatDate(branch.updatedAt)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Branch ID</span>
                  <span className="font-mono text-xs">{branch._id}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="card bg-base-100 shadow">
            <div className="card-body">
              <h3 className="font-bold text-lg mb-4">Quick Actions</h3>
              <div className="space-y-2">
                <Link to={`/console/doctors?branch=${id}`} className="btn btn-outline btn-block btn-sm">
                  <Users size={16} />
                  View Doctors
                </Link>
                <Link to={`/console/appointments?branch=${id}`} className="btn btn-outline btn-block btn-sm">
                  <Activity size={16} />
                  View Appointments
                </Link>
               
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}