import React, { useEffect, useRef, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router';
import { format } from 'date-fns';
import {
  ArrowLeft,
  Play,
  Pause,
  Eye,
  Heart,
  Share2,
  Download,
  Edit,
  Trash2,
  Globe,
  Lock,
  Tag,
  Calendar,
  User,
  Clock,
  CheckCircle
} from 'lucide-react';
import axios from 'axios';

const VideoDetail = () => {
  const { id } = useParams();
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [videoSrc, setVideoSrc] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [likes, setLikes] = useState(0);

  const videoRef = useRef(null);
  const navigate = useNavigate();

  const baseUrl = import.meta.env.VITE_API_BASE_URL || '';

  const fetchVideo = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`${import.meta.env.VITE_DOCTOR_API_URL}/videos/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data?.success) {
        setVideo(response.data.data);
        setIsPublic(response.data.data.isPublic);
        setLikes(response.data.data.likes)
        
        // Load video source
        if (response.data.data.video) {
          await loadVideoSource(response.data.data.video);
        }
      } else {
        setError('Failed to fetch video details');
      }
    } catch (error) {
      console.error('Error fetching video:', error);
      setError('Error loading video details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const loadVideoSource = async (videoPath) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`${baseUrl}${videoPath}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      if (response.ok) {
        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        setVideoSrc(blobUrl);
      } else {
        console.error('Failed to load video file');
        setVideoSrc('');
      }
    } catch (error) {
      console.error('Error loading video source:', error);
      setVideoSrc('');
    }
  };

  useEffect(() => {
    fetchVideo();
  }, [id]);

  const handlePlayVideo = () => {
    if (videoRef.current && videoSrc) {
      if (isPlaying) {
        videoRef.current.pause();
        setIsPlaying(false);
      } else {
        videoRef.current.play().then(() => {
          setIsPlaying(true);
        }).catch(error => {
          console.error('Error playing video:', error);
          setError('Error playing video. Please try again.');
        });
      }
    }
  };

  const handleVideoClick = (e) => {
    // Prevent the click from bubbling up to the parent overlay
    e.stopPropagation();
    handlePlayVideo();
  };

  const handleLike = async() => {
    try {
      const newLikes = likes + 1
      const response = await axios.patch(import.meta.env.VITE_DOCTOR_API_URL + `/videos/${video._id}/likes`,
        {
          likes:newLikes
        },
        {
          headers:{
            Authorization:`Bearer ${localStorage.getItem('token')}`
          }
        }

      )

      if(response.data.success){
         fetchVideo();
         setIsLiked(true)
      }

      
    } catch (error) {
      console.log(error.message)
    }
    
   
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    alert('Link copied to clipboard!');
  };

  const handleDownload = () => {
    if (videoSrc) {
      const link = document.createElement('a');
      link.href = videoSrc;
      link.download = video?.title || 'video.mp4';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else if (video?.video) {
      const link = document.createElement('a');
      link.href = `${baseUrl}${video.video}`;
      link.download = video.title || 'video.mp4';
      link.click();
    }
  };

  const categoryColors = {
    entertainment: 'bg-purple-100 text-purple-800 border-purple-200',
    education: 'bg-blue-100 text-blue-800 border-blue-200',
    health: 'bg-green-100 text-green-800 border-green-200',
    technology: 'bg-orange-100 text-orange-800 border-orange-200',
    default: 'bg-gray-100 text-gray-800 border-gray-200'
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleVideoEnd = () => {
    setIsPlaying(false);
    setCurrentTime(0);
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
    }
  };

  const calculateDuration = () => {
    return formatTime(duration);
  };

  const formatTime = (seconds) => {
    if (!seconds || isNaN(seconds)) return '0:00';

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const formatNumber = (num) => {
    if (!num) return '0';
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const getVideoQuality = () => {
    if (video?.quality) return video.quality;
    return 'HD';
  };

  const calculateEngagementRate = () => {
    if (!video?.views || !video?.likes) return '0';
    const rate = (video.likes / video.views) * 100;
    return rate.toFixed(1);
  };

  // Clean up blob URL when component unmounts
  useEffect(() => {
    return () => {
      if (videoSrc) {
        URL.revokeObjectURL(videoSrc);
      }
    };
  }, [videoSrc]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-6 flex items-center justify-center">
        <div className="text-lg">Loading video details...</div>
      </div>
    );
  }

  if (error || !video) {
    return (
      <div className="min-h-screen bg-gray-50 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-6">
            <Link
              to="/console/videos"
              className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors"
            >
              <ArrowLeft size={20} className="mr-2" />
              Back to Videos
            </Link>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-8 text-center">
            <div className="text-red-500 text-lg mb-4">{error || 'Video not found'}</div>
            <Link
              to="/console/videos"
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Return to Videos List
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Navigation */}
        <div className="mb-6">
          <Link
            to="/console/videos"
            className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors"
          >
            <ArrowLeft size={20} className="mr-2" />
            Back to Videos
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content - Video Player & Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Video Player Section */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden">
              {/* Video Thumbnail/Player */}
              <div className="relative bg-black aspect-video flex items-center justify-center">
                {videoSrc ? (
                  <>
                    <video
                      ref={videoRef}
                      className="w-full h-full object-contain cursor-pointer"
                      poster={video.thumbnail ? `${baseUrl}${video.thumbnail}` : undefined}
                      onTimeUpdate={handleTimeUpdate}
                      onLoadedMetadata={handleLoadedMetadata}
                      onEnded={handleVideoEnd}
                      onClick={handleVideoClick}
                      controls={false}
                      controlsList="nodownload"
                      disablePictureInPicture
                      onContextMenu={(e) => e.preventDefault()}
                    >
                      <source src={videoSrc} type="video/mp4" />
                      Your browser does not support the video tag.
                    </video>

                    {/* Video Controls Overlay */}
                    <div
                      className={`absolute inset-0 flex items-center justify-center transition-opacity cursor-pointer ${
                        isPlaying ? 'opacity-0 hover:opacity-100' : 'opacity-100'
                      }`}
                      onClick={handlePlayVideo}
                    >
                      {!isPlaying && (
                        <button className="bg-white bg-opacity-90 rounded-full p-4 hover:bg-opacity-100 transition-all transform hover:scale-105">
                          <Play size={48} className="text-gray-800 ml-1" />
                        </button>
                      )}
                    </div>

                    {/* Play/Pause button that appears during playback */}
                    {isPlaying && (
                      <div
                        className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer"
                        onClick={handlePlayVideo}
                      >
                        <button className="bg-white bg-opacity-90 rounded-full p-4 hover:bg-opacity-100 transition-all transform hover:scale-105">
                          <Pause size={48} className="text-gray-800" />
                        </button>
                      </div>
                    )}

                    {/* Progress Bar */}
                    <div className="absolute bottom-0 left-0 right-0 bg-gray-800 bg-opacity-50">
                      <div className="w-full bg-gray-600 h-1">
                        <div
                          className="bg-red-600 h-1 transition-all"
                          style={{ width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Time Display */}
                    <div className="absolute bottom-4 left-4 bg-black bg-opacity-70 text-white px-2 py-1 rounded text-sm">
                      {formatTime(currentTime)} / {calculateDuration()}
                    </div>

                    {/* Quality Badge */}
                    <div className="absolute bottom-4 right-4 bg-black bg-opacity-70 text-white px-2 py-1 rounded text-sm">
                      {getVideoQuality()}
                    </div>
                  </>
                ) : (
                  // Fallback when no video is available
                  <div className="w-full h-full flex flex-col items-center justify-center text-white">
                    <Play size={64} className="mb-4 opacity-50" />
                    <p className="text-lg">Video not available</p>
                    <p className="text-sm opacity-70 mt-2">The video file could not be loaded</p>
                  </div>
                )}
              </div>

              {/* Video Actions */}
              <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <button
                    
                      onClick={handleLike}
                   
                      className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                        isLiked
                          ? 'bg-red-50 text-red-600 border border-red-200'
                          : 'bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      <Heart size={20} fill={isLiked ? 'currentColor' : 'none'} />
                      <span>{formatNumber(likes ? (video.likes || 0)  : video.likes || 0)}</span>
                    </button>

                    <button
                      onClick={handleShare}
                      className="flex items-center space-x-2 px-4 py-2 bg-gray-50 text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <Share2 size={20} />
                      <span>Share</span>
                    </button>

                    <button
                      onClick={handleDownload}
                      className="flex items-center space-x-2 px-4 py-2 bg-gray-50 text-gray-700 border border-gray-200 rounded-lg hover:bg-gray-100 transition-colors"
                      disabled={!videoSrc && !video?.video}
                    >
                      <Download size={20} />
                      <span>Download</span>
                    </button>
                  </div>

                  <div className="flex items-center space-x-3">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${
                      video.isPublic
                        ? 'bg-green-100 text-green-800 border-green-200'
                        : 'bg-blue-100 text-blue-800 border-blue-200'
                    }`}>
                      {video.isPublic ? <Globe size={14} className="mr-1" /> : <Lock size={14} className="mr-1" />}
                      {video.isPublic ? 'Public' : 'Private'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Video Information */}
              <div className="p-6">
                <h1 className="text-2xl font-bold text-gray-900 mb-4">
                  {video.title || 'Untitled Video'}
                </h1>

                <p className="text-gray-600 leading-relaxed mb-6">
                  {video.description || 'No description available.'}
                </p>

                {/* Tags */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                    <Tag size={18} className="mr-2" />
                    Tags
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {video.tags && video.tags.length > 0 ? (
                      video.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800 border border-blue-200"
                        >
                          {tag}
                        </span>
                      ))
                    ) : (
                      <span className="text-gray-500 text-sm">No tags available</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar - Metadata & Actions */}
          <div className="space-y-6">
            {/* Video Information Card */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Video Information
              </h3>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-500">Category</span>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    categoryColors[video.category] || categoryColors.default
                  }`}>
                    {video.category || 'Uncategorized'}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-500">Uploaded By</span>
                  <span className="text-sm text-gray-900 flex items-center">
                    <User size={14} className="mr-1" />
                    {video.uploadedBy || 'Unknown'}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-500">Created</span>
                  <span className="text-sm text-gray-900 flex items-center">
                    <Calendar size={14} className="mr-1" />
                    {video.createdAt ? format(new Date(video.createdAt), 'MMM dd, yyyy') : 'N/A'}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-500">Last Updated</span>
                  <span className="text-sm text-gray-900">
                    {video.updatedAt ? format(new Date(video.updatedAt), 'MMM dd, yyyy') : 'N/A'}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-500">Video ID</span>
                  <span className="text-sm text-gray-900 font-mono">
                    {video._id ? video._id.slice(-8) : 'N/A'}
                  </span>
                </div>
              </div>
            </div>

            {/* Management Actions */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Management
              </h3>

              <div className="space-y-3">
                <button
                  onClick={() => navigate(`/doctor/video/${video._id}/edit`)}
                  className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-[#00332f] cursor-pointer text-white rounded-lg transition-colors"
                >
                  <Edit size={18} />
                  <span>Edit Video Details</span>
                </button>

                <button 
                  className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-[#00332f] cursor-pointer text-white rounded-lg transition-colors"
                  onClick={async () => {
                    try {
                      setLoading(true);
                      const newVisibility = !isPublic;

                      const response = await axios.patch(
                        `${import.meta.env.VITE_DOCTOR_API_URL}/videos/${video._id}/visibility`,
                        { isPublic: newVisibility },
                        {
                          headers: {
                            Authorization: `Bearer ${localStorage.getItem('token')}`
                          }
                        }
                      );

                      if (response.data.success) {
                        alert(response.data.message);
                        setIsPublic(newVisibility);
                        fetchVideo();
                      } else {
                        alert("Failed to update visibility");
                      }
                    } catch (error) {
                      console.error("Visibility update error:", error);
                      alert("Something went wrong while updating visibility");
                    } finally {
                      setLoading(false);
                    }
                  }}
                >
                  <Globe size={18} />
                  <span>Change Visibility</span>
                </button>

                <button 
                  className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-[#00332f] cursor-pointer text-white rounded-lg transition-colors"
                  onClick={async () => {
                    try {
                      const confirmed = window.confirm('Are you sure you want to delete this video?');

                      if (!confirmed) return;

                      const response = await axios.delete(
                        `${import.meta.env.VITE_DOCTOR_API_URL}/videos/${video._id}`,
                        {
                          headers: {
                            Authorization: `Bearer ${localStorage.getItem('token')}`
                          }
                        }
                      );

                      if (response.data.success) {
                        alert("Video deleted successfully");
                        navigate('/console/videos');
                      }
                    } catch (error) {
                      console.log(error.message);
                      alert("Failed to delete video");
                    }
                  }}
                >
                  <Trash2 size={18} />
                  <span>Delete Video</span>
                </button>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Quick Stats
              </h3>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Engagement Rate</span>
                  <span className="text-sm font-semibold text-green-600">
                    {calculateEngagementRate()}%
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Avg. View Duration</span>
                  <span className="text-sm font-semibold text-gray-900">
                    {video.duration || 'N/A'}
                  </span>
                </div>

                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Upload Date</span>
                  <span className="text-sm font-semibold text-gray-900">
                    {video.createdAt ? format(new Date(video.createdAt), 'MMM dd') : 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoDetail;