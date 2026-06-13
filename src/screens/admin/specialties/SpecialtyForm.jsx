import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import axios from 'axios';

const SpecialtyForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;
  
  // React Hook Form
  const { register, handleSubmit, setValue, formState: { errors }, reset } = useForm({
    defaultValues: {
      name: '',
      description: '',
      status: 'active',
      iconName: ''
    }
  });
  
  // UI state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  
  // Fetch specialty data if in edit mode
  useEffect(() => {
    if (isEditMode) {
      fetchSpecialty();
    }
  }, [id]);
  
  // Fetch specialty data from API
  const fetchSpecialty = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(import.meta.env.VITE_ADMIN_API_URL + `/specialties/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      if (response.data.success && response.data.data) {
        // Set form values using react-hook-form's setValue
        setValue('name', response.data.data.name || '');
        setValue('description', response.data.data.description || '');
        setValue('status', response.data.data.status || 'active');
        setValue('iconName', response.data.data.iconName || '');
      }
    } catch (err) {
      console.error('Error fetching specialty:', err);
      setError('Failed to load specialty data. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  

  
  
  
  // Handle form submission
  const onSubmit = async (data) => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    
    try {
      const token = localStorage.getItem('token');
      
      // Prepare data object
      const dataToSend = {
        name: data.name,
        description: data.description,
        status: data.status,
        iconName: data.iconName
      };
      
      let response;
      
      if (isEditMode) {
        // Update existing specialty
        response = await axios.put(
          import.meta.env.VITE_ADMIN_API_URL + `/specialties/${id}`, 
          dataToSend, 
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }
        );
      } else {
        // Create new specialty
        response = await axios.post(
          import.meta.env.VITE_ADMIN_API_URL + '/specialties', 
          dataToSend, 
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }
        );
      }
      
      if (response.data.success) {
        setSuccess(isEditMode ? 'Specialty updated successfully!' : 'Specialty created successfully!');
        
        // Redirect after a short delay
        setTimeout(() => {
          navigate('/admin/specialties');
        }, 500);
      } else {
        setError(response.data.message || 'An error occurred. Please try again.');
      }
    } catch (err) {
      console.error('Error saving specialty:', err);
      setError(err.response?.data?.message || 'Failed to save specialty. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto">
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <h2 className="card-title text-2xl font-bold text-[#00332f]">
            {isEditMode ? 'Edit Specialty' : 'Add New Specialty'}
          </h2>
          
          {/* Error Alert */}
          {error && (
            <div className="alert alert-error">
              <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{error}</span>
            </div>
          )}
          
          {/* Success Alert */}
          {success && (
            <div className="alert alert-success">
              <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{success}</span>
            </div>
          )}
          
          {/* Loading State */}
          {loading && !isEditMode ? (
            <div className="flex justify-center items-center h-64">
              <span className="loading loading-spinner loading-lg text-[#00332f]"></span>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="form-control w-full">
                <label className="label">
                  <span className="label-text font-medium">Name <span className="text-error">*</span></span>
                </label>
                <input
                  type="text"
                  id="name"
                  className="input input-bordered w-full focus:border-[#00332f] focus:ring focus:ring-[#00332f] focus:ring-opacity-50"
                  {...register("name", { required: "Name is required" })}
                />
                {errors.name && (
                  <label className="label">
                    <span className="label-text-alt text-error">{errors.name.message}</span>
                  </label>
                )}
              </div>
              
              <div className="form-control w-full">
                <label className="label">
                  <span className="label-text font-medium">Description</span>
                </label>
                <textarea
                  id="description"
                  className="textarea textarea-bordered w-full focus:border-[#00332f] focus:ring focus:ring-[#00332f] focus:ring-opacity-50"
                  rows="4"
                  {...register("description")}
                />
              </div>
              
              <div className="form-control w-full">
                <label className="label">
                  <span className="label-text font-medium">Icon Name</span>
                </label>
                <input
                  type="text"
                  id="iconName"
                  className="input input-bordered w-full focus:border-[#00332f] focus:ring focus:ring-[#00332f] focus:ring-opacity-50"
                  placeholder="e.g., heart, brain, stethoscope"
                  {...register("iconName")}
                />
                <label className="label">
                  <span className="label-text-alt text-base-content/70">
                    Browse available icons: 
                    <a 
                      href="https://lucide.dev/icons/" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="link link-primary ml-1"
                    >
                      Lucide React Icons
                    </a>
                  </span>
                </label>
              </div>
              
              <div className="form-control w-full">
                <label className="label">
                  <span className="label-text font-medium">Status</span>
                </label>
                <select
                  id="status"
                  className="select select-bordered w-full focus:border-[#00332f] focus:ring focus:ring-[#00332f] focus:ring-opacity-50"
                  {...register("status")}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
              

              
              <div className="divider"></div>
              
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => navigate('/admin/specialties')}
                  className="btn btn-outline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn bg-[#00332f] hover:bg-[#00332f]/90 text-white border-none"
                >
                  {loading ? 
                    <><span className="loading loading-spinner loading-sm"></span> Saving...</> : 
                    isEditMode ? 'Update Specialty' : 'Create Specialty'
                  }
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default SpecialtyForm;