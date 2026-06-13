
// import React, { useState, useEffect } from 'react';
// import { useForm } from 'react-hook-form';
// import { useNavigate, useParams } from 'react-router';
// import axios from 'axios';

// const DoctorForm = () => {
//   const navigate = useNavigate();
//   const { id } = useParams();
//   const isEdit = Boolean(id);

//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);
//   const [branches, setBranches] = useState([]);
//   const [loadingBranches, setLoadingBranches] = useState(true);
//   const [photoPreview, setPhotoPreview] = useState(null);
//   const [photoFile, setPhotoFile] = useState(null);

  

//   const [weeklySlots, setWeeklySlots] = useState({
//     monday: { isActive: false, from: "", to: "", interval: "", slots: [] },
//     tuesday: { isActive: false, from: "", to: "", interval: "", slots: [] },
//     wednesday: { isActive: false, from: "", to: "", interval: "", slots: [] },
//     thursday: { isActive: false, from: "", to: "", interval: "", slots: [] },
//     friday: { isActive: false, from: "", to: "", interval: "", slots: [] },
//     saturday: { isActive: false, from: "", to: "", interval: "", slots: [] },
//     sunday: { isActive: false, from: "", to: "", interval: "", slots: [] },
//   });




//   const daysOfWeek = [
//     { key: 'monday', label: 'Monday' },
//     { key: 'tuesday', label: 'Tuesday' },
//     { key: 'wednesday', label: 'Wednesday' },
//     { key: 'thursday', label: 'Thursday' },
//     { key: 'friday', label: 'Friday' },
//     { key: 'saturday', label: 'Saturday' },
//     { key: 'sunday', label: 'Sunday' }
//   ];

//   const periodRanges = {
//   morning: { start: "06:00", end: "12:00" },
//   afternoon: { start: "12:00", end: "17:00" },
//   evening: { start: "17:00", end: "21:00" },
//   night: { start: "21:00", end: "23:59" },
// };


//   const {
//     register,
//     handleSubmit,
//     setValue,
//     watch,
//     formState: { errors },
//     reset
//   } = useForm({
//     defaultValues: {
//       name: '',
//       email: '',
//       phone: '',
//       specialization: '',
//       qualification: '',
//       experience: '',
//       license_number: '',
//       address: '',
//       date_of_birth: '',
//       gender: '',
//       consultation_fee: '',
//       branch_id: '',
//       status: 'active',
//       profileImage: '',
//       facebook: '',
//       instagram: '',
//       youtube: '',
//       linkedin: '',
//       weeklySlots: {}
//     }
//   });

// const toMinutes = (time) => {
//   if (!time) return 0;
//   const [h, m] = time.split(":").map(Number);
//   return h * 60 + m;
// };

// const toTime = (mins) => {
//   const h = String(Math.floor(mins / 60)).padStart(2, "0");
//   const m = String(mins % 60).padStart(2, "0");
//   return `${h}:${m}`;
// };


//   useEffect(() => {
//     fetchBranches();
//     if (isEdit) {
//       fetchDoctor();
//     }
//   }, [id, isEdit]);

//   const fetchBranches = async () => {
//     try {
//       setLoadingBranches(true);
//       const token = localStorage.getItem('token');
//       const response = await axios.get(`${import.meta.env.VITE_CONSOLE_API_URL}/branches`, {
//         headers: {
//           Authorization: `Bearer ${token}`
//         },
//         params: {
//           limit: 100
//         }
//       });

//       if (response.data?.success) {
//         setBranches(response.data.data.docs);
//       }
//     } catch (err) {
//       console.error('Error fetching branches:', err);
//       setError('Failed to fetch branches. Please try again.');
//     } finally {
//       setLoadingBranches(false);
//     }
//   };

//   const fetchDoctor = async () => {
//     try {
//       setLoading(true);
//       const token = localStorage.getItem('token');
//       const response = await axios.get(`${import.meta.env.VITE_CONSOLE_API_URL}/doctors/${id}`, {
//         headers: {
//           Authorization: `Bearer ${token}`
//         }
//       });

//       if (response.data?.success) {
//         const doctor = response.data.data;

//         // Format date for input
//         const formattedDate = doctor.date_of_birth
//           ? new Date(doctor.date_of_birth).toISOString().split('T')[0]
//           : '';

//         // Handle weekly slots
//         let processedWeeklySlots = {
//           monday: { isActive: false, slots: [] },
//           tuesday: { isActive: false, slots: [] },
//           wednesday: { isActive: false, slots: [] },
//           thursday: { isActive: false, slots: [] },
//           friday: { isActive: false, slots: [] },
//           saturday: { isActive: false, slots: [] },
//           sunday: { isActive: false, slots: [] }
//         };

//         if (doctor.weeklySlots) {
//           // If doctor already has weeklySlots data
//           processedWeeklySlots = { ...processedWeeklySlots, ...doctor.weeklySlots };
//         } else if (doctor.available_days && doctor.available_time_slots) {
//           // Convert old format to new weeklySlots format
//           doctor.available_days.forEach(day => {
//             const dayKey = day.toLowerCase();
//             if (processedWeeklySlots[dayKey]) {
//               processedWeeklySlots[dayKey] = {
//                 isActive: true,
//                 slots: doctor.available_time_slots.map(slot => ({
//                   from: slot.from,
//                   to: slot.to
//                 }))
//               };
//             }
//           });
//         }

//         setWeeklySlots(processedWeeklySlots);

//         // Set form values
//         reset({
//           name: doctor.name || '',
//           email: doctor.email || '',
//           phone: doctor.phone || '',
//           specialization: doctor.specialization || '',
//           qualification: doctor.qualification || '',
//           experience: doctor.experience || '',
//           license_number: doctor.license_number || '',
//           address: doctor.address || '',
//           date_of_birth: formattedDate,
//           gender: doctor.gender || '',
//           consultation_fee: doctor.consultation_fee || '',
//           branch_id: doctor.branch_id._id || '',
//           status: doctor.status || 'active',
//           profileImage: doctor.profileImage || '',
//           facebook: doctor.facebook || '',
//           instagram: doctor.instagram || '',
//           youtube: doctor.youtube || '',
//           linkedin: doctor.linkedin || '',
//           weeklySlots: processedWeeklySlots
//         });

//         // Set photo preview if doctor has a profile image
//         if (doctor.profileImage) {
//           setPhotoPreview(doctor.profileImage);
//         }
//       }
//     } catch (err) {
//       console.error('Error fetching doctor:', err);
//       setError('Failed to fetch doctor details. Please try again.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   // const handlePhotoChange = (event) => {
 
//   const handlePhotoChange = (event) => {
//     const file = event.target.files[0];

//     if (!file) return;

//     // Validate file type
//     if (!file.type.startsWith("image/")) {
//       setError("Please select a valid image file.");
//       return;
//     }

//     // Validate file size (5 MB limit)
//     if (file.size > 5 * 1024 * 1024) {
//       setError("Image size should be less than 5MB.");
//       return;
//     }

//     // Store file for upload
//     setPhotoFile(file);

//     // Generate image preview
//     const reader = new FileReader();
//     reader.onload = (e) => {
//       setPhotoPreview(e.target.result); // Base64 image for preview
//     };
//     reader.readAsDataURL(file);
//   };

//   const generateSlots = (start, end, interval) => {
//     const slots = [];
//     let s = new Date(`2000-01-01T${start}`);
//     let e = new Date(`2000-01-01T${end}`);

//     while (s < e) {
//       let next = new Date(s.getTime() + interval * 60000);

//       slots.push({
//         from: s.toTimeString().slice(0, 5),
//         to: next.toTimeString().slice(0, 5),
//       });

//       s = next;
//     }
//     return slots;
//   };


//   const removePhoto = () => {
//     setPhotoFile(null);
//     setPhotoPreview(null);
//     setValue('profileImage', '');
//   };

 

//   const toggleDayActive = (dayKey) => {
//     setWeeklySlots((prev) => ({
//       ...prev,
//       [dayKey]: {
//         ...prev[dayKey],
//         isActive: !prev[dayKey].isActive,
//         slots: !prev[dayKey].isActive ? [] : prev[dayKey].slots,
//       },
//     }));
//   };



  


//   const removeSlotFromDay = (dayKey, index) => {
//     setWeeklySlots((prev) => ({
//       ...prev,
//       [dayKey]: {
//         ...prev[dayKey],
//         slots: prev[dayKey].slots.filter((_, i) => i !== index),
//       },
//     }));
//   };



 

//   // Helper functions for time conversion
//   const timeToMinutes = (time) => {
//     const [hours, minutes] = time.split(':').map(Number);
//     return hours * 60 + minutes;
//   };

//   const minutesToTime = (minutes) => {
//     const hours = Math.floor(minutes / 60);
//     const mins = minutes % 60;
//     return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
//   };


//   const updateWeeklyConfig = (dayKey, field, value) => {
//     setWeeklySlots((prev) => ({
//       ...prev,
//       [dayKey]: { ...prev[dayKey], [field]: value },
//     }));
//   };


 
//   // Auto-generate slots
 


// const generateIntervalSlots = (dayKey) => {
//   const { from, to, interval } = weeklySlots[dayKey];
//   if (!from || !to || !interval) return;

//   const slots = [];
//   let start = from;
//   while (start < to) {
//     const [h, m] = start.split(":").map(Number);
//     const endMins = h * 60 + m + Number(interval);
//     const end = `${String(Math.floor(endMins / 60)).padStart(2,"0")}:${String(endMins % 60).padStart(2,"0")}`;
    
//     if (end > to) break;

//     slots.push({ from: start, to: end });
//     start = end;
//   }

//   setWeeklySlots((prev) => ({
//     ...prev,
//     [dayKey]: { ...prev[dayKey], slots }
//   }));
// };






// const generatePeriodSlots = (dayKey, period) => {
//   const { from, to, interval } = weeklySlots[dayKey];
//   const { start, end } = periodRanges[period];

//   if (!from || !to || !interval) {
//     alert("Please set From, To and Interval first.");
//     return;
//   }

//   const userFrom = toMinutes(from);
//   const userTo = toMinutes(to);
//   const periodFrom = toMinutes(start);
//   const periodTo = toMinutes(end);

//   // FIND COMMON RANGE (intersection)
//   const actualStartMin = Math.max(userFrom, periodFrom);
//   const actualEndMin = Math.min(userTo, periodTo);

//   if (actualStartMin >= actualEndMin) {
//     alert("No valid time found in this period.");
//     return;
//   }

//   const actualStart = toTime(actualStartMin);
//   const actualEnd = toTime(actualEndMin);

//   const newSlots = createSlots(actualStart, actualEnd, Number(interval));

//   updateWeeklyConfig(dayKey, "slots", newSlots);
// };



// const createSlots = (start, end, interval) => {
//   let s = toMinutes(start);
//   const e = toMinutes(end);
//   const slots = [];

//   while (s + interval <= e) {
//     const from = toTime(s);
//     const to = toTime(s + interval);

//     slots.push({ from, to });

//     s += interval;
//   }

//   return slots;
// };



// const addManualSlot = (dayKey) => {
//   setWeeklySlots((prev) => ({
//     ...prev,
//     [dayKey]: {
//       ...prev[dayKey],
//       slots: [...prev[dayKey].slots, { from: "", to: "" }],
//     },
//   }));
// };

// const updateWeeklySlot = (dayKey, index, field, value) => {
//   setWeeklySlots((prev) => ({
//     ...prev,
//     [dayKey]: {
//       ...prev[dayKey],
//       slots: prev[dayKey].slots.map((slot, i) =>
//         i === index ? { ...slot, [field]: value } : slot
//       ),
//     },
//   }));
// };



// const updateSlotTime = (dayKey, index, field, value) => {
//   const updatedSlots = [...weeklySlots[dayKey].slots];

//   updatedSlots[index] = {
//     ...updatedSlots[index],
//     [field]: value,
//   };

//   updateWeeklyConfig(dayKey, "slots", updatedSlots);
// };

 


//   const onSubmit = async (data) => {
//     try {
//       setLoading(true);
//       setError(null);

//       const formData = new FormData();


//       Object.keys(data).forEach((key) => {
//         if (key !== "profileImage" && key !== "weeklySlots") {
//           formData.append(key, data[key] ?? "");
//         }
//       });

//       // ✅ Add weekly slots ONLY ONCE and correctly
//       formData.append("weeklySlots", JSON.stringify(weeklySlots));
   

//       // ✅ Add Profile Image
//       if (photoFile instanceof File) {
//         formData.append("profileImage", photoFile);
//       } else if (isEdit && typeof data.profileImage === "string") {
//         formData.append("profileImage", data.profileImage);
//       }

//       // API Auth + URL
//       const token = localStorage.getItem("token");

//       const url = isEdit
//         ? `${import.meta.env.VITE_CONSOLE_API_URL}/doctors/${id}`
//         : `${import.meta.env.VITE_CONSOLE_API_URL}/doctors`;

//       const method = isEdit ? "put" : "post";

//       const response = await axios[method](url, formData, {
//         headers: {
//           Authorization: `Bearer ${token}`,
//           "Content-Type": "multipart/form-data",
//         },
//       });

//       if (response.data?.success) {
//         navigate("/console/doctors");
//       }
//     } catch (err) {
//       console.error("Error saving doctor:", err);
//       setError(
//         err.response?.data?.message ||
//         "Failed to save doctor. Please try again."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };




//   const specializations = [
//     'Cardiology', 'Dermatology', 'Endocrinology', 'Gastroenterology', 'General Medicine',
//     'Gynecology', 'Neurology', 'Oncology', 'Orthopedics', 'Pediatrics', 'Psychiatry',
//     'Pulmonology', 'Radiology', 'Surgery', 'Urology', 'Other'
//   ];

