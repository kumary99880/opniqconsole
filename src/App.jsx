import { useState } from 'react'
import './App.css'
import useAuth, { AuthProvider } from './contexts/AuthContext'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import AdminLayout from './screens/admin/layouts/AdminLayout'
import DoctorLayout from './screens/doctor/layouts/DoctorLayout'
import AdminDashboard from './screens/admin/AdminDashboard'
import HospitalList from './screens/admin/hospitals/HospitalList'
import HospitalForm from './screens/admin/hospitals/HospitalForm'

import HospitalDetail from './screens/admin/hospitals/HospitalDetail'
import SpecialtyList from './screens/admin/specialties/SpecialtyList'
import SpecialtyForm from './screens/admin/specialties/SpecialtyForm'
import AppointmentList from './screens/admin/appointments/AppointmentList'
import AppointmentForm from './screens/admin/appointments/AppointmentForm'
import AdminAppointment from './screens/admin/appointments/AdminAppointment'
import AppointmentDetail from './screens/admin/appointments/AppointmentDetail'
import UsersList from './screens/admin/users/UsersList'
import SlideList from './screens/admin/slides/SlideList'
import SlideForm from './screens/admin/slides/SlideForm'
import AdminOfferList from './screens/admin/offers/OfferList'
import OfferForm from './screens/admin/offers/OfferForm'
import AdminReports from './screens/admin/AdminReports'

import CreateBranchScreen from './screens/admin/branches/CreateBranchScreen'
import EditBranchScreen from './screens/admin/branches/EditBranchScreen'
import AdminBranchList from './screens/admin/branches/BranchList'
import BranchDetailScreen from './screens/admin/branches/BranchDetailScreen'
import Login from './screens/auth/Login'
import ConsoleLayout from './screens/console/layouts/ConsoleLayout'
import ConsoleDashboard from './screens/console/ConsoleDashboard'
import ConsoleAppointmentList from './screens/console/appointments/ConsoleAppointmentList'
import ConsoleAppointmentDetail from './screens/console/appointments/ConsoleAppointmentDetail'
import PrivacyPolicy from './screens/PrivacyPolicy'
import BranchList from './screens/console/branches/BranchList'
import OfferList from './screens/console/offers/OfferList'
import ConsoleOfferForm from './screens/console/offers/ConsoleOfferForm'
import ConsoleReports from './screens/console/ConsoleReports'
import ChangePassword from './screens/console/ChangePassword'
import DoctorChangePassword from './screens/doctor/DoctorChangePassword'
import DoctorList from './screens/console/doctors/DoctorList'
import DoctorForm from './screens/console/doctors/DoctorForm'
import DoctorDetail from './screens/console/doctors/DoctorDetail'
import Home from './screens/Home'
import PatientList from './screens/console/Patients/PatientList'
import PatientForm from './screens/console/Patients/PatientForm'
import ConsoleAppointmentForm from './screens/console/appointments/ConsoleAppointmentForm'
import PatientDetail from './screens/console/Patients/Patientdetail'
import BranchDetail from './screens/console/branches/BranchDeatil'
import SpecialtyDetail from './screens/admin/specialties/SpecialtyDetail'
import AdminDoctorList from './screens/admin/Doctor/AdminDoctorList'
import AdminDoctorDetail from './screens/admin/Doctor/AdminDoctorDetail'
import UserDetail from './screens/admin/users/UserDetail'

import PasswordReset from './screens/admin/ResetPassword'
import DoctorAppointment from './screens/doctor/Appointment/DoctorAppointment'

import VideoList from './screens/doctor/Video/VideoList'
import VideoDetail from './screens/doctor/Video/VideoDetail'
import EditVideoForm from './screens/doctor/Video/EditVideoForm'
import DoctorAppointmentDetail from './screens/doctor/Appointment/DoctorAppointmentDetail'
import DoctorAppointmentForm from './screens/doctor/Appointment/DoctorAppointmentForm'
import VideoUploadForm from './screens/doctor/Video/VideoUploadForm'
import NewAppointmentForm from './screens/NewAppointmentForm'
import RescheduleAppointmentForm from './screens/admin/appointments/RescheduleAppointmentForm'
import DoctorLeaveManager from './screens/doctor/Leave/DoctorLeaveManagerForm'
import CheckAvailability from './screens/doctor/Leave/CheckAvailability'
import LeaveList from './screens/doctor/Leave/LeaveList'
import LeaveDetail from './screens/doctor/Leave/LeaveDetail'
import MembershipIndex from './screens/admin/Membership/MembershipIndex'
import MembershipForm from './screens/admin/Membership/MembershipForm'

import CheckoutPage from './screens/CheckoutPage '
import Register from './screens/Register'


function App() {

  const doctorId = localStorage.getItem("uid");

  return (
    <>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path={'/'} element={<Home />}></Route>
            <Route path={'/register'} element={<Register />}></Route>
            <Route path={'/check-out'} element={<CheckoutPage />}></Route>

           

            <Route path={'/login'} element={<Login />}></Route>
            <Route path='/admin/appointments/form' element={<AdminAppointment />}></Route>
            <Route element={<AdminLayout />}>

              <Route path='/admin/dashboard' element={<AdminDashboard />}></Route>
              <Route path='/admin/reports' element={<AdminReports />}></Route>

              {/* Hospital Routes */}
              <Route path='/admin/hospitals' element={<HospitalList />}></Route>
              <Route path='/admin/hospitals/add' element={<HospitalForm />}></Route>
              <Route path='/admin/hospitals/:id' element={<HospitalDetail />}></Route>
              <Route path='/admin/hospitals/:id/edit' element={<HospitalForm />}></Route>
              <Route path='/admin/hospitals/:id/reset-password' element={<PasswordReset />}></Route>
              <Route path='/admin/hospitals/:hospitalId/branches/create' element={<CreateBranchScreen />}></Route>

              {/* Branch Routes */}
              <Route path='/admin/branches' element={<AdminBranchList />}></Route>
              <Route path='/admin/branches/:id' element={<BranchDetailScreen />}></Route>
              <Route path='/admin/branches/:id/edit' element={<EditBranchScreen />}></Route>

              {/* Membership */}
               <Route path={'/admin/membership'} element={<MembershipIndex />}></Route>
               <Route path="/admin/memberships/create" element={<MembershipForm />} />
                <Route path="/admin/memberships/edit/:id" element={<MembershipForm />} />


              {/* Branch Routes */}
              <Route path='/admin/doctors' element={< AdminDoctorList />}></Route>
              <Route path='/admin/doctors/:id' element={<AdminDoctorDetail />}></Route>
              {/* <Route path='/admin/branches/:id/edit' element={<EditBranchScreen />}></Route> */}

              {/* Specialty Routes */}
              <Route path='/admin/specialties' element={<SpecialtyList />}></Route>
              <Route path='/admin/specialties/add' element={<SpecialtyForm />}></Route>
              <Route path='/admin/specialties/:id/edit' element={<SpecialtyForm />}></Route>
              <Route path='/admin/specialties/:id' element={<SpecialtyDetail />}></Route>

              {/* Appointment Routes */}
              <Route path='/admin/appointments' element={<AppointmentList />}></Route>
              <Route path='/admin/appointments/new' element={<AppointmentForm />}></Route>
              <Route path='/admin/appointments/:id/:branch_id/reschedule' element={<RescheduleAppointmentForm />}></Route>
              <Route path='/admin/appointments/:id' element={<AppointmentDetail />}></Route>
              <Route path='/admin/appointments/:id/edit' element={<AppointmentForm />}></Route>

              {/* User Routes */}
              <Route path='/admin/users' element={<UsersList />}></Route>
              <Route path='/admin/users/:id' element={<UserDetail />}></Route>

              {/* Slide Routes */}
              <Route path='/admin/slides' element={<SlideList />}></Route>
              <Route path='/admin/slides/add' element={<SlideForm />}></Route>
              <Route path='/admin/slides/:id/edit' element={<SlideForm />}></Route>

              {/* Offer Routes */}
              <Route path='/admin/offers' element={<AdminOfferList />}></Route>
              <Route path='/admin/offers/add' element={<OfferForm />}></Route>
              <Route path='/admin/offers/:id/edit' element={<OfferForm />}></Route>
            </Route>


            <Route element={<ConsoleLayout />}>
              <Route path='/console/dashboard' element={<ConsoleDashboard />}></Route>
              <Route path='/console/reports' element={<ConsoleReports />}></Route>

              {/* Appointment Routes */}
              <Route path='/console/appointments' element={<ConsoleAppointmentList />}></Route>
              <Route path='/console/appointments/:id' element={<ConsoleAppointmentDetail />}></Route>
              <Route path='/console/appointments/add' element={<ConsoleAppointmentForm />}></Route>

              {/* Branch Routes */}
              <Route path='/console/branches' element={<BranchList />}></Route>
              <Route path='/console/branches/:id' element={<BranchDetail />}></Route>


              {/* Doctor Routes */}
              <Route path='/console/doctors' element={<DoctorList />}></Route>
              <Route path='/console/doctors/add' element={<DoctorForm />}></Route>
              <Route path='/console/doctors/:id' element={<DoctorDetail />}></Route>
              <Route path='/console/doctors/:id/edit' element={<DoctorForm />}></Route>

              {/* Branch Patient */}
              <Route path='/console/patients' element={<PatientList />}></Route>
              <Route path='/console/patients/add' element={<PatientForm />}></Route>
              <Route path='/console/patients/:id' element={<PatientDetail />}></Route>
              <Route path='/console/patients/:id/edit' element={<PatientForm />}></Route>

              {/* Offer Routes */}
              <Route path='/console/offers' element={<OfferList />}></Route>
              <Route path='/console/offers/add' element={<ConsoleOfferForm />}></Route>


            </Route>

            <Route element={<DoctorLayout />}>
              <Route path='/doctor/dashboard' element={<ConsoleDashboard />}></Route>

              {/* Appointment */}
              <Route path='/doctor/appointments' element={<DoctorAppointment />}></Route>
              <Route path='/doctor/appointments/:id' element={<DoctorAppointmentDetail />}></Route>
              <Route path='/doctor/appointments/:id/:branch_id/edit' element={<DoctorAppointmentForm />}></Route>

              {/* video */}
              <Route path='/doctor/videos' element={<VideoList />}></Route>
              <Route path='/doctor/video/:id' element={<VideoDetail />}></Route>
              <Route path='/doctor/video/:id/edit' element={<EditVideoForm />}></Route>
              <Route path='/doctor/video/add' element={<VideoUploadForm />}></Route>

              {/* Leave */}
              <Route path='/doctor/leaves/add' element={<DoctorLeaveManager />}></Route>
              <Route path='/doctor/leaves/:leaveId' element={<LeaveDetail />}></Route>
              <Route path='/doctor/check' element={<CheckAvailability  />}></Route>
              <Route path='/doctor/leaves' element={<LeaveList  />}></Route>
            </Route>


            {/* User Routes */}
            <Route path='/console/change-password' element={<ChangePassword />}></Route>

            {/* doctor password change */}
            <Route path='/doctor/change-password' element={<DoctorChangePassword />}></Route>


            {/* Privacy Policy Route */}
            <Route path='/privacy-policy' element={<PrivacyPolicy />}></Route>

            <Route path='/create-appointment' element={<NewAppointmentForm />}></Route>

          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </>
  )
}

export default App




// import React, { useState, useEffect } from 'react';
// import { useNavigate, useParams, Link } from 'react-router';
// import { useForm } from 'react-hook-form';
// import { format } from 'date-fns';
// import { ArrowLeft } from 'lucide-react';
// import axios from 'axios';

// const AppointmentForm = () => {
//   const navigate = useNavigate();
//   const { id } = useParams();
//   const isEditMode = Boolean(id);

//   const { register, handleSubmit, formState: { errors }, reset, watch, setValue } = useForm({
//     defaultValues: {
//       patientName: '',
//       patientGender: '',
//       patientAge: '',
//       phone: '',
//       patientLocation: '',
//       hospital: '',
//       branch: '',
//       doctor: '',
//       appointmentDateTime: '',
//       appointmentTime: '',
//       reason: '',
//       notes: '',
//       status: 'processing'
//     }
//   });

//   const watchHospital = watch('hospital');
//   const watchBranch = watch('branch');
//   const watchDoctor = watch('doctor');
//   const watchAppointmentDate = watch('appointmentDateTime');
//   const watchPatientPhone = watch('phone');

//   const [hospitals, setHospitals] = useState([]);
//   const [branches, setBranches] = useState([]);
//   const [doctors, setDoctors] = useState([]);
//   const [patients, setPatients] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [fetchingData, setFetchingData] = useState(true);
//   const [apiError, setApiError] = useState('');

//   // Doctor availability states
//   const [doctorAvailability, setDoctorAvailability] = useState(null);
//   const [availableSlots, setAvailableSlots] = useState([]);
//   const [selectedTimeSlot, setSelectedTimeSlot] = useState('');
//   const [loadingSlots, setLoadingSlots] = useState(false);
//   const [bookedSlots, setBookedSlots] = useState([]);
//   const [patientExistingAppointments, setPatientExistingAppointments] = useState([]);

//   const statusOptions = [
//     { value: 'scheduled', label: 'Scheduled' },
//     { value: 'completed', label: 'Completed' },
//     { value: 'cancelled', label: 'Cancelled' },
//     { value: 'no-show', label: 'No Show' },
//     { value: 'processing', label: 'Processing' }
//   ];

//   // Fetch hospitals
//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         const token = localStorage.getItem('token');
//         const hospitalsResponse = await axios.get(import.meta.env.VITE_ADMIN_API_URL + '/hospitals', {
//           headers: {
//             Authorization: `Bearer ${token}`
//           }
//         });

//         const patientsResponse = await axios.get(import.meta.env.VITE_ADMIN_API_URL + '/patients', {
//           headers: {
//             Authorization: `Bearer ${token}`
//           }
//         });

//         if (hospitalsResponse.data.success) {
//           setHospitals(hospitalsResponse.data.data.docs || []);
//         }

//         if (patientsResponse.data.success) {
//           setPatients(patientsResponse.data.data.docs || []);
//         }

//         setFetchingData(false);
//       } catch (error) {
//         console.error('Error fetching data:', error);
//         setApiError('Failed to load required data. Please try again.');
//         setFetchingData(false);
//       }
//     };

//     fetchData();
//   }, []);


//   // Fetch appointment data if in edit mode
// useEffect(() => {
//   const fetchAppointment = async () => {
//     if (!isEditMode) {
//       setFetchingData(false);
//       return;
//     }

//     try {
//       const token = localStorage.getItem('token');
//       const response = await axios.get(`${import.meta.env.VITE_ADMIN_API_URL}/appointments/${id}`, {
//         headers: {
//           Authorization: `Bearer ${token}`
//         }
//       });

//       if (!response.data.success) throw new Error('Failed to fetch appointment');

//       const appointment = response.data.data;

//       let formattedDateTime = '';
//       let appointmentTime = '';
      
//       if (appointment.appointmentDateTime) {
//         const appointmentDate = new Date(appointment.appointmentDateTime);
//         formattedDateTime = format(appointmentDate, "yyyy-MM-dd");
        
//         // FIX: Extract time in HH:mm format from the appointmentDateTime
//         appointmentTime = format(appointmentDate, "HH:mm");
//       }

//       // Set form values first
//       reset({
//         patientName: appointment.patient?._id || '',
//         patientGender: appointment.patient?.gender || '',
//         patientAge: appointment.patient?.age || '',
//         phone: appointment.patient?.phone || '',
//         patientLocation: appointment.patient?.location || '',
//         hospital: appointment.hospital?._id || '',
//         branch: appointment.branch?._id || '',
//         doctor: appointment.doctorId?._id || '',
//         appointmentDateTime: formattedDateTime,
//         appointmentTime: appointmentTime,
//         reason: appointment.reason || '',
//         notes: appointment.notes || '',
//         status: appointment.status || 'scheduled'
//       });

//       // FIX: Wait for availableSlots to be populated, then set the selected time slot
//       const waitForSlotsAndSetTime = () => {
//         if (availableSlots.length > 0 && appointmentTime) {
//           const existingSlot = availableSlots.find(slot => slot.time === appointmentTime);
//           if (existingSlot) {
//             setSelectedTimeSlot(existingSlot.slotId);
//             setValue('appointmentTime', appointmentTime);
//           }
//           setFetchingData(false);
//         } else {
//           // If slots aren't loaded yet, wait and try again
//           setTimeout(waitForSlotsAndSetTime, 100);
//         }
//       };

