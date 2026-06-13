import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useSearchParams } from 'react-router';
import axios from 'axios';
import GPSLocationField from '../components/common/GPSLocationField';
import { Calendar, Clock, MapPin, Phone, User, Building, Stethoscope, ArrowLeft, History, FileText, Award } from 'lucide-react';

const NewAppointmentForm = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { register, handleSubmit, formState: { errors }, reset, watch, setValue } = useForm({
    defaultValues: {
      phone: '',
      alternativePhone: '',
      name: '',
      age: '',
      gender: '',
      gpsAddress: '',
      specialty: '',
      branch: '',
      doctor: '',
      appointmentDateTime: '',
      appointmentTime: '',
      reason: '',
      notes: '',
      preferHospital: '',
      preferDoctor: ''
    }
  });

  const watchSpecialty = watch('specialty');
  const watchBranch = watch('branch');
  const watchDoctor = watch('doctor');
  const watchAppointmentDate = watch('appointmentDateTime');
  const watchPhone = watch('phone');

  // State variables
  const [specialties, setSpecialties] = useState([]);
  const [branches, setBranches] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(true);
  const [apiError, setApiError] = useState('');
  const [locationData, setLocationData] = useState(null);
  const [userFound, setUserFound] = useState(false);
  const [fetchingUser, setFetchingUser] = useState(false);
  const [lastAppointment, setLastAppointment] = useState(null);
  const [showLastAppointment, setShowLastAppointment] = useState(false);

  // Doctor availability states
  const [doctorAvailability, setDoctorAvailability] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('');
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [bookedSlots, setBookedSlots] = useState([]);

  // tab
  const [activeTab, setActiveTab] = useState('appointment')

  // Handle URL query parameters on component mount
  useEffect(() => {
    const phoneFromUrl = searchParams.get('phone');
    const nameFromUrl = searchParams.get('name');
    const ageFromUrl = searchParams.get('age');

    // Set phone if valid
    if (phoneFromUrl && /^\d{10}$/.test(phoneFromUrl)) {
      setValue('phone', phoneFromUrl);
    }

    // Set name if provided
    if (nameFromUrl && nameFromUrl.trim()) {
      setValue('name', decodeURIComponent(nameFromUrl.trim()));
    }

    // Set age if valid
    if (ageFromUrl && /^\d{1,3}$/.test(ageFromUrl)) {
      const age = parseInt(ageFromUrl);
      if (age > 0 && age <= 120) {
        setValue('age', ageFromUrl);
      }
    }
  }, [searchParams, setValue]);

  // Fetch initial data (specialties and branches) on component mount
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const token = localStorage.getItem('token');

        // Fetch specialties and branches in parallel
        const [specialtiesResponse, branchesResponse] = await Promise.all([
          axios.get(`${import.meta.env.VITE_ADMIN_API_URL}/specialties`, {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get(`${import.meta.env.VITE_ADMIN_API_URL}/branches`, {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);

        if (specialtiesResponse.data.success) {
          setSpecialties(specialtiesResponse.data.data.docs || []);
        }

        if (branchesResponse.data.success) {
          setBranches(branchesResponse.data.data.docs || []);
        }
      } catch (error) {
        console.error('Error fetching initial data:', error);
        setApiError('Failed to load initial data');
      } finally {
        setFetchingData(false);
      }
    };

    fetchInitialData();
  }, []);

  // Fetch doctors when branch or specialty changes
  useEffect(() => {
    const fetchDoctors = async () => {
      if (!watchBranch) {
        setDoctors([]);
        return;
      }

      try {
        const token = localStorage.getItem('token');
        let url = `${import.meta.env.VITE_ADMIN_API_URL}/doctors?branch=${watchBranch}`;

        // Add specialty filter if selected
        if (watchSpecialty) {
          url += `&specialty=${watchSpecialty}`;
        }

        const response = await axios.get(url, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (response.data.success) {
          setDoctors(response.data.data.docs || []);
        }
      } catch (error) {
        console.error('Error fetching doctors:', error);
        setApiError('Failed to load doctors');
      }
    };

    fetchDoctors();
  }, [watchBranch, watchSpecialty]);

  // Fetch doctor availability and slots when doctor is selected
  useEffect(() => {
    const fetchDoctorAvailability = async () => {
      if (!watchDoctor) {
        setAvailableSlots([]);
        setDoctorAvailability(null);
        return;
      }

      setLoadingSlots(true);
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(
          `${import.meta.env.VITE_ADMIN_API_URL}/doctors/${watchDoctor}`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );

        if (response.data.success && response.data.data) {
          const doctor = response.data.data;
          setDoctorAvailability(doctor);

          // Generate time slots based on doctor's availableTimeSlots
          const slots = generateTimeSlotsFromDoctor(doctor.availableTimeSlots || []);
          setAvailableSlots(slots);
        }
      } catch (error) {
        console.error('Error fetching doctor availability:', error);
        setApiError('Failed to load doctor availability');
      } finally {
        setLoadingSlots(false);
      }
    };

    fetchDoctorAvailability();
  }, [watchDoctor]);

  // Fetch existing appointments for the selected date and doctor
  useEffect(() => {
    const fetchBookedSlots = async () => {
      if (!watchAppointmentDate || !watchDoctor) {
        setBookedSlots([]);
        return;
      }

      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(
          `${import.meta.env.VITE_ADMIN_API_URL}/appointments?date=${watchAppointmentDate}&doctor=${watchDoctor}`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );

        if (response.data.success) {
          const appointments = response.data.data.docs || [];
          const booked = appointments.map(apt => {
            const date = new Date(apt.appointmentDateTime);
            return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
          });
          setBookedSlots(booked);
        }
      } catch (error) {
        console.error('Error fetching booked slots:', error);
      }
    };

    fetchBookedSlots();
  }, [watchAppointmentDate, watchDoctor]);

  // Fetch user information when phone number is entered (10 digits)
  useEffect(() => {
    const fetchUserInfo = async () => {
      // Check if phone number is exactly 10 digits
      if (!watchPhone || !/^\d{10}$/.test(watchPhone)) {
        setUserFound(false);
        setLastAppointment(null);
        return;
      }

      setFetchingUser(true);
      setApiError('');

      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(
          `${import.meta.env.VITE_ADMIN_API_URL}/users/phone/${watchPhone}`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );

        if (response.data.success && response.data.data) {
          const { user: userData, lastAppointment: lastAppointmentData } = response.data.data;

          // Auto-fill form with user data (this will override URL parameters)
          setValue('name', userData.name || '');

          // Set gender if available
          if (userData.gender) {
            setValue('gender', userData.gender);
          }

          // Calculate age from date of birth if available and override URL age
          if (userData.dateOfBirth) {
            const today = new Date();
            const birthDate = new Date(userData.dateOfBirth);
            let age = today.getFullYear() - birthDate.getFullYear();
            const monthDiff = today.getMonth() - birthDate.getMonth();
            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
              age--;
            }
            setValue('age', age.toString());
          }

          // Set address if available
          if (userData.address) {
            setValue('gpsAddress', userData.address);
            setLocationData({
              address: userData.address,
              latitude: null,
              longitude: null
            });
          }

          // Set last appointment data
          setLastAppointment(lastAppointmentData);

          setUserFound(true);
          setApiError('');
        }
      } catch (error) {
        if (error.response?.status === 404) {
          // User not found - this is not an error, just means new user
          // Keep URL parameters if they exist and no user data is found
          const nameFromUrl = searchParams.get('name');
          const ageFromUrl = searchParams.get('age');

          // Only set URL parameters if form fields are empty
          if (nameFromUrl && nameFromUrl.trim() && !watch('name')) {
            setValue('name', decodeURIComponent(nameFromUrl.trim()));
          }

          if (ageFromUrl && /^\d{1,3}$/.test(ageFromUrl)) {
            const age = parseInt(ageFromUrl);
            if (age > 0 && age <= 120 && !watch('age')) {
              setValue('age', ageFromUrl);
            }
          }

          setUserFound(false);
          setLastAppointment(null);
          setApiError('');
        } else {
          console.error('Error fetching user info:', error);
          setApiError('Failed to fetch user information');
        }
      } finally {
        setFetchingUser(false);
      }
    };

    // For URL parameter phones, fetch immediately. For manually entered phones, debounce
    const phoneFromUrl = searchParams.get('phone');
    if (watchPhone === phoneFromUrl && /^\d{10}$/.test(watchPhone)) {
      // Phone is from URL parameter, fetch immediately
      fetchUserInfo();
    } else if (watchPhone && /^\d{10}$/.test(watchPhone)) {
      // Phone is manually entered, debounce the API call
      const timeoutId = setTimeout(fetchUserInfo, 500);
      return () => clearTimeout(timeoutId);
    }
  }, [watchPhone, setValue, searchParams]);

  // Generate time slots based on doctor's availableTimeSlots
  const generateTimeSlotsFromDoctor = (availableTimeSlots) => {
    const slots = [];

    availableTimeSlots.forEach(timeSlot => {
      if (timeSlot.from && timeSlot.to) {
        const fromTime = timeSlot.from;
        const toTime = timeSlot.to;
        const category = timeSlot.category || getTimeCategoryFromTime(fromTime);

        // Parse start and end times
        const [startHour, startMin] = fromTime.split(':').map(Number);
        const [endHour, endMin] = toTime.split(':').map(Number);

        // Convert to minutes for easier calculation
        const startTotalMin = startHour * 60 + startMin;
        const endTotalMin = endHour * 60 + endMin;

        // Generate 30-minute slots
        for (let currentMin = startTotalMin; currentMin < endTotalMin; currentMin += 30) {
          const hour = Math.floor(currentMin / 60);
          const minute = currentMin % 60;
          const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;

          slots.push({
            time: timeString,
            category: category
          });
        }
      }
    });

    // Remove duplicates and sort
    const uniqueSlots = slots.filter((slot, index, self) =>
      index === self.findIndex(s => s.time === slot.time)
    );

    return uniqueSlots.sort((a, b) => a.time.localeCompare(b.time));
  };

  // Get time category for slot
  const getTimeCategory = (hour) => {
    if (hour >= 6 && hour < 12) return 'morning';
    if (hour >= 12 && hour < 17) return 'afternoon';
    if (hour >= 17 && hour < 21) return 'evening';
    return 'night';
  };

  // Get time category from time string (HH:MM format)
  const getTimeCategoryFromTime = (timeString) => {
    const hour = parseInt(timeString.split(':')[0]);
    return getTimeCategory(hour);
  };

  // Handle time slot selection
  const handleTimeSlotClick = (slot) => {
    if (!watchAppointmentDate) {
      setApiError('Please select an appointment date first');
      return;
    }

    if (!isSlotBooked(slot.time)) {
      setSelectedTimeSlot(slot.time);
      setValue('appointmentTime', slot.time);
      setApiError('');
    }
  };

  // Check if a time slot is already booked
  const isSlotBooked = (time) => {
    return bookedSlots.includes(time);
  };

  // Check if slot can be selected
  const canSelectSlot = (time) => {
    return watchAppointmentDate && !isSlotBooked(time);
  };

  // Get category color
  const getCategoryColor = (category) => {
    switch (category) {
      case 'morning': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'afternoon': return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'evening': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'night': return 'bg-purple-100 text-purple-800 border-purple-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  // Get selected category color
  const getSelectedCategoryColor = (category) => {
    switch (category) {
      case 'morning': return 'bg-yellow-500 text-white border-yellow-600';
      case 'afternoon': return 'bg-orange-500 text-white border-orange-600';
      case 'evening': return 'bg-blue-500 text-white border-blue-600';
      case 'night': return 'bg-purple-500 text-white border-purple-600';
      default: return 'bg-[#00332f] text-white border-[#00332f]';
    }
  };

  // Get disabled slot color
  const getDisabledSlotColor = (category) => {
    switch (category) {
      case 'morning': return 'bg-yellow-50 text-yellow-400 border-yellow-200';
      case 'afternoon': return 'bg-orange-50 text-orange-400 border-orange-200';
      case 'evening': return 'bg-blue-50 text-blue-400 border-blue-200';
      case 'night': return 'bg-purple-50 text-purple-400 border-purple-200';
      default: return 'bg-gray-50 text-gray-400 border-gray-200';
    }
  };

  // Group slots by category
  const groupSlotsByCategory = () => {
    const grouped = {
      morning: [],
      afternoon: [],
      evening: [],
      night: []
    };

    availableSlots.forEach(slot => {
      grouped[slot.category].push(slot);
    });

    return grouped;
  };

  // Handle GPS location change
  const handleLocationChange = (location) => {
    setLocationData(location);
    setValue('gpsAddress', location?.address || '');
  };

  // Handle form submission
  const onSubmit = async (data) => {
    setLoading(true);
    setApiError('');

    try {
      if (activeTab === 'appointment') {
        if (!data.appointmentTime) {
          throw new Error('Please select a time slot');
        }

        if (!data.appointmentDateTime) {
          throw new Error('Please select an appointment date');
        }

        if (isSlotBooked(data.appointmentTime)) {
          throw new Error('This time slot is no longer available. Please select another time.');
        }
      }

      const token = localStorage.getItem('token');

      // Get selected branch to find hospital
      const selectedBranch = branches.find(b => b._id === data.branch);
      const hospitalId = selectedBranch?.hospital?._id || selectedBranch?.hospital_id;

      // Prepare appointment data according to AppointmentController expectations
      let appointmentData = {};

      if (activeTab === 'appointment') {
        appointmentData = {
          patientName: data.name,
          patientGender: data.gender,
          patientAge: parseInt(data.age),
          phone: data.phone,
          alternativePhone: data.alternativePhone || '',
          patientLocation: locationData?.address || data.gpsAddress,
          hospital: hospitalId,
          branch: data.branch,
          doctor: data.doctor,
          appointmentDateTime: data.appointmentDateTime,
          appointmentTime: data.appointmentTime,
          reason: data.reason,
          notes: data.notes || '',
          status: 'scheduled'
        };
      } else {
        appointmentData = {
          patientName: data.name,
          patientGender: data.gender,
          patientAge: parseInt(data.age),
          phone: data.phone,
          alternativePhone: data.alternativePhone || '',
          patientLocation: locationData?.address || data.gpsAddress,
          preferHospital: data.preferHospital,
          preferDoctor: data.preferDoctor,


          appointmentDateTime: data.appointmentDateTime,
          appointmentTime: data.appointmentTime,
          reason: data.reason,
          notes: data.notes || '',
          status: 'processing'
        };
      }



      console.log('Submitting appointment data:', appointmentData);

      // Submit appointment - the controller handles patient creation internally
      const response = await axios.post(
        `${import.meta.env.VITE_ADMIN_API_URL}/appointments`,
        appointmentData,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (response.data.success) {
        alert('Appointment created successfully!');

        // Reset form to initial state
        reset({
          phone: '',
          alternativePhone: '',
          name: '',
          age: '',
          gender: '',
          gpsAddress: '',
          specialty: '',
          branch: '',
          doctor: '',
          appointmentDateTime: '',
          appointmentTime: '', 
          preferHospital:'',
          preferDoctor:'',
          reason: '',
          notes: ''
        });

        // Reset other state variables
        setLocationData(null);
        setUserFound(false);
        setLastAppointment(null);
        setShowLastAppointment(false);
        setAvailableSlots([]);
        setSelectedTimeSlot('');
        setApiError('');

        // Don't navigate - stay on the same page
      } else {
        throw new Error(response.data.message || 'Failed to create appointment');
      }

    } catch (error) {
      console.error('Error creating appointment:', error);
      setApiError(error.response?.data?.message || error.message || 'Failed to create appointment');
    } finally {
      setLoading(false);
    }
  };

  if (fetchingData) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <span className="loading loading-spinner loading-lg text-[#00332f]"></span>
      </div>
    );
  }

  const groupedSlots = groupSlotsByCategory();
  const hasSlots = availableSlots.length > 0;

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-4xl mx-auto">
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <div className="flex justify-between items-center mb-6">
            <h2 className="card-title text-3xl font-bold text-[#00332f] flex items-center gap-3">
              Book New Appointment
            </h2>

          </div>

          {apiError && (
            <div className="alert alert-error mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{apiError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Patient Information */}
            <div className="bg-base-200 p-6 rounded-lg">
              <h3 className="text-lg font-semibold text-[#00332f] mb-4 flex items-center gap-2">
                <User className="w-5 h-5" />
                Patient Information
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Phone Number */}
                <div className="form-control w-full">
                  <label className="label">
                    <span className="label-text font-medium flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      Phone Number *
                      {fetchingUser && (
                        <span className="loading loading-spinner loading-xs"></span>
                      )}
                      {userFound && !fetchingUser && (
                        <span className="badge badge-success badge-sm">✓ User Found</span>
                      )}
                    </span>
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      className={`input input-bordered w-full ${errors.phone ? 'input-error' : userFound ? 'input-success' : ''}`}
                      placeholder="Enter 10-digit phone number"
                      maxLength="10"
                      {...register("phone", {
                        required: "Phone number is required",
                        pattern: {
                          value: /^\d{10}$/,
                          message: "Please enter a valid 10-digit phone number"
                        }
                      })}
                    />
                    {fetchingUser && (
                      <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                        <span className="loading loading-spinner loading-sm"></span>
                      </div>
                    )}
                    {userFound && !fetchingUser && (
                      <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                        <span className="text-success">✓</span>
                      </div>
                    )}
                  </div>
                  {errors.phone && (
                    <label className="label">
                      <span className="label-text-alt text-error">{errors.phone.message}</span>
                    </label>
                  )}
                  {userFound && !fetchingUser && (
                    <label className="label">
                      <span className="label-text-alt text-success">
                        ✓ User information loaded automatically
                      </span>
                    </label>
                  )}
                  {watchPhone && /^\d{10}$/.test(watchPhone) && !userFound && !fetchingUser && (
                    <label className="label">
                      <span className="label-text-alt text-info">
                        New user - please fill in the details below
                        {(searchParams.get('name') || searchParams.get('age')) && (
                          <span className="block text-xs mt-1">
                            (Some details pre-filled from URL)
                          </span>
                        )}
                      </span>
                    </label>
                  )}
                </div>

                {/* Alternative Phone Number */}
                <div className="form-control w-full">
                  <label className="label">
                    <span className="label-text font-medium flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      Alternative Phone Number
                    </span>
                  </label>
                  <input
                    type="tel"
                    className={`input input-bordered w-full ${errors.alternativePhone ? 'input-error' : ''}`}
                    placeholder="Enter alternative 10-digit phone number (optional)"
                    maxLength="10"
                    {...register("alternativePhone", {
                      pattern: {
                        value: /^\d{10}$/,
                        message: "Please enter a valid 10-digit phone number"
                      }
                    })}
                  />
                  {errors.alternativePhone && (
                    <label className="label">
                      <span className="label-text-alt text-error">{errors.alternativePhone.message}</span>
                    </label>
                  )}
                </div>

                {/* Name */}
                <div className="form-control w-full">
                  <label className="label">
                    <span className="label-text font-medium">Name *</span>
                  </label>
                  <input
                    type="text"
                    className={`input input-bordered w-full ${errors.name ? 'input-error' : ''}`}
                    placeholder="Enter full name"
                    {...register("name", { required: "Name is required" })}
                  />
                  {errors.name && (
                    <label className="label">
                      <span className="label-text-alt text-error">{errors.name.message}</span>
                    </label>
                  )}
                </div>

                {/* Age */}
                <div className="form-control w-full">
                  <label className="label">
                    <span className="label-text font-medium">Age *</span>
                  </label>
                  <input
                    type="number"
                    className={`input input-bordered w-full ${errors.age ? 'input-error' : ''}`}
                    placeholder="Enter age"
                    {...register("age", {
                      required: "Age is required",
                      min: { value: 0, message: "Age must be a positive number" },
                      max: { value: 120, message: "Age must be less than 120" }
                    })}
                  />
                  {errors.age && (
                    <label className="label">
                      <span className="label-text-alt text-error">{errors.age.message}</span>
                    </label>
                  )}
                </div>

                {/* Gender */}
                <div className="form-control w-full">
                  <label className="label">
                    <span className="label-text font-medium">Gender *</span>
                  </label>
                  <select
                    className={`select select-bordered w-full ${errors.gender ? 'select-error' : ''}`}
                    {...register("gender", { required: "Gender is required" })}
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                  {errors.gender && (
                    <label className="label">
                      <span className="label-text-alt text-error">{errors.gender.message}</span>
                    </label>
                  )}
                </div>

                {/* GPS Address */}
                <div className="form-control w-full md:col-span-2">
                  <label className="label">
                    <span className="label-text font-medium flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      Address *
                    </span>
                  </label>
                  <GPSLocationField
                    value={locationData}
                    onChange={handleLocationChange}
                    error={errors.gpsAddress?.message}
                    placeholder="Search for your location..."
                    className="w-full"
                    required={true}
                  />
                  <input
                    type="hidden"
                    {...register("gpsAddress", { required: "Address is required" })}
                  />
                  {errors.gpsAddress && (
                    <label className="label">
                      <span className="label-text-alt text-error">{errors.gpsAddress.message}</span>
                    </label>
                  )}
                </div>
              </div>
            </div>

            {/* Last Appointment Information */}
            {lastAppointment && (
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg">
                <div
                  className="p-6 cursor-pointer hover:bg-blue-100/50 transition-colors duration-200"
                  onClick={() => setShowLastAppointment(!showLastAppointment)}
                >
                  <h3 className="text-lg font-semibold text-blue-800 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <History className="w-5 h-5" />
                      Last Appointment History
                    </div>
                    <svg
                      className={`w-5 h-5 text-blue-600 transition-transform duration-200 ${showLastAppointment ? 'rotate-180' : ''}`}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </h3>
                  <p className="text-sm text-blue-600 mt-1">
                    Click to {showLastAppointment ? 'hide' : 'view'} your previous appointment details
                  </p>
                </div>

                {showLastAppointment && (
                  <div className="px-6 pb-6 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div className="bg-white p-4 rounded-lg shadow-sm">
                        <div className="flex items-center gap-2 mb-2">
                          <Calendar className="w-4 h-4 text-blue-600" />
                          <span className="text-sm font-medium text-gray-700">Date & Time</span>
                        </div>
                        <p className="text-sm text-gray-900">
                          {new Date(lastAppointment.appointmentDateTime).toLocaleString('en-IN', {
                            dateStyle: 'medium',
                            timeStyle: 'short'
                          })}
                        </p>
                      </div>

                      <div className="bg-white p-4 rounded-lg shadow-sm">
                        <div className="flex items-center gap-2 mb-2">
                          <Stethoscope className="w-4 h-4 text-blue-600" />
                          <span className="text-sm font-medium text-gray-700">Doctor</span>
                        </div>
                        <p className="text-sm text-gray-900">{lastAppointment.doctor}</p>
                        {lastAppointment.specialty !== 'N/A' && (
                          <p className="text-xs text-gray-600">{lastAppointment.specialty}</p>
                        )}
                      </div>

                      <div className="bg-white p-4 rounded-lg shadow-sm">
                        <div className="flex items-center gap-2 mb-2">
                          <Building className="w-4 h-4 text-blue-600" />
                          <span className="text-sm font-medium text-gray-700">Hospital</span>
                        </div>
                        <p className="text-sm text-gray-900">{lastAppointment.hospital}</p>
                        <p className="text-xs text-gray-600">{lastAppointment.branch}</p>
                      </div>

                      <div className="bg-white p-4 rounded-lg shadow-sm">
                        <div className="flex items-center gap-2 mb-2">
                          <FileText className="w-4 h-4 text-blue-600" />
                          <span className="text-sm font-medium text-gray-700">Reason</span>
                        </div>
                        <p className="text-sm text-gray-900">{lastAppointment.reason}</p>
                      </div>

                      <div className="bg-white p-4 rounded-lg shadow-sm">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-sm font-medium text-gray-700">Status</span>
                        </div>
                        <span className={`inline-flex px-3 py-1 text-xs font-medium rounded-full ${lastAppointment.status === 'completed'
                          ? 'bg-green-100 text-green-800'
                          : lastAppointment.status === 'cancelled'
                            ? 'bg-red-100 text-red-800'
                            : lastAppointment.status === 'scheduled'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                          {lastAppointment.status.charAt(0).toUpperCase() + lastAppointment.status.slice(1)}
                        </span>
                      </div>

                      {lastAppointment.notes && (
                        <div className="bg-white p-4 rounded-lg shadow-sm md:col-span-2 lg:col-span-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-sm font-medium text-gray-700">Notes</span>
                          </div>
                          <p className="text-sm text-gray-900">{lastAppointment.notes}</p>
                        </div>
                      )}
                    </div>

                    <div className="mt-4 p-3 bg-blue-100 rounded-lg">
                      <p className="text-sm text-blue-800">
                        💡 <strong>Quick Tip:</strong> You can use the same doctor or choose a different one for your new appointment.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Appointment Information */}
            <div className="bg-base-200 p-6 rounded-lg">
              <div className='flex gap-4'>
                <h3 className={`text-lg font-semibold ${activeTab === 'appointment' ? 'text-[#00332f] ' : 'text-gray-400'} mb-4 flex items-center gap-2 cursor-pointer`}
                  onClick={() => setActiveTab('appointment')}
                >
                  <Building className="w-5 h-5" />
                  Appointment Details
                </h3>

                <h3 className={`text-lg font-semibold ${activeTab === 'hospital' ? 'text-[#00332f] ' : 'text-gray-400'}  mb-4 flex items-center gap-2 cursor-pointer`}
                  onClick={() => setActiveTab('hospital')}
                >
                  <Building className="w-5 h-5" />
                  Hospital
                </h3>
              </div>

              {
                activeTab === 'appointment' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Specialty */}
                    <div className="form-control w-full">
                      <label className="label">
                        <span className="label-text font-medium flex items-center gap-2">
                          <Award className="w-4 h-4" />
                          Specialty *
                        </span>
                      </label>
                      <select
                        className={`select select-bordered w-full ${errors.specialty ? 'select-error' : ''}`}
                        {...register("specialty", { required: "Specialty is required" })}
                      >
                        <option value="">Select Specialty</option>
                        {specialties.map((specialty) => (
                          <option key={specialty._id} value={specialty._id}>
                            {specialty.name}
                          </option>
                        ))}
                      </select>
                      {errors.specialty && (
                        <label className="label">
                          <span className="label-text-alt text-error">{errors.specialty.message}</span>
                        </label>
                      )}
                    </div>

                    {/* Branch */}
                    <div className="form-control w-full">
                      <label className="label">
                        <span className="label-text font-medium">Branch *</span>
                      </label>
                      <select
                        className={`select select-bordered w-full ${errors.branch ? 'select-error' : ''}`}
                        {...register("branch", { required: "Branch is required" })}
                      >
                        <option value="">Select Branch</option>
                        {branches.map((branch) => (
                          <option key={branch._id} value={branch._id}>
                            {branch.name} - {branch.hospital?.name}
                          </option>
                        ))}
                      </select>
                      {errors.branch && (
                        <label className="label">
                          <span className="label-text-alt text-error">{errors.branch.message}</span>
                        </label>
                      )}
                    </div>

                    {/* Doctor */}
                    <div className="form-control w-full">
                      <label className="label">
                        <span className="label-text font-medium flex items-center gap-2">
                          <Stethoscope className="w-4 h-4" />
                          Doctor *
                          {watchSpecialty && (
                            <span className="badge badge-info badge-sm">
                              Filtered by {specialties.find(s => s._id === watchSpecialty)?.name}
                            </span>
                          )}
                        </span>
                      </label>
                      <select
                        className={`select select-bordered w-full ${errors.doctor ? 'select-error' : ''}`}
                        {...register("doctor", { required: "Doctor is required" })}
                        disabled={!watchBranch || !watchSpecialty}
                      >
                        <option value="">
                          {!watchSpecialty ? 'Select Specialty First' : !watchBranch ? 'Select Branch First' : 'Select Doctor'}
                        </option>
                        {doctors.map((doctor) => (
                          <option key={doctor._id} value={doctor._id}>
                            {doctor.name} {doctor.specialty ? `- ${doctor.specialty.name}` : ''}
                          </option>
                        ))}
                      </select>
                      {watchBranch && watchSpecialty && doctors.length === 0 && (
                        <label className="label">
                          <span className="label-text-alt text-warning">
                            No doctors found for selected specialty in this branch
                          </span>
                        </label>
                      )}
                      {errors.doctor && (
                        <label className="label">
                          <span className="label-text-alt text-error">{errors.doctor.message}</span>
                        </label>
                      )}
                    </div>

                    {/* Appointment Date */}
                    <div className="form-control w-full">
                      <label className="label">
                        <span className="label-text font-medium flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          Appointment Date *
                        </span>
                      </label>
                      <input
                        type="date"
                        className={`input input-bordered w-full ${errors.appointmentDateTime ? 'input-error' : ''}`}
                        {...register("appointmentDateTime", { required: "Appointment date is required" })}
                        min={new Date().toISOString().split('T')[0]}
                      />
                      {errors.appointmentDateTime && (
                        <label className="label">
                          <span className="label-text-alt text-error">{errors.appointmentDateTime.message}</span>
                        </label>
                      )}
                    </div>

                    {/* Hidden time field */}
                    <input type="hidden" {...register("appointmentTime", { required: "Please select a time slot" })} />
                  </div>
                )
              }

              {
                activeTab === 'hospital' && (
                  <>
                    <div className='flex gap-4'>
                      {/* Prefer Hospital */}
                      <div className="form-control w-full">
                        <label className="label">
                          <span className="label-text font-medium">Prefer Hospital *</span>
                        </label>
                        <input
                          type="text"
                          className={`input input-bordered w-full ${errors.name ? 'input-error' : ''}`}
                          placeholder="Enter full prefer hospital"
                          {...register("preferHospital", { required: "Prefer Hospital is required" })}
                        />
                        {errors.preferHospital && (
                          <label className="label">
                            <span className="label-text-alt text-error">{errors.preferHospital.message}</span>
                          </label>
                        )}
                      </div>

                      {/* Prefre Doctor */}
                      <div className="form-control w-full">
                        <label className="label">
                          <span className="label-text font-medium">Prefer Doctor *</span>
                        </label>
                        <input
                          type="text"
                          className={`input input-bordered w-full ${errors.name ? 'input-error' : ''}`}
                          placeholder="Enter full prefer doctor"
                          {...register("preferDoctor", { required: "Prefer Doctor is required" })}
                        />
                        {errors.preferDoctor && (
                          <label className="label">
                            <span className="label-text-alt text-error">{errors.preferDoctor.message}</span>
                          </label>
                        )}
                      </div>

                    </div>

                    <div className='flex gap-4'>
                      {/* Appointment Date */}
                      <div className="form-control w-full">
                        <label className="label">
                          <span className="label-text font-medium">Appointment Date *</span>
                        </label>
                        <input
                          type="date"
                          className={`input input-bordered w-full ${errors.appointmentDateTime ? 'input-error' : ''}`}
                          {...register("appointmentDateTime", { required: "Appointment date is required" })}
                        />
                        {errors.appointmentDateTime && (
                          <label className="label">
                            <span className="label-text-alt text-error">{errors.appointmentDateTime.message}</span>
                          </label>
                        )}
                      </div>

                      {/* Appointment Time */}
                      <div className="form-control w-full">
                        <label className="label">
                          <span className="label-text font-medium">Appointment Time *</span>
                        </label>
                        <input
                          type="time"
                          className={`input input-bordered w-full ${errors.appointmentTime ? 'input-error' : ''}`}
                          {...register("appointmentTime", { required: "Appointment time is required" })}
                        />
                        {errors.appointmentTime && (
                          <label className="label">
                            <span className="label-text-alt text-error">{errors.appointmentTime.message}</span>
                          </label>
                        )}
                      </div>
                    </div>

                  </>
                )

              }



            </div>

            {/* Time Slots */}
            {watchDoctor && (
              <div className="bg-base-200 p-6 rounded-lg">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-[#00332f] flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    Available Time Slots
                  </h3>
                  {!watchAppointmentDate && (
                    <div className="text-sm text-orange-600 bg-orange-50 px-3 py-1 rounded border border-orange-200">
                      Select a date to view available slots
                    </div>
                  )}
                </div>

                {loadingSlots ? (
                  <div className="flex justify-center items-center py-8">
                    <span className="loading loading-spinner loading-md text-[#00332f]"></span>
                    <span className="ml-2 text-gray-600">Loading available slots...</span>
                  </div>
                ) : !hasSlots ? (
                  <div className="text-center py-8 text-gray-500">
                    No available time slots found for this doctor.
                  </div>
                ) : (
                  <div className="space-y-6">
                    {Object.entries(groupedSlots).map(([category, slots]) => {
                      if (slots.length === 0) return null;

                      return (
                        <div key={category} className="space-y-3">
                          <h4 className="font-medium text-gray-700 capitalize flex items-center gap-2">
                            {category === 'morning' && '🌅'}
                            {category === 'afternoon' && '☀️'}
                            {category === 'evening' && '🌆'}
                            {category === 'night' && '🌙'}
                            {category} ({slots.length} slots)
                          </h4>
                          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                            {slots.map((slot) => {
                              const isSelected = selectedTimeSlot === slot.time;
                              const isBooked = isSlotBooked(slot.time);
                              const canSelect = canSelectSlot(slot.time);

                              return (
                                <button
                                  key={slot.time}
                                  type="button"
                                  onClick={() => handleTimeSlotClick(slot)}
                                  disabled={isBooked || !watchAppointmentDate}
                                  className={`
                                    px-3 py-2 text-sm font-medium border rounded-lg transition-all duration-200
                                    ${isSelected
                                      ? getSelectedCategoryColor(category)
                                      : isBooked || !watchAppointmentDate
                                        ? getDisabledSlotColor(category) + ' cursor-not-allowed'
                                        : getCategoryColor(category) + ' hover:shadow-md hover:scale-105 cursor-pointer'
                                    }
                                  `}
                                  title={isBooked ? 'This slot is already booked' : !watchAppointmentDate ? 'Select a date first' : `Select ${slot.time}`}
                                >
                                  {slot.time}
                                  {isBooked && <span className="block text-xs">Booked</span>}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {errors.appointmentTime && (
                  <div className="mt-3 text-error text-sm">
                    {errors.appointmentTime.message}
                  </div>
                )}
              </div>
            )}

            {/* Additional Information */}
            <div className="bg-base-200 p-6 rounded-lg">
              <h3 className="text-lg font-semibold text-[#00332f] mb-4">Additional Information</h3>

              <div className="space-y-4">
                {/* Reason */}
                <div className="form-control w-full">
                  <label className="label">
                    <span className="label-text font-medium">Reason for Visit *</span>
                  </label>
                  <input
                    type="text"
                    className={`input input-bordered w-full ${errors.reason ? 'input-error' : ''}`}
                    placeholder="Brief description of your medical concern"
                    {...register("reason", { required: "Reason is required" })}
                  />
                  {errors.reason && (
                    <label className="label">
                      <span className="label-text-alt text-error">{errors.reason.message}</span>
                    </label>
                  )}
                </div>

                {/* Notes */}
                <div className="form-control w-full">
                  <label className="label">
                    <span className="label-text font-medium">Additional Notes</span>
                  </label>
                  <textarea
                    className="textarea textarea-bordered w-full h-24"
                    placeholder="Any additional information or special requirements..."
                    {...register("notes")}
                  ></textarea>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end gap-4 pt-6">
              <button
                type="button"
                onClick={() => navigate(-1)}
                className="btn btn-outline"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn bg-[#00332f] hover:bg-[#00332f]/90 text-white border-none px-8"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="loading loading-spinner loading-sm"></span>
                    Creating Appointment...
                  </>
                ) : (
                  'Book Appointment'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default NewAppointmentForm;
