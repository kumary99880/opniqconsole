import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router';
import {
  ArrowLeft,
  Heart,
  Calendar,
  Edit,
  Activity,
  Users,
  Star,
  FileText,
  Shield,
  Clock
} from 'lucide-react';
import axios from 'axios';
import { format } from 'date-fns';

export default function SpecialtyDetail() {
  const { id } = useParams();
  const [specialty, setSpecialty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({
    totalDoctors: 0,
    totalAppointments: 0,
    activeHospitals: 0
  });

  useEffect(() => {
    fetchSpecialty();
    // fetchSpecialtyStats();
  }, [id]);

  const fetchSpecialty = async () => {
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${import.meta.env.VITE_ADMIN_API_URL}/specialties/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setSpecialty(response.data.data);
    } catch (err) {
      console.error('Error fetching specialty:', err);
      setError(err.response?.data?.message || 'Failed to fetch specialty details');
    } finally {
      setLoading(false);
    }
  };

  //   const fetchSpecialtyStats = async () => {
  //     try {
  //       const token = localStorage.getItem('token');
  //       const response = await axios.get(
  //         `${import.meta.env.VITE_CONSOLE_API_URL}/specialties/${id}/stats`,
  //         {
  //           headers: {
  //             Authorization: `Bearer ${token}`
  //           }
  //         }
  //       );

  //       setStats(response.data.data);
  //     } catch (err) {
  //       console.error('Error fetching specialty stats:', err);
  //       // Don't set error for stats failure, just log it
  //     }
  //   };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'badge badge-success';
      case 'inactive':
        return 'badge badge-error';
      case 'pending':
        return 'badge badge-warning';
      default:
        return 'badge badge-ghost';
    }
  };

  const getIconComponent = (iconName) => {
    const iconMap = {
      'Heart': Heart,
      'Users': Users,
      'Activity': Activity,
      'Star': Star,
      'FileText': FileText,
      'Shield': Shield
    };

    const IconComponent = iconMap[iconName] || Heart;
    return <IconComponent size={24} className="text-primary" />;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return format(new Date(dateString), 'PPP');
    } catch (error) {
      return dateString;
    }
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return format(new Date(dateString), 'PPpp');
    } catch (error) {
      return dateString;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="flex items-center mb-6">
          <Link to="/console/specialties" className="btn btn-ghost btn-sm">
            <ArrowLeft size={18} />
            <span className="ml-2">Back to Specialties</span>
          </Link>
        </div>
        <div className="alert alert-error">
          <span>{error}</span>
        </div>
      </div>
    );
  }

  if (!specialty) {
    return (
      <div className="p-6">
        <div className="flex items-center mb-6">
          <Link to="/admin/specialties" className="btn btn-ghost btn-sm">
            <ArrowLeft size={18} />
            <span className="ml-2">Back to Specialties</span>
          </Link>
        </div>
        <div className="alert alert-warning">
          <span>Specialty not found</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center">
          <Link to="/console/specialties" className="btn btn-ghost btn-sm">
            <ArrowLeft size={18} />
            <span className="ml-2">Back to Specialties</span>
          </Link>
        </div>
        <Link to={`/admin/specialties/${id}/edit`} className="btn bg-[#00332f] text-white px-4 py-2   btn-sm">
          <Edit size={18} />
          <span className="ml-2">Edit Specialty</span>
        </Link>
      </div>

      {/* Specialty Header Card */}
      <div className="card bg-base-100 shadow-xl mb-6">
        <div className="card-body">
          <div className="flex flex-col md:flex-row md:items-center justify-between">
            <div className="flex items-start space-x-4">
              <div className="h-10 w-10 rounded-full bg-[#00332f] flex items-center justify-center">
                <span className="text-md font-bold text-white">
                  {specialty.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <h1 className="text-3xl font-bold mb-2">{specialty.name}</h1>
                <div className="flex flex-wrap gap-2 mb-2">
                  <div className={getStatusColor(specialty.status)}>
                    {specialty.status?.charAt(0).toUpperCase() + specialty.status?.slice(1)}
                  </div>
                  <div className="badge badge-outline">
                    {specialty.iconName} Icon
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>
      </div>



      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {/* Description Card */}
          <div className="card bg-base-100 shadow mb-6">
            <div className="card-body">
              <h2 className="card-title text-xl mb-4 flex items-center">
                <FileText size={20} className="mr-2" />
                Specialty Description
              </h2>
              <div className="prose max-w-none">
                {specialty.description ? (
                  <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {specialty.description}
                  </p>
                ) : (
                  <div className="text-gray-500 italic">
                    No description provided for this specialty.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions Card */}
          <div className="card bg-base-100 shadow">
            <div className="card-body">
              <h2 className="card-title text-xl mb-4">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Link
                  to={`/admin/doctors?specialty=${id}`}
                  className="btn btn-outline btn-primary justify-start"
                >
                  <Users size={18} className="mr-2" />
                  View Doctors
                </Link>
                <Link
                  to={`/admin/appointments?specialty=${id}`}
                  className="btn btn-outline btn-secondary justify-start"
                >
                  <Calendar size={18} className="mr-2" />
                  View Appointments
                </Link>
                <Link
                  to={`/admin/hospitals?specialty=${id}`}
                  className="btn btn-outline btn-accent justify-start"
                >
                  <Activity size={18} className="mr-2" />
                  View Hospitals
                </Link>
                <Link
                  to={`/admin/specialties/${id}/edit`}
                  className="btn btn-outline btn-info justify-start"
                >
                  <Edit size={18} className="mr-2" />
                  Edit Specialty
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status Card */}
          <div className="card bg-base-100 shadow">
            <div className="card-body">
              <h3 className="font-bold text-lg mb-4 flex items-center">
                <Shield size={18} className="mr-2" />
                Status Information
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Status</span>
                  <div className={getStatusColor(specialty.status)}>
                    {specialty.status?.charAt(0).toUpperCase() + specialty.status?.slice(1)}
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Icon</span>
                  <div className="flex items-center">
                    {getIconComponent(specialty.iconName)}
                    <span className="ml-2 text-sm">{specialty.iconName}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Metadata Card */}
          <div className="card bg-base-100 shadow">
            <div className="card-body">
              <h3 className="font-bold text-lg mb-4 flex items-center">
                <Clock size={18} className="mr-2" />
                Metadata
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Created</span>
                  <span className="font-medium text-sm text-right">
                    {formatDate(specialty.createdAt)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Last Updated</span>
                  <span className="font-medium text-sm text-right">
                    {formatDate(specialty.updatedAt)}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Specialty ID</span>
                  <span className="font-mono text-xs bg-base-200 px-2 py-1 rounded">
                    {specialty._id}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Activity Card */}
          <div className="card bg-base-100 shadow">
            <div className="card-body">
              <h3 className="font-bold text-lg mb-4">Recent Activity</h3>
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <div className="avatar placeholder">
                    <div className="bg-success text-success-content rounded-full font-bold flex justify-center items-center w-8">
                      <span className="text-xs">C</span>
                    </div>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">Specialty Created</p>
                    <p className="text-xs text-gray-500">
                      {formatDateTime(specialty.createdAt)}
                    </p>
                  </div>
                </div>

                {specialty.updatedAt !== specialty.createdAt && (
                  <div className="flex items-start space-x-3">
                    <div className="avatar placeholder">
                      <div className="bg-info text-info-content rounded-full w-8">
                        <span className="text-xs">U</span>
                      </div>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">Last Updated</p>
                      <p className="text-xs text-gray-500">
                        {formatDateTime(specialty.updatedAt)}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}