//       waitForSlotsAndSetTime();

//     } catch (error) {
//       console.error('Error fetching appointment:', error);
//       setApiError('Failed to load appointment data. Please try again.');
//       setFetchingData(false);
//     }
//   };

//   if (isEditMode) {
//     fetchAppointment();
//   }
// }, [id, isEditMode, reset, availableSlots, setValue]); // Added setValue to dependencies

// // Fetch doctor availability and slots when doctor is selected
// useEffect(() => {
//   const fetchDoctorAvailability = async () => {
//     if (!watchDoctor) {
//       setDoctorAvailability(null);
//       setAvailableSlots([]);
//       setBookedSlots([]);
//       return;
//     }

//     try {
//       setLoadingSlots(true);
//       const token = localStorage.getItem('token');
//       const response = await axios.get(
//         `${import.meta.env.VITE_ADMIN_API_URL}/doctors/${watchDoctor}`,
//         {
//           headers: { Authorization: `Bearer ${token}` }
//         }
//       );

//       if (response.data.success) {
//         const doctorData = response.data.data;
//         setDoctorAvailability(doctorData);

//         // Process available time slots from doctor data
//         if (doctorData.availableTimeSlots && doctorData.availableTimeSlots.length > 0) {
//           const processedSlots = doctorData.availableTimeSlots.map(slot => {
//             const formatTimeForDisplay = (time24) => {
//               const [hours, minutes] = time24.split(':').map(Number);
//               const period = hours >= 12 ? 'PM' : 'AM';
//               const hours12 = hours % 12 || 12;
//               return `${hours12}:${minutes.toString().padStart(2, '0')} ${period}`;
//             };

//             return {
//               from: slot.from,
//               to: slot.to,
//               category: slot.category,
//               displayTime: `${formatTimeForDisplay(slot.from)} - ${formatTimeForDisplay(slot.to)}`,
//               time: slot.from,
//               slotId: `${slot.from}-${slot.to}`
//             };
//           });
//           setAvailableSlots(processedSlots);

//           // FIX: If we're in edit mode and have appointment time, set the selected slot
//           if (isEditMode && watch('appointmentTime')) {
//             const currentTime = watch('appointmentTime');
//             const existingSlot = processedSlots.find(slot => slot.time === currentTime);
//             if (existingSlot) {
//               setSelectedTimeSlot(existingSlot.slotId);
//             }
//           }
//         } else {
//           setAvailableSlots([]);
//         }
//       }
//       setLoadingSlots(false);
//     } catch (error) {
//       console.error('Error fetching doctor availability:', error);
//       setDoctorAvailability(null);
//       setAvailableSlots([]);
//       setLoadingSlots(false);
//     }
//   };

//   fetchDoctorAvailability();
// }, [watchDoctor, isEditMode, watch]);

//   // Fetch branches when hospital changes
//   useEffect(() => {
//     const fetchBranchesAndDoctors = async () => {
//       try {
//         const token = localStorage.getItem("token");

//         // Fetch Branches
//         if (watchHospital) {
//           const branchRes = await axios.get(
//             `${import.meta.env.VITE_ADMIN_API_URL}/branches?hospital=${watchHospital}`,
//             {
//               headers: { Authorization: `Bearer ${token}` },
//             }
//           );

//           if (branchRes.data.success) {
//             setBranches(branchRes.data.data.docs || []);
//           }
//         } else {
//           setBranches([]);
//           setDoctors([]);
//           setDoctorAvailability(null);
//           setAvailableSlots([]);
//         }

//         // Fetch Doctors
//         if (watchBranch) {
//           const doctorRes = await axios.get(
//             `${import.meta.env.VITE_ADMIN_API_URL}/doctors?branch=${watchBranch}`,
//             {
//               headers: { Authorization: `Bearer ${token}` },
//             }
//           );

//           if (doctorRes.data.success) {
//             setDoctors(doctorRes.data.data.docs || []);
//           }
//         } else {
//           setDoctors([]);
//           setDoctorAvailability(null);
//           setAvailableSlots([]);
//         }
//       } catch (err) {
//         console.error("Error fetching branches/doctors:", err);
//         setBranches([]);
//         setDoctors([]);
//         setDoctorAvailability(null);
//         setAvailableSlots([]);
//       }
//     };

//     fetchBranchesAndDoctors();
//   }, [watchHospital, watchBranch]);

//   // Fetch doctor availability and slots when doctor is selected
//   useEffect(() => {
//     const fetchDoctorAvailability = async () => {
//       if (!watchDoctor) {
//         setDoctorAvailability(null);
//         setAvailableSlots([]);
//         setBookedSlots([]);
//         return;
//       }

//       try {
//         setLoadingSlots(true);
//         const token = localStorage.getItem('token');
//         const response = await axios.get(
//           `${import.meta.env.VITE_ADMIN_API_URL}/doctors/${watchDoctor}`,
//           {
//             headers: { Authorization: `Bearer ${token}` }
//           }
//         );

//         if (response.data.success) {
//           const doctorData = response.data.data;
//           setDoctorAvailability(doctorData);

