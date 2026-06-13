import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router';
import axios from 'axios';
import GPSLocationField from '../../../components/common/GPSLocationField';

export default function EditBranchScreen() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    pinCode: '',
    contact: '',
    status: 'active',
    homeService: false,
    serviceRadius: '',
    latitude: null,
    longitude: null,
    location: null
  });
  
  const [branch, setBranch] = useState(null);
  const [hospital, setHospital] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);
  const [error, setError] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});

  // Fetch branch data for editing
  useEffect(() => {
    const fetchBranchData = async () => {
      try {
        setDataLoading(true);
        setError(null);
        
        const token = localStorage.getItem('token');
        const response = await axios.get(
          `${import.meta.env.VITE_ADMIN_API_URL}/branches/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );
        
        if (response.data?.success) {
          const branchData = response.data.data;
          setBranch(branchData);
          setHospital(branchData.hospital_id);
          
          // Populate form with existing data
          setFormData({
            name: branchData.name || '',
            address: branchData.address || '',
            city: branchData.city || '',
            state: branchData.state || '',
            pinCode: branchData.pinCode || '',
            contact: branchData.contact || '',
            status: branchData.status || 'active',
            homeService: branchData.homeService || false,
            serviceRadius: branchData.serviceRadius || '',
            latitude: branchData.latitude || null,
            longitude: branchData.longitude || null,
            location: branchData.latitude && branchData.longitude ? {
              latitude: branchData.latitude,
              longitude: branchData.longitude,
              address: branchData.address,
              city: branchData.city,
              state: branchData.state,
              pinCode: branchData.pinCode
            } : null
          });
        } else {
          setError('Failed to load branch data');
        }
      } catch (err) {
        console.error('Error fetching branch:', err);
        setError(err.response?.data?.message || 'Failed to load branch data');
      } finally {
        setDataLoading(false);
      }
    };
    
    if (id) {
      fetchBranchData();
    }
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const inputValue = type === 'checkbox' ? checked : value;
    
    setFormData(prev => {
      const newData = {
        ...prev,
        [name]: inputValue
      };
      
      // Clear service radius when home service is unchecked
      if (name === 'homeService' && !checked) {
        newData.serviceRadius = '';
      }
      
      return newData;
    });
    
    // Clear validation error when user starts typing
    if (validationErrors[name]) {
      setValidationErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
    
    // Clear service radius validation error when home service is unchecked
    if (name === 'homeService' && !checked && validationErrors.serviceRadius) {
      setValidationErrors(prev => ({
        ...prev,
        serviceRadius: ''
      }));
    }
  };

  const handleLocationChange = (locationData) => {
    setFormData(prev => ({
      ...prev,
      location: locationData,
      latitude: locationData?.latitude || null,
      longitude: locationData?.longitude || null,
      // Auto-fill address fields if they're empty and location provides them
      address: locationData?.address || prev.address,
      city: locationData?.city || prev.city,
      state: locationData?.state || prev.state,
      pinCode: locationData?.pinCode || prev.pinCode
    }));
    
    // Clear validation errors for location-related fields
    if (validationErrors.location) {
      setValidationErrors(prev => ({
        ...prev,
        location: ''
      }));
    }
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.name.trim()) {
      errors.name = 'Branch name is required';
    }
    
    if (!formData.address.trim()) {
      errors.address = 'Address is required';
    }
    
    if (!formData.city.trim()) {
      errors.city = 'City is required';
    }
    
    if (!formData.state.trim()) {
      errors.state = 'State is required';
    }
    
    if (!formData.pinCode.trim()) {
      errors.pinCode = 'PIN code is required';
    } else if (!/^\d{6}$/.test(formData.pinCode.trim())) {
      errors.pinCode = 'Please enter a valid 6-digit PIN code (e.g., 110001)';
    }
    
    if (!formData.contact.trim()) {
      errors.contact = 'Contact information is required';
    } else if (!/^[6-9]\d{9}$/.test(formData.contact.replace(/\D/g, ''))) {
      errors.contact = 'Please enter a valid 10-digit Indian mobile number (starting with 6, 7, 8, or 9)';
    }
    
    // Validate service radius if home service is enabled
    if (formData.homeService) {
      if (!formData.serviceRadius || formData.serviceRadius.trim() === '') {
        errors.serviceRadius = 'Service radius is required when home service is enabled';
      } else {
        const radius = parseFloat(formData.serviceRadius);
        if (isNaN(radius) || radius < 1 || radius > 100) {
          errors.serviceRadius = 'Service radius must be between 1 and 100 kilometers';
        }
      }
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(
        `${import.meta.env.VITE_ADMIN_API_URL}/branches/${id}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (response.data?.success) {
        navigate(`/admin/branches`);
      } else {
        setError(response.data?.message || 'Failed to update branch');
      }
    } catch (err) {
      console.error('Error updating branch:', err);
      setError(err.response?.data?.message || 'Failed to update branch. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (dataLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading branch data...</p>
        </div>
      </div>
    );
  }

  if (error && !branch) {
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

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-8xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white shadow rounded-lg mb-6">
          <div className="px-4 py-5 sm:px-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Edit Branch</h1>
                <p className="mt-1 text-sm text-gray-500">
                  Update branch information for {hospital?.name || 'Hospital'}
                </p>
              </div>
            </div>
          </div>
        </div>

        

        {/* Form */}
        <div className="bg-white shadow rounded-lg">
          <form onSubmit={handleSubmit} className="space-y-6 p-6">
            {/* Error Message */}
            {error && (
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
            )}

            {/* Hospital Information */}
            {hospital && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="text-sm font-medium text-blue-800 mb-1">Hospital</h3>
                <p className="text-blue-700">{hospital.name}</p>
                {hospital.address && (
                  <p className="text-sm text-blue-600 mt-1">{hospital.address}</p>
                )}
              </div>
            )}

            {/* Basic Information */}
            <div>
              <h2 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                    Branch Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    id="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#00332f] focus:border-transparent ${
                      validationErrors.name ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Enter branch name"
                  />
                  {validationErrors.name && (
                    <p className="mt-1 text-sm text-red-600">{validationErrors.name}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
                    Status *
                  </label>
                  <select
                    name="status"
                    id="status"
                    value={formData.status}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#00332f] focus:border-transparent"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Address Information */}
            <div>
              <h2 className="text-lg font-medium text-gray-900 mb-4">Address Information</h2>
              <div className="space-y-6">
                <div>
                  <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-2">
                    Street Address *
                  </label>
                  <input
                    type="text"
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#00332f] focus:border-transparent ${
                      validationErrors.address ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="123, MG Road, Bandra West"
                  />
                  {validationErrors.address && (
                    <p className="mt-1 text-sm text-red-600">{validationErrors.address}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    GPS Location
                  </label>
                  <GPSLocationField
                    value={formData.location}
                    onChange={handleLocationChange}
                    error={validationErrors.location}
                    placeholder="Search for location to get GPS coordinates..."
                    className=""
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Search and select a location to automatically fill address details and capture GPS coordinates.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-2">
                      City *
                    </label>
                    <input
                      type="text"
                      id="city"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#00332f] focus:border-transparent ${
                        validationErrors.city ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="Mumbai"
                    />
                    {validationErrors.city && (
                      <p className="mt-1 text-sm text-red-600">{validationErrors.city}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-2">
                      State *
                    </label>
                    <input
                      type="text"
                      id="state"
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                      className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#00332f] focus:border-transparent ${
                        validationErrors.state ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="Maharashtra"
                    />
                    {validationErrors.state && (
                      <p className="mt-1 text-sm text-red-600">{validationErrors.state}</p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="pinCode" className="block text-sm font-medium text-gray-700 mb-2">
                      PIN Code *
                    </label>
                    <input
                      type="text"
                      id="pinCode"
                      name="pinCode"
                      value={formData.pinCode}
                      onChange={handleChange}
                      className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#00332f] focus:border-transparent ${
                        validationErrors.pinCode ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="110001"
                      maxLength="6"
                    />
                    {validationErrors.pinCode && (
                      <p className="mt-1 text-sm text-red-600">{validationErrors.pinCode}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div>
              <h2 className="text-lg font-medium text-gray-900 mb-4">Contact Information</h2>
              <div>
                <label htmlFor="contact" className="block text-sm font-medium text-gray-700 mb-2">
                  Contact Number *
                </label>
                <input
                  type="tel"
                  id="contact"
                  name="contact"
                  value={formData.contact}
                  onChange={handleChange}
                  className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#00332f] focus:border-transparent ${
                    validationErrors.contact ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="9876543210"
                  maxLength="10"
                />
                {validationErrors.contact && (
                  <p className="mt-1 text-sm text-red-600">{validationErrors.contact}</p>
                )}
              </div>
            </div>

            {/* Home Service Information */}
            <div>
              <h2 className="text-lg font-medium text-gray-900 mb-4">Home Service</h2>
              <div className="space-y-6">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="homeService"
                    name="homeService"
                    checked={formData.homeService}
                    onChange={handleChange}
                    className="h-4 w-4 text-[#00332f] focus:ring-[#00332f] border-gray-300 rounded"
                  />
                  <label htmlFor="homeService" className="ml-2 block text-sm text-gray-900">
                    Provide Home Service
                  </label>
                </div>

                {formData.homeService && (
                  <div>
                    <label htmlFor="serviceRadius" className="block text-sm font-medium text-gray-700 mb-2">
                      Service Radius (in km) *
                    </label>
                    <input
                      type="number"
                      id="serviceRadius"
                      name="serviceRadius"
                      value={formData.serviceRadius}
                      onChange={handleChange}
                      className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#00332f] focus:border-transparent ${
                        validationErrors.serviceRadius ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="10"
                      min="1"
                      max="100"
                    />
                    {validationErrors.serviceRadius && (
                      <p className="mt-1 text-sm text-red-600">{validationErrors.serviceRadius}</p>
                    )}
                    <p className="mt-1 text-xs text-gray-500">
                      Specify the radius in kilometers within which home service will be provided.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Form Actions */}
          <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
            <Link
              to={`/admin/branches/${id}`}
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#00332f]"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#00332f] hover:bg-opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#00332f] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>
                  Updating...
                </div>
              ) : (
                'Update Branch'
              )}
            </button>
          </div>
          </form>
        </div>
      </div>
    </div>
  );
}