import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { useNavigate, useParams } from 'react-router';

const PatientForm = ({ patientData = {}, isEdit = false, onSubmit, onCancel }) => {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState('');
  
  const { id } = useParams();
  const navigate = useNavigate()
  
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
    control
  } = useForm({
    defaultValues: {
      name: '',
      age: '',
      gender: '',
      location: '',
      phone: '',
      branch: '',
    }
  });

  // Fetch branches on component mount
  useEffect(() => {
    const fetchBranches = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const branchRes = await axios.get(
          `${import.meta.env.VITE_CONSOLE_API_URL}/branches`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (branchRes.data.success) {
          setBranches(branchRes.data.data?.docs || branchRes.data.data?.branches || []);
        }
      } catch (err) {
        console.error('Error fetching branches:', err);
        setFetchError('Failed to load branches');
        setBranches([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBranches();
  }, []);

  // Fetch patient data when in edit mode
  useEffect(() => {
    const fetchPatient = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const response = await axios.get(
          `${import.meta.env.VITE_CONSOLE_API_URL}/patients/${id}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        const patientData = response.data?.data || {};
        
        // Reset form with patient data
        reset({
          name: patientData.name || '',
          age: patientData.age || '',
          gender: patientData.gender || '',
          phone: patientData.phone || '',
          location: patientData.location || '',
          branch: patientData.branch || patientData.branch_id || '',
        });
      } catch (error) {
        console.error('Error fetching patient:', error);
        setFetchError('Failed to load patient data');
      } finally {
        setLoading(false);
      }
    };

    fetchPatient();
  }, [id, reset]);

  // Set form values when patientData prop changes (for modal usage)
  useEffect(() => {
    if (patientData && Object.keys(patientData).length > 0) {
      reset({
        name: patientData.name || '',
        age: patientData.age || '',
        gender: patientData.gender || '',
        phone: patientData.phone || '',
        location: patientData.location || '',
        branch: patientData.branch || patientData.branch_id || '',
      });
    }
  }, [patientData, reset]);

  const onSubmitHandler = async (data) => {
    try {
      const submitData = {
        ...data,
        age: parseInt(data.age),
        phone: data.phone.replace(/\D/g, '')
      };

      // If onSubmit prop is provided, use it (for modal usage)
      if (onSubmit) {
        await onSubmit(submitData);
        return;
      }

      // Default API call for standalone form
      const token = localStorage.getItem('token');
      const url = id 
        ? `${import.meta.env.VITE_CONSOLE_API_URL}/patients/${id}`
        : `${import.meta.env.VITE_CONSOLE_API_URL}/patients`;

      const method = id ? 'put' : 'post';

      const response = await axios[method](url, submitData, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.data.success) {
        alert(`Patient ${id ? 'updated' : 'created'} successfully!`);
        navigate('/console/patients')
        if (!id) {
          reset(); // Reset form only for new patient creation
        }
        // Optionally redirect or refresh data here
      } else {
        throw new Error(response.data.message || 'Operation failed');
      }
    } catch (error) {
      console.error('Error saving patient:', error);
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error || 
                          error.message || 
                          'Failed to save patient';
      alert(errorMessage);
      throw error; // Re-throw to let parent component handle if needed
    }
  };

  const handleReset = () => {
    if (id || patientData) {
      // If editing, reset to original values
      reset({
        name: patientData.name || '',
        age: patientData.age || '',
        gender: patientData.gender || '',
        phone: patientData.phone || '',
        location: patientData.location || '',
        branch: patientData.branch || patientData.branch_id || '',
      });
    } else {
      // If creating new, reset to empty form
      reset();
    }
  };

  if (loading && id) {
    return (
      <div className="max-w-8xl mx-auto bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">Loading patient data...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-8xl mx-auto bg-white rounded-lg shadow-md p-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800">
          {id ? 'Edit Patient' : 'Add New Patient'}
        </h2>
        <p className="text-gray-600 mt-1">
          {id ? 'Update patient information' : 'Enter patient details to create a new record'}
        </p>
      </div>

      {fetchError && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-red-700 text-sm">{fetchError}</p>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmitHandler)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Patient Name */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Patient Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="name"
              {...register('name', {
                required: 'Patient name is required',
                minLength: {
                  value: 2,
                  message: 'Name must be at least 2 characters'
                },
                pattern: {
                  value: /^[A-Za-z\s]+$/,
                  message: 'Name should contain only letters and spaces'
                }
              })}
              className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.name ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Enter patient full name"
              disabled={isSubmitting}
            />
            {errors.name && (
              <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
            )}
          </div>

          {/* Branch */}
          <div>
            <label htmlFor="branch" className="block text-sm font-medium text-gray-700 mb-1">
              Branch <span className="text-red-500">*</span>
            </label>
            <select
              id="branch"
              {...register('branch', {
                required: 'Branch is required'
              })}
              className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.branch ? 'border-red-500' : 'border-gray-300'
              }`}
              disabled={isSubmitting || loading}
            >
              <option value="">Select Branch</option>
              {branches.map((branch) => (
                <option key={branch._id} value={branch._id}>
                  {branch.name}
                </option>
              ))}
            </select>
            {errors.branch && (
              <p className="mt-1 text-sm text-red-600">{errors.branch.message}</p>
            )}
            {loading && (
              <p className="mt-1 text-sm text-gray-500">Loading branches...</p>
            )}
          </div>
        </div>

        {/* Age and Gender Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Age */}
          <div>
            <label htmlFor="age" className="block text-sm font-medium text-gray-700 mb-1">
              Age <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              id="age"
              {...register('age', {
                required: 'Age is required',
                min: {
                  value: 0,
                  message: 'Age must be positive'
                },
                max: {
                  value: 150,
                  message: 'Please enter a valid age'
                },
                valueAsNumber: true
              })}
              className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.age ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Enter age"
              min="0"
              max="150"
              disabled={isSubmitting}
            />
            {errors.age && (
              <p className="mt-1 text-sm text-red-600">{errors.age.message}</p>
            )}
          </div>

          {/* Gender */}
          <div>
            <label htmlFor="gender" className="block text-sm font-medium text-gray-700 mb-1">
              Gender <span className="text-red-500">*</span>
            </label>
            <select
              id="gender"
              {...register('gender', {
                required: 'Gender is required'
              })}
              className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.gender ? 'border-red-500' : 'border-gray-300'
              }`}
              disabled={isSubmitting}
            >
              <option value="">Select Gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
            {errors.gender && (
              <p className="mt-1 text-sm text-red-600">{errors.gender.message}</p>
            )}
          </div>
        </div>

        {/* Location */}
        <div>
          <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">
            Location <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="location"
            {...register('location', {
              required: 'Location is required',
              minLength: {
                value: 2,
                message: 'Location must be at least 2 characters'
              }
            })}
            className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.location ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Enter patient location/address"
            disabled={isSubmitting}
          />
          {errors.location && (
            <p className="mt-1 text-sm text-red-600">{errors.location.message}</p>
          )}
        </div>

        {/* Phone Number */}
        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
            Phone Number <span className="text-red-500">*</span>
          </label>
          <input
            type="tel"
            id="phone"
            {...register('phone', {
              required: 'Phone number is required',
              pattern: {
                value: /^[6-9]\d{9}$/,
                message: 'Please enter a valid 10-digit Indian phone number'
              },
              minLength: {
                value: 10,
                message: 'Phone number must be 10 digits'
              },
              maxLength: {
                value: 10,
                message: 'Phone number must be 10 digits'
              }
            })}
            className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              errors.phone ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="Enter 10-digit phone number"
            maxLength="10"
            disabled={isSubmitting}
          />
          {errors.phone && (
            <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
              disabled={isSubmitting}
            >
              Cancel
            </button>
          )}

          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
            disabled={isSubmitting}
          >
            Reset
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2 text-sm font-medium text-white bg-[#00332f] border border-transparent rounded-md shadow-sm hover:bg-[#002a27] focus:outline-none focus:ring-2 focus:ring-[#00332f] focus:ring-offset-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <span className="flex items-center">
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {id ? 'Updating...' : 'Creating...'}
              </span>
            ) : (
              id ? 'Update Patient' : 'Create Patient'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PatientForm;