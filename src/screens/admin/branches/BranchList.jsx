import React, { useState, useEffect } from 'react';
import { Link } from 'react-router';
import axios from 'axios';
import { Building2, Eye, MapPin, Phone, User } from 'lucide-react';

export default function BranchList() {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Pagination state
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [totalItems, setTotalItems] = useState(0);
  
  // Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [hospitalFilter, setHospitalFilter] = useState('');
  const [hospitals, setHospitals] = useState([]);

  // Fetch branches from API
  useEffect(() => {
    fetchBranches();
    fetchHospitals();
  }, [page, limit, filterStatus, hospitalFilter,searchTerm]);

  


  const fetchBranches = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Prepare filters
      const filters = {};
      if (searchTerm) filters.search = searchTerm;
      if (filterStatus !== 'all') filters.status = filterStatus;
      if (hospitalFilter) filters.hospitalName = hospitalFilter;
      
      const token = localStorage.getItem('token');
      
      const response = await axios.get(import.meta.env.VITE_ADMIN_API_URL + '/branches', {
        headers: {
          Authorization: `Bearer ${token}`
        },
        params: {
          page,
          limit,
          ...filters
        }
      });
      
      // Handle the specific response structure
      if (response.data?.success) {
        // Check if data.docs exists (nested structure)
        if (response.data.data?.docs && Array.isArray(response.data.data.docs)) {
          setBranches(response.data.data.docs);
          setTotalPages(response.data.data.totalPages || 0);
          setTotalItems(response.data.data.totalDocs || 0);
        } 
        // Check if data is an array directly
        else if (Array.isArray(response.data.data)) {
          setBranches(response.data.data);
          if (response.data.pagination) {
            setTotalPages(response.data.pagination.pages || 0);
            setTotalItems(response.data.pagination.total || 0);
          }
        }
      } else {
        // Fallback to previous structure attempts
        setBranches(response.data?.docs || response.data?.branches || []);
        setTotalPages(response.data?.totalPages || response.data?.pagination?.totalPages || 0);
        setTotalItems(response.data?.totalDocs || response.data?.pagination?.totalItems || 0);
      }
    } catch (err) {
      console.error('Error fetching branches:', err);
      setError(err.message || 'Failed to fetch branches. Please try again later.');
      setBranches([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchHospitals = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(import.meta.env.VITE_ADMIN_API_URL + '/hospitals', {
        headers: {
          Authorization: `Bearer ${token}`
        },
        params: {
          limit: 100 // Get all hospitals for filter dropdown
        }
      });
      
      if (response.data?.success) {
        if (response.data.data?.docs && Array.isArray(response.data.data.docs)) {
          setHospitals(response.data.data.docs);
        } else if (Array.isArray(response.data.data)) {
          setHospitals(response.data.data);
        }
      }
    } catch (err) {
      console.error('Error fetching hospitals:', err);
    }
  };

  // Handle branch deletion
  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this branch?')) {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`${import.meta.env.VITE_ADMIN_API_URL}/branches/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        // Refresh the list after deletion
        fetchBranches();
      } catch (err) {
        console.error('Error deleting branch:', err);
        setError('Failed to delete branch. Please try again.');
        setLoading(false);
      }
    }
  };

  // Handle status change
  const handleStatusChange = async (id, currentStatus) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
      
      await axios.put(`${import.meta.env.VITE_ADMIN_API_URL}/branches/${id}`, 
        { status: newStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      // Update the status in the local state without refetching
      if (Array.isArray(branches)) {
        setBranches(branches.map(branch => 
          branch._id === id ? { ...branch, status: newStatus } : branch
        ));
      } else {
        // If branches is not an array, refresh the data
        fetchBranches();
      }
    } catch (err) {
      console.error('Error updating branch status:', err);
      setError('Failed to update branch status. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getHospitalName = (hospitalId) => {
    const hospital = hospitals.find(h => h._id === hospitalId);
    return hospital ? hospital.name : 'Unknown Hospital';
  };

  return (
    <div className="space-y-5">
      {/* Header Section */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Branch Management</h1>
          <p className="text-gray-600">Manage hospital branches</p>
        </div>
       
      </div>

      {/* Filters Section */}
      <div className="bg-white p-6 rounded-lg shadow-sm ">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search Branches
            </label>
            <input
              type="text"
              placeholder="Search by name, address..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {/* Hospital Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Hospital
            </label>
            <select
              value={hospitalFilter}
              onChange={(e) => setHospitalFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Hospitals</option>
              {hospitals.map((hospital) => (
                <option key={hospital._id} value={hospital.name}>
                  {hospital.name}
                </option>
              ))}
            </select>
          </div>

          {/* Items per page */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Items per page
            </label>
            <select
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Branches Table */}
      <div className="bg-white rounded-lg shadow-sm  overflow-hidden">
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2 text-gray-600">Loading branches...</span>
          </div>
        ) : branches.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-500 text-lg">No branches found</div>
            <p className="text-gray-400 mt-2">
              {searchTerm || filterStatus !== 'all' || hospitalFilter
                ? 'Try adjusting your filters'
                : 'Get started by adding your first branch'}
            </p>
          </div>
        ) : (
          <>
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
                              to={`/admin/branches/${branch._id}`}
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

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
                <div className="flex-1 flex justify-between sm:hidden">
                  <button
                    onClick={() => setPage(Math.max(1, page - 1))}
                    disabled={page === 1}
                    className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setPage(Math.min(totalPages, page + 1))}
                    disabled={page === totalPages}
                    className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
                <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm text-gray-700">
                      Showing{' '}
                      <span className="font-medium">{(page - 1) * limit + 1}</span>
                      {' '}to{' '}
                      <span className="font-medium">
                        {Math.min(page * limit, totalItems)}
                      </span>
                      {' '}of{' '}
                      <span className="font-medium">{totalItems}</span>
                      {' '}results
                    </p>
                  </div>
                  <div>
                    <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                      <button
                        onClick={() => setPage(Math.max(1, page - 1))}
                        disabled={page === 1}
                        className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Previous
                      </button>
                      
                      {/* Page numbers */}
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        const pageNum = Math.max(1, Math.min(totalPages - 4, page - 2)) + i;
                        return (
                          <button
                            key={pageNum}
                            onClick={() => setPage(pageNum)}
                            className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                              page === pageNum
                                ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                                : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                      
                      <button
                        onClick={() => setPage(Math.min(totalPages, page + 1))}
                        disabled={page === totalPages}
                        className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Next
                      </button>
                    </nav>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}