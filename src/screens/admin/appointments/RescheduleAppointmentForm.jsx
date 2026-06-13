import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router';
import { useForm } from 'react-hook-form';
import { format } from 'date-fns';
import { ArrowLeft } from 'lucide-react';
import axios from 'axios';

const RescheduleAppointmentForm = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const { branch_id } = useParams();
    const isEditMode = Boolean(id);

    const { register, handleSubmit, formState: { errors }, reset, watch, setValue } = useForm({
        defaultValues: {
            patientName: '',
            patientGender: '',
            patientAge: '',
            phone: '',
            patientLocation: '',
            hospital: '',
            branch: branch_id || '',
            doctor: '',
            appointmentDateTime: '',
            appointmentTime: '',
            reason: '',
            notes: '',
            status: 'scheduled'
        }
    });

    const watchHospital = watch('hospital');
    const watchBranch = watch('branch');
    const watchDoctor = watch('doctor');
    const watchAppointmentDate = watch('appointmentDateTime');
    const watchPatientPhone = watch('phone');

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
    const [bookedSlots, setBookedSlots] = useState([]);
    const [currentAppointment, setCurrentAppointment] = useState(null);

    const statusOptions = [
        { value: 'scheduled', label: 'Scheduled' },
        { value: 'completed', label: 'Completed' },
        { value: 'cancelled', label: 'Cancelled' },
        { value: 'processing', label: 'Processing' },
        { value: 'no-show', label: 'No Show' }
    ];

    // Fetch doctors when branch changes
    useEffect(() => {
        const fetchDoctors = async () => {
            if (!branch_id) return;

            try {
                const token = localStorage.getItem("token");
                const doctorRes = await axios.get(
                    `${import.meta.env.VITE_ADMIN_API_URL}/branches/${branch_id}/doctors`,
                    {
                        headers: { Authorization: `Bearer ${token}` },
                    }
                );

                if (doctorRes.data.success) {
                    setDoctors(doctorRes.data.data || []);
                }
            } catch (err) {
                console.error("Error fetching doctors:", err);
                setDoctors([]);
            }
        };

        fetchDoctors();
    }, [branch_id]);

    // Fetch doctor availability and slots when doctor is selected - FIXED

    useEffect(() => {
        const fetchDoctorAvailability = async () => {
            if (!watchDoctor) {
                setDoctorAvailability(null);
                setAvailableSlots([]);
                return;
            }

            try {
                setLoadingSlots(true);
                const token = localStorage.getItem("token");

                const response = await axios.get(
                    `${import.meta.env.VITE_ADMIN_API_URL}/doctors/${watchDoctor}/appointmentDate?appointmentDate=${watchAppointmentDate}`,
                    {
                        headers: { Authorization: `Bearer ${token}` },
                    }
                );

                console.log("Full API:", response.data);

                if (response.data.success) {
                    const apiData = response.data;

                    // ⭐ USE daySlots.slots INSTEAD OF availableTimeSlots
                    const slots = apiData.daySlots?.slots || [];

                    if (slots.length > 0) {
                        const processed = slots.map((slot) => {
                            const to12Hr = (t) => {
                                const [h, m] = t.split(":").map(Number);
                                const ampm = h >= 12 ? "PM" : "AM";
                                const h12 = h % 12 || 12;
                                return `${h12}:${m.toString().padStart(2, "0")} ${ampm}`;
                            };

                            return {
                                from: slot.from,
                                to: slot.to,
                                isBooked: slot.isBooked,
                                displayTime: `${to12Hr(slot.from)} - ${to12Hr(slot.to)}`,
                                time: slot.from,
                                slotId: `${slot.from}-${slot.to}`,
                            };
                        });

                        setAvailableSlots(processed);
                    } else {
                        setAvailableSlots([]);
                    }
                }
            } catch (err) {
                console.error("Error:", err);
                setAvailableSlots([]);
            }

            setLoadingSlots(false);
        };

        fetchDoctorAvailability();
    }, [watchDoctor, watchAppointmentDate]);


    // Fetch booked slots when date and doctor changes
    useEffect(() => {
        const fetchBookedSlots = async () => {
            if (!watchDoctor || !watchAppointmentDate) {
                setBookedSlots([]);
                return;
            }

            try {
                const token = localStorage.getItem('token');
                const response = await axios.get(
                    `${import.meta.env.VITE_ADMIN_API_URL}/appointments/booked-slots`,
                    {
                        headers: { Authorization: `Bearer ${token}` },
                        params: {
                            doctorId: watchDoctor,
                            date: watchAppointmentDate,
                            excludeAppointmentId: isEditMode ? id : undefined
                        }
                    }
                );

                if (response.data.success) {
                    setBookedSlots(response.data.data || []);
                }
            } catch (error) {
                console.error('Error fetching booked slots:', error);
                setBookedSlots([]);
            }
        };

        fetchBookedSlots();
    }, [watchDoctor, watchAppointmentDate, id, isEditMode]);

    // Handle time slot selection
    const handleTimeSlotClick = (slot) => {
        if (!watchAppointmentDate) {
            setApiError('Please select an appointment date first');
            return;
        }

        if (!isSlotBooked(slot.time)) {
            setSelectedTimeSlot(slot.slotId);
            setValue('appointmentTime', slot.time);
            setApiError(''); // Clear any previous errors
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

    // Get disabled slot color
    const getDisabledSlotColor = (category) => {
        switch (category) {
            case 'morning': return 'bg-yellow-100 border-yellow-300 text-yellow-400 cursor-not-allowed opacity-60';
            case 'afternoon': return 'bg-orange-100 border-orange-300 text-orange-400 cursor-not-allowed opacity-60';
            case 'evening': return 'bg-purple-100 border-purple-300 text-purple-400 cursor-not-allowed opacity-60';
            case 'night': return 'bg-indigo-100 border-indigo-300 text-indigo-400 cursor-not-allowed opacity-60';
            default: return 'bg-gray-100 border-gray-300 text-gray-400 cursor-not-allowed opacity-60';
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

    // Group slots by category - FIXED
    const groupSlotsByCategory = () => {
        const grouped = {
            morning: [],
            afternoon: [],
            evening: [],
            night: [],
            general: [] // Add general category for slots without specific category
        };

        availableSlots.forEach(slot => {
            const category = slot.category || 'general';
            if (grouped[category]) {
                grouped[category].push(slot);
            } else {
                // If category doesn't exist, add to general
                grouped.general.push(slot);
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
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                });

                if (!response.data.success) throw new Error('Failed to fetch appointment');

                const appointment = response.data.data;
                setCurrentAppointment(appointment);

                let formattedDateTime = '';
                let appointmentTime = '';
                let currentSlotId = '';

                if (appointment.appointmentDateTime) {
                    const appointmentDate = new Date(appointment.appointmentDateTime);
                    formattedDateTime = format(appointmentDate, "yyyy-MM-dd");
                    appointmentTime = format(appointmentDate, "HH:mm");

                    // Create slot ID for current appointment
                    currentSlotId = `${appointmentTime}-${appointmentTime}`;
                    setSelectedTimeSlot(currentSlotId);
                }

                reset({
                    patientName: appointment.patient?.name || '',
                    patientGender: appointment.patient?.gender || '',
                    patientAge: appointment.patient?.age?.toString() || '',
                    phone: appointment.patient?.phone || '',
                    patientLocation: appointment.patient?.location || '',
                    hospital: appointment.hospital || '',
                    branch: appointment.branch || branch_id || '',
                    doctor: appointment.doctor?._id || appointment.doctor || '',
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
    }, [id, isEditMode, reset, branch_id]);

    // Handle form submission
    const onSubmit = async (data) => {
        setLoading(true);
        setApiError('');

        try {
            if (!data.appointmentTime) {
                throw new Error('Please select a time slot');
            }

            if (!data.appointmentDateTime) {
                throw new Error('Please select an appointment date');
            }

            if (isSlotBooked(data.appointmentTime)) {
                throw new Error('This time slot is no longer available. Please select another time.');
            }

            const token = localStorage.getItem('token');
            let patientId;

            if (isEditMode) {
                // In edit mode, use existing patient ID - don't update patient details
                patientId = currentAppointment.patient?._id;
                if (!patientId) {
                    throw new Error('Patient information not found for this appointment');
                }
            } else {
                // In create mode, check if patient exists by phone or create new
                const patientData = {
                    name: data.patientName,
                    gender: data.patientGender,
                    age: parseInt(data.patientAge),
                    phone: data.phone,
                    location: data.patientLocation
                };

                const patientResponse = await axios.get(
                    `${import.meta.env.VITE_ADMIN_API_URL}/patients?phone=${data.phone}`,
                    {
                        headers: { Authorization: `Bearer ${token}` }
                    }
                );

                if (patientResponse.data.success && patientResponse.data.data?.docs?.length > 0) {
                    patientId = patientResponse.data.data.docs[0]._id;

                    // Update existing patient only in create mode
                    await axios.put(
                        `${import.meta.env.VITE_ADMIN_API_URL}/patients/${patientId}`,
                        patientData,
                        {
                            headers: { Authorization: `Bearer ${token}` }
                        }
                    );
                } else {
                    // Create new patient
                    const newPatientResponse = await axios.post(
                        `${import.meta.env.VITE_ADMIN_API_URL}/patients`,
                        patientData,
                        {
                            headers: { Authorization: `Bearer ${token}` }
                        }
                    );

                    if (newPatientResponse.data.success) {
                        patientId = newPatientResponse.data.data._id;
                    } else {
                        throw new Error('Failed to create patient');
                    }
                }
            }

            // Create appointment datetime
            const appointmentDateTime = new Date(data.appointmentDateTime);
            const [hours, minutes] = data.appointmentTime.split(':');
            appointmentDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

            const appointmentData = {
                patient_id: patientId,
                hospital: data.hospital,
                branch: data.branch,
                doctor: data.doctor,
                appointmentDateTime: appointmentDateTime.toISOString(),
                reason: data.reason,
                notes: data.notes,
                status: data.status,
                user_id: localStorage.getItem('uid')
            };

            const url = `${import.meta.env.VITE_ADMIN_API_URL}/appointments${isEditMode ? `/${id}` : ''}`;

            const response = await axios({
                method: isEditMode ? 'PUT' : 'POST',
                url: url,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                data: appointmentData
            });

            if (!response.data.success) {
                throw new Error(response.data.message || 'Failed to save appointment');
            }

            navigate('/admin/appointments');
        } catch (error) {
            console.error('Error saving appointment:', error);
            setApiError(error.response?.data?.message || error.message || 'Failed to save appointment. Please try again.');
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

    // Debug information
    console.log('Available slots:', availableSlots);
    console.log('Grouped slots:', groupedSlots);
    console.log('Selected doctor:', watchDoctor);
    console.log('Doctors list:', doctors);

    return (
        <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto">
            <div className="card bg-base-100 shadow-xl">
                <div className="card-body">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="card-title text-2xl font-bold text-[#00332f]">
                            {isEditMode ? 'Edit Appointment' : 'New Appointment'}
                        </h2>
                        <Link to="/admin/appointments" className="btn btn-outline btn-sm gap-2">
                            <ArrowLeft size={16} />
                            Back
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

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* ... other form fields remain the same ... */}

                            {/* Doctor */}
                            <div className="form-control w-full">
                                <label className="label">
                                    <span className="label-text">Doctor</span>
                                </label>
                                <select
                                    className={`select select-bordered w-full ${errors.doctor ? 'select-error' : ''}`}
                                    {...register("doctor", { required: "Doctor is required" })}
                                >
                                    <option value="">Select Doctor</option>
                                    {doctors.map((doctor) => (
                                        <option key={doctor._id} value={doctor._id}>
                                            {doctor.name}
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
                            <input type="hidden" {...register("appointmentTime", { required: "Please select a time slot" })} />
                        </div>

                        {/* Available Time3243 Slots Section - Show when doctor is selected */}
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
                                        <div className="text-sm mt-2">
                                            Please check if the doctor has configured their availability.
                                        </div>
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
                                                            const timeValue = slot.from;        // FIXED
                                                            const isBooked = slot.isBooked;     // FIXED
                                                            const displayTime = `${slot.from} - ${slot.to}`; // FIXED

                                                            const isSelected = selectedTimeSlot === slot.slotId;
                                                            const canSelect = canSelectSlot(timeValue);

                                                            const isCurrentAppointmentSlot =
                                                                isEditMode &&
                                                                currentAppointment &&
                                                                format(new Date(currentAppointment.appointmentDateTime), "HH:mm") === timeValue;

                                                            return (
                                                                <button
                                                                    key={slot.slotId}
                                                                    type="button"
                                                                    onClick={() => handleTimeSlotClick(slot)}
                                                                    disabled={!canSelect || (isBooked && !isCurrentAppointmentSlot)}
                                                                    className={`p-4 border-2 rounded-lg text-sm font-medium transition-all duration-200
                                                ${isSelected
                                                                            ? getSelectedCategoryColor(category)
                                                                            : isBooked && !isCurrentAppointmentSlot
                                                                                ? getDisabledSlotColor(category)
                                                                                : !watchAppointmentDate
                                                                                    ? getNoDateColor(category)
                                                                                    : `${getCategoryColor(category)} hover:scale-105 hover:shadow-md`
                                                                        }
                                                ${isCurrentAppointmentSlot ? 'ring-2 ring-blue-500 ring-offset-2' : ''}
                                            `}
                                                                    title={
                                                                        isBooked && !isCurrentAppointmentSlot
                                                                            ? "This slot is already booked"
                                                                            : isCurrentAppointmentSlot
                                                                                ? "Current appointment slot"
                                                                                : !watchAppointmentDate
                                                                                    ? "Please select a date first"
                                                                                    : `Select ${displayTime}`
                                                                    }
                                                                >
                                                                    {/* SLOT TIME */}
                                                                    <div className="font-semibold">{displayTime}</div>

                                                                    {/* BOOKED LABEL */}
                                                                    {isBooked && !isCurrentAppointmentSlot && (
                                                                        <div className="text-xs text-red-500 mt-1 font-medium">Booked</div>
                                                                    )}

                                                                    {/* SELECTED LABEL */}
                                                                    {isSelected && !isBooked && (
                                                                        <div className="text-xs text-green-600 mt-1 font-medium">
                                                                            Selected
                                                                        </div>
                                                                    )}

                                                                    {/* CURRENT APPOINTMENT SLOT */}
                                                                    {isCurrentAppointmentSlot && (
                                                                        <div className="text-xs text-blue-600 mt-1 font-medium">
                                                                            Current
                                                                        </div>
                                                                    )}

                                                                    {/* DATE NOT SELECTED */}
                                                                    {!watchAppointmentDate && !isBooked && (
                                                                        <div className="text-xs text-orange-500 mt-1 font-medium">
                                                                            Select Date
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
                        )}


                        {/* ... rest of the form remains the same ... */}

                        <div className="flex justify-end gap-2">
                            <Link
                                to="/admin/appointments"
                                className="btn btn-outline"
                                disabled={loading}
                            >
                                Cancel
                            </Link>
                            <button
                                type="submit"
                                className="btn bg-[#00332f] hover:bg-[#00332f]/90 text-white border-none"
                                disabled={loading}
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

export default RescheduleAppointmentForm;