//           // Process available time slots from doctor data
//           if (doctorData.availableTimeSlots && doctorData.availableTimeSlots.length > 0) {
//             const processedSlots = doctorData.availableTimeSlots.map(slot => {
//               // Convert 24-hour format to 12-hour format for display
//               const formatTimeForDisplay = (time24) => {
//                 const [hours, minutes] = time24.split(':').map(Number);
//                 const period = hours >= 12 ? 'PM' : 'AM';
//                 const hours12 = hours % 12 || 12;
//                 return `${hours12}:${minutes.toString().padStart(2, '0')} ${period}`;
//               };

//               return {
//                 from: slot.from,
//                 to: slot.to,
//                 category: slot.category,
//                 displayTime: `${formatTimeForDisplay(slot.from)} - ${formatTimeForDisplay(slot.to)}`,
//                 time: slot.from,
//                 slotId: `${slot.from}-${slot.to}`
//               };
//             });
//             setAvailableSlots(processedSlots);
//           } else {
//             setAvailableSlots([]);
//           }
//         }
//         setLoadingSlots(false);
//       } catch (error) {
//         console.error('Error fetching doctor availability:', error);
//         setDoctorAvailability(null);
//         setAvailableSlots([]);
//         setLoadingSlots(false);
//       }
//     };

//     fetchDoctorAvailability();
//   }, [watchDoctor]);



//   // Fetch existing appointments for the selected date and doctor
//   useEffect(() => {
//     const fetchBookedSlots = async () => {
//       if (!watchAppointmentDate || !watchDoctor) {
//         setBookedSlots([]);
//         return;
//       }

//       try {
//         const token = localStorage.getItem('token');
//         const response = await axios.get(
//           `${import.meta.env.VITE_ADMIN_API_URL}/appointments?doctor=${watchDoctor}&date=${watchAppointmentDate}&status=scheduled,completed`,
//           {
//             headers: { Authorization: `Bearer ${token}` }
//           }
//         );

//         if (response.data.success) {
//           const appointments = response.data.data.docs || [];
//           const bookedTimeSlots = appointments
//             .filter(apt => apt._id !== id)
//             .map(apt => {
//               const aptTime = new Date(apt.appointmentDateTime);
//               return format(aptTime, 'HH:mm');
//             });
//           setBookedSlots(bookedTimeSlots);
//         }
//       } catch (error) {
//         console.error('Error fetching booked slots:', error);
//         setBookedSlots([]);
//       }
//     };

//     fetchBookedSlots();
//   }, [watchAppointmentDate, watchDoctor, id]);


//   // Handle time slot selection
//   const handleTimeSlotClick = (slot) => {
//     if (!watchAppointmentDate) {
//       setApiError('Please select an appointment date first');
//       return;
//     }

//     if (!isSlotBooked(slot.time)) {
//       setSelectedTimeSlot(slot.slotId);
//       setValue('appointmentTime', slot.time);
//       setApiError(''); // Clear any previous errors
//     }
//   };

//   // Check if a time slot is already booked
//   const isSlotBooked = (time) => {
//     return bookedSlots.includes(time);
//   };

//   // Check if slot can be selected
//   const canSelectSlot = (time) => {
//     return watchAppointmentDate && !isSlotBooked(time);
//   };

//   // Get category color
//   const getCategoryColor = (category) => {
//     switch (category) {
//       case 'morning': return 'bg-yellow-50 border-yellow-200 hover:bg-yellow-100 text-yellow-800';
//       case 'afternoon': return 'bg-orange-50 border-orange-200 hover:bg-orange-100 text-orange-800';
//       case 'evening': return 'bg-purple-50 border-purple-200 hover:bg-purple-100 text-purple-800';
//       case 'night': return 'bg-indigo-50 border-indigo-200 hover:bg-indigo-100 text-indigo-800';
//       default: return 'bg-gray-50 border-gray-200 hover:bg-gray-100 text-gray-800';
//     }
//   };

//   // Get selected category color
//   const getSelectedCategoryColor = (category) => {
//     switch (category) {
//       case 'morning': return 'bg-yellow-200 border-yellow-500 text-yellow-900 transform scale-105 shadow-md';
//       case 'afternoon': return 'bg-orange-200 border-orange-500 text-orange-900 transform scale-105 shadow-md';
//       case 'evening': return 'bg-purple-200 border-purple-500 text-purple-900 transform scale-105 shadow-md';
//       case 'night': return 'bg-indigo-200 border-indigo-500 text-indigo-900 transform scale-105 shadow-md';
//       default: return 'bg-gray-200 border-gray-500 text-gray-900 transform scale-105 shadow-md';
//     }
//   };

//   // Get disabled slot color
//   const getDisabledSlotColor = (category) => {
//     switch (category) {
//       case 'morning': return 'bg-yellow-100 border-yellow-300 text-yellow-400 cursor-not-allowed opacity-60';
//       case 'afternoon': return 'bg-orange-100 border-orange-300 text-orange-400 cursor-not-allowed opacity-60';
//       case 'evening': return 'bg-purple-100 border-purple-300 text-purple-400 cursor-not-allowed opacity-60';
//       case 'night': return 'bg-indigo-100 border-indigo-300 text-indigo-400 cursor-not-allowed opacity-60';
//       default: return 'bg-gray-100 border-gray-300 text-gray-400 cursor-not-allowed opacity-60';
//     }
//   };

//   // Get no-date selected color
//   const getNoDateColor = (category) => {
//     switch (category) {
//       case 'morning': return 'bg-yellow-50 border-yellow-200 text-yellow-600 cursor-not-allowed opacity-80';
//       case 'afternoon': return 'bg-orange-50 border-orange-200 text-orange-600 cursor-not-allowed opacity-80';
//       case 'evening': return 'bg-purple-50 border-purple-200 text-purple-600 cursor-not-allowed opacity-80';
//       case 'night': return 'bg-indigo-50 border-indigo-200 text-indigo-600 cursor-not-allowed opacity-80';
//       default: return 'bg-gray-50 border-gray-200 text-gray-600 cursor-not-allowed opacity-80';
//     }
//   };

