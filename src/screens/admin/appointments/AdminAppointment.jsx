import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router';
import { useForm } from 'react-hook-form';
import { format } from 'date-fns';
import { ArrowLeft } from 'lucide-react';
import axios from 'axios';

const AdminAppointment = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);

  const { register, handleSubmit, formState: { errors }, reset, watch, setValue } = useForm({
    defaultValues: {
      patientName: '',
      patientGender: '',
      patientAge: '',
      phone: '',
      patientLocation: '',
      hospital: '',
      branch: '',
      doctor: '',
      appointmentDateTime: '',
      appointmentTime: '',
      reason: '',
      notes: '',
      status: 'processing'
    }
  });

  const watchHospital = watch('hospital');
  const watchBranch = watch('branch');
  const watchDoctor = watch('doctor');
  const watchAppointmentDate = watch('appointmentDateTime');
  const watchPatientName = watch('patientName');

  const [hospitals, setHospitals] = useState([]);
  const [branches, setBranches] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(true);
  const [apiError, setApiError] = useState('');

  // Doctor availability states
  const [doctorAvailability, setDoctorAvailability] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState('');
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [bookedAppointments, setBookedAppointments] = useState([]);
  const [currentAppointmentTime, setCurrentAppointmentTime] = useState('');
  const [loadingBookedSlots, setLoadingBookedSlots] = useState(false);
  const [patientExistingAppointments, setPatientExistingAppointments] = useState([]);

  const statusOptions = [
    { value: 'scheduled', label: 'Scheduled' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' },
    { value: 'no-show', label: 'No Show' },
    { value: 'processing', label: 'Processing' }
  ];

  // Fetch hospitals and patients
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const [hospitalsResponse, patientsResponse] = await Promise.all([
          axios.get(import.meta.env.VITE_ADMIN_API_URL + '/hospitals', {
            headers: { Authorization: `Bearer ${token}` }
          }),
          axios.get(import.meta.env.VITE_ADMIN_API_URL + '/patients?sort=name:1', {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);

        if (hospitalsResponse.data.success) {
          setHospitals(hospitalsResponse.data.data.docs || []);
        }

        if (patientsResponse.data.success) {
          setPatients(patientsResponse.data.data.docs || []);
        }

        setFetchingData(false);
      } catch (error) {
        console.error('Error fetching data:', error);
        setApiError('Failed to load required data. Please try again.');
        setFetchingData(false);
      }
    };

    fetchData();
  }, []);

  // Check if patient already has appointment on selected date
  useEffect(() => {
    const checkPatientAppointments = async () => {
      if (!watchPatientName || !watchAppointmentDate || isEditMode) {
        setPatientExistingAppointments([]);
        return;
      }

      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(
          `${import.meta.env.VITE_ADMIN_API_URL}/appointments?patient=${watchPatientName}&date=${watchAppointmentDate}&sort=appointmentDateTime:-1,createdAt:-1`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (response.data.success) {
          const appointments = response.data.data.docs || [];
          setPatientExistingAppointments(appointments);

          if (appointments.length > 0) {
            setApiError('This patient already has an appointment on the selected date. Please choose a different date or patient.');
          } else {
            setApiError('');
          }
        }
      } catch (error) {
        console.error('Error checking patient appointments:', error);
        setPatientExistingAppointments([]);
      }
    };

    checkPatientAppointments();
  }, [watchPatientName, watchAppointmentDate, isEditMode]);

  // Fetch branches when hospital changes
  useEffect(() => {
    const fetchBranchesAndDoctors = async () => {
      try {
        const token = localStorage.getItem("token");

        // Fetch Branches
        if (watchHospital) {
          const branchRes = await axios.get(
            `${import.meta.env.VITE_ADMIN_API_URL}/branches?hospital=${watchHospital}&sort=name:1`,
            { headers: { Authorization: `Bearer ${token}` } }
          );

          if (branchRes.data.success) {
            setBranches(branchRes.data.data.docs || []);
          }
        } else {
          setBranches([]);
          setDoctors([]);
          setDoctorAvailability(null);
          setAvailableSlots([]);
          setBookedAppointments([]);
        }

        // Fetch Doctors
        if (watchBranch) {
          const doctorRes = await axios.get(
            `${import.meta.env.VITE_ADMIN_API_URL}/doctors?branch=${watchBranch}&sort=name:1`,
            { headers: { Authorization: `Bearer ${token}` } }
          );

          if (doctorRes.data.success) {
            setDoctors(doctorRes.data.data.docs || []);
          }
        } else {
          setDoctors([]);
          setDoctorAvailability(null);
          setAvailableSlots([]);
          setBookedAppointments([]);
        }
      } catch (err) {
        console.error("Error fetching branches/doctors:", err);
        setBranches([]);
        setDoctors([]);
        setDoctorAvailability(null);
        setAvailableSlots([]);
        setBookedAppointments([]);
      }
    };

    fetchBranchesAndDoctors();
  }, [watchHospital, watchBranch]);

  // Fetch doctor availability and slots when doctor is selected
  useEffect(() => {
    const fetchDoctorAvailability = async () => {
      if (!watchDoctor) {
        setDoctorAvailability(null);
        setAvailableSlots([]);
        setBookedAppointments([]);
        return;
      }

      try {
        setLoadingSlots(true);
        const token = localStorage.getItem('token');
        const response = await axios.get(
          `${import.meta.env.VITE_ADMIN_API_URL}/doctors/${watchDoctor}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (response.data.success) {
          const doctorData = response.data.data;
          setDoctorAvailability(doctorData);

          if (doctorData.availableTimeSlots && doctorData.availableTimeSlots.length > 0) {
            const processedSlots = doctorData.availableTimeSlots.map(slot => {
              const formatTimeForDisplay = (time24) => {
                const [hours, minutes] = time24.split(':').map(Number);
                const period = hours >= 12 ? 'PM' : 'AM';
                const hours12 = hours % 12 || 12;
                return `${hours12}:${minutes.toString().padStart(2, '0')} ${period}`;
              };

              return {
                from: slot.from,
                to: slot.to,
                category: slot.category,
                displayTime: `${formatTimeForDisplay(slot.from)} - ${formatTimeForDisplay(slot.to)}`,
                time: slot.from,
                slotId: `${slot.from}-${slot.to}`
              };
            });
            setAvailableSlots(processedSlots);
          } else {
            setAvailableSlots([]);
          }
        }
        setLoadingSlots(false);
      } catch (error) {
        console.error('Error fetching doctor availability:', error);
        setDoctorAvailability(null);
        setAvailableSlots([]);
        setLoadingSlots(false);
      }
    };

    fetchDoctorAvailability();
  }, [watchDoctor]);

  // Fetch existing appointments for the selected date and doctor
  useEffect(() => {
    const fetchBookedAppointments = async () => {
      if (!watchAppointmentDate || !watchDoctor) {
        setBookedAppointments([]);
        return;
      }

      try {
        setLoadingBookedSlots(true);
        const token = localStorage.getItem('token');
        const response = await axios.get(
          `${import.meta.env.VITE_ADMIN_API_URL}/appointments?doctor=${watchDoctor}&date=${watchAppointmentDate}&status=scheduled,completed,processing&sort=appointmentDateTime:-1,createdAt:-1`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        if (response.data.success) {
          const appointments = response.data.data.docs || [];
          setBookedAppointments(appointments);
        }
        setLoadingBookedSlots(false);
      } catch (error) {
        console.error('Error fetching booked appointments:', error);
        setBookedAppointments([]);
        setLoadingBookedSlots(false);
      }
    };

    fetchBookedAppointments();
  }, [watchAppointmentDate, watchDoctor, id]);

  // Helper function to check if a slot is booked
  const isSlotBooked = (time) => {
    return bookedAppointments.some(apt => {
      const aptTime = new Date(apt.appointmentDateTime);
      return format(aptTime, 'HH:mm') === time;
    });
  };

  // Get booked slots for the current doctor and date
  const bookedSlots = bookedAppointments.map(apt => {
    const aptTime = new Date(apt.appointmentDateTime);
    return {
      time: format(aptTime, 'HH:mm'),
      patientName: apt.patient?.name,
      appointmentId: apt._id
    };
  });

  // Determine slot status based on three cases
  const getSlotStatus = (time) => {
    const booked = bookedSlots?.find(s => s.time === time);

    if (booked) {
      return 'booked';
    }

    if (selectedTimeSlot && availableSlots.find(s => s.slotId === selectedTimeSlot)?.time === time) {
      return 'selected';
    }

    if (isEditMode && currentAppointmentTime === time) {
      return 'current';
    }

    return 'free';
  };

  // Get appointment details for a booked slot
  const getAppointmentDetails = (time) => {
    return bookedAppointments.find(apt => {
      const aptTime = new Date(apt.appointmentDateTime);
      return format(aptTime, 'HH:mm') === time;
    });
  };

  // Handle time slot selection
  const handleTimeSlotClick = (slot) => {
    if (!watchAppointmentDate) {
      setApiError('Please select an appointment date first');
      return;
    }

    // Check if slot is already booked
    const slotStatus = getSlotStatus(slot.time);

    if (slotStatus === 'booked') {
      const appointmentInfo = getAppointmentDetails(slot.time);
      setApiError(`This time slot is already booked by ${appointmentInfo?.patient?.name || 'another patient'}. Please select another time.`);
      return;
    }

    // Allow selection only for free slots or current appointment slots
    if (slotStatus === 'free' || (slotStatus === 'current' && isEditMode)) {
      setSelectedTimeSlot(slot.slotId);
      setValue('appointmentTime', slot.time);
      setApiError('');
    }
  };

  // Check if slot can be selected
  const canSelectSlot = (time) => {
    const status = getSlotStatus(time);
    if (!watchAppointmentDate) return false;

    if (isEditMode) {
      return status === 'free' || status === 'current';
    } else {
      return status === 'free';
    }
  };

  // Get category color
  const getCategoryColor = (category) => {
    switch (category) {
      case 'morning': return 'bg-yellow-50 border-yellow-200 hover:bg-yellow-100 text-yellow-800';
      case 'afternoon': return 'bg-orange-50 border-orange-200 hover:bg-orange-100 text-orange-800';
      case 'evening': return 'bg-purple-50 border-purple-200 hover:bg-purple-100 text-purple-800';
      case 'night': return 'bg-indigo-50 border-indigo-200 hover:bg-indigo-100 text-indigo-800';
      default: return 'bg-gray-50 border-gray-200 hover:bg-gray-100 text-gray-800';
    }
  };

  // Get selected category color
  const getSelectedCategoryColor = (category) => {
    switch (category) {
      case 'morning': return 'bg-yellow-200 border-yellow-500 text-yellow-900 transform scale-105 shadow-md';
      case 'afternoon': return 'bg-orange-200 border-orange-500 text-orange-900 transform scale-105 shadow-md';
      case 'evening': return 'bg-purple-200 border-purple-500 text-purple-900 transform scale-105 shadow-md';
      case 'night': return 'bg-indigo-200 border-indigo-500 text-indigo-900 transform scale-105 shadow-md';
      default: return 'bg-gray-200 border-gray-500 text-gray-900 transform scale-105 shadow-md';
    }
  };

  // Get current appointment slot color
  const getCurrentAppointmentColor = (category) => {
    switch (category) {
      case 'morning': return 'bg-blue-50 border-blue-300 hover:bg-blue-100 text-blue-800';
      case 'afternoon': return 'bg-blue-50 border-blue-300 hover:bg-blue-100 text-blue-800';
      case 'evening': return 'bg-blue-50 border-blue-300 hover:bg-blue-100 text-blue-800';
      case 'night': return 'bg-blue-50 border-blue-300 hover:bg-blue-100 text-blue-800';
      default: return 'bg-blue-50 border-blue-300 hover:bg-blue-100 text-blue-800';
    }
  };

  // Get booked slot color - RED and DISABLED
  const getBookedSlotColor = (category) => {
    switch (category) {
      case 'morning': return 'bg-red-100 border-red-300 text-red-600 cursor-not-allowed opacity-80';
      case 'afternoon': return 'bg-red-100 border-red-300 text-red-600 cursor-not-allowed opacity-80';
      case 'evening': return 'bg-red-100 border-red-300 text-red-600 cursor-not-allowed opacity-80';
      case 'night': return 'bg-red-100 border-red-300 text-red-600 cursor-not-allowed opacity-80';
      default: return 'bg-red-100 border-red-300 text-red-600 cursor-not-allowed opacity-80';
    }
  };

  // Get no-date selected color
  const getNoDateColor = (category) => {
    switch (category) {
      case 'morning': return 'bg-yellow-50 border-yellow-200 text-yellow-600 cursor-not-allowed opacity-80';
      case 'afternoon': return 'bg-orange-50 border-orange-200 text-orange-600 cursor-not-allowed opacity-80';
      case 'evening': return 'bg-purple-50 border-purple-200 text-purple-600 cursor-not-allowed opacity-80';
      case 'night': return 'bg-indigo-50 border-indigo-200 text-indigo-600 cursor-not-allowed opacity-80';
      default: return 'bg-gray-50 border-gray-200 text-gray-600 cursor-not-allowed opacity-80';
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
      if (grouped[slot.category]) {
        grouped[slot.category].push(slot);
      }
    });

    return grouped;
  };

  // Fetch appointment data if in edit mode
  useEffect(() => {
    const fetchAppointment = async () => {
      if (!isEditMode) {
        setFetchingData(false);
        return;
      }

      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`${import.meta.env.VITE_ADMIN_API_URL}/appointments/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (!response.data.success) throw new Error('Failed to fetch appointment');

        const appointment = response.data.data;

        let formattedDateTime = '';
        let appointmentTime = '';
        if (appointment.appointmentDateTime) {
          const appointmentDate = new Date(appointment.appointmentDateTime);
          formattedDateTime = format(appointmentDate, "yyyy-MM-dd");
          appointmentTime = format(appointmentDate, "HH:mm");
          setCurrentAppointmentTime(appointmentTime);

          const existingSlot = availableSlots.find(slot => slot.time === appointmentTime);
          if (existingSlot) {
            setSelectedTimeSlot(existingSlot.slotId);
          }
        }

        reset({
          patientName: appointment.patient?._id || '',
          patientGender: appointment.patient?.gender || '',
          patientAge: appointment.patient?.age || '',
          phone: appointment.patient?.phone || '',
          patientLocation: appointment.patient?.location || '',
          hospital: appointment.hospital?._id || '',
          branch: appointment.branch?._id || '',
          doctor: appointment.doctor?._id || '',
          appointmentDateTime: formattedDateTime,
          appointmentTime: appointmentTime,
          reason: appointment.reason || '',
          notes: appointment.notes || '',
          status: appointment.status || 'scheduled'
        });

        setFetchingData(false);
      } catch (error) {
        console.error('Error fetching appointment:', error);
        setApiError('Failed to load appointment data. Please try again.');
        setFetchingData(false);
      }
    };

    if (isEditMode) {
      fetchAppointment();
    }
  }, [id, isEditMode, reset, availableSlots]);

  const onSubmit = async (data) => {
    setLoading(true);
    setApiError('');

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        alert("Unauthorized! Token not found.");
        setLoading(false);
        return;
      }

      // Frontend validation
      if (!data.appointmentTime) {
        setApiError("Please select appointment time");
        setLoading(false);
        return;
      }

      if (!data.appointmentDateTime) {
        setApiError("Please select appointment date");
        setLoading(false);
        return;
      }

      // Final check for slot availability
      const slotStatus = getSlotStatus(data.appointmentTime);
      if (slotStatus === 'booked') {
        const appointmentInfo = getAppointmentDetails(data.appointmentTime);
        setApiError(`This time slot is already booked by ${appointmentInfo?.patient?.name || 'another patient'}. Please select another time.`);
        setLoading(false);
        return;
      }

      // Combine date + time for backend
      const combinedDateTime = new Date(data.appointmentDateTime);
      const [h, m] = data.appointmentTime.split(":");
      combinedDateTime.setHours(parseInt(h), parseInt(m), 0, 0);

      const payload = {
        ...data,
        appointmentDateTime: combinedDateTime.toISOString(),
      };

      // API call
      const url = isEditMode
        ? `${import.meta.env.VITE_ADMIN_API_URL}/appointments/${id}`
        : `${import.meta.env.VITE_ADMIN_API_URL}/appointments`;

      const method = isEditMode ? 'put' : 'post';

      const response = await axios[method](url, payload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // On success
      if (response.data.success) {
        alert(response.data.message || `Appointment ${isEditMode ? 'updated' : 'created'} successfully!`);
        if (!isEditMode) {
          reset();
          setSelectedTimeSlot('');
          setPatientExistingAppointments([]);
        }
        navigate('/admin/appointments');
      } else {
        setApiError(response.data.message || `Failed to ${isEditMode ? 'update' : 'create'} appointment`);
      }
    } catch (error) {
      console.log("Submit Error:", error);

      // Handle backend errors properly
      if (error.response && error.response.data) {
        const backendError = error.response.data;

        // Handle duplicate time slot error from backend
        if (backendError.code === 11000 || backendError.message.includes('already booked') || backendError.message.includes('already has an appointment')) {
          setApiError(backendError.message);

          // Refresh the booked appointments to update the UI
          if (watchDoctor && watchAppointmentDate) {
            try {
              const token = localStorage.getItem('token');
              const response = await axios.get(
                `${import.meta.env.VITE_ADMIN_API_URL}/appointments?doctor=${watchDoctor}&date=${watchAppointmentDate}&status=scheduled,completed,processing&sort=appointmentDateTime:-1,createdAt:-1`,
                { headers: { Authorization: `Bearer ${token}` } }
              );
              if (response.data.success) {
                setBookedAppointments(response.data.data.docs || []);
              }
            } catch (fetchError) {
              console.error('Error fetching booked appointments:', fetchError);
            }
          }
        } else {
          setApiError(backendError.message || "Server error occurred");
        }
      } else if (error.message) {
        setApiError(error.message || "Something went wrong");
      } else {
        setApiError("Network error occurred. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  if (fetchingData) {
    return (
      <div className="flex justify-center items-center mt-20">
        <span className="loading loading-spinner loading-lg text-[#00332f]"></span>
      </div>
    );
  }

  const groupedSlots = groupSlotsByCategory();
  const hasSlots = availableSlots.length > 0;

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-12 w-full max-w-8xl mx-auto">
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <div className="flex justify-between items-center mb-4">
            <h2 className="card-title text-2xl font-bold text-[#00332f]">
              {isEditMode ? 'Edit Appointment' : 'New Appointment'}
            </h2>
            <Link to="/admin/appointments" className="btn btn-ghost">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Appointments
            </Link>
          </div>

          {apiError && (
            <div className="alert alert-error mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{apiError}</span>
            </div>
          )}

          {/* Show warning if patient has existing appointments */}
          {patientExistingAppointments.length > 0 && !isEditMode && (
            <div className="alert alert-warning mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.35 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <span>
                This patient already has {patientExistingAppointments.length} appointment(s) on {watchAppointmentDate}.
                Please select a different date or patient.
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Patient Name */}
              <div className="form-control w-full">
                <label className="label">
                  <span className="label-text">Patient Name</span>
                </label>
                <select
                  className={`select select-bordered w-full ${errors.patientName ? 'select-error' : ''}`}
                  {...register("patientName", { required: "Patient name is required" })}
                >
                  <option value="">Select Patients</option>
                  {patients.map((patient) => (
                    <option key={patient._id} value={patient._id}>
                      {patient.name}
                    </option>
                  ))}
                </select>
                {errors.patientName && (
                  <label className="label">
                    <span className="label-text-alt text-error">{errors.patientName.message}</span>
                  </label>
                )}
              </div>

              {/* Patient Gender */}
              <div className="form-control w-full">
                <label className="label">
                  <span className="label-text">Patient Gender</span>
                </label>
                <select
                  className={`select select-bordered w-full ${errors.patientGender ? 'select-error' : ''}`}
                  {...register("patientGender", { required: "Patient gender is required" })}
                >
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
                {errors.patientGender && (
                  <label className="label">
                    <span className="label-text-alt text-error">{errors.patientGender.message}</span>
                  </label>
                )}
              </div>

              {/* Patient Age */}
              <div className="form-control w-full">
                <label className="label">
                  <span className="label-text">Patient Age</span>
                </label>
                <input
                  type="number"
                  className={`input input-bordered w-full ${errors.patientAge ? 'input-error' : ''}`}
                  {...register("patientAge", {
                    required: "Patient age is required",
                    min: { value: 0, message: "Age must be a positive number" },
                    max: { value: 120, message: "Age must be less than 120" }
                  })}
                />
                {errors.patientAge && (
                  <label className="label">
                    <span className="label-text-alt text-error">{errors.patientAge.message}</span>
                  </label>
                )}
              </div>

              {/* Patient Phone */}
              <div className="form-control w-full">
                <label className="label">
                  <span className="label-text">Patient Phone Number</span>
                </label>
                <input
                  type="tel"
                  className={`input input-bordered w-full ${errors.phone ? 'input-error' : ''}`}
                  {...register("phone", {
                    required: "Phone number is required",
                    pattern: {
                      value: /^[0-9+\-\s()]*$/,
                      message: "Please enter a valid phone number"
                    }
                  })}
                />
                {errors.phone && (
                  <label className="label">
                    <span className="label-text-alt text-error">{errors.phone.message}</span>
                  </label>
                )}
              </div>

              {/* Patient Location */}
              <div className="form-control w-full">
                <label className="label">
                  <span className="label-text">Patient Location</span>
                </label>
                <input
                  type="text"
                  className={`input input-bordered w-full ${errors.patientLocation ? 'input-error' : ''}`}
                  {...register("patientLocation", {
                    required: "Patient location is required"
                  })}
                />
                {errors.patientLocation && (
                  <label className="label">
                    <span className="label-text-alt text-error">{errors.patientLocation.message}</span>
                  </label>
                )}
              </div>

              {/* Hospital */}
              <div className="form-control w-full">
                <label className="label">
                  <span className="label-text">Hospital</span>
                </label>
                <select
                  className={`select select-bordered w-full ${errors.hospital ? 'select-error' : ''}`}
                  {...register("hospital", { required: "Hospital is required" })}
                >
                  <option value="">Select Hospital</option>
                  {hospitals.map((hospital) => (
                    <option key={hospital._id} value={hospital._id}>
                      {hospital.name}
                    </option>
                  ))}
                </select>
                {errors.hospital && (
                  <label className="label">
                    <span className="label-text-alt text-error">{errors.hospital.message}</span>
                  </label>
                )}
              </div>

              {/* Branch */}
              <div className="form-control w-full">
                <label className="label">
                  <span className="label-text">Branch</span>
                </label>
                <select
                  className={`select select-bordered w-full ${errors.branch ? 'select-error' : ''}`}
                  {...register("branch", { required: "Branch is required" })}
                  disabled={!watchHospital}
                >
                  <option value="">
                    {!watchHospital ? 'Select Hospital First' : 'Select Branch'}
                  </option>
                  {branches.map((branch) => (
                    <option key={branch._id} value={branch._id}>
                      {branch.name}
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
                  <span className="label-text">Doctor</span>
                </label>
                <select
                  className={`select select-bordered w-full ${errors.doctor ? 'select-error' : ''}`}
                  {...register("doctor", { required: "Doctor is required" })}
                  disabled={!watchBranch}
                >
                  <option value="">
                    {!watchHospital ? 'Select Hospital First' : !watchBranch ? 'Select Branch First' : 'Select Doctor'}
                  </option>
                  {doctors.map((doctor) => (
                    <option key={doctor._id} value={doctor._id}>
                      {doctor.name} {doctor.specialty ? `- ${doctor.specialty.name}` : ''}
                    </option>
                  ))}
                </select>
                {errors.doctor && (
                  <label className="label">
                    <span className="label-text-alt text-error">{errors.doctor.message}</span>
                  </label>
                )}
              </div>

              {/* Status */}
              <div className="form-control w-full">
                <label className="label">
                  <span className="label-text font-medium">Status</span>
                </label>
                <select
                  className={`select select-bordered w-full focus:border-[#00332f] focus:ring focus:ring-[#00332f] focus:ring-opacity-50 ${errors.status ? 'select-error' : ''}`}
                  {...register("status", { required: "Status is required" })}
                >
                  {statusOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                {errors.status && (
                  <label className="label">
                    <span className="label-text-alt text-error">{errors.status.message}</span>
                  </label>
                )}
              </div>

              {/* Appointment Date */}
              <div className="form-control w-full">
                <label className="label">
                  <span className="label-text font-medium">Appointment Date</span>
                </label>
                <input
                  type="date"
                  className={`input input-bordered w-full focus:border-[#00332f] focus:ring focus:ring-[#00332f] focus:ring-opacity-50 ${errors.appointmentDateTime ? 'input-error' : ''}`}
                  {...register("appointmentDateTime", { required: "Appointment date is required" })}
                  min={new Date().toISOString().split('T')[0]}
                />
                {errors.appointmentDateTime && (
                  <label className="label">
                    <span className="label-text-alt text-error">{errors.appointmentDateTime.message}</span>
                  </label>
                )}
              </div>

              {/* Hidden time input for form submission */}
              <input
                type="hidden"
                {...register("appointmentTime", {
                  required: "Please select a time slot",
                })}
              />
            </div>

            {/* Available Time Slots Section */}
            {/* {watchDoctor && (
              <div className="border rounded-lg p-4 bg-base-100">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-medium text-gray-900">
                    Available Time Slots for Dr. {doctors.find(d => d._id === watchDoctor)?.name}
                  </h3>
                  <div className="flex items-center gap-2">
                    {loadingBookedSlots && (
                      <div className="text-sm text-blue-600 bg-blue-50 px-3 py-1 rounded border border-blue-200">
                        <span className="loading loading-spinner loading-xs mr-1"></span>
                        Checking availability...
                      </div>
                    )}
                    {!watchAppointmentDate && (
                      <div className="text-sm text-orange-600 bg-orange-50 px-3 py-1 rounded border border-orange-200">
                        Select a date to book slots
                      </div>
                    )}
                  </div>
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
                        <div key={category} className="border rounded-lg p-4">
                          <h4 className="text-md font-medium text-gray-700 mb-3 capitalize">
                            {category} Slots ({slots.length})
                          </h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                            {slots.map((slot) => {
                              const slotStatus = getSlotStatus(slot.time);
                              const isSelected = selectedTimeSlot === slot.slotId;
                              const canSelect = canSelectSlot(slot.time);
                              // const isCurrentAppointment = isEditMode && currentAppointmentTime === slot.time;
                              const isCurrentAppointment =isEditMode && currentAppointmentTime && 
                                                              format(new Date(currentAppointmentTime.appointmentDateTime), "HH:mm") === slot.time;
                              const appointmentInfo = getAppointmentDetails(slot.time);

                            
                              let buttonClass = '';
                              let buttonTitle = '';
                              let statusText = '';

                              if (isSelected) {
                                buttonClass = getSelectedCategoryColor(category);
                                buttonTitle = 'Selected slot';
                                statusText = 'Selected';
                              } else if (slotStatus === 'booked') {
                                buttonClass = getBookedSlotColor(category);
                                buttonTitle = `Booked by: ${appointmentInfo?.patient?.name || 'Another patient'}`;
                                statusText = 'Booked';
                              } else if (isCurrentAppointment) {
                                buttonClass = getCurrentAppointmentColor(category);
                                buttonTitle = 'Your current appointment slot';
                                statusText = 'Current';
                              } else if (!watchAppointmentDate) {
                                buttonClass = getNoDateColor(category);
                                buttonTitle = 'Please select a date first';
                                statusText = 'Select Date';
                              } else {
                                buttonClass = `${getCategoryColor(category)} hover:scale-105 hover:shadow-md`;
                                buttonTitle = `Select ${slot.displayTime}`;
                              }

                              return (
                                <button
                                  key={slot.slotId}
                                  type="button"
                                  onClick={() => handleTimeSlotClick(slot)}
                                  disabled={!canSelect}
                                  className={`p-4 border-2 rounded-lg text-sm font-medium transition-all duration-200 ${buttonClass} ${
                                    isCurrentAppointment ? 'ring-2 ring-blue-500 ring-offset-2' : ''
                                  }`}
                                  title={buttonTitle}
                                >
                                  <div className="font-semibold">{slot.displayTime}</div>
                                  
                               
                                  {statusText && (
                                    <div className={`text-xs mt-1 font-medium ${
                                      statusText === 'Selected' ? 'text-green-600' :
                                      statusText === 'Booked' ? 'text-red-500' :
                                      statusText === 'Current' ? 'text-blue-600' :
                                      statusText === 'Select Date' ? 'text-orange-500' : ''
                                    }`}>
                                      {statusText}
                                    </div>
                                  )}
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
            )} */}


            {watchDoctor && (
              <div className="border rounded-lg p-4 bg-base-100">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-medium text-gray-900">
                    Available Time Slots for Dr. {doctors.find(d => d._id === watchDoctor)?.name}
                  </h3>
                  {!watchAppointmentDate && (
                    <div className="text-sm text-orange-600 bg-orange-50 px-3 py-1 rounded border border-orange-200">
                      Select a date to book slots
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
                        <div key={category} className="border rounded-lg p-4">
                          <h4 className="text-md font-medium text-gray-700 mb-3 capitalize">
                            {category} Slots ({slots.length})
                          </h4>
                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                            {slots.map((slot) => {
                              const isBooked = isSlotBooked(slot.time);
                              const isSelected = selectedTimeSlot === slot.slotId;
                              const canSelect = canSelectSlot(slot.time);
                              const isCurrentAppointmentSlot = isEditMode && currentAppointment &&
                                format(new Date(currentAppointment.appointmentDateTime), "HH:mm") === slot.time;

                              return (
                                <button
                                  key={slot.slotId}
                                  type="button"
                                  onClick={() => handleTimeSlotClick(slot)}
                                  disabled={!canSelect || (isBooked && !isCurrentAppointmentSlot)}
                                  className={`p-4 border-2 rounded-lg text-sm font-medium transition-all duration-200 ${isSelected
                                    ? getSelectedCategoryColor(category)
                                    : isBooked && !isCurrentAppointmentSlot
                                      ? getDisabledSlotColor(category)
                                      : !watchAppointmentDate
                                        ? getNoDateColor(category)
                                        : `${getCategoryColor(category)} hover:scale-105 hover:shadow-md`
                                    } ${isCurrentAppointmentSlot ? 'ring-2 ring-blue-500 ring-offset-2' : ''}`}
                                  title={
                                    isBooked && !isCurrentAppointmentSlot
                                      ? 'This slot is already booked'
                                      : isCurrentAppointmentSlot
                                        ? 'Current appointment slot'
                                        : !watchAppointmentDate
                                          ? 'Please select a date first'
                                          : `Select ${slot.displayTime}`
                                  }
                                >
                                  <div className="font-semibold">{slot.displayTime}</div>
                                  {isBooked && !isCurrentAppointmentSlot && (
                                    <div className="text-xs text-red-500 mt-1 font-medium">Booked</div>
                                  )}
                                  {isSelected && !isBooked && (
                                    <div className="text-xs text-green-600 mt-1 font-medium">Selected</div>
                                  )}
                                  {isCurrentAppointmentSlot && (
                                    <div className="text-xs text-blue-600 mt-1 font-medium">Current</div>
                                  )}
                                  {!watchAppointmentDate && !isBooked && (
                                    <div className="text-xs text-orange-500 mt-1 font-medium">Select Date</div>
                                  )}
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

            {/* Reason and Notes fields */}
            <div className="form-control w-full">
              <label className="label">
                <span className="label-text font-medium">Reason</span>
              </label>
              <input
                type="text"
                className={`input input-bordered w-full focus:border-[#00332f] focus:ring focus:ring-[#00332f] focus:ring-opacity-50 ${errors.reason ? 'input-error' : ''}`}
                {...register("reason", { required: "Reason is required" })}
              />
              {errors.reason && (
                <label className="label">
                  <span className="label-text-alt text-error">{errors.reason.message}</span>
                </label>
              )}
            </div>

            <div className="form-control w-full">
              <label className="label">
                <span className="label-text font-medium">Notes</span>
              </label>
              <textarea
                className="textarea textarea-bordered w-full h-24 focus:border-[#00332f] focus:ring focus:ring-[#00332f] focus:ring-opacity-50"
                {...register("notes")}
              ></textarea>
            </div>

            <div className="divider"></div>

            <div className="flex justify-end gap-2">
              <Link to="/admin/appointments" className="btn btn-ghost">
                Cancel
              </Link>
              <button
                type="submit"
                className="btn bg-[#00332f] hover:bg-[#00332f]/90 text-white border-none"
                disabled={loading || (patientExistingAppointments.length > 0 && !isEditMode)}
              >
                {loading ? (
                  <span className="loading loading-spinner loading-sm"></span>
                ) : isEditMode ? 'Update Appointment' : 'Create Appointment'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminAppointment;