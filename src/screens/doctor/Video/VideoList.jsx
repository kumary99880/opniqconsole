import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { format } from 'date-fns';
import { Calendar, User, Eye, Plus, Play, Tag, Users } from 'lucide-react';

const VideoList = () => {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [visibilityFilter, setVisibility] = useState('all');
  const [totalVideos, setTotalVideos] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const navigate = useNavigate()

  const fetchVideos = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = localStorage.getItem('token');
      const params = {
        page: currentPage,
        limit: rowsPerPage,
        ...(searchTerm && { search: searchTerm }),
        ...(categoryFilter !== 'all' && { category: categoryFilter }),
        ...(visibilityFilter !== 'all' && { visibility: visibilityFilter })
      };

      const response = await axios.get(`${import.meta.env.VITE_DOCTOR_API_URL}/videos`, {
        params,
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data?.success) {
        const videosData = response.data.data?.docs || [];
        setVideos(videosData);
        setTotalVideos(response.data.data?.totalDocs || 0);
        setTotalPages(response.data.data?.totalPages || 1);
      } else {
        setVideos([]);
        setTotalVideos(0);
        setTotalPages(0);
      }
    } catch (error) {
      console.error('Error fetching videos:', error);
      setError('Failed to fetch videos. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, [currentPage, searchTerm, categoryFilter,visibilityFilter]);

  // Status styling for video availability
  const statusColors = {
    public: 'bg-green-100 text-green-800 border-green-200',
    private: 'bg-blue-100 text-blue-800 border-blue-200',
    processing: 'bg-yellow-100 text-yellow-800 border-yellow-200'
  };

  const statusIcons = {
    public: '🌐',
    private: '🔒',
    processing: '⏳'
  };

  const getStatusFromVideo = (video) => {
    if (video.isPublic) return 'public';
    return 'private';
  };

  // Category styling
  const categoryColors = {
    entertainment: 'bg-purple-100 text-purple-800',
    education: 'bg-blue-100 text-blue-800',
    health: 'bg-green-100 text-green-800',
    technology: 'bg-orange-100 text-orange-800',
    default: 'bg-gray-100 text-gray-800'
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat().format(num);
  };

  const handlePlayVideo = (videoUrl) => {
    window.open(videoUrl, '_blank');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg">Loading videos...</div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden">
      {/* Header */}
      <div className=" px-6 py-4 ">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-black">Video Management</h2>
          <div className="text-blue-100">
            {/* Total: {formatNumber(totalVideos)} videos */}

            <button
            onClick={()=> navigate('/doctor/video/add')}
            className='px-4 py-2 bg-[#00332f] rounded-lg cursor-pointer'
            >+ Add New Video</button>
          </div>
        </div>
      </div>

      {/* Search and Filter Controls */}
      <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
        <div className="flex gap-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search videos by title..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Categories</option>
            <option value="entertainment">Entertainment</option>
            <option value="education">Education</option>
            <option value="health">Health</option>
            <option value="technology">Technology</option>
          </select>


          <select
            value={visibilityFilter}
            onChange={(e)=>setVisibility(e.target.value)}
             className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Visibilty</option>
            <option value="true">Public</option>
            <option value="false">Private</option>
          </select>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mx-6 mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="text-red-700">{error}</div>
        </div>
      )}

      {/* Table Container */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Video Details
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Category & Tags
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Statistics
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Created Date
              </th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {videos.length === 0 && !loading ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center">
                  <Calendar className="mx-auto h-12 w-12 text-gray-400" />
                  <h3 className="mt-4 text-lg font-medium text-gray-900">No videos found</h3>
                  <p className="mt-2 text-gray-600 max-w-md mx-auto">
                    {searchTerm || categoryFilter !== 'all'
                      ? 'No videos match your current filters. Try adjusting your search criteria.'
                      : 'No videos are currently available.'
                    }
                  </p>
                </td>
              </tr>
            ) : (
              videos.map((video) => (
                <tr key={video._id} className="hover:bg-gray-50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-start space-x-4">
                      <div className="flex-shrink-0 relative">
                        <img
                          src={video.thumbnail}
                          alt={video.title}
                          className="h-16 w-28 object-cover rounded-lg bg-gray-200"
                         
                        />
                       
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-semibold text-gray-900 truncate">
                          {video.title}
                        </h3>
                        <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                          {video.description}
                        </p>
                        <div className="text-xs text-gray-400 mt-1">
                          Uploaded by: {video.uploadedBy?.name || 'Unknown User'}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-2">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${categoryColors[video.category] || categoryColors.default}`}>
                        <Tag size={12} className="mr-1" />
                        {video.category || 'Uncategorized'}
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {video.tags?.slice(0, 3).map((tag, index) => (
                          <span
                            key={index}
                            className="inline-block px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded-md"
                          >
                            {tag}
                          </span>
                        ))}
                        {video.tags?.length > 3 && (
                          <span className="inline-block px-2 py-1 text-xs bg-gray-100 text-gray-500 rounded-md">
                            +{video.tags.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center text-gray-600">
                        <Users size={14} className="mr-2 text-gray-400" />
                        {formatNumber(video.views || 0)} views
                      </div>
                      <div className="flex items-center text-gray-600">
                        <span className="mr-2">❤️</span>
                        {formatNumber(video.likes || 0)} likes
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border ${statusColors[getStatusFromVideo(video)] || 'bg-gray-100 text-gray-800 border-gray-200'}`}>
                      {statusIcons[getStatusFromVideo(video)]} {getStatusFromVideo(video).charAt(0).toUpperCase() + getStatusFromVideo(video).slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {video.createdAt ?
                      format(new Date(video.createdAt), 'MMM dd, yyyy') : 'N/A'
                    }
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end items-center space-x-2">
                      
                      <Link
                        to={`/doctor/video/${video._id}`}
                        className="text-green-600 hover:text-green-800 p-2 rounded-lg hover:bg-gray-200 transition-colors"
                        title="View Details"
                      >
                        <div className="flex justify-center items-center gap-1">
                          <Eye size={16} />
                          <p className="text-sm">View</p>
                        </div>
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
        <div className="bg-white px-6 py-4 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Page <span className="font-medium">{currentPage}</span> of{' '}
              <span className="font-medium">{totalPages}</span> •{' '}
              <span className="font-medium">{formatNumber(totalVideos)}</span> total videos
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 rounded-md border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Previous
              </button>
              
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                    currentPage === page
                      ? 'bg-blue-600 text-white'
                      : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {page}
                </button>
              ))}
              
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-3 py-1 rounded-md border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoList;