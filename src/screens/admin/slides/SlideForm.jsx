import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { Save, ArrowLeft, Upload, Image } from 'lucide-react';

const SlideForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [imageFile, setImageFile] = useState(null);

  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm({
    defaultValues: {
      title: '',
      status: 'active'
    }
  });

  useEffect(() => {
    if (isEditMode) {
      fetchSlide();
    }
  }, [id]);

  const fetchSlide = async () => {
    setFetchLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${import.meta.env.VITE_ADMIN_API_URL}/slides/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const slideData = response.data.data || response.data;
      
      // Set form values
      setValue('title', slideData.title);
      setValue('status', slideData.status);
      
      // Set image preview
      setImagePreview(slideData.image);
      
      setFetchLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch slide');
      setFetchLoading(false);
    }
  };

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
    // Validate image
    if (!isEditMode && !imageFile) {
      setError('Please select an image');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const token = localStorage.getItem('token');
      
      // Create FormData object
      const formData = new FormData();
      formData.append('title', data.title);
      formData.append('status', data.status);
      
      // Only append image if it's a new upload
      if (imageFile) {
        formData.append('image', imageFile);
      }

      let response;
      if (isEditMode) {
        response = await axios.put(
          `${import.meta.env.VITE_ADMIN_API_URL}/slides/${id}`,
          formData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'multipart/form-data'
            }
          }
        );
        setSuccess('Slide updated successfully');
      } else {
        response = await axios.post(
          `${import.meta.env.VITE_ADMIN_API_URL}/slides`,
          formData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'multipart/form-data'
            }
          }
        );
        setSuccess('Slide created successfully');
      }

      // Redirect to slides list after a short delay
      setTimeout(() => {
        navigate('/admin/slides');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save slide');
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <div className="loading loading-spinner loading-lg text-[#00332f]"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">
          {isEditMode ? 'Edit Slide' : 'Create New Slide'}
        </h2>
        <button 
          className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 flex items-center text-gray-700" 
          onClick={() => navigate('/admin/slides')}
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Slides
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-md">
        <div className="p-6">
          {error && (
            <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              </div>
            </div>
          )}

          {success && (
            <div className="bg-green-50 border-l-4 border-green-400 p-4 mb-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-green-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <p className="text-sm text-green-700">{success}</p>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Title
              </label>
              <input
                type="text"
                className={`w-full px-3 py-2 border ${errors.title ? 'border-red-300' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-[#00332f] focus:border-[#00332f]`}
                {...register('title', { required: 'Title is required' })}
              />
              {errors.title && (
                <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
              )}
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Image
              </label>
              <div className="flex items-center">
                <label className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 cursor-pointer flex items-center">
                  <Upload className="w-4 h-4 mr-2 text-[#00332f]" />
                  {isEditMode ? 'Change Image' : 'Upload Image'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageChange}
                  />
                </label>
                <span className="ml-4 text-sm text-gray-500">
                  {isEditMode ? 'Leave empty to keep the current image' : 'Select an image for the slide'}
                </span>
              </div>
              
              {imagePreview && (
                <div className="mt-4 border border-gray-200 rounded-lg p-4 max-w-md">
                  <h3 className="text-sm font-medium mb-2 flex items-center text-gray-700">
                    <Image className="w-4 h-4 mr-2 text-[#00332f]" /> Image Preview
                  </h3>
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="max-h-48 object-contain"
                  />
                </div>
              )}
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select 
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-[#00332f] focus:border-[#00332f]"
                {...register('status')}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-4 py-2 bg-[#00332f] text-white rounded-md hover:bg-opacity-90 transition-colors flex items-center"
                disabled={loading}
              >
                {!loading && <Save className="w-4 h-4 mr-2" />}
                {loading ? (isEditMode ? 'Updating...' : 'Creating...') : (isEditMode ? 'Update Slide' : 'Create Slide')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SlideForm;