//   // Group slots by category
//   const groupSlotsByCategory = () => {
//     const grouped = {
//       morning: [],
//       afternoon: [],
//       evening: [],
//       night: []
//     };

//     availableSlots.forEach(slot => {
//       if (grouped[slot.category]) {
//         grouped[slot.category].push(slot);
//       }
//     });

//     return grouped;
//   };

 


//   const onSubmit = async (data) => {
//     setLoading(true);
//     setApiError('');

//     try {
//       if (!data.appointmentTime)
//         throw new Error('Please select a time slot');

//       if (!data.appointmentDateTime)
//         throw new Error('Please select an appointment date');

//       if (isSlotBooked(data.appointmentTime))
//         throw new Error('This time slot is no longer available. Please select another time.');

//       const token = localStorage.getItem('token');

//        // SAFE USER PARSE
//    // 👍 FIXED: Use UID only
//     const userId = localStorage.getItem("uid");

//     if (!userId) {
//       throw new Error("User not logged in. Please log in again.");
//     }

//       // Build appointment datetime
//       const appointmentDateTime = new Date(data.appointmentDateTime);
//       const [hours, minutes] = data.appointmentTime.split(':');
//       appointmentDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);

//       const appointmentData = {
//         patient_id: data.patientName,
//         hospital: data.hospital,
//         branch: data.branch,
//         doctor: data.doctor,
//         appointmentDateTime: appointmentDateTime.toISOString(),
//         reason: data.reason,
//         notes: data.notes,
//         status: data.status,
//          user_id: userId 
//       };

//       const payload = isEditMode ? appointmentData : data;

//       const url = `${import.meta.env.VITE_ADMIN_API_URL}/appointments${isEditMode ? `/${id}` : ''}`;

//       const response = await axios({
//         method: isEditMode ? 'PUT' : 'POST',
//         url,
//         headers: {
//           'Content-Type': 'application/json',
//           Authorization: `Bearer ${token}`
//         },
//         data: payload
//       });

//       if (!response.data.success)
//         throw new Error(response.data.message || 'Failed to save appointment');

//       navigate('/admin/appointments', {
//         state: {
//           notification: {
//             type: 'success',
//             message: `Appointment ${isEditMode ? 'updated' : 'created'} successfully`
//           }
//         }
//       });

//     } catch (error) {
//       console.error('Error saving appointment:', error);
//       setApiError(error.response?.data?.message || error.message);
//     } finally {
//       setLoading(false);
//     }
//   };



//   if (fetchingData) {
//     return (
//       <div className="flex justify-center items-center mt-20">
//         <span className="loading loading-spinner loading-lg text-[#00332f]"></span>
//       </div>
//     );
//   }

//   const groupedSlots = groupSlotsByCategory();
//   const hasSlots = availableSlots.length > 0;

//   return (
//     <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto">
//       <div className="card bg-base-100 shadow-xl">
//         <div className="card-body">
//           <div className="flex justify-between items-center mb-4">
//             <h2 className="card-title text-2xl font-bold text-[#00332f]">
//               {isEditMode ? 'Edit Appointment' : 'New Appointment'}
//             </h2>
//             <Link to="/admin/appointments" className="btn btn-outline btn-sm gap-2">
//               <ArrowLeft size={16} />
//               Back
//             </Link>
//           </div>

//           {apiError && (
//             <div className="alert alert-error mb-4">
//               <svg xmlns="http://www.w3.org/2000/svg" className="stroke-current shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24">
//                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
//               </svg>
//               <span>{apiError}</span>
//             </div>
//           )}

//           <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               {/* Patient Name */}

//               <div className="form-control w-full">
//                 <label className="label">
//                   <span className="label-text">Patient Name</span>
//                 </label>
//                 <select
//                   className={`select select-bordered w-full ${errors.patientName ? 'select-error' : ''}`}
//                   {...register("patientName", { required: "Hospital is required" })}
//                 >
//                   <option value="">Select Patients</option>
//                   {patients.map((patient) => (
//                     <option key={patient._id} value={patient._id}>
//                       {patient.name}
//                     </option>
//                   ))}
//                 </select>
//                 {errors.patientName && (
//                   <label className="label">
//                     <span className="label-text-alt text-error">{errors.patientName.message}</span>
//                   </label>
//                 )}
//               </div>

//               {/* Patient Gender */}
//               <div className="form-control w-full">
//                 <label className="label">
//                   <span className="label-text">Patient Gender</span>
//                 </label>
//                 <select
//                   className={`select select-bordered w-full ${errors.patientGender ? 'select-error' : ''}`}
//                   {...register("patientGender", { required: "Patient gender is required" })}
//                 >
//                   <option value="">Select Gender</option>
//                   <option value="male">Male</option>
//                   <option value="female">Female</option>
//                   <option value="other">Other</option>
//                 </select>
//                 {errors.patientGender && (
//                   <label className="label">
//                     <span className="label-text-alt text-error">{errors.patientGender.message}</span>
//                   </label>
//                 )}
//               </div>