//   if (loadingBranches) {
//     return (
//       <div className="flex justify-center items-center h-64">
//         <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#00332f]"></div>
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-6">
//       {/* Header */}
//       <div className="flex  justify-between items-center">
//         <div>
//           <h1 className="text-2xl font-bold text-gray-900">
//             {isEdit ? 'Edit Doctor' : 'Add New Doctor'}
//           </h1>
//           <p className="text-gray-600">
//             {isEdit ? 'Update doctor information' : 'Add a new doctor to your hospital'}
//           </p>
//         </div>
//         <button
//           onClick={() => navigate('/console/doctors')}
//           className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
//         >
//           Back to List
//         </button>
//       </div>

//       {/* Error Message */}
//       {error && (
//         <div className="bg-red-50 border-l-4 border-red-500 p-4">
//           <div className="flex">
//             <div className="flex-shrink-0">
//               <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
//                 <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
//               </svg>
//             </div>
//             <div className="ml-3">
//               <p className="text-sm text-red-700">{error}</p>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Form */}
//       <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
//         {/* Basic Information */}
//         <div className="bg-white p-6 rounded-lg shadow-md">
//           <h2 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h2>

//           {/* Photo Upload */}
//           <div className="mb-6">
//             <label className="block text-sm font-medium text-gray-700 mb-2">
//               Profile Photo
//             </label>
//             <div className="flex items-center space-x-6">
//               <div className="shrink-0">
//                 {photoPreview ? (
//                   <img
//                     className="h-20 w-20 object-cover rounded-full border-2 border-gray-300"
//                     src={photoPreview}
//                     alt="Doctor preview"
//                   />
//                 ) : (
//                   <div className="h-20 w-20 rounded-full bg-gray-200 flex items-center justify-center border-2 border-gray-300">
//                     <svg className="h-8 w-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                       <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
//                     </svg>
//                   </div>
//                 )}
//               </div>
//               <div className="flex-1">
//                 <input
//                   type="file"
//                   accept="image/*"
//                   onChange={handlePhotoChange}
//                   className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-[#00332f] file:text-white hover:file:bg-opacity-90"
//                 />
//                 <p className="mt-1 text-xs text-gray-500">PNG, JPG, GIF up to 5MB</p>
//                 {photoPreview && (
//                   <button
//                     type="button"
//                     onClick={removePhoto}
//                     className="mt-2 text-sm text-red-600 hover:text-red-800"
//                   >
//                     Remove photo
//                   </button>
//                 )}
//               </div>
//             </div>
//           </div>

//           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//             {/* Name */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 Full Name *
//               </label>
//               <input
//                 type="text"
//                 {...register('name', {
//                   required: 'Name is required',
//                   minLength: { value: 2, message: 'Name must be at least 2 characters' }
//                 })}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
//                 placeholder="Enter doctor's full name"
//               />
//               {errors.name && (
//                 <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
//               )}
//             </div>

//             {/* Email */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 Email Address *
//               </label>
//               <input
//                 type="email"
//                 {...register('email', {
//                   required: 'Email is required',
//                   pattern: {
//                     value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
//                     message: 'Invalid email address'
//                   }
//                 })}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
//                 placeholder="Enter email address"
//               />
//               {errors.email && (
//                 <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
//               )}
//             </div>

//             {/* Phone */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 Phone Number *
//               </label>
//               <input
//                 type="tel"
//                 {...register('phone', {
//                   required: 'Phone number is required',
//                   pattern: {
//                     value: /^[0-9]{10}$/,
//                     message: 'Phone number must be 10 digits'
//                   }
//                 })}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
//                 placeholder="Enter 10-digit phone number"
//               />
//               {errors.phone && (
//                 <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>
//               )}
//             </div>

//             {/* Gender */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 Gender *
//               </label>
//               <select
//                 {...register('gender', { required: 'Gender is required' })}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
//               >
//                 <option value="">Select Gender</option>
//                 <option value="male">Male</option>
//                 <option value="female">Female</option>
//                 <option value="other">Other</option>
//               </select>
//               {errors.gender && (
//                 <p className="mt-1 text-sm text-red-600">{errors.gender.message}</p>
//               )}
//             </div>

//             {/* Date of Birth */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 Date of Birth *
//               </label>
//               <input
//                 type="date"
//                 {...register('date_of_birth', { required: 'Date of birth is required' })}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
//               />
//               {errors.date_of_birth && (
//                 <p className="mt-1 text-sm text-red-600">{errors.date_of_birth.message}</p>
//               )}
//             </div>

//             {/* Branch */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 Branch *
//               </label>
//               <select
//                 {...register('branch_id', { required: 'Branch is required' })}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
//               >
//                 <option value="">Select Branch</option>
//                 {branches.map((branch) => (
//                   <option key={branch._id} value={branch._id}>
//                     {branch.name}
//                   </option>
//                 ))}
//               </select>
//               {errors.branch_id && (
//                 <p className="mt-1 text-sm text-red-600">{errors.branch_id.message}</p>
//               )}
//             </div>
//           </div>

//           {/* Address */}
//           <div className="mt-6">
//             <label className="block text-sm font-medium text-gray-700 mb-2">
//               Address *
//             </label>
//             <textarea
//               {...register('address', { required: 'Address is required' })}
//               rows={3}
//               className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
//               placeholder="Enter complete address"
//             />
//             {errors.address && (
//               <p className="mt-1 text-sm text-red-600">{errors.address.message}</p>
//             )}
//           </div>
//         </div>

//         {/* Professional Information */}
//         <div className="bg-white p-6 rounded-lg shadow-md">
//           <h2 className="text-lg font-semibold text-gray-900 mb-4">Professional Information</h2>
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//             {/* Specialization */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 Specialization *
//               </label>
//               <select
//                 {...register('specialization', { required: 'Specialization is required' })}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
//               >
//                 <option value="">Select Specialization</option>
//                 {specializations.map((spec) => (
//                   <option key={spec} value={spec}>
//                     {spec}
//                   </option>
//                 ))}
//               </select>
//               {errors.specialization && (
//                 <p className="mt-1 text-sm text-red-600">{errors.specialization.message}</p>
//               )}
//             </div>

//             {/* Qualification */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 Qualification *
//               </label>
//               <input
//                 type="text"
//                 {...register('qualification', { required: 'Qualification is required' })}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
//                 placeholder="e.g., MBBS, MD, MS"
//               />
//               {errors.qualification && (
//                 <p className="mt-1 text-sm text-red-600">{errors.qualification.message}</p>
//               )}
//             </div>

