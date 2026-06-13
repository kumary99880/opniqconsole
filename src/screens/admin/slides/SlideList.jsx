import React, { useState, useEffect } from 'react';
import { Link } from 'react-router';
import axios from 'axios';
import { Plus, Search, Edit, Trash2, RefreshCw, Filter } from 'lucide-react';

const SlideList = () => {
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [slideToDelete, setSlideToDelete] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchSlides();
  }, [searchTerm, statusFilter]);

  const fetchSlides = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      let url = `${import.meta.env.VITE_ADMIN_API_URL}/slides`;
      
      if (searchTerm) {
        url += `?search=${searchTerm}`;
      }
      
      if (statusFilter !== 'all') {
        url += searchTerm ? `&status=${statusFilter}` : `?status=${statusFilter}`;
      }

      const response = await axios.get(url, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      // Handle data structure with pagination
      const responseData = response.data.data || response.data || {};
      const slideData = responseData.docs || responseData || [];
      setSlides(Array.isArray(slideData) ? slideData : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch slides');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchSlides();
  };

  const handleStatusChange = (e) => {
    setStatusFilter(e.target.value);
  };

  const confirmDelete = (slide) => {
    setSlideToDelete(slide);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${import.meta.env.VITE_ADMIN_API_URL}/slides/${slideToDelete._id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      fetchSlides();
      setShowDeleteModal(false);
    } catch (err) {
    }
  };

  const handleStatusToggle = async (slide) => {
    try {
      const token = localStorage.getItem('token');
      const newStatus = slide.status === 'active' ? 'inactive' : 'active';
      
      await axios.patch(`${import.meta.env.VITE_ADMIN_API_URL}/slides/${slide._id}`, 
        { status: newStatus },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      
      fetchSlides();
    } catch (err) {
    }
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Slides Management</h2>
        <Link to="/admin/slides/add" className="px-4 py-2 bg-[#00332f] text-white rounded-md hover:bg-opacity-90 transition-colors flex items-center">
          <Plus className="w-4 h-4 mr-2" /> Add New Slide
        </Link>
      </div>

      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="form-control flex-1">
              <form onSubmit={handleSearch} className="input-group">
                <input
                  type="text"
                  placeholder="Search by title..."
                  className="input input-bordered w-full"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <button type="submit" className="btn btn-square btn-primary">
                  <Search className="w-5 h-5" />
                </button>
              </form>
            </div>
            <div className="form-control md:w-64">
              <select 
                className="select select-bordered w-full"
                value={statusFilter} 
                onChange={handleStatusChange}
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="loading loading-spinner loading-lg text-primary"></div>
            </div>
          ) : error ? (
            <div className="alert alert-error">
              <span>{error}</span>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table table-zebra w-full">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Title</th>
                    <th>Image</th>
                    <th>Status</th>
                    <th>Created At</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {slides.length > 0 ? (
                    slides.map((slide, index) => (
                      <tr key={slide._id}>
                        <td>{index + 1}</td>
                        <td>{slide.title}</td>
                        <td>
                          <div className="">
                            <div className="w-32 rounded">
                              <img 
                                src={slide.image} 
                                alt={slide.title}

                              />
                            </div>
                          </div>
                        </td>
                        <td>
                          <button
                            onClick={() => handleStatusToggle(slide)}
                            className={`px-2 py-1 text-xs rounded-full ${
                              slide.status === 'active' 
                                ? 'bg-green-100 text-green-800' 
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {slide.status}
                          </button>
                        </td>
                        <td>{new Date(slide.createdAt).toLocaleDateString()}</td>
                        <td>
                          <div className="flex space-x-2">
                            <Link to={`/admin/slides/${slide._id}/edit`} className="text-[#00332f] hover:text-opacity-70 mr-2">
                              Edit
                            </Link>
                            <button 
                              onClick={() => confirmDelete(slide)} 
                              className="text-red-600 hover:text-red-900"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="text-center py-4">No slides found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-lg">Confirm Delete</h3>
            <p className="py-4">
              Are you sure you want to delete the slide "{slideToDelete?.title}"?
              This action cannot be undone.
            </p>
            <div className="modal-action">
              <button className="btn" onClick={() => setShowDeleteModal(false)}>
                Cancel
              </button>
              <button className="btn btn-error" onClick={handleDelete}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SlideList;
