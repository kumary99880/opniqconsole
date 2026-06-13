import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router';
import axios from 'axios';
import {
  Building,
  Users,
  MapPin,
  Phone,
  Calendar,
  Eye
} from 'lucide-react';

export default function BranchDetailScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [branch, setBranch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [patients, setPatients] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchBranchDetails();
  }, [id]);

  const fetchBranchDetails = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem('token');

      const [branchResponse, patientsResponse] = await Promise.all([
        axios.get(`${import.meta.env.VITE_ADMIN_API_URL}/branches/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        axios.get(`${import.meta.env.VITE_ADMIN_API_URL}/branches/${id}/patients`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      if (branchResponse.data?.success) {
        setBranch(branchResponse.data.data);
      }

      if (patientsResponse.data?.success) {
        setPatients(patientsResponse.data.data?.docs || []);
      }

    } catch (err) {
      console.error('Error fetching branch details:', err);
      setError(err.response?.data?.message || 'Failed to fetch branch details');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this branch? This action cannot be undone.')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`${import.meta.env.VITE_ADMIN_API_URL}/branches/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        navigate('/admin/branches');
      } catch (err) {
        console.error('Error deleting branch:', err);
        setError('Failed to delete branch. Please try again.');
      }
    }
  };

  const handleStatusToggle = async () => {
    try {
      const token = localStorage.getItem('token');
      const newStatus = branch.status === 'active' ? 'inactive' : 'active';

      await axios.patch(
        `${import.meta.env.VITE_ADMIN_API_URL}/branches/${id}/status`,
        { status: newStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      setBranch(prev => ({ ...prev, status: newStatus }));
    } catch (err) {
      console.error('Error updating branch status:', err);
      setError('Failed to update branch status. Please try again.');
    }
  };

  // Helper functions
  const getGenderBadge = (gender) => {
    if (!gender) return null;

    const colors = {
      male: 'bg-blue-100 text-blue-800',
      female: 'bg-pink-100 text-pink-800',
      other: 'bg-gray-100 text-gray-800'
    };

    return (
      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${colors[gender.toLowerCase()] || colors.other}`}>
        {gender.charAt(0).toUpperCase() + gender.slice(1)}
      </span>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading branch details...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 text-xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Error</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <Link
            to="/admin/branches"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            Back to Branches
          </Link>
        </div>
      </div>
    );
  }

  // Branch not found state
  if (!branch) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Branch Not Found</h2>
          <p className="text-gray-600 mb-4">The requested branch could not be found.</p>
          <Link
            to="/admin/branches"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            Back to Branches
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white shadow rounded-lg mb-6">
          <div className="px-4 py-5 sm:px-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{branch.name}</h1>
                <p className="mt-1 text-sm text-gray-500">
                  Branch Details • ID: {branch._id}
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${branch.status === 'active'
                    ? 'bg-green-100 text-green-800'
                    : 'bg-red-100 text-red-800'
                  }`}>
                  {branch.status === 'active' ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white shadow rounded-lg mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8 px-6">
              {[
                { id: 'overview', label: 'Overview', icon: Building },
                { id: 'patients', label: `Patients (${patients.length})`, icon: Users },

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
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Basic Information */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
                  <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Branch Name</dt>
                      <dd className="mt-1 text-sm text-gray-900">{branch.name}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Hospital</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {branch.hospital_id?.name || 'N/A'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Contact Number</dt>
                      <dd className="mt-1 text-sm text-gray-900">{branch.contact || 'N/A'}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Status</dt>
                      <dd className="mt-1">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${branch.status === 'active'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-red-100 text-red-800'
                          }`}>
                          {branch.status === 'active' ? 'Active' : 'Inactive'}
                        </span>
                      </dd>


                    </div>

                    <div>
                            <dt className="text-sm font-medium text-gray-500">Specialty</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {branch.specialty_id?.map(item => item.name).join(", ") || "N/A"}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>

              {/* Address Information */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Address Information</h3>
                  <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <dt className="text-sm font-medium text-gray-500">Full Address</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {[branch.address, branch.city, branch.state, branch.pinCode]
                          .filter(Boolean)
                          .join(', ')}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">City</dt>
                      <dd className="mt-1 text-sm text-gray-900">{branch.city || 'N/A'}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">State</dt>
                      <dd className="mt-1 text-sm text-gray-900">{branch.state || 'N/A'}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">PIN Code</dt>
                      <dd className="mt-1 text-sm text-gray-900">{branch.pinCode || 'N/A'}</dd>
                    </div>
                  </dl>
                </div>
              </div>

              {/* Location Information */}
              {(branch.latitude || branch.longitude) && (
                <div className="bg-white shadow rounded-lg">
                  <div className="px-4 py-5 sm:p-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Location Information</h3>
                    <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                      <div>
                        <dt className="text-sm font-medium text-gray-500">Latitude</dt>
                        <dd className="mt-1 text-sm text-gray-900">{branch.latitude || 'N/A'}</dd>
                      </div>
                      <div>
                        <dt className="text-sm font-medium text-gray-500">Longitude</dt>
                        <dd className="mt-1 text-sm text-gray-900">{branch.longitude || 'N/A'}</dd>
                      </div>
                      {branch.latitude && branch.longitude && (
                        <div className="sm:col-span-2">
                          <dt className="text-sm font-medium text-gray-500 mb-2">Map Location</dt>
                          <dd className="mt-1">
                            <a
                              href={`https://www.google.com/maps?q=${branch.latitude},${branch.longitude}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center px-3 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                            >
                              View on Google Maps
                            </a>
                          </dd>
                        </div>
                      )}
                    </dl>
                  </div>
                </div>
              )}

              {/* Home Service Information */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Service Information</h3>
                  <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Home Service Available</dt>
                      <dd className="mt-1">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${branch.homeService
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                          }`}>
                          {branch.homeService ? 'Yes' : 'No'}
                        </span>
                      </dd>
                    </div>
                    {branch.homeService && branch.serviceRadius && (
                      <div>
                        <dt className="text-sm font-medium text-gray-500">Service Radius</dt>
                        <dd className="mt-1 text-sm text-gray-900">{branch.serviceRadius} km</dd>
                      </div>
                    )}
                  </dl>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Actions */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Actions</h3>
                  <div className="space-y-3">
                    <Link
                      to={`/admin/branches/${branch._id}/edit`}
                      className="w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                    >
                      Edit Branch
                    </Link>
                    <button
                      onClick={handleStatusToggle}
                      className={`w-full inline-flex justify-center items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md ${branch.status === 'active'
                          ? 'text-red-700 bg-red-100 hover:bg-red-200'
                          : 'text-green-700 bg-green-100 hover:bg-green-200'
                        }`}
                    >
                      {branch.status === 'active' ? 'Deactivate' : 'Activate'} Branch
                    </button>
                    <button
                      onClick={handleDelete}
                      className="w-full inline-flex justify-center items-center px-4 py-2 border border-red-300 text-sm font-medium rounded-md text-red-700 bg-white hover:bg-red-50"
                    >
                      Delete Branch
                    </button>
                    <Link
                      to="/admin/branches"
                      className="w-full inline-flex justify-center items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                    >
                      Back to List
                    </Link>
                  </div>
                </div>
              </div>

              {/* Metadata */}
              <div className="bg-white shadow rounded-lg">
                <div className="px-4 py-5 sm:p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Metadata</h3>
                  <dl className="space-y-3">
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Created At</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {formatDate(branch.createdAt)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-gray-500">Last Updated</dt>
                      <dd className="mt-1 text-sm text-gray-900">
                        {formatDate(branch.updatedAt)}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Patients Tab */}
        {activeTab === 'patients' && (
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-5">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">
                Patients ({patients.length})
              </h2>

              {patients.length === 0 ? (
                <div className="text-center py-12">
                  <Users size={48} className="mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-500 text-lg">No patients found for this branch</p>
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
                      {patients.map((patient) => (
                        <tr key={patient._id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-10 w-10 bg-blue-600 rounded-full flex items-center justify-center">
                                <span className="text-sm font-medium text-white">
                                  {patient.name?.charAt(0).toUpperCase() || 'P'}
                                </span>
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">
                                  {patient.name || 'Unknown'}
                                </div>
                                <div className="text-sm text-gray-500">
                                  ID: {patient._id?.substring(0, 8)}...
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-900 flex items-center space-x-1 mb-1">
                              <Phone className="w-4 h-4 text-gray-400" />
                              <span>{patient.phone || 'N/A'}</span>
                            </div>
                            <div className="text-sm text-gray-500 flex items-center space-x-1">
                              <MapPin className="w-4 h-4 text-gray-400" />
                              <span>{patient.location || 'N/A'}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900 mb-1">
                              {patient.age ? `${patient.age} years` : 'N/A'}
                            </div>
                            {getGenderBadge(patient.gender)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900 flex items-center space-x-1">
                              <Calendar className="w-4 h-4 text-gray-400" />
                              <span>{formatDate(patient.createdAt)}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <Link
                              to={`/console/patients/${patient._id}`}
                              className="text-blue-600 hover:text-blue-900 flex items-center space-x-1"
                            >
                              <Eye className="w-4 h-4" />
                              <span>View</span>
                            </Link>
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

        {/* Location Tab */}
        {activeTab === 'location' && (
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-5">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Location Details</h2>
              {/* Add location-specific content here */}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}