//             {/* Experience */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 Experience (Years) *
//               </label>
//               <input
//                 type="number"
//                 min="0"
//                 max="50"
//                 {...register('experience', {
//                   required: 'Experience is required',
//                   min: { value: 0, message: 'Experience cannot be negative' },
//                   max: { value: 50, message: 'Experience cannot exceed 50 years' }
//                 })}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
//                 placeholder="Enter years of experience"
//               />
//               {errors.experience && (
//                 <p className="mt-1 text-sm text-red-600">{errors.experience.message}</p>
//               )}
//             </div>

//             {/* License Number */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 License Number *
//               </label>
//               <input
//                 type="text"
//                 {...register('license_number', { required: 'License number is required' })}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
//                 placeholder="Enter medical license number"
//               />
//               {errors.license_number && (
//                 <p className="mt-1 text-sm text-red-600">{errors.license_number.message}</p>
//               )}
//             </div>

//             {/* Consultation Fee */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 Consultation Fee (₹) *
//               </label>
//               <input
//                 type="number"
//                 min="0"
//                 {...register('consultation_fee', {
//                   required: 'Consultation fee is required',
//                   min: { value: 0, message: 'Fee cannot be negative' }
//                 })}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
//                 placeholder="Enter consultation fee"
//               />
//               {errors.consultation_fee && (
//                 <p className="mt-1 text-sm text-red-600">{errors.consultation_fee.message}</p>
//               )}
//             </div>

//             {/* Status */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 Status
//               </label>
//               <select
//                 {...register('status')}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
//               >
//                 <option value="active">Active</option>
//                 <option value="inactive">Inactive</option>
//                 <option value="suspended">Suspended</option>
//               </select>
//             </div>
//           </div>
//         </div>

//         {/* Weekly Slots Management */}
       
//         <div className="bg-white p-6 rounded-lg shadow-md">
//           <h2 className="text-lg font-semibold text-gray-900 mb-4">
//             Weekly Availability Slots
//           </h2>

//           <div className="space-y-4">
//             {daysOfWeek.map((day) => (
//               <div key={day.key} className="border rounded-lg p-4">
//                 <div className="flex items-center justify-between mb-3">
//                   <label className="flex items-center space-x-3 cursor-pointer">
//                     <input
//                       type="checkbox"
//                       checked={weeklySlots[day.key].isActive}
//                       onChange={() => toggleDayActive(day.key)}
//                       className="h-4 w-4 text-[#00332f]"
//                     />
//                     <span className="font-medium text-gray-900">{day.label}</span>
//                   </label>
//                 </div>

//                 {weeklySlots[day.key].isActive && (
//                   <div className="bg-gray-50 p-4 rounded-md mb-4 space-y-3">
                   
//                     <div>
//                       <label className="block text-xs text-gray-500 mb-1">
//                         From Time
//                       </label>
//                       <input
//                         type="time"
//                         value={weeklySlots[day.key].from}
//                         onChange={(e) =>
//                           updateWeeklyConfig(day.key, "from", e.target.value)
//                         }
//                         className="w-full px-2 py-1 border rounded text-sm"
//                       />
//                     </div>

                    
//                     <div>
//                       <label className="block text-xs text-gray-500 mb-1">
//                         To Time
//                       </label>
//                       <input
//                         type="time"
//                         value={weeklySlots[day.key].to}
//                         onChange={(e) =>
//                           updateWeeklyConfig(day.key, "to", e.target.value)
//                         }
//                         className="w-full px-2 py-1 border rounded text-sm"
//                       />
//                     </div>

                   
//                     <div>
//                       <label className="block text-xs text-gray-500 mb-1">
//                         Interval (Minutes)
//                       </label>
//                       <input
//                         type="number"
//                         value={weeklySlots[day.key].interval}
//                         onChange={(e) =>
//                           updateWeeklyConfig(day.key, "interval", e.target.value)
//                         }
//                         className="w-full px-2 py-1 border rounded text-sm"
//                       />
//                     </div>

                   
//                     <button
//                       type="button"
//                       onClick={() => generateIntervalSlots(day.key)}
//                       className="bg-blue-600 text-white px-3 py-1 w-full rounded text-sm"
//                     >
//                       Auto Generate (From → To)
//                     </button>

                  

//                     <div className="grid grid-cols-4 gap-2">
//                       {["morning", "afternoon", "evening", "night"].map((p) => (
//                         <button
//                           key={p}
//                           type="button"
//                           onClick={() => generatePeriodSlots(day.key, p)}
//                           className="bg-[#00332f] text-white py-1 rounded text-xs"
//                         >
//                           {p}
//                         </button>
//                       ))}
//                     </div>

               
//                     <button
//                       type="button"
//                       onClick={() => addManualSlot(day.key)}
//                       className="bg-gray-800 text-white px-3 py-1 w-full rounded text-sm"
//                     >
//                       + Add Slot
//                     </button>
//                   </div>
//                 )}

              
//                 {/* {weeklySlots[day.key].isActive && (
//                   <div className="space-y-2">
//                     {weeklySlots[day.key].slots.length > 0 ? (
//                       weeklySlots[day.key].slots.map((slot, index) => (
//                         <div
//                           key={index}
//                           className="flex items-center justify-between bg-gray-50 p-2 border rounded"
//                         >
//                           <span className="text-sm">
//                             {slot.from} - {slot.to}
//                           </span>

//                           <button
//                             onClick={() => removeSlotFromDay(day.key, index)}
//                             className="bg-red-500 text-white px-2 py-1 rounded text-sm"
//                           >
//                             Remove
//                           </button>
//                         </div>
//                       ))
//                     ) : (
//                       <div className="text-center text-gray-500 py-3 border-2 border-dashed rounded">
//                         No slots yet. Set times & generate.
//                       </div>
//                     )}
//                   </div>
//                 )} */}

//                 {/* SLOT LIST */}
// {weeklySlots[day.key].isActive && (
//   <div className="space-y-2">
//     {weeklySlots[day.key].slots.length > 0 ? (
//       weeklySlots[day.key].slots.map((slot, index) => (
//         <div
//           key={index}
//           className="flex items-center justify-between bg-gray-50 p-2 border rounded"
//         >
//           {/* Editable FROM */}
//           <input
//             type="time"
//             value={slot.from}
//             onChange={(e) =>
//               updateWeeklySlot(day.key, index, "from", e.target.value)
//             }
//             className="px-2 py-1 border rounded text-sm w-28"
//           />

//           {/* Editable TO */}
//           <input
//             type="time"
//             value={slot.to}
//             onChange={(e) =>
//               updateWeeklySlot(day.key, index, "to", e.target.value)
//             }
//             className="px-2 py-1 border rounded text-sm w-28"
//           />

//           {/* Remove Button */}
//           <button
//             onClick={() => removeSlotFromDay(day.key, index)}
//             className="bg-red-500 text-white px-2 py-1 rounded text-sm"
//           >
//             Remove
//           </button>
//         </div>
//       ))
//     ) : (
//       <div className="text-center text-gray-500 py-3 border-2 border-dashed rounded">
//         No slots yet. Set times & generate.
//       </div>
//     )}
//   </div>
// )}