//               {/* Patient Age */}
//               <div className="form-control w-full">
//                 <label className="label">
//                   <span className="label-text">Patient Age</span>
//                 </label>
//                 <input
//                   type="number"
//                   className={`input input-bordered w-full ${errors.patientAge ? 'input-error' : ''}`}
//                   {...register("patientAge", {
//                     required: "Patient age is required",
//                     min: { value: 0, message: "Age must be a positive number" },
//                     max: { value: 120, message: "Age must be less than 120" }
//                   })}
//                 />
//                 {errors.patientAge && (
//                   <label className="label">
//                     <span className="label-text-alt text-error">{errors.patientAge.message}</span>
//                   </label>
//                 )}
//               </div>

//               {/* Patient Phone */}
//               <div className="form-control w-full">
//                 <label className="label">
//                   <span className="label-text">Patient Phone Number</span>
//                 </label>
//                 <input
//                   type="tel"
//                   className={`input input-bordered w-full ${errors.phone ? 'input-error' : ''}`}
//                   {...register("phone", {
//                     required: "Phone number is required",
//                     pattern: {
//                       value: /^[0-9+\-\s()]*$/,
//                       message: "Please enter a valid phone number"
//                     }
//                   })}
//                 />
//                 {errors.phone && (
//                   <label className="label">
//                     <span className="label-text-alt text-error">{errors.phone.message}</span>
//                   </label>
//                 )}
//               </div>

//               {/* Patient Location */}
//               <div className="form-control w-full">
//                 <label className="label">
//                   <span className="label-text">Patient Location</span>
//                 </label>
//                 <input
//                   type="text"
//                   className={`input input-bordered w-full ${errors.patientLocation ? 'input-error' : ''}`}
//                   {...register("patientLocation", {
//                     required: "Patient location is required"
//                   })}
//                 />
//                 {errors.patientLocation && (
//                   <label className="label">
//                     <span className="label-text-alt text-error">{errors.patientLocation.message}</span>
//                   </label>
//                 )}
//               </div>

//               {/* Hospital */}
//               <div className="form-control w-full">
//                 <label className="label">
//                   <span className="label-text">Hospital</span>
//                 </label>
//                 <select
//                   className={`select select-bordered w-full ${errors.hospital ? 'select-error' : ''}`}
//                   {...register("hospital", { required: "Hospital is required" })}
//                 >
//                   <option value="">Select Hospital</option>
//                   {hospitals.map((hospital) => (
//                     <option key={hospital._id} value={hospital._id}>
//                       {hospital.name}
//                     </option>
//                   ))}
//                 </select>
//                 {errors.hospital && (
//                   <label className="label">
//                     <span className="label-text-alt text-error">{errors.hospital.message}</span>
//                   </label>
//                 )}
//               </div>

//               {/* Branch */}
//               <div className="form-control w-full">
//                 <label className="label">
//                   <span className="label-text">Branch</span>
//                 </label>
//                 <select
//                   className={`select select-bordered w-full ${errors.branch ? 'select-error' : ''}`}
//                   {...register("branch", { required: "Branch is required" })}
//                   disabled={!watchHospital}
//                 >
//                   <option value="">
//                     {!watchHospital ? 'Select Hospital First' : 'Select Branch'}
//                   </option>
//                   {branches.map((branch) => (
//                     <option key={branch._id} value={branch._id}>
//                       {branch.name}
//                     </option>
//                   ))}
//                 </select>
//                 {errors.branch && (
//                   <label className="label">
//                     <span className="label-text-alt text-error">{errors.branch.message}</span>
//                   </label>
//                 )}
//               </div>

//               {/* Doctor */}
//               <div className="form-control w-full">
//                 <label className="label">
//                   <span className="label-text">Doctor</span>
//                 </label>
//                 <select
//                   className={`select select-bordered w-full ${errors.doctor ? 'select-error' : ''}`}
//                   {...register("doctor", { required: "Doctor is required" })}
//                   disabled={!watchBranch}
//                 >
//                   <option value="">
//                     {!watchHospital ? 'Select Hospital First' : !watchBranch ? 'Select Branch First' : 'Select Doctor'}
//                   </option>
//                   {doctors.map((doctor) => (
//                     <option key={doctor._id} value={doctor._id}>
//                       {doctor.name} {doctor.specialty ? `- ${doctor.specialty.name}` : ''}
//                     </option>
//                   ))}
//                 </select>
//                 {errors.doctor && (
//                   <label className="label">
//                     <span className="label-text-alt text-error">{errors.doctor.message}</span>
//                   </label>
//                 )}
//               </div>

//               {/* Status */}
//               <div className="form-control w-full">
//                 <label className="label">
//                   <span className="label-text font-medium">Status</span>
//                 </label>
//                 <select
//                   className={`select select-bordered w-full focus:border-[#00332f] focus:ring focus:ring-[#00332f] focus:ring-opacity-50 ${errors.status ? 'select-error' : ''}`}
//                   {...register("status", { required: "Status is required" })}
//                 >
//                   {statusOptions.map((option) => (
//                     <option key={option.value} value={option.value}>
//                       {option.label}
//                     </option>
//                   ))}
//                 </select>
//                 {errors.status && (
//                   <label className="label">
//                     <span className="label-text-alt text-error">{errors.status.message}</span>
//                   </label>
//                 )}
//               </div>

//               {/* Appointment Date */}
//               <div className="form-control w-full">
//                 <label className="label">
//                   <span className="label-text font-medium">Appointment Date</span>
//                 </label>
//                 <input
//                   type="date"
//                   className={`input input-bordered w-full focus:border-[#00332f] focus:ring focus:ring-[#00332f] focus:ring-opacity-50 ${errors.appointmentDateTime ? 'input-error' : ''}`}
//                   {...register("appointmentDateTime", { required: "Appointment date is required" })}
//                   min={new Date().toISOString().split('T')[0]}
//                 />
//                 {errors.appointmentDateTime && (
//                   <label className="label">
//                     <span className="label-text-alt text-error">{errors.appointmentDateTime.message}</span>
//                   </label>
//                 )}
//               </div>

