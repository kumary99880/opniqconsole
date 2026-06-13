import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router';
import { Calendar, Upload, AlertCircle, Save, ArrowLeft, Image as ImageIcon } from 'lucide-react';
import axios from 'axios';

const OfferForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState('');
  const [hospitals, setHospitals] = useState([]);
  const [imagePreview, setImagePreview] = useState('');
  const [imageFile, setImageFile] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch
  } = useForm({
    defaultValues: {
      title: '',
      description: '',
      valid_till: '',
      hospital: '',
      status: 'active'
    }
  });

  // Fetch hospitals for dropdown
  useEffect(() => {
    const fetchHospitals = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${import.meta.env.VITE_ADMIN_API_URL}/hospitals`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        if (response.data.success) {
          setHospitals(response.data.data.docs);
        }
      } catch (error) {
        console.error('Error fetching hospitals:', error);
      }
    };

    fetchHospitals();
  }, []);

  // Fetch offer data for editing
  useEffect(() => {
    if (isEdit) {
      const fetchOffer = async () => {
        try {
          setLoading(true);
          const token = localStorage.getItem('token');
          const response = await axios.get(`${import.meta.env.VITE_ADMIN_API_URL}/offers/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
          });

          if (response.data.success) {
            const offer = response.data.data;
            reset({
              title: offer.title,
              description: offer.description,
              valid_till: new Date(offer.valid_till).toISOString().split('T')[0],
              hospital: offer.hospital?._id || '',
              status: offer.status
            });
            
            if (offer.image) {
              setImagePreview(offer.image);
            }
          }
        } catch (error) {
          setError('Failed to fetch offer data');
          console.error('Error fetching offer:', error);
        } finally {
          setLoading(false);
        }
      };

      fetchOffer();
    }
  }, [id, isEdit, reset]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data) => {
    try {
      setSubmitLoading(true);
      setError('');

      const formData = new FormData();
      formData.append('title', data.title);
      formData.append('description', data.description);
      formData.append('valid_till', data.valid_till);
      formData.append('hospital', data.hospital);
      formData.append('status', data.status);

      if (imageFile) {
        formData.append('image', imageFile);
      }

      const token = localStorage.getItem('token');
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        }
      };

      let response;
      if (isEdit) {
        response = await axios.put(`${import.meta.env.VITE_ADMIN_API_URL}/offers/${id}`, formData, config);
      } else {
        response = await axios.post(`${import.meta.env.VITE_ADMIN_API_URL}/offers`, formData, config);
      }

      if (response.data.success) {
        navigate('/admin/offers');
      } else {
        setError(response.data.message || 'Failed to save offer');
      }
    } catch (error) {
      setError(error.response?.data?.message || 'An error occurred while saving the offer');
      console.error('Error saving offer:', error);
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading && isEdit) {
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
          {isEdit ? 'Edit Offer' : 'Add New Offer'}
        </h1>
        <p className="text-gray-600">
          {isEdit 
            ? 'Update offer information in the OpiniQ network' 
            : 'Add a new offer to the OpiniQ network'}
        </p>
      </div>

      {/* Form */}
      <div className="bg-white rounded-lg shadow p-6">
        {error && (
          <div className="mb-4 p-4 bg-red-50 border-l-4 border-red-500 text-red-700">
            <p>{error}</p>
          </div>
        )}
        
        {!isEdit && (
          <div className="mb-4 p-4 bg-[#00332f]/10 border-l-4 border-[#00332f] text-[#00332f]">
            <p>Create attractive offers for hospitals in the OpiniQ network to engage with patients.</p>
          </div>
        )}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic Information */}
          <div>
            <h2 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h2>
            <div className="grid grid-cols-1 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Offer Title *
                </label>
                <input
                  type="text"
                  {...register('title', { 
                    required: 'Title is required',
                    maxLength: { value: 200, message: 'Title cannot exceed 200 characters' }
                  })}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#00332f] focus:border-[#00332f] sm:text-sm"
                  placeholder="Enter offer title"
                />
                {errors.title && (
                  <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  {...register('description', { 
                    required: 'Description is required',
                    maxLength: { value: 1000, message: 'Description cannot exceed 1000 characters' }
                  })}
                  rows={4}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#00332f] focus:border-[#00332f] sm:text-sm"
                  placeholder="Enter offer description"
                />
                {errors.description && (
                  <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Media & Content */}
          <div>
            <h2 className="text-lg font-medium text-gray-900 mb-4">Media & Content</h2>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Offer Image *
              </label>
              <div className="mt-1 space-y-4">
                {imagePreview && (
                  <div className="relative w-full h-48 bg-gray-100 rounded-lg overflow-hidden">
                    <img
                      src={imagePreview}
                      alt="Offer preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="flex items-center justify-center w-full">
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 transition-colors">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Upload className="w-8 h-8 mb-4 text-gray-500" />
                      <p className="mb-2 text-sm text-gray-500">
                        <span className="font-semibold">Click to upload</span> or drag and drop
                      </p>
                      <p className="text-xs text-gray-500">PNG, JPG or JPEG (MAX. 5MB)</p>
                    </div>
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={handleImageChange}
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Offer Details */}
          <div>
            <h2 className="text-lg font-medium text-gray-900 mb-4">Offer Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Valid Till *
                </label>
                <div className="relative mt-1">
                  <input
                    type="date"
                    {...register('valid_till', { 
                      required: 'Valid till date is required',
                      validate: value => {
                        const selectedDate = new Date(value);
                        const today = new Date();
                        today.setHours(0, 0, 0, 0);
                        return selectedDate > today || 'Valid till date must be in the future';
                      }
                    })}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#00332f] focus:border-[#00332f] sm:text-sm"
                  />
                </div>
                {errors.valid_till && (
                  <p className="mt-1 text-sm text-red-600">{errors.valid_till.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Hospital *
                </label>
                <select
                  {...register('hospital', { required: 'Hospital is required' })}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#00332f] focus:border-[#00332f] sm:text-sm"
                >
                  <option value="">Select Hospital</option>
                  {hospitals.map((hospital) => (
                    <option key={hospital._id} value={hospital._id}>
                      {hospital.name}
                    </option>
                  ))}
                </select>
                {errors.hospital && (
                  <p className="mt-1 text-sm text-red-600">{errors.hospital.message}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Status
                </label>
                <select
                  {...register('status')}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#00332f] focus:border-[#00332f] sm:text-sm"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            </div>
          </div>

            {/* Form Actions */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button
              type="button"
              onClick={() => navigate('/admin/offers')}
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#00332f]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitLoading}
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#00332f] hover:bg-opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#00332f] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitLoading ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                </span>
              ) : (
                'Save Offer'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OfferForm;