//               </div>
//             ))}
//           </div>
//         </div>


//         {/* Social Media Links */}
//         <div className="bg-white p-6 rounded-lg shadow-md">
//           <h2 className="text-lg font-semibold text-gray-900 mb-4">Social Media Links</h2>
//           <p className="text-sm text-gray-600 mb-4">Add the doctor's official social profiles (optional). Use full URLs starting with https://</p>
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//             {/* Facebook */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 Facebook
//               </label>
//               <input
//                 type="url"
//                 {...register('facebook', {
//                   pattern: {
//                     value: /^https?:\/\/.+/,
//                     message: 'Please enter a valid URL starting with http or https'
//                   }
//                 })}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
//                 placeholder="https://facebook.com/username"
//               />
//               {errors.facebook && (
//                 <p className="mt-1 text-sm text-red-600">{errors.facebook.message}</p>
//               )}
//             </div>

//             {/* Instagram */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 Instagram
//               </label>
//               <input
//                 type="url"
//                 {...register('instagram', {
//                   pattern: {
//                     value: /^https?:\/\/.+/,
//                     message: 'Please enter a valid URL starting with http or https'
//                   }
//                 })}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
//                 placeholder="https://instagram.com/username"
//               />
//               {errors.instagram && (
//                 <p className="mt-1 text-sm text-red-600">{errors.instagram.message}</p>
//               )}
//             </div>

//             {/* YouTube */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 YouTube
//               </label>
//               <input
//                 type="url"
//                 {...register('youtube', {
//                   pattern: {
//                     value: /^https?:\/\/.+/,
//                     message: 'Please enter a valid URL starting with http or https'
//                   }
//                 })}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
//                 placeholder="https://youtube.com/@channel"
//               />
//               {errors.youtube && (
//                 <p className="mt-1 text-sm text-red-600">{errors.youtube.message}</p>
//               )}
//             </div>

//             {/* LinkedIn */}
//             <div>
//               <label className="block text-sm font-medium text-gray-700 mb-2">
//                 LinkedIn
//               </label>
//               <input
//                 type="url"
//                 {...register('linkedin', {
//                   pattern: {
//                     value: /^https?:\/\/.+/,
//                     message: 'Please enter a valid URL starting with http or https'
//                   }
//                 })}
//                 className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
//                 placeholder="https://linkedin.com/in/username"
//               />
//               {errors.linkedin && (
//                 <p className="mt-1 text-sm text-red-600">{errors.linkedin.message}</p>
//               )}
//             </div>
//           </div>
//         </div>

//         {/* Submit Buttons */}
//         <div className="flex justify-end space-x-4">
//           <button
//             type="button"
//             onClick={() => navigate('/console/doctors')}
//             className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 font-medium transition-colors"
//           >
//             Cancel
//           </button>
//           <button
//             type="submit"
//             disabled={loading}
//             className="px-6 py-2 bg-[#00332f] text-white rounded-md hover:bg-opacity-90 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
//           >
//             {loading ? 'Saving...' : (isEdit ? 'Update Doctor' : 'Add Doctor')}
//           </button>
//         </div>
//       </form>
//     </div>
//   );
// };

// export default DoctorForm;



import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router';
import axios from 'axios';

const DoctorForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [branches, setBranches] = useState([]);
  const [loadingBranches, setLoadingBranches] = useState(true);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);

  const [weeklySlots, setWeeklySlots] = useState({
    monday: { isActive: false, from: "", to: "", interval: "", slots: [] },
    tuesday: { isActive: false, from: "", to: "", interval: "", slots: [] },
    wednesday: { isActive: false, from: "", to: "", interval: "", slots: [] },
    thursday: { isActive: false, from: "", to: "", interval: "", slots: [] },
    friday: { isActive: false, from: "", to: "", interval: "", slots: [] },
    saturday: { isActive: false, from: "", to: "", interval: "", slots: [] },
    sunday: { isActive: false, from: "", to: "", interval: "", slots: [] },
  });

  const daysOfWeek = [
    { key: 'monday', label: 'Monday' },
    { key: 'tuesday', label: 'Tuesday' },
    { key: 'wednesday', label: 'Wednesday' },
    { key: 'thursday', label: 'Thursday' },
    { key: 'friday', label: 'Friday' },
    { key: 'saturday', label: 'Saturday' },
    { key: 'sunday', label: 'Sunday' }
  ];

  const periodRanges = {
    morning: { start: "06:00", end: "12:00" },
    afternoon: { start: "12:00", end: "17:00" },
    evening: { start: "17:00", end: "21:00" },
    night: { start: "21:00", end: "23:59" },
  };

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
    reset
  } = useForm({
    defaultValues: {
      name: '',
      email: '',
      phone: '',
      specialization: '',
      qualification: '',
      experience: '',
      license_number: '',
      address: '',
      date_of_birth: '',
      gender: '',
      consultation_fee: '',
      branch_id: '',
      status: 'active',
      profileImage: '',
      facebook: '',
      instagram: '',
      youtube: '',
      linkedin: '',
    }
  });

  // Helper functions for time conversion
  const toMinutes = (time) => {
    if (!time) return 0;
    const [h, m] = time.split(":").map(Number);
    return h * 60 + m;
  };

  const toTime = (mins) => {
    const h = String(Math.floor(mins / 60)).padStart(2, "0");
    const m = String(mins % 60).padStart(2, "0");
    return `${h}:${m}`;
  };

  useEffect(() => {
    fetchBranches();
    if (isEdit) {
      fetchDoctor();
    }
  }, [id, isEdit]);

  const fetchBranches = async () => {
    try {
      setLoadingBranches(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`${import.meta.env.VITE_CONSOLE_API_URL}/branches`, {
        headers: {
          Authorization: `Bearer ${token}`
        },
        params: {
          limit: 100
        }
      });

      if (response.data?.success) {
        setBranches(response.data.data.docs);
      }
    } catch (err) {
      console.error('Error fetching branches:', err);
      setError('Failed to fetch branches. Please try again.');
    } finally {
      setLoadingBranches(false);
    }
  };

  const fetchDoctor = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`${import.meta.env.VITE_CONSOLE_API_URL}/doctors/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.data?.success) {
        const doctor = response.data.data;

        // Format date for input
        const formattedDate = doctor.date_of_birth
          ? new Date(doctor.date_of_birth).toISOString().split('T')[0]
          : '';

        // Handle weekly slots - ensure proper structure
        let processedWeeklySlots = {
          monday: { isActive: false, from: "", to: "", interval: "", slots: [] },
          tuesday: { isActive: false, from: "", to: "", interval: "", slots: [] },
          wednesday: { isActive: false, from: "", to: "", interval: "", slots: [] },
          thursday: { isActive: false, from: "", to: "", interval: "", slots: [] },
          friday: { isActive: false, from: "", to: "", interval: "", slots: [] },
          saturday: { isActive: false, from: "", to: "", interval: "", slots: [] },
          sunday: { isActive: false, from: "", to: "", interval: "", slots: [] }
        };

        if (doctor.weeklySlots) {
          // Merge existing weeklySlots with default structure
          Object.keys(processedWeeklySlots).forEach(day => {
            if (doctor.weeklySlots[day]) {
              processedWeeklySlots[day] = {
                ...processedWeeklySlots[day],
                ...doctor.weeklySlots[day]
              };
            }
          });
        }

        setWeeklySlots(processedWeeklySlots);

        // Set form values
        reset({
          name: doctor.name || '',
          email: doctor.email || '',
          phone: doctor.phone || '',
          specialization: doctor.specialization || '',
          qualification: doctor.qualification || '',
          experience: doctor.experience || '',
          license_number: doctor.license_number || '',
          address: doctor.address || '',
          date_of_birth: formattedDate,
          gender: doctor.gender || '',
          consultation_fee: doctor.consultation_fee || '',
          branch_id: doctor.branch_id?._id || '',
          status: doctor.status || 'active',
          profileImage: doctor.profileImage || '',
          facebook: doctor.facebook || '',
          instagram: doctor.instagram || '',
          youtube: doctor.youtube || '',
          linkedin: doctor.linkedin || '',
        });

        // Set photo preview if doctor has a profile image
        if (doctor.profileImage) {
          setPhotoPreview(doctor.profileImage);
        }
      }
    } catch (err) {
      console.error('Error fetching doctor:', err);
      setError('Failed to fetch doctor details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoChange = (event) => {
    const file = event.target.files[0];

    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }

    // Validate file size (5 MB limit)
    if (file.size > 5 * 1024 * 1024) {
      setError("Image size should be less than 5MB.");
      return;
    }

    // Store file for upload
    setPhotoFile(file);

    // Generate image preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPhotoPreview(e.target.result);
    };
    reader.readAsDataURL(file);
  };

  const removePhoto = () => {
    setPhotoFile(null);
    setPhotoPreview(null);
    setValue('profileImage', '');
  };

  const toggleDayActive = (dayKey) => {
    setWeeklySlots((prev) => ({
      ...prev,
      [dayKey]: {
        ...prev[dayKey],
        isActive: !prev[dayKey].isActive,
        slots: !prev[dayKey].isActive ? [] : prev[dayKey].slots,
      },
    }));
  };

  const updateWeeklyConfig = (dayKey, field, value) => {
    setWeeklySlots((prev) => ({
      ...prev,
      [dayKey]: { ...prev[dayKey], [field]: value },
    }));
  };

  const generateIntervalSlots = (dayKey) => {
    const { from, to, interval } = weeklySlots[dayKey];
    
    if (!from || !to || !interval) {
      alert("Please set From, To and Interval first.");
      return;
    }

    if (toMinutes(from) >= toMinutes(to)) {
      alert("'From' time must be before 'To' time.");
      return;
    }

    if (Number(interval) <= 0) {
      alert("Interval must be greater than 0 minutes.");
      return;
    }

    const slots = [];
    let start = from;
    
    while (start < to) {
      const [h, m] = start.split(":").map(Number);
      const endMins = h * 60 + m + Number(interval);
      const end = `${String(Math.floor(endMins / 60)).padStart(2, "0")}:${String(endMins % 60).padStart(2, "0")}`;
      
      if (end > to) break;

      slots.push({ from: start, to: end });
      start = end;
    }

    setWeeklySlots((prev) => ({
      ...prev,
      [dayKey]: { 
        ...prev[dayKey], 
        slots,
        from: prev[dayKey].from,
        to: prev[dayKey].to,
        interval: prev[dayKey].interval
      }
    }));
  };

  const generatePeriodSlots = (dayKey, period) => {
    const { from, to, interval } = weeklySlots[dayKey];
    const { start, end } = periodRanges[period];

    if (!from || !to || !interval) {
      alert("Please set From, To and Interval first.");
      return;
    }

    if (Number(interval) <= 0) {
      alert("Interval must be greater than 0 minutes.");
      return;
    }

    const userFrom = toMinutes(from);
    const userTo = toMinutes(to);
    const periodFrom = toMinutes(start);
    const periodTo = toMinutes(end);

    // Find common range (intersection)
    const actualStartMin = Math.max(userFrom, periodFrom);
    const actualEndMin = Math.min(userTo, periodTo);

    if (actualStartMin >= actualEndMin) {
      alert("No valid time found in this period.");
      return;
    }

    const actualStart = toTime(actualStartMin);
    const actualEnd = toTime(actualEndMin);

    const slots = [];
    let startTime = actualStart;
    
    while (startTime < actualEnd) {
      const [h, m] = startTime.split(":").map(Number);
      const endMins = h * 60 + m + Number(interval);
      const endTime = `${String(Math.floor(endMins / 60)).padStart(2, "0")}:${String(endMins % 60).padStart(2, "0")}`;
      
      if (endTime > actualEnd) break;

      slots.push({ from: startTime, to: endTime });
      startTime = endTime;
    }

    setWeeklySlots((prev) => ({
      ...prev,
      [dayKey]: { 
        ...prev[dayKey], 
        slots: [...prev[dayKey].slots, ...slots],
        from: prev[dayKey].from,
        to: prev[dayKey].to,
        interval: prev[dayKey].interval
      }
    }));
  };

  const addManualSlot = (dayKey) => {
    setWeeklySlots((prev) => ({
      ...prev,
      [dayKey]: {
        ...prev[dayKey],
        slots: [...prev[dayKey].slots, { from: "", to: "" }],
      },
    }));
  };

  const updateWeeklySlot = (dayKey, index, field, value) => {
    setWeeklySlots((prev) => ({
      ...prev,
      [dayKey]: {
        ...prev[dayKey],
        slots: prev[dayKey].slots.map((slot, i) =>
          i === index ? { ...slot, [field]: value } : slot
        ),
      },
    }));
  };

  const removeSlotFromDay = (dayKey, index) => {
    setWeeklySlots((prev) => ({
      ...prev,
      [dayKey]: {
        ...prev[dayKey],
        slots: prev[dayKey].slots.filter((_, i) => i !== index),
      },
    }));
  };

  // Validation for weekly slots
  const validateWeeklySlots = () => {
    const activeDays = Object.keys(weeklySlots).filter(day => weeklySlots[day].isActive);
    
    if (activeDays.length === 0) {
      alert("Please set availability for at least one day.");
      return false;
    }

    for (const day of activeDays) {
      const daySlots = weeklySlots[day];
      
      // Check if slots exist for active days
      if (daySlots.slots.length === 0) {
        alert(`Please add at least one time slot for ${day}`);
        return false;
      }
      
      // Validate each slot
      for (const slot of daySlots.slots) {
        if (!slot.from || !slot.to) {
          alert(`Please fill in both from and to times for all slots in ${day}`);
          return false;
        }

        if (toMinutes(slot.from) >= toMinutes(slot.to)) {
          alert(`'From' time must be before 'To' time in ${day}`);
          return false;
        }
      }

      // Check for overlapping slots
      const sortedSlots = [...daySlots.slots].sort((a, b) => toMinutes(a.from) - toMinutes(b.from));
      for (let i = 0; i < sortedSlots.length - 1; i++) {
        if (toMinutes(sortedSlots[i].to) > toMinutes(sortedSlots[i + 1].from)) {
          alert(`Overlapping time slots detected in ${day}`);
          return false;
        }
      }
    }
    
    return true;
  };

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      setError(null);

      // Validate weekly slots before submission
      if (!validateWeeklySlots()) {
        setLoading(false);
        return;
      }

      // Debug: Check weeklySlots structure
      console.log("Weekly Slots to be saved:", weeklySlots);
      console.log("Weekly Slots JSON:", JSON.stringify(weeklySlots, null, 2));

      const formData = new FormData();

      // Add all basic form data
      Object.keys(data).forEach((key) => {
        if (key !== "profileImage") {
          formData.append(key, data[key] ?? "");
        }
      });

      // ✅ Add weekly slots in correct format
      formData.append("weeklySlots", JSON.stringify(weeklySlots));

      // ✅ Add Profile Image
      if (photoFile instanceof File) {
        formData.append("profileImage", photoFile);
      } else if (isEdit && typeof data.profileImage === "string") {
        formData.append("profileImage", data.profileImage);
      }

      // API Auth + URL
      const token = localStorage.getItem("token");

      const url = isEdit
        ? `${import.meta.env.VITE_CONSOLE_API_URL}/doctors/${id}`
        : `${import.meta.env.VITE_CONSOLE_API_URL}/doctors`;

      const method = isEdit ? "put" : "post";

      const response = await axios[method](url, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.data?.success) {
        navigate("/console/doctors");
      }
    } catch (err) {
      console.error("Error saving doctor:", err);
      setError(
        err.response?.data?.message ||
        "Failed to save doctor. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const specializations = [
    'Cardiology', 'Dermatology', 'Endocrinology', 'Gastroenterology', 'General Medicine',
    'Gynecology', 'Neurology', 'Oncology', 'Orthopedics', 'Pediatrics', 'Psychiatry',
    'Pulmonology', 'Radiology', 'Surgery', 'Urology', 'Other'
  ];

  if (loadingBranches) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#00332f]"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEdit ? 'Edit Doctor' : 'Add New Doctor'}
          </h1>
          <p className="text-gray-600">
            {isEdit ? 'Update doctor information' : 'Add a new doctor to your hospital'}
          </p>
        </div>
        <button
          onClick={() => navigate('/console/doctors')}
          className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg font-medium transition-colors"
        >
          Back to List
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Information */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h2>

          {/* Photo Upload */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Profile Photo
            </label>
            <div className="flex items-center space-x-6">
              <div className="shrink-0">
                {photoPreview ? (
                  <img
                    className="h-20 w-20 object-cover rounded-full border-2 border-gray-300"
                    src={photoPreview}
                    alt="Doctor preview"
                  />
                ) : (
                  <div className="h-20 w-20 rounded-full bg-gray-200 flex items-center justify-center border-2 border-gray-300">
                    <svg className="h-8 w-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                )}
              </div>
              <div className="flex-1">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-[#00332f] file:text-white hover:file:bg-opacity-90"
                />
                <p className="mt-1 text-xs text-gray-500">PNG, JPG, GIF up to 5MB</p>
                {photoPreview && (
                  <button
                    type="button"
                    onClick={removePhoto}
                    className="mt-2 text-sm text-red-600 hover:text-red-800"
                  >
                    Remove photo
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name *
              </label>
              <input
                type="text"
                {...register('name', {
                  required: 'Name is required',
                  minLength: { value: 2, message: 'Name must be at least 2 characters' }
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
                placeholder="Enter doctor's full name"
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
              )}
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address *
              </label>
              <input
                type="email"
                {...register('email', {
                  required: 'Email is required',
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: 'Invalid email address'
                  }
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
                placeholder="Enter email address"
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
              )}
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number *
              </label>
              <input
                type="tel"
                {...register('phone', {
                  required: 'Phone number is required',
                  pattern: {
                    value: /^[0-9]{10}$/,
                    message: 'Phone number must be 10 digits'
                  }
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
                placeholder="Enter 10-digit phone number"
              />
              {errors.phone && (
                <p className="mt-1 text-sm text-red-600">{errors.phone.message}</p>
              )}
            </div>

            {/* Gender */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Gender *
              </label>
              <select
                {...register('gender', { required: 'Gender is required' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
              >
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
              {errors.gender && (
                <p className="mt-1 text-sm text-red-600">{errors.gender.message}</p>
              )}
            </div>

            {/* Date of Birth */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date of Birth *
              </label>
              <input
                type="date"
                {...register('date_of_birth', { required: 'Date of birth is required' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
              />
              {errors.date_of_birth && (
                <p className="mt-1 text-sm text-red-600">{errors.date_of_birth.message}</p>
              )}
            </div>

            {/* Branch */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Branch *
              </label>
              <select
                {...register('branch_id', { required: 'Branch is required' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
              >
                <option value="">Select Branch</option>
                {branches.map((branch) => (
                  <option key={branch._id} value={branch._id}>
                    {branch.name}
                  </option>
                ))}
              </select>
              {errors.branch_id && (
                <p className="mt-1 text-sm text-red-600">{errors.branch_id.message}</p>
              )}
            </div>
          </div>

          {/* Address */}
          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Address *
            </label>
            <textarea
              {...register('address', { required: 'Address is required' })}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
              placeholder="Enter complete address"
            />
            {errors.address && (
              <p className="mt-1 text-sm text-red-600">{errors.address.message}</p>
            )}
          </div>
        </div>

        {/* Professional Information */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Professional Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Specialization */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Specialization *
              </label>
              <select
                {...register('specialization', { required: 'Specialization is required' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
              >
                <option value="">Select Specialization</option>
                {specializations.map((spec) => (
                  <option key={spec} value={spec}>
                    {spec}
                  </option>
                ))}
              </select>
              {errors.specialization && (
                <p className="mt-1 text-sm text-red-600">{errors.specialization.message}</p>
              )}
            </div>

            {/* Qualification */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Qualification *
              </label>
              <input
                type="text"
                {...register('qualification', { required: 'Qualification is required' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
                placeholder="e.g., MBBS, MD, MS"
              />
              {errors.qualification && (
                <p className="mt-1 text-sm text-red-600">{errors.qualification.message}</p>
              )}
            </div>

            {/* Experience */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Experience (Years) *
              </label>
              <input
                type="number"
                min="0"
                max="50"
                {...register('experience', {
                  required: 'Experience is required',
                  min: { value: 0, message: 'Experience cannot be negative' },
                  max: { value: 50, message: 'Experience cannot exceed 50 years' }
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
                placeholder="Enter years of experience"
              />
              {errors.experience && (
                <p className="mt-1 text-sm text-red-600">{errors.experience.message}</p>
              )}
            </div>

            {/* License Number */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                License Number *
              </label>
              <input
                type="text"
                {...register('license_number', { required: 'License number is required' })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
                placeholder="Enter medical license number"
              />
              {errors.license_number && (
                <p className="mt-1 text-sm text-red-600">{errors.license_number.message}</p>
              )}
            </div>

            {/* Consultation Fee */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Consultation Fee (₹) *
              </label>
              <input
                type="number"
                min="0"
                {...register('consultation_fee', {
                  required: 'Consultation fee is required',
                  min: { value: 0, message: 'Fee cannot be negative' }
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
                placeholder="Enter consultation fee"
              />
              {errors.consultation_fee && (
                <p className="mt-1 text-sm text-red-600">{errors.consultation_fee.message}</p>
              )}
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                {...register('status')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="suspended">Suspended</option>
              </select>
            </div>
          </div>
        </div>

        {/* Weekly Slots Management */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Weekly Availability Slots *
          </h2>
          <p className="text-sm text-gray-600 mb-4">
            Set doctor's weekly availability. At least one day must be active with valid time slots.
          </p>

          <div className="space-y-4">
            {daysOfWeek.map((day) => (
              <div key={day.key} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <label className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={weeklySlots[day.key].isActive}
                      onChange={() => toggleDayActive(day.key)}
                      className="h-4 w-4 text-[#00332f]"
                    />
                    <span className="font-medium text-gray-900">{day.label}</span>
                  </label>
                </div>

                {weeklySlots[day.key].isActive && (
                  <div className="bg-gray-50 p-4 rounded-md mb-4 space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          From Time *
                        </label>
                        <input
                          type="time"
                          value={weeklySlots[day.key].from}
                          onChange={(e) =>
                            updateWeeklyConfig(day.key, "from", e.target.value)
                          }
                          className="w-full px-2 py-1 border rounded text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          To Time *
                        </label>
                        <input
                          type="time"
                          value={weeklySlots[day.key].to}
                          onChange={(e) =>
                            updateWeeklyConfig(day.key, "to", e.target.value)
                          }
                          className="w-full px-2 py-1 border rounded text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-xs text-gray-500 mb-1">
                          Interval (Minutes) *
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={weeklySlots[day.key].interval}
                          onChange={(e) =>
                            updateWeeklyConfig(day.key, "interval", e.target.value)
                          }
                          className="w-full px-2 py-1 border rounded text-sm"
                          placeholder="e.g., 30"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => generateIntervalSlots(day.key)}
                      className="bg-blue-600 text-white px-3 py-1 w-full rounded text-sm hover:bg-blue-700"
                    >
                      Auto Generate Slots
                    </button>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                      {["morning", "afternoon", "evening", "night"].map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => generatePeriodSlots(day.key, p)}
                          className="bg-[#00332f] text-white py-1 rounded text-xs hover:bg-opacity-90"
                        >
                          {p.charAt(0).toUpperCase() + p.slice(1)}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => addManualSlot(day.key)}
                      className="bg-gray-800 text-white px-3 py-1 w-full rounded text-sm hover:bg-gray-700"
                    >
                      + Add Manual Slot
                    </button>
                  </div>
                )}

                {/* Slot List */}
                {weeklySlots[day.key].isActive && (
                  <div className="space-y-2">
                    {weeklySlots[day.key].slots.length > 0 ? (
                      weeklySlots[day.key].slots.map((slot, index) => (
                        <div
                          key={index}
                          className="flex items-center space-x-2 bg-gray-50 p-2 border rounded"
                        >
                          <input
                            type="time"
                            value={slot.from}
                            onChange={(e) =>
                              updateWeeklySlot(day.key, index, "from", e.target.value)
                            }
                            className="px-2 py-1 border rounded text-sm w-28"
                          />
                          <span className="text-gray-500">to</span>
                          <input
                            type="time"
                            value={slot.to}
                            onChange={(e) =>
                              updateWeeklySlot(day.key, index, "to", e.target.value)
                            }
                            className="px-2 py-1 border rounded text-sm w-28"
                          />
                          <button
                            type="button"
                            onClick={() => removeSlotFromDay(day.key, index)}
                            className="bg-red-500 text-white px-2 py-1 rounded text-sm hover:bg-red-600 ml-auto"
                          >
                            Remove
                          </button>
                        </div>
                      ))
                    ) : (
                      <div className="text-center text-gray-500 py-3 border-2 border-dashed rounded">
                        No slots yet. Set times & generate slots.
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Social Media Links */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Social Media Links</h2>
          <p className="text-sm text-gray-600 mb-4">Add the doctor's official social profiles (optional). Use full URLs starting with https://</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Facebook */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Facebook
              </label>
              <input
                type="url"
                {...register('facebook', {
                  pattern: {
                    value: /^https?:\/\/.+/,
                    message: 'Please enter a valid URL starting with http or https'
                  }
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
                placeholder="https://facebook.com/username"
              />
              {errors.facebook && (
                <p className="mt-1 text-sm text-red-600">{errors.facebook.message}</p>
              )}
            </div>

            {/* Instagram */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Instagram
              </label>
              <input
                type="url"
                {...register('instagram', {
                  pattern: {
                    value: /^https?:\/\/.+/,
                    message: 'Please enter a valid URL starting with http or https'
                  }
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
                placeholder="https://instagram.com/username"
              />
              {errors.instagram && (
                <p className="mt-1 text-sm text-red-600">{errors.instagram.message}</p>
              )}
            </div>

            {/* YouTube */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                YouTube
              </label>
              <input
                type="url"
                {...register('youtube', {
                  pattern: {
                    value: /^https?:\/\/.+/,
                    message: 'Please enter a valid URL starting with http or https'
                  }
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
                placeholder="https://youtube.com/@channel"
              />
              {errors.youtube && (
                <p className="mt-1 text-sm text-red-600">{errors.youtube.message}</p>
              )}
            </div>

            {/* LinkedIn */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                LinkedIn
              </label>
              <input
                type="url"
                {...register('linkedin', {
                  pattern: {
                    value: /^https?:\/\/.+/,
                    message: 'Please enter a valid URL starting with http or https'
                  }
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#00332f]"
                placeholder="https://linkedin.com/in/username"
              />
              {errors.linkedin && (
                <p className="mt-1 text-sm text-red-600">{errors.linkedin.message}</p>
              )}
            </div>
          </div>
        </div>

        {/* Submit Buttons */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={() => navigate('/console/doctors')}
            className="px-6 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-[#00332f] text-white rounded-md hover:bg-opacity-90 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Saving...' : (isEdit ? 'Update Doctor' : 'Add Doctor')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default DoctorForm;