//               {/* Hidden time input for form submission */}
//               <input type="hidden" {...register("appointmentTime", { required: "Please select a time slot" })} />
//             </div>

//             {/* Available Time Slots Section - Show when doctor is selected */}
//             {watchDoctor && (
//               <div className="border rounded-lg p-4 bg-base-100">
//                 <div className="flex justify-between items-center mb-4">
//                   <h3 className="text-lg font-medium text-gray-900">
//                     Available Time Slots for Dr. {doctors.find(d => d._id === watchDoctor)?.name}
//                   </h3>
//                   {!watchAppointmentDate && (
//                     <div className="text-sm text-orange-600 bg-orange-50 px-3 py-1 rounded border border-orange-200">
//                       Select a date to book slots
//                     </div>
//                   )}
//                 </div>

//                 {loadingSlots ? (
//                   <div className="flex justify-center items-center py-8">
//                     <span className="loading loading-spinner loading-md text-[#00332f]"></span>
//                     <span className="ml-2 text-gray-600">Loading available slots...</span>
//                   </div>
//                 ) : !hasSlots ? (
//                   <div className="text-center py-8 text-gray-500">
//                     No available time slots found for this doctor.
//                   </div>
//                 ) : (
//                   <div className="space-y-6">
//                     {Object.entries(groupedSlots).map(([category, slots]) => {
//                       if (slots.length === 0) return null;

//                       return (
//                         <div key={category} className="border rounded-lg p-4">
//                           <h4 className="text-md font-medium text-gray-700 mb-3 capitalize">
//                             {category} Slots ({slots.length})
//                           </h4>
//                           <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
//                             {slots.map((slot) => {
//                               const isBooked = isSlotBooked(slot.time);
//                               const isSelected = selectedTimeSlot === slot.slotId;
//                               const canSelect = canSelectSlot(slot.time);

//                               return (
//                                 <button
//                                   key={slot.slotId}
//                                   type="button"
//                                   onClick={() => handleTimeSlotClick(slot)}
//                                   disabled={!canSelect || isBooked}
//                                   className={`p-4 border-2 rounded-lg text-sm font-medium transition-all duration-200 ${isSelected
//                                     ? getSelectedCategoryColor(category)
//                                     : isBooked
//                                       ? getDisabledSlotColor(category)
//                                       : !watchAppointmentDate
//                                         ? getNoDateColor(category)
//                                         : `${getCategoryColor(category)} hover:scale-105 hover:shadow-md`
//                                     }`}
//                                   title={
//                                     isBooked
//                                       ? 'This slot is already booked'
//                                       : !watchAppointmentDate
//                                         ? 'Please select a date first'
//                                         : `Select ${slot.displayTime}`
//                                   }
//                                 >
//                                   <div className="font-semibold">{slot.displayTime}</div>
//                                   {isBooked && (
//                                     <div className="text-xs text-red-500 mt-1 font-medium">Booked</div>
//                                   )}
//                                   {isSelected && !isBooked && (
//                                     <div className="text-xs text-green-600 mt-1 font-medium">Selected</div>
//                                   )}
//                                   {!watchAppointmentDate && !isBooked && (
//                                     <div className="text-xs text-orange-500 mt-1 font-medium">Select Date</div>
//                                   )}
//                                 </button>
//                               );
//                             })}
//                           </div>
//                         </div>
//                       );
//                     })}
//                   </div>
//                 )}

//                 {errors.appointmentTime && (
//                   <div className="mt-3 text-error text-sm">
//                     {errors.appointmentTime.message}
//                   </div>
//                 )}
//               </div>
//             )}

//             {/* Reason */}
//             <div className="form-control w-full">
//               <label className="label">
//                 <span className="label-text font-medium">Reason</span>
//               </label>
//               <input
//                 type="text"
//                 className={`input input-bordered w-full focus:border-[#00332f] focus:ring focus:ring-[#00332f] focus:ring-opacity-50 ${errors.reason ? 'input-error' : ''}`}
//                 {...register("reason", { required: "Reason is required" })}
//               />
//               {errors.reason && (
//                 <label className="label">
//                   <span className="label-text-alt text-error">{errors.reason.message}</span>
//                 </label>
//               )}
//             </div>

//             {/* Notes */}
//             <div className="form-control w-full">
//               <label className="label">
//                 <span className="label-text font-medium">Notes</span>
//               </label>
//               <textarea
//                 className="textarea textarea-bordered w-full h-24 focus:border-[#00332f] focus:ring focus:ring-[#00332f] focus:ring-opacity-50"
//                 {...register("notes")}
//               ></textarea>
//             </div>

//             <div className="divider"></div>

//             <div className="flex justify-end gap-2">
//               <Link
//                 to="/admin/appointments"
//                 className="btn btn-outline"
//                 disabled={loading}
//               >
//                 Cancel
//               </Link>
//               <button
//                 type="submit"
//                 className="btn bg-[#00332f] hover:bg-[#00332f]/90 text-white border-none"
//                 disabled={loading}
//               >
//                 {loading ? (
//                   <span className="loading loading-spinner loading-sm"></span>
//                 ) : isEditMode ? 'Update Appointment' : 'Create Appointment'}
//               </button>
//             </div>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default AppointmentForm;