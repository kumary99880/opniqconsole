


import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router'; 
import axios from 'axios';
import GPSLocationField from '../../../components/common/GPSLocationField';

export default function CreateBranchScreen() {
  const { hospitalId } = useParams();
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
    location: null,
    specialty_id: [] // Added missing specialty_id field
  });
  
  const [hospital, setHospital] = useState(null);
  const [loading, setLoading] = useState(false);
  const [hospitalLoading, setHospitalLoading] = useState(true);
  const [error, setError] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});
  const [specialties, setSpecialties] = useState([]);  
  const [specialtyInput, setSpecialtyInput] = useState(''); 

  // Fetch hospital data to show context
  useEffect(() => {
    const fetchHospital = async () => {
      try {
        setHospitalLoading(true);
        const token = localStorage.getItem('token');
        const response = await axios.get(
          `${import.meta.env.VITE_ADMIN_API_URL}/hospitals/${hospitalId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );
        
        if (response.data?.success) {
          setHospital(response.data.data);
        } else {
          setError('Failed to load hospital data');
        }
      } catch (err) {
        console.error('Error fetching hospital:', err);
        setError(err.response?.data?.message || 'Failed to load hospital data');
      } finally {
        setHospitalLoading(false);
      }
    };
    
    if (hospitalId) {
      fetchHospital();
    }
  }, [hospitalId]);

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
      const response = await axios.post(
        `${import.meta.env.VITE_ADMIN_API_URL}/branches`,
        {
          ...formData,
          hospital_id: hospitalId
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (response.data?.success) {
        navigate(`/admin/hospitals/${hospitalId}`);
      } else {
        setError(response.data?.message || 'Failed to create branch');
      }
    } catch (err) {
      console.error('Error creating branch:', err);
      setError(err.response?.data?.message || 'Failed to create branch. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchSpecialties = async () => {
      try {
        const response = await axios.get(import.meta.env.VITE_ADMIN_API_URL + '/specialties',{
          headers:{
             Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        });
        setSpecialties(response.data.data.docs);
      } catch (err) {
        console.error('Error fetching specialties:', err);
        setError('Failed to load specialties. Please try again later.');
      }
    };
    
    fetchSpecialties();
  }, []);

  // Fixed: Added proper functions to handle specialties
  const handleSpecialtyAdd = () => {
    if (specialtyInput && !formData.specialty_id.includes(specialtyInput)) {
      setFormData(prev => ({
        ...prev,
        specialty_id: [...prev.specialty_id, specialtyInput]
      }));
      setSpecialtyInput('');
    }
  };

  const handleSpecialtyRemove = (specialtyIdToRemove) => {
    setFormData(prev => ({
      ...prev,
      specialty_id: prev.specialty_id.filter(id => id !== specialtyIdToRemove)
    }));
  };

  if (hospitalLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#00332f]"></div>
      </div>
    );
  }

  if (error && !hospital) {
    return (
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
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Create New Branch</h1>
          {hospital && (
            <p className="text-gray-600">
              Adding a new branch to <span className="font-medium">{hospital.name}</span>
            </p>
          )}
        </div>
        <Link
          to={`/admin/hospitals/${hospitalId}`}
          className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#00332f]"
        >
          <svg className="-ml-1 mr-2 h-5 w-5 text-gray-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
          Back to Hospital
        </Link>
      </div>

      {/* Form */}
      <div className="bg-white rounded-lg shadow">
        <form onSubmit={handleSubmit} className="space-y-6 p-6">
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
                  id="name"
                  name="name"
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

          {/* Specialties */}
          <div>
            <h2 className="text-lg font-medium text-gray-900 mb-4">Specialties</h2>
            <div className="space-y-4">
              <div className="flex space-x-2">
                <div className="flex-1">
                  <label htmlFor="specialty" className="sr-only">Add Specialty</label>
                  <select
                    id="specialty"
                    value={specialtyInput}
                    onChange={(e) => setSpecialtyInput(e.target.value)}
                    className="block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#00332f] focus:border-[#00332f] sm:text-sm"
                  >
                    <option value="">Select a specialty</option>
                    {specialties.map(specialty => (
                      <option key={specialty._id} value={specialty._id}>{specialty.name}</option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={handleSpecialtyAdd}
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-[#00332f] hover:bg-opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#00332f]"
                >
                  Add
                </button>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {formData.specialty_id.map((specialtyId, index) => {
                  const specialtyName = specialties.find(s => s._id === specialtyId)?.name || specialtyId;
                  return (
                    <div key={index} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                      {specialtyName}
                      <button
                        type="button"
                        onClick={() => handleSpecialtyRemove(specialtyId)}
                        className="ml-1.5 inline-flex text-green-500 hover:text-green-600 focus:outline-none"
                      >
                        <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </div>
                  );
                })}
                {formData.specialty_id.length === 0 && (
                  <p className="text-sm text-gray-500 italic">No specialties added yet</p>
                )}
              </div>
            </div>
          </div>

          {/* Status */}
          <div>
            <h2 className="text-lg font-medium text-gray-900 mb-4">Status</h2>
            <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
                Branch Status
              </label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#00332f] focus:border-transparent"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          {/* Home Service */}
          <div>
            <h2 className="text-lg font-medium text-gray-900 mb-4">Services</h2>
            <div className="space-y-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="homeService"
                  checked={formData.homeService}
                  onChange={handleChange}
                  className="h-4 w-4 text-[#00332f] focus:ring-[#00332f] border-gray-300 rounded"
                />
                <span className="ml-2 text-sm font-medium text-gray-700">
                  Does this branch provide home service?
                </span>
              </label>

              {/* Service Radius - Only show when home service is checked */}
              {formData.homeService && (
                <div className="ml-6">
                  <label htmlFor="serviceRadius" className="block text-sm font-medium text-gray-700 mb-2">
                    Service Radius (in kilometers) *
                  </label>
                  <input
                    type="number"
                    id="serviceRadius"
                    name="serviceRadius"
                    value={formData.serviceRadius}
                    onChange={handleChange}
                    min="1"
                    max="100"
                    className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-[#00332f] focus:border-transparent ${
                      validationErrors.serviceRadius ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="e.g., 10"
                  />
                  {validationErrors.serviceRadius && (
                    <p className="mt-1 text-sm text-red-600">{validationErrors.serviceRadius}</p>
                  )}
                  <p className="mt-1 text-xs text-gray-500">
                    Specify the radius in kilometers within which home service is available
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
            <Link
              to={`/admin/hospitals/${hospitalId}`}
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
                  Creating...
                </div>
              ) : (
                'Create Branch'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}