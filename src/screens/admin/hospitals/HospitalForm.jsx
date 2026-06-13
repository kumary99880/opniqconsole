import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import axios from 'axios';

export default function HospitalForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;
  
  // Main hospital form using React Hook Form
  const {
    register: registerHospital,
    handleSubmit: handleHospitalSubmit,
    formState: { errors: hospitalErrors, isSubmitting },
    setValue: setHospitalValue,
    reset: resetHospitalForm,
    getValues: getHospitalValues
  } = useForm({
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      website: '',
      specialty_id: [],
      description: '',
      status: 'active'
    }
  });



  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [specialtyInput, setSpecialtyInput] = useState('');
  const [specialties, setSpecialties] = useState([]);
  
  // Fetch specialties from API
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
  
  // Fetch hospital data if in edit mode
  useEffect(() => {
    if (isEditMode) {
      setLoading(true);
      
      const fetchHospital = async () => {
        try {
          const response = await axios.get(import.meta.env.VITE_ADMIN_API_URL +`/hospitals/${id}`,{
            headers:{
               Authorization: `Bearer ${localStorage.getItem('token')}`
            }
          });
          const hospitalData = response.data.data;
          
          // Set hospital form values using React Hook Form
          Object.keys(hospitalData).forEach(key => {
            setHospitalValue(key, hospitalData[key] || '');
          });
          
          setLoading(false);
        } catch (err) {
          console.error('Error fetching hospital:', err);
          setError('Failed to load hospital data. Please try again later.');
          setLoading(false);
        }
      };
      
      fetchHospital();
    }
  }, [isEditMode, id, setHospitalValue]);
  
  const handleSpecialtyAdd = () => {
    const currentSpecialties = getHospitalValues('specialty_id') || [];
    if (specialtyInput && !currentSpecialties.includes(specialtyInput)) {
      setHospitalValue('specialty_id', [...currentSpecialties, specialtyInput]);
      setSpecialtyInput('');
    }
  };
  
  const handleSpecialtyRemove = (specialty) => {
    const currentSpecialties = getHospitalValues('specialty_id') || [];
    setHospitalValue('specialty_id', currentSpecialties.filter(s => s !== specialty));
  };

  const onSubmit = async (hospitalData) => {
    setError(null);
    
    try {
      let response;
      
      if (isEditMode) {
        // Update existing hospital
        response = await axios.put(import.meta.env.VITE_ADMIN_API_URL + `/hospitals/${id}`, hospitalData, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        });
      } else {
        // Create new hospital
        response = await axios.post(import.meta.env.VITE_ADMIN_API_URL + '/hospitals', hospitalData, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        });
      }
      
      if (response.data.success) {
        // Redirect to hospitals list on success
        navigate('/admin/hospitals');
      } else {
        setError(response.data.message || 'An error occurred. Please try again.');
      }
    } catch (err) {
      if (err.response && err.response.data) {
        setError(Array.isArray(err.response.data.message) 
          ? err.response.data.message.join(', ') 
          : err.response.data.message || 'An error occurred. Please try again.');
      } else {
        setError('Network error. Please check your connection and try again.');
      }
      
      console.error('Error submitting hospital form:', err);
    }
  };
  
  if (loading && isEditMode) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#00332f]"></div>
      </div>
    );
  }
  
  return (
    <div className="space-y-5">
      {/* Header Section */}
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          {isEditMode ? 'Edit Hospital' : 'Add New Hospital'}
        </h1>
        <p className="text-gray-600">
          {isEditMode 
            ? 'Update hospital information in the OpiniQ network' 
            : 'Add a new hospital to the OpiniQ network'}
        </p>
      </div>
      
      {/* Form */}
      <div className="bg-white rounded-lg shadow p-6">
        {error && (
          <div className="mb-4 p-4 bg-red-50 border-l-4 border-red-500 text-red-700">
            <p>{error}</p>
          </div>
        )}
        
        {!isEditMode && (
          <div className="mb-4 p-4 bg-blue-50 border-l-4 border-blue-500 text-blue-700">
            <p>A user account will be automatically created for this hospital with the username derived from the hospital name and a default password.</p>
          </div>
        )}
        
        <form onSubmit={handleHospitalSubmit(onSubmit)} className="space-y-6">
          {/* Basic Information */}
          <div>
            <h2 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                  Hospital Name*
                </label>
                <input
                  type="text"
                  id="name"
                  {...registerHospital('name', { required: 'Hospital name is required' })}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#00332f] focus:border-[#00332f] sm:text-sm"
                />
                {hospitalErrors.name && (
                  <p className="mt-1 text-sm text-red-600">{hospitalErrors.name.message}</p>
                )}
              </div>
              
              <div>
                <label htmlFor="status" className="block text-sm font-medium text-gray-700">
                  Status
                </label>
                <select
                  id="status"
                  {...registerHospital('status')}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#00332f] focus:border-[#00332f] sm:text-sm"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              
            
            </div>
          </div>
          
          {/* Contact Information */}
          <div>
            <h2 className="text-lg font-medium text-gray-900 mb-4">Contact Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                  Phone Number*
                </label>
                <input
                  type="tel"
                  id="phone"
                  {...registerHospital('phone', { required: 'Phone number is required' })}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#00332f] focus:border-[#00332f] sm:text-sm"
                />
                {hospitalErrors.phone && (
                  <p className="mt-1 text-sm text-red-600">{hospitalErrors.phone.message}</p>
                )}
              </div>
              
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Email Address*
                </label>
                <input
                  type="email"
                  id="email"
                  {...registerHospital('email', { 
                    required: 'Email is required',
                    pattern: {
                      value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                      message: 'Please enter a valid email address'
                    }
                  })}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#00332f] focus:border-[#00332f] sm:text-sm"
                />
                {hospitalErrors.email && (
                  <p className="mt-1 text-sm text-red-600">{hospitalErrors.email.message}</p>
                )}
              </div>
              
              <div>
                <label htmlFor="website" className="block text-sm font-medium text-gray-700">
                  Website
                </label>
                <input
                  type="url"
                  id="website"
                  {...registerHospital('website')}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#00332f] focus:border-[#00332f] sm:text-sm"
                />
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
                {(getHospitalValues('specialty_id') || []).map((specialtyId, index) => {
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
                {(getHospitalValues('specialty_id') || []).length === 0 && (
                  <p className="text-sm text-gray-500 italic">No specialties added yet</p>
                )}
              </div>



            </div>
          </div>

          {/* Description */}
          <div className="md:col-span-2">
            <label htmlFor="description" className="block text-sm font-medium text-gray-700">
              Description
            </label>
            <textarea
              id="description"
              rows={3}
              {...registerHospital('description')}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#00332f] focus:border-[#00332f] sm:text-sm"
            />
          </div>


          {/* Form Actions */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button
              type="button"
              onClick={() => navigate('/admin/hospitals')}
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#00332f]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#00332f] hover:bg-opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#00332f] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                </span>
              ) : (
                'Save Hospital'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}