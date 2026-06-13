import React, { useState, useEffect } from 'react';
import { Link } from 'react-router';
import axios from 'axios';
import {
  Plus,
  Edit,
  Trash2,
  Eye,
  MapPin,
  Phone,
  User,
  Building2,
  Users,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Download,
  Filter,
  Search
} from 'lucide-react';

export default function BranchList() {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    withUsers: 0
  });

  const fetchBranches = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${import.meta.env.VITE_CONSOLE_API_URL}/branches`, {
        headers: { Authorization: `Bearer ${token}` },
        params: {
          limit: 100, // Increase limit to get all branches
          ...(searchTerm && { search: searchTerm })
        }
      });

      if (response.data?.success) {
        const branchData = response.data.data?.docs || response.data.data || [];
        setBranches(branchData);

        // Calculate stats
        const activeBranches = branchData.filter(branch => branch.status !== 'inactive').length;
        const branchesWithUsers = branchData.filter(branch => branch.user_id).length;

        setStats({
          total: branchData.length,
          active: activeBranches,
          withUsers: branchesWithUsers
        });
      } else {
        setBranches([]);
        setStats({ total: 0, active: 0, withUsers: 0 });
        setError('Failed to load branches data');
      }
    } catch (error) {
      console.error('Error fetching branches:', error);
      setError(error.response?.data?.message || 'Failed to fetch branches. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBranches();
  }, []);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBranches();
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const handleDelete = async (branchId) => {
    if (!window.confirm('Are you sure you want to delete this branch?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${import.meta.env.VITE_CONSOLE_API_URL}/branches/${branchId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Remove branch from local state
      setBranches(prev => prev.filter(branch => branch._id !== branchId));

      // Show success message
      alert('Branch deleted successfully');
    } catch (error) {
      console.error('Error deleting branch:', error);
      alert('Failed to delete branch. Please try again.');
    }
  };

  const exportBranches = () => {
    const csvContent = [
      ['Name', 'City', 'State', 'PIN Code', 'Contact', 'Hospital', 'Status'],
      ...branches.map(branch => [
        branch.name || 'N/A',
        branch.city || 'N/A',
        branch.state || 'N/A',
        branch.pinCode || 'N/A',
        branch.contact || 'N/A',
        branch.hospital_id?.name || 'N/A',
        branch.status || 'active'
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'branches.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-full">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Branch Management</h1>
          <p className="text-gray-600 mt-1">Manage your hospital branches and locations</p>
        </div>
        {/* <div className="flex flex-wrap gap-3">
          <button
            onClick={exportBranches}
            className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2"
          >
            <Download size={16} />
            Export
          </button>
          <Link
            to="/admin/branches/create"
            className="px-4 py-2 bg-[#00332f] text-white rounded-lg hover:bg-[#00332f]/90 transition-colors flex items-center gap-2"
          >
            <Plus size={16} />
            Add Branch
          </Link>
        </div> */}
      </div>

      {/* Search and Filter Bar */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search branches by name, city, or contact..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#00332f] focus:border-transparent"
            />
          </div>
          <button
            onClick={fetchBranches}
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
            <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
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

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Building2 className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-blue-600">Total Branches</p>
              <p className="text-2xl font-bold text-blue-900">{stats.total}</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-xl p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-green-600">Active Branches</p>
              <p className="text-2xl font-bold text-green-900">{stats.active}</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-xl p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Users className="h-8 w-8 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-purple-600">With User Accounts</p>
              <p className="text-2xl font-bold text-purple-900">{stats.withUsers}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Branches Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="px-6 py-12 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#00332f] mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading branches...</p>
          </div>
        ) : (
          <>
            <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Branch Locations</h3>
                  <p className="text-sm text-gray-600 mt-1">
                    {branches.length} branch{branches.length !== 1 ? 'es' : ''} found
                  </p>
                </div>
                <div className="text-sm text-gray-500">
                  Showing {branches.length} of {stats.total}
                </div>
              </div>
            </div>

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
                      User Account
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Hospital
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {branches.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center">
                        <Building2 className="mx-auto h-12 w-12 text-gray-400" />
                        <h3 className="mt-4 text-lg font-medium text-gray-900">No branches found</h3>
                        <p className="mt-2 text-gray-600 max-w-md mx-auto">
                          {searchTerm
                            ? `No branches found matching "${searchTerm}". Try adjusting your search.`
                            : 'No branches are currently available. Get started by adding your first branch.'
                          }
                        </p>
                        {!searchTerm && (
                          <Link
                            to="/admin/branches/create"
                            className="mt-4 inline-flex items-center px-4 py-2 bg-[#00332f] text-white rounded-lg hover:bg-[#00332f]/90 transition-colors"
                          >
                            <Plus size={16} className="mr-2" />
                            Add First Branch
                          </Link>
                        )}
                      </td>
                    </tr>
                  ) : (
                    branches.map((branch) => (
                      <tr key={branch._id} className="hover:bg-gray-50 transition-colors group">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10 bg-gradient-to-br from-[#00332f] to-[#00564f] rounded-lg flex items-center justify-center">
                              <Building2 className="h-5 w-5 text-white" />
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-semibold text-gray-900">
                                {branch.name || 'Unnamed Branch'}
                              </div>
                              <div className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                                <span className={`inline-block w-2 h-2 rounded-full ${branch.status === 'inactive' ? 'bg-red-500' : 'bg-green-500'
                                  }`}></span>
                                {branch.status === 'inactive' ? 'Inactive' : 'Active'}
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
                          {branch.user_id ? (
                            <div className="flex items-center">
                              <div className="flex-shrink-0 h-8 w-8 bg-green-100 rounded-full flex items-center justify-center">
                                <User className="h-4 w-4 text-green-600" />
                              </div>
                              <div className="ml-3">
                                <div className="text-sm font-medium text-gray-900">
                                  {branch.user_id.name || 'N/A'}
                                </div>
                                <div className="text-xs text-gray-500">
                                  {branch.user_id.username || 'N/A'}
                                </div>
                              </div>
                            </div>
                          ) : (
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                              <User className="h-3 w-3 mr-1" />
                              No User
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {branch.hospital_id?.name || 'N/A'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex justify-end items-center space-x-2 ">
                            <Link
                              to={`/console/branches/${branch._id}`}
                              className="text-[#00332f] hover:text-opacity-80 flex items-center space-x-1 px-2 py-1 rounded-md hover:bg-gray-100 transition-colors"
                              title="View Details"
                            >
                              <Eye className="w-4 h-4" />
                              <span>View</span>
                            </Link>
                           
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}