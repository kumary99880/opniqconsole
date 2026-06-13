import React, { useState } from 'react'
import {
  CheckCircle,
  Star,
  Droplets,
  HeartPulse,
  Stethoscope,
  Pill,
  Syringe,
  Eye,
  Home as HomeIcon,
  Video,
  TrendingUp,
  ShieldCheck
} from 'lucide-react';
import { Link, Element } from 'react-scroll'
import { Link as RouterLink, useNavigate } from 'react-router';
import axios from 'axios'

export default function Home() {
const navigate = useNavigate()

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });

  
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');
  const [submitError, setSubmitError] = useState('');

  const [selectedPlan, setSelectedPlan] = useState('PREMIUM');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  const packages = [
    {
      name: 'BUDGET',
      tagline: 'Basic Healthcare Coverage',
      price: '₹ 4,999',
      duration: '4 Months',
      popular: false,
      savings: 'Save 32%',
      icon: ShieldCheck,
      color: 'blue',
      coupons: '10 Coupons',
      features: [
        { icon: HeartPulse, text: 'Diagnostic Tests', value: '3 Times', included: true },
        { icon: HomeIcon, text: 'Home Sample Collection', value: '3 Times', included: true },
        { icon: Video, text: 'Teleconsultation', value: '3 Times', included: true },
        { icon: Stethoscope, text: 'Doctor Consultation', value: '1 Time', included: true },
        { icon: Eye, text: 'Dental & Vision', value: '1 Time', included: true },
        { icon: Droplets, text: 'Wood Pressed Oil', value: '1 Liter', included: true },
      ],
      discounts: [
        { label: 'Blood Tests', percentage: 'Up to 70%', icon: Syringe },
        { label: 'Doctor Visits', percentage: '10%', icon: Stethoscope },
        { label: 'Pharmacy', percentage: 'Up to 15%', icon: Pill },
        { label: 'Nursing', percentage: '0%', icon: HeartPulse },
        { label: 'Hospitalization', percentage: '7%', icon: HomeIcon },
        { label: 'Special Oils', percentage: '8%', icon: Droplets },
      ]
    },
    {
      name: 'ECONOMY',
      tagline: 'Popular Balanced Plan',
      price: '₹ 9,999',
      duration: '2 Months',
      popular: true,
      savings: 'Save 34%',
      icon: TrendingUp,
      color: 'emerald',
      coupons: '20 Coupons',
      features: [
        { icon: HeartPulse, text: 'Diagnostic Tests', value: '5 Times', included: true },
        { icon: HomeIcon, text: 'Home Sample Collection', value: '5 Times', included: true },
        { icon: Video, text: 'Teleconsultation', value: '5 Times', included: true },
        { icon: Stethoscope, text: 'Doctor Consultation', value: '2 Times', included: true },
        { icon: Eye, text: 'Dental & Vision', value: '2 Times', included: true },
        { icon: Droplets, text: 'Wood Pressed Oil', value: '3 Liters', included: true },
      ],
      discounts: [
        { label: 'Blood Tests', percentage: 'Up to 70%', icon: Syringe },
        { label: 'Doctor Visits', percentage: '10%', icon: Stethoscope },
        { label: 'Pharmacy', percentage: 'Up to 15%', icon: Pill },
        { label: 'Nursing', percentage: '10%', icon: HeartPulse },
        { label: 'Hospitalization', percentage: '7%', icon: HomeIcon },
        { label: 'Special Oils', percentage: '8%', icon: Droplets },
      ]
    },
    {
      name: 'PREMIUM',
      tagline: 'Complete Health Solution',
      price: '₹ 15,999',
      duration: '3 Months',
      popular: true,
      savings: 'Save 36%',
      icon: Star,
      color: 'amber',
      coupons: '35 Coupons',
      features: [
        { icon: HeartPulse, text: 'Diagnostic Tests', value: '6 Times', included: true },
        { icon: HomeIcon, text: 'Home Sample Collection', value: '10 Times', included: true },
        { icon: Video, text: 'Teleconsultation', value: '10 Times', included: true },
        { icon: Stethoscope, text: 'Doctor Consultation', value: '3 Times', included: true },
        { icon: Eye, text: 'Dental & Vision', value: '3 Times', included: true },
        { icon: Droplets, text: 'Wood Pressed Oil', value: '3 Liters', included: true },
      ],
      discounts: [
        { label: 'Blood Tests', percentage: 'Up to 70%', icon: Syringe },
        { label: 'Doctor Visits', percentage: '10%', icon: Stethoscope },
        { label: 'Pharmacy', percentage: 'Up to 15%', icon: Pill },
        { label: 'Nursing', percentage: '10%', icon: HeartPulse },
        { label: 'Hospitalization', percentage: '7%', icon: HomeIcon },
        { label: 'Special Oils', percentage: '8%', icon: Droplets },
      ]
    }
  ];

  const getColorClasses = (color) => {
    const colors = {
      blue: 'from-blue-500 to-blue-600',
      emerald: 'from-emerald-500 to-emerald-600',
      amber: 'from-amber-500 to-orange-500'
    };
    return colors[color] || colors.blue;
  };




  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitError('');
    setSubmitMessage('');

    try {
      // Get the backend API URL from environment variables
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

      const response = await axios.post(`${apiUrl}/contact`, formData, {
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (response.data.success) {
        setSubmitMessage('Thank you for your message! We will get back to you soon.');
        setFormData({ name: '', email: '', phone: '', message: '' });
      } else {
        setSubmitError(response.data.message || 'Something went wrong. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting contact form:', error);

      if (error.response) {
        // Server responded with error status
        const result = error.response.data;
        if (result.errors && Array.isArray(result.errors)) {
          const errorMessages = result.errors.map(err => err.msg || err.message).join(', ');
          setSubmitError(errorMessages);
        } else {
          setSubmitError(result.message || 'Something went wrong. Please try again.');
        }
      } else if (error.request) {
        // Network error
        setSubmitError('Network error. Please check your connection and try again.');
      } else {
        // Other error
        setSubmitError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-base-100">
      {/* Fixed WhatsApp Button with Text */}
      <a
        href="https://wa.me/917338865530"
        target="_blank"
        rel="noopener noreferrer"
        className="fixed hidden bottom-12 right-6 z-[9998]  items-center gap-3 group cursor-pointer"
        aria-label="Chat on WhatsApp"
      >
        {/* Chat with us text - Always visible */}
        <div className="bg-white px-4 py-3 rounded-xl shadow-lg border border-gray-100 group-hover:shadow-xl group-hover:scale-105 transition-all duration-300">
          <p className="text-gray-800 font-semibold text-sm whitespace-nowrap">Chat with us</p>
        </div>

        {/* WhatsApp Button */}
        <div className="relative w-16 h-16 bg-[#25D366] group-hover:bg-[#20BA5A] rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:shadow-[0_0_30px_rgba(37,211,102,0.6)]">
          <svg
            className="w-9 h-9 text-white group-hover:scale-110 transition-transform duration-300"
            fill="currentColor"
            viewBox="0 0 24 24"
          >
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
          </svg>
        </div>
      </a>

      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-[9999] bg-white/90 backdrop-blur-xl border-b border-gray-100/50 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">

            {/* Logo Section */}
            <div className="flex items-center space-x-4">

              <div className="flex flex-col">
                <img src="/images/logo1.jpeg" alt="OpiniQ Logo" className="w-36" />
              </div>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-3">
              <Link to="features" smooth={true} duration={500} offset={-80} className="px-3 py-2 text-gray-700 hover:text-[#00332f] transition-colors duration-300 font-medium cursor-pointer">
                Features
              </Link>
              <Link to="about" smooth={true} duration={500} offset={-80} className="px-3 py-2 text-gray-700 hover:text-[#00332f] transition-colors duration-300 font-medium cursor-pointer">
                Why Second Opinion
              </Link>
              <Link to="contact" smooth={true} duration={500} offset={-80} className="px-3 py-2 text-gray-700 hover:text-[#00332f] transition-colors duration-300 font-medium cursor-pointer">
                Contact
              </Link>
              <Link to="faq" smooth={true} duration={500} offset={-80} className="px-3 py-2 text-gray-700 hover:text-[#00332f] transition-colors duration-300 font-medium cursor-pointer">
                FAQ
              </Link>
            </div>

            {/* CTA Buttons */}
            <div className="hidden md:flex items-center space-x-4">

              <a href='https://play.google.com/store/apps/details?id=com.opiniqapp' target="_blank" rel="noopener noreferrer" className="px-8 py-3 bg-gradient-to-r from-[#00332f] to-[#004d47] hover:from-[#004d47] hover:to-[#00332f] text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 flex items-center space-x-2">

                <span>Download App</span>
              </a>
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 rounded-lg text-gray-700 hover:text-[#00332f] hover:bg-gray-100 transition-colors duration-200"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={isMobileMenuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-100 shadow-lg relative z-[9999]">
            <div className="px-6 py-4 space-y-4">
              <Link to="features" smooth={true} duration={500} offset={-80} onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-3 text-gray-700 hover:text-[#00332f] transition-colors duration-300 font-medium cursor-pointer">
                Features
              </Link>
              <Link to="about" smooth={true} duration={500} offset={-80} onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-3 text-gray-700 hover:text-[#00332f] transition-colors duration-300 font-medium cursor-pointer">
                Why Second Opinion
              </Link>
              <Link to="contact" smooth={true} duration={500} offset={-80} onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-3 text-gray-700 hover:text-[#00332f] transition-colors duration-300 font-medium cursor-pointer">
                Contact
              </Link>
              <Link to="faq" smooth={true} duration={500} offset={-80} onClick={() => setIsMobileMenuOpen(false)} className="block px-4 py-3 text-gray-700 hover:text-[#00332f] transition-colors duration-300 font-medium cursor-pointer">
                FAQ
              </Link>
              <div className="pt-4 border-t border-gray-100 space-y-3">
                <button className="w-full px-4 py-3 text-[#00332f] hover:bg-gray-50 rounded-lg font-semibold transition-colors duration-200">
                  Sign In
                </button>
                <button className="w-full px-4 py-3 bg-gradient-to-r from-[#00332f] to-[#004d47] text-white font-semibold rounded-lg shadow-lg flex items-center justify-center space-x-2">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                  </svg>
                  <span>Download App</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <div className="min-h-screen pt-24 md:pt-20 bg-gradient-to-br from-[#00332f]/5 to-[#00332f]/10 relative overflow-hidden flex items-center">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div className="absolute top-20 left-20 w-32 h-32 bg-[#00332f] rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-20 w-40 h-40 bg-[#00332f] rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-60 h-60 bg-[#00332f] rounded-full blur-3xl"></div>
        </div>

        <div className="relative z-10 w-full">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid lg:grid-cols-2 gap-12 items-center">

              {/* Left Content */}
              <div className="text-left lg:text-left ">
                <div className="mb-6">
                  <span className="inline-block px-4 py-2 bg-[#00332f]/10 text-[#00332f] rounded-full text-sm font-semibold mb-4">
                    Healthcare Made Simple
                  </span>
                </div>

                <h1 className="text-5xl lg:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                  Welcome to <span className="text-[#00332f]">OpiniQ</span>
                </h1>

                <p className="text-3xl font-bold text-[#00332f] mb-6">
                  Second opinion - Simplified

                </p>

                <p className="text-xl text-gray-600 mb-8 max-w-xl">
                  Your trusted companion for booking medical appointments and getting second opinions.
                  Because when it comes to your health, every opinion matters.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 mb-8">
                  <button className="btn btn-lg bg-[#00332f] hover:bg-[#00332f]/90 text-white border-none font-normal text-sm">
                    <svg className="w-6 h-6 mr-2" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                    </svg>
                    Download for iOS
                  </button>
                  <a href='https://play.google.com/store/apps/details?id=com.opiniqapp' target="_blank" rel="noopener noreferrer" className="btn btn-lg btn-outline border-[#00332f] text-[#00332f] hover:bg-[#00332f] font-normal text-sm hover:text-white">
                    <svg className="w-6 h-6 mr-2" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M3,20.5V3.5C3,2.91 3.34,2.39 3.84,2.15L13.69,12L3.84,21.85C3.34,21.6 3,21.09 3,20.5M16.81,15.12L6.05,21.34L14.54,12.85L16.81,15.12M20.16,10.81C20.5,11.08 20.75,11.5 20.75,12C20.75,12.5 20.53,12.9 20.18,13.18L17.89,14.5L15.39,12L17.89,9.5L20.16,10.81M6.05,2.66L16.81,8.88L14.54,11.15L6.05,2.66Z" />
                    </svg>
                    Download for Android
                  </a>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-6 pt-8 border-t border-gray-200">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-[#00332f]">10K+</div>
                    <div className="text-sm text-gray-600">Happy Patients</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-[#00332f]">500+</div>
                    <div className="text-sm text-gray-600">Expert Doctors</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-[#00332f]">50+</div>
                    <div className="text-sm text-gray-600">Specialties</div>
                  </div>
                </div>
              </div>

              {/* Right Content - App Screenshots */}
              <div className="relative flex justify-center items-center h-full">
                {/* Main Phone Screenshot - Larger and in front */}
                <div className="relative z-20 w-80 h-[640px] rounded-[3rem] p-0  transform hover:scale-105 transition-transform duration-300">


                  {/* App Screenshot */}
                  <img
                    src="/images/phone1.png"
                    alt="OpiniQ App Home Screen"
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Secondary Phone Screenshot - Smaller and behind */}
                <div className="absolute right-0 top-16 z-10 w-64 h-[520px] transform rotate-6 hover:rotate-3 transition-transform duration-300 opacity-90">

                  {/* App Screenshot */}
                  <img
                    src="/images/phone2.png"
                    alt="OpiniQ App Home Screen"
                    className="w-full h-full object-cover"
                  />
                </div>



                <div className="absolute top-8 left-16 z-30 bg-white rounded-2xl shadow-lg p-4 animate-fadeInUp">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-[#00332f] rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-bold">✓</span>
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-700">Appointment Booked</div>
                      <div className="text-xs text-gray-500">Dr. Smith - 2:00 PM</div>
                    </div>
                  </div>
                </div>



                {/* Background decoration */}
                <div className="absolute inset-0 -z-10">
                  <div className="absolute top-20 right-20 w-32 h-32 bg-[#00332f]/10 rounded-full blur-2xl"></div>
                  <div className="absolute bottom-20 left-20 w-40 h-40 bg-[#00332f]/5 rounded-full blur-3xl"></div>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <Element name="features">
        <section id="features" className="py-16 bg-gradient-to-br from-gray-50 to-white relative overflow-hidden">
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-5">
            <div className="absolute top-20 left-20 w-40 h-40 bg-[#00332f] rounded-full blur-3xl"></div>
            <div className="absolute bottom-20 right-20 w-32 h-32 bg-[#00332f] rounded-full blur-3xl"></div>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-60 h-60 bg-[#00332f] rounded-full blur-3xl"></div>
          </div>

          <div className="container mx-auto px-4 relative z-10">
            <div className="text-center mb-12">
              <div className="inline-block px-6 py-3 bg-[#00332f]/10 text-[#00332f] rounded-full text-sm font-semibold mb-4">
                🏥 Why Choose OpiniQ
              </div>
              <h2 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
                Your Health, <span className="text-[#00332f]">Our Priority</span>
              </h2>
              <p className="text-regular text-gray-600 max-w-2xl mx-auto leading-relaxed">
                Experience healthcare like never before with our comprehensive platform designed to put you in control of your medical journey.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10">
              {/* Feature 1 */}
              <div className="group relative bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:border-[#00332f]/20 hover:-translate-y-2">
                <div className="absolute inset-0 bg-gradient-to-br from-[#00332f]/5 to-transparent rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative z-10">
                  <div className="w-12 h-12 bg-gradient-to-br from-[#00332f] to-[#00332f]/80 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4 group-hover:text-[#00332f] transition-colors duration-300">Easy Booking</h3>
                  <p className="text-gray-600 leading-relaxed mb-6">Book medical appointments with top doctors in your area with just a few taps. Simple, fast, and reliable.</p>
                  <div className="flex items-center text-[#00332f] font-semibold group-hover:translate-x-2 transition-transform duration-300">
                    <span className="text-sm">Learn More</span>
                    <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Feature 2 */}
              <div className="group relative bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:border-[#00332f]/20 hover:-translate-y-2">
                <div className="absolute inset-0 bg-gradient-to-br from-[#00332f]/5 to-transparent rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative z-10">
                  <div className="w-12 h-12 bg-gradient-to-br from-[#00332f] to-[#00332f]/80 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4 group-hover:text-[#00332f] transition-colors duration-300">Second Opinions</h3>
                  <p className="text-gray-600 leading-relaxed mb-6">Get expert second opinions for any illness or surgery. Your health decisions matter, and we're here to help.</p>
                  <div className="flex items-center text-[#00332f] font-semibold group-hover:translate-x-2 transition-transform duration-300">
                    <span className="text-sm">Learn More</span>
                    <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Feature 3 */}
              <div className="group relative bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:border-[#00332f]/20 hover:-translate-y-2">
                <div className="absolute inset-0 bg-gradient-to-br from-[#00332f]/5 to-transparent rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative z-10">
                  <div className="w-12 h-12 bg-gradient-to-br from-[#00332f] to-[#00332f]/80 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4 group-hover:text-[#00332f] transition-colors duration-300">Compare & Choose</h3>
                  <p className="text-gray-600 leading-relaxed mb-6">Compare doctors, read reviews, and choose the best healthcare provider for your specific needs.</p>
                  <div className="flex items-center text-[#00332f] font-semibold group-hover:translate-x-2 transition-transform duration-300">
                    <span className="text-sm">Learn More</span>
                    <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Feature 4 */}
              <div className="group relative bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:border-[#00332f]/20 hover:-translate-y-2">
                <div className="absolute inset-0 bg-gradient-to-br from-[#00332f]/5 to-transparent rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative z-10">
                  <div className="w-12 h-12 bg-gradient-to-br from-[#00332f] to-[#00332f]/80 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192L5.636 18.364M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4 group-hover:text-[#00332f] transition-colors duration-300">24/7 Support</h3>
                  <p className="text-gray-600 leading-relaxed mb-6">Round-the-clock customer support to help you with any questions or concerns about your healthcare journey.</p>
                  <div className="flex items-center text-[#00332f] font-semibold group-hover:translate-x-2 transition-transform duration-300">
                    <span className="text-sm">Learn More</span>
                    <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Feature 5 */}
              <div className="group relative bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:border-[#00332f]/20 hover:-translate-y-2">
                <div className="absolute inset-0 bg-gradient-to-br from-[#00332f]/5 to-transparent rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative z-10">
                  <div className="w-12 h-12 bg-gradient-to-br from-[#00332f] to-[#00332f]/80 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4 group-hover:text-[#00332f] transition-colors duration-300">Secure Records</h3>
                  <p className="text-gray-600 leading-relaxed mb-6">Your medical records are safely stored with bank-level security and easily accessible whenever you need them.</p>
                  <div className="flex items-center text-[#00332f] font-semibold group-hover:translate-x-2 transition-transform duration-300">
                    <span className="text-sm">Learn More</span>
                    <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Feature 6 */}
              <div className="group relative bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-100 hover:border-[#00332f]/20 hover:-translate-y-2">
                <div className="absolute inset-0 bg-gradient-to-br from-[#00332f]/5 to-transparent rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative z-10">
                  <div className="w-12 h-12 bg-gradient-to-br from-[#00332f] to-[#00332f]/80 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                    </svg>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4 group-hover:text-[#00332f] transition-colors duration-300">Affordable Care</h3>
                  <p className="text-gray-600 leading-relaxed mb-6">Quality healthcare at affordable prices with transparent pricing and no hidden fees. Healthcare for everyone.</p>
                  <div className="flex items-center text-[#00332f] font-semibold group-hover:translate-x-2 transition-transform duration-300">
                    <span className="text-sm">Learn More</span>
                    <svg className="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom CTA */}
            <div className="text-center mt-16">
              <div className="inline-flex items-center gap-4 bg-[#00332f] text-white px-8 py-4 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                <span className="text-regular font-regular">Ready to get started?</span>
                <a href='https://play.google.com/store/apps/details?id=com.opiniqapp' target="_blank" rel="noopener noreferrer" className="bg-white text-[#00332f] px-6 py-2 rounded-xl font-semibold hover:bg-gray-100 transition-colors duration-300">
                  Download OpiniQ
                </a>
              </div>
            </div>
          </div>
        </section>
      </Element>

      {/* Second Opinion Importance Section */}
      <Element name="about">
        <section className="relative py-20 bg-gradient-to-br from-white via-gray-50 to-white overflow-hidden">
          {/* Enhanced Background Decorations */}
          <div className="absolute inset-0 opacity-30">
            <div className="absolute top-20 left-20 w-32 h-32 bg-[#00332f]/10 rounded-full blur-3xl"></div>
            <div className="absolute bottom-20 right-20 w-40 h-40 bg-[#00332f]/5 rounded-full blur-3xl"></div>
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-[#00332f]/5 to-transparent rounded-full blur-3xl"></div>
          </div>

          <div className="container mx-auto px-4 relative z-10">
            {/* Enhanced Header */}
            <div className="text-center mb-16">
              <div className="inline-flex items-center gap-2 bg-gradient-to-r from-[#00332f]/10 to-[#00332f]/5 text-[#00332f] px-6 py-3 rounded-full text-sm font-semibold mb-6 backdrop-blur-sm border border-[#00332f]/10">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z" />
                </svg>
                Expert Insights
              </div>
              <h2 className="text-3xl lg:text-5xl font-bold text-gray-900 mb-6 leading-tight">
                Why <span className="text-[#00332f] relative">
                  Second Opinions
                  <div className="absolute -bottom-2 left-0 right-0 h-1 bg-gradient-to-r from-[#00332f]/20 to-[#00332f]/40 rounded-full"></div>
                </span> Matter
              </h2>
              <p className="text-regular text-gray-600 max-w-3xl mx-auto leading-relaxed">
                Get expert validation and explore all your healthcare options with confidence through our comprehensive second opinion platform.
              </p>
            </div>

            {/* Main Content Grid */}
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              {/* Enhanced Image Section */}
              <div className="relative order-2 lg:order-1">
                <div className="relative group">
                  {/* Background decoration for image */}
                  <div className="absolute -inset-4 bg-gradient-to-r from-[#00332f]/10 to-[#00332f]/5 rounded-3xl blur-xl group-hover:blur-2xl transition-all duration-500"></div>
                  <div className="relative bg-white rounded-2xl p-6 shadow-2xl group-hover:shadow-3xl transition-all duration-500">
                    <img
                      src="/images/app-screenshot.svg"
                      alt="OpiniQ App Screenshot"
                      className="w-full rounded-xl group-hover:scale-105 transition-transform duration-500"
                    />
                    {/* Floating stats */}
                    <div className="absolute -top-4 -right-4 bg-white rounded-xl p-4 shadow-lg border border-gray-100">
                      <div className="text-2xl font-bold text-[#00332f]">98%</div>
                      <div className="text-xs text-gray-600">Accuracy Rate</div>
                    </div>
                    <div className="absolute -bottom-4 -left-4 bg-white rounded-xl p-4 shadow-lg border border-gray-100">
                      <div className="text-2xl font-bold text-[#00332f]">24h</div>
                      <div className="text-xs text-gray-600">Response Time</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Enhanced Benefits Section */}
              <div className="order-1 lg:order-2">
                <div className="space-y-6">
                  {/* Benefit 1 */}
                  <div className="group relative bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100/50 hover:border-[#00332f]/20 hover:-translate-y-1">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-[#00332f] to-[#00332f]/80 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-[#00332f] transition-colors duration-300">Confirms Diagnosis</h3>
                        <p className="text-gray-600 leading-relaxed">Validate your diagnosis with expert specialists and ensure you're on the right treatment path.</p>
                      </div>
                    </div>
                  </div>

                  {/* Benefit 2 */}
                  <div className="group relative bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100/50 hover:border-[#00332f]/20 hover:-translate-y-1">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-[#00332f] to-[#00332f]/80 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-[#00332f] transition-colors duration-300">Alternative Treatments</h3>
                        <p className="text-gray-600 leading-relaxed">Discover innovative treatment options and cutting-edge medical approaches you might not have considered.</p>
                      </div>
                    </div>
                  </div>

                  {/* Benefit 3 */}
                  <div className="group relative bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100/50 hover:border-[#00332f]/20 hover:-translate-y-1">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-[#00332f] to-[#00332f]/80 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-[#00332f] transition-colors duration-300">Peace of Mind</h3>
                        <p className="text-gray-600 leading-relaxed">Make confident healthcare decisions with the assurance that comes from expert medical validation.</p>
                      </div>
                    </div>
                  </div>

                  {/* Benefit 4 */}
                  <div className="group relative bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100/50 hover:border-[#00332f]/20 hover:-translate-y-1">
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-[#00332f] to-[#00332f]/80 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg">
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-[#00332f] transition-colors duration-300">Prevent Unnecessary Procedures</h3>
                        <p className="text-gray-600 leading-relaxed">Avoid unneeded surgeries and treatments while ensuring you receive the most appropriate care.</p>
                      </div>
                    </div>
                  </div>
                </div>


              </div>
            </div>
          </div>
        </section>
      </Element>

      {/* package */}

      <Element name="package">
        <section className="bg-white">
          <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4 md:p-8">
            {/* Header */}
            <div className="max-w-7xl mx-auto text-center mb-12">
              <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-sm rounded-full px-6 py-3 shadow-lg mb-6">
                <ShieldCheck className="w-6 h-6 text-blue-600" />
                <span className="text-gray-600 font-medium">Not a Mediciam Policy • Your Health Partner</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-emerald-500 bg-clip-text text-transparent mb-4">
                Membership Packages
              </h1>
              <p className="text-gray-600 text-lg max-w-2xl mx-auto">
                Choose the perfect health plan for your needs. All packages include premium services and exclusive discounts.
              </p>
            </div>

            {/* Toggle Switch for Mobile */}
            <div className="md:hidden flex justify-center mb-8">
              <div className="bg-white rounded-full p-1 shadow-lg flex">
                {packages.map((pkg) => (
                  <button
                    key={pkg.name}
                    onClick={() => setSelectedPlan(pkg.name)}
                    className={`px-6 py-2 rounded-full font-medium transition-all ${selectedPlan === pkg.name
                      ? `bg-gradient-to-r ${getColorClasses(pkg.color)} text-white shadow-md`
                      : 'text-gray-600'
                      }`}
                  >
                    {pkg.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Packages Grid */}
            <div className="max-w-7xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {packages.map((pkg) => (
                  <div
                    key={pkg.name}
                    className={`relative rounded-2xl transition-all duration-300 ${selectedPlan === pkg.name || window.innerWidth >= 768
                      ? 'block'
                      : 'hidden md:block'
                      }`}
                    onClick={() => setSelectedPlan(pkg.name)}
                  >
                    {/* Popular Badge */}

                    {/* {pkg.popular && (
                      <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                        <div className="bg-gradient-to-r from-pink-500 to-rose-500 text-white px-6 py-1.5 rounded-full font-bold text-sm shadow-lg flex items-center gap-2">
                          <Star className="w-4 h-4" />
                          MOST POPULAR
                        </div>
                      </div>
                    )} */}

                    {/* Package Card */}
                    <div className={`bg-white rounded-2xl shadow-xl overflow-hidden h-full transform transition-transform hover:scale-[1.02] ${pkg.popular ? 'border-2 border-amber-300' : 'border border-gray-200'
                      }`}>
                      {/* Header */}
                      <div className={`bg-gradient-to-r ${getColorClasses(pkg.color)} p-8 text-white relative overflow-hidden`}>
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16"></div>
                        <div className="relative z-10">
                          <div className="flex justify-between items-start">
                            <div>
                              <h2 className="text-2xl font-bold">{pkg.name}</h2>
                              <p className="opacity-90">{pkg.tagline}</p>
                            </div>
                            <div className="bg-white/20 p-3 rounded-full">
                              <pkg.icon className="w-8 h-8" />
                            </div>
                          </div>

                          <div className="mt-6">
                            <div className="text-4xl font-bold mb-1">{pkg.price}</div>
                            <div className="flex items-center justify-between">
                              <span className="opacity-90">{pkg.duration}</span>
                              <span className="bg-white/20 px-3 py-1 rounded-full text-sm font-bold">
                                {pkg.savings}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Coupons */}
                      <div className="p-6 bg-gradient-to-r from-gray-50 to-white">
                        <div className="flex items-center justify-between bg-white p-4 rounded-xl shadow-sm">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-100 rounded-lg">
                              <div className="w-6 h-6 rounded-full bg-gradient-to-r from-blue-500 to-blue-600"></div>
                            </div>
                            <div>
                              <p className="font-medium text-gray-700">Coupons Included</p>
                              <p className="text-sm text-gray-500">For additional services</p>
                            </div>
                          </div>
                          <span className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-emerald-500 bg-clip-text text-transparent">
                            {pkg.coupons}
                          </span>
                        </div>
                      </div>

                      {/* Free Services */}
                      <div className="p-6">
                        <div className="flex items-center gap-2 mb-6">
                          <CheckCircle className="w-6 h-6 text-emerald-500" />
                          <h3 className="text-xl font-bold text-gray-800">FREE SERVICES</h3>
                        </div>

                        <div className="space-y-4">
                          {pkg.features.map((feature, idx) => (
                            <div key={idx} className="flex items-center justify-between group hover:bg-gray-50 p-3 rounded-lg transition-all">
                              <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-lg ${pkg.color === 'blue' ? 'bg-blue-50' :
                                  pkg.color === 'emerald' ? 'bg-emerald-50' : 'bg-amber-50'
                                  }`}>
                                  <feature.icon className={`w-5 h-5 ${pkg.color === 'blue' ? 'text-blue-600' :
                                    pkg.color === 'emerald' ? 'text-emerald-600' : 'text-amber-600'
                                    }`} />
                                </div>
                                <div>
                                  <p className="font-medium text-gray-800">{feature.text}</p>
                                </div>
                              </div>
                              <span className={`font-bold ${pkg.color === 'blue' ? 'text-blue-600' :
                                pkg.color === 'emerald' ? 'text-emerald-600' : 'text-amber-600'
                                }`}>
                                {feature.value}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Discounts */}
                      <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 rounded-t-2xl">
                        <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                          <TrendingUp className="w-6 h-6 text-blue-600" />
                          DISCOUNTS THEREAFTER
                        </h3>

                        <div className="grid grid-cols-2 gap-3">
                          {pkg.discounts.map((discount, idx) => (
                            <div key={idx} className="bg-white p-4 rounded-xl shadow-sm hover:shadow-md transition-shadow">
                              <div className="flex items-center gap-2 mb-2">
                                <div className={`p-1.5 rounded-lg ${discount.percentage.includes('70')
                                  ? 'bg-red-50'
                                  : 'bg-gray-50'
                                  }`}>
                                  <discount.icon className={`w-4 h-4 ${discount.percentage.includes('70')
                                    ? 'text-red-600'
                                    : 'text-gray-600'
                                    }`} />
                                </div>
                                <span className="text-sm font-medium text-gray-700">{discount.label}</span>
                              </div>
                              <span className={`text-lg font-bold ${discount.percentage.includes('70')
                                ? 'text-red-600'
                                : 'text-gray-900'
                                }`}>
                                {discount.percentage}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* CTA Button */}
                      <div className="px-6 pt-0">
                        <button
                        onClick={()=>{
                          navigate('/register')
                       
                        }}
                         className={`bg-[#00332f] px-2 py-4 text-white w-full mb-2 rounded-lg
                          }`}>
                          Choose {pkg.name} Plan
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

             

              {/* Footer Note */}
              <div className="mt-8 text-center text-gray-500 text-sm">
                <p>All prices in Japanese Yen. Services subject to terms and conditions.</p>
                <p className="mt-1">*Wood pressed oil selection: Groundnut, Coconut, or Sesame</p>
              </div>
            </div>
          </div>
        </section>

      </Element>





      {/* Contact Form Section */}
      <Element name="contact">
        <section id="contact" className="py-16 bg-gradient-to-br from-gray-50 to-white relative overflow-hidden">
          {/* Background Decorations */}
          <div className="absolute inset-0 opacity-5">
            <div className="absolute top-20 left-20 w-64 h-64 bg-[#00332f] rounded-full blur-3xl"></div>
            <div className="absolute bottom-20 right-20 w-80 h-80 bg-[#00332f] rounded-full blur-3xl"></div>
          </div>

          <div className="container mx-auto px-4 relative z-10">
            {/* Header Section */}
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 bg-[#00332f]/10 text-[#00332f] px-4 py-2 rounded-full text-sm font-semibold mb-4">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
                </svg>
                Contact Us
              </div>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                Get in <span className="text-[#00332f]">Touch</span>
              </h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
                Ready to get your second medical opinion? We're here to help you make informed healthcare decisions.
                Reach out to us and we'll respond within 24 hours.
              </p>
            </div>

            <div className="max-w-7xl mx-auto">
              <div className="grid lg:grid-cols-3 gap-12">
                {/* Contact Information Cards */}
                <div className="lg:col-span-1 space-y-6">
                  {/* Phone Card */}
                  <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 group">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-[#00332f] to-[#004d47] rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                        <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Call Us</h3>
                        <p className="text-gray-600 mb-3">Speak directly with our medical coordinators</p>
                        <a href="tel:+919962000300" className="text-[#00332f] font-semibold hover:underline">
                          +91 99620 00300
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Email Card */}
                  <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 group">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-[#00332f] to-[#004d47] rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                        <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Email Us</h3>
                        <p className="text-gray-600 mb-3">Send us your medical questions anytime</p>
                        <a href="mailto:support@opiniq.in" className="text-[#00332f] font-semibold hover:underline">
                          support@opiniq.in
                        </a>
                      </div>
                    </div>
                  </div>

                  {/* Office Hours Card */}
                  <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 group">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-[#00332f] to-[#004d47] rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                        <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z" />
                          <path d="M12.5 7H11v6l5.25 3.15.75-1.23-4.5-2.67z" />
                        </svg>
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Office Hours</h3>
                        <p className="text-gray-600 mb-3">We're available to help you</p>
                        <div className="text-[#00332f] font-semibold">
                          <div>Mon - Fri: 8AM - 8PM</div>
                          <div>Sat - Sun: 9AM - 5PM</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Contact Form */}
                <div className="lg:col-span-2">
                  <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden">
                    <div className="bg-gradient-to-r from-[#00332f] to-[#004d47] p-8">
                      <h3 className="text-2xl font-bold text-white mb-2">Send us a Message</h3>
                      <p className="text-white/90">Fill out the form below and we'll get back to you within 24 hours</p>
                    </div>

                    <div className="p-8">
                      {/* Success Message */}
                      {submitMessage && (
                        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-xl">
                          <div className="flex items-center">
                            <svg className="w-5 h-5 text-green-500 mr-2" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" />
                            </svg>
                            <p className="text-green-700 font-medium">{submitMessage}</p>
                          </div>
                        </div>
                      )}

                      {/* Error Message */}
                      {submitError && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
                          <div className="flex items-center">
                            <svg className="w-5 h-5 text-red-500 mr-2" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
                            </svg>
                            <p className="text-red-700 font-medium">{submitError}</p>
                          </div>
                        </div>
                      )}

                      <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid md:grid-cols-2 gap-6">
                          <div className="group">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Full Name *
                            </label>
                            <div className="relative">
                              <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleInputChange}
                                placeholder="Enter your full name"
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-[#00332f] focus:outline-none transition-colors duration-300 bg-gray-50 focus:bg-white"
                                required
                              />
                              <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                                <svg className="w-5 h-5 text-gray-400 group-focus-within:text-[#00332f] transition-colors duration-300" fill="currentColor" viewBox="0 0 24 24">
                                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                                </svg>
                              </div>
                            </div>
                          </div>

                          <div className="group">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Email Address *
                            </label>
                            <div className="relative">
                              <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleInputChange}
                                placeholder="Enter your email address"
                                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-[#00332f] focus:outline-none transition-colors duration-300 bg-gray-50 focus:bg-white"
                                required
                              />
                              <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                                <svg className="w-5 h-5 text-gray-400 group-focus-within:text-[#00332f] transition-colors duration-300" fill="currentColor" viewBox="0 0 24 24">
                                  <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" />
                                </svg>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="group">
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Phone Number
                          </label>
                          <div className="relative">
                            <input
                              type="tel"
                              name="phone"
                              value={formData.phone}
                              onChange={handleInputChange}
                              placeholder="Enter your phone number"
                              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-[#00332f] focus:outline-none transition-colors duration-300 bg-gray-50 focus:bg-white"
                            />
                            <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                              <svg className="w-5 h-5 text-gray-400 group-focus-within:text-[#00332f] transition-colors duration-300" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z" />
                              </svg>
                            </div>
                          </div>
                        </div>

                        <div className="group">
                          <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Message *
                          </label>
                          <textarea
                            name="message"
                            value={formData.message}
                            onChange={handleInputChange}
                            placeholder="Tell us about your medical concerns or questions..."
                            rows="5"
                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-[#00332f] focus:outline-none transition-colors duration-300 bg-gray-50 focus:bg-white resize-none"
                            required
                          ></textarea>
                        </div>

                        <div className="pt-4">
                          <button
                            type="submit"
                            disabled={isSubmitting}
                            className={`w-full font-semibold py-4 px-8 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 group ${isSubmitting
                              ? 'bg-gray-400 cursor-not-allowed'
                              : 'bg-gradient-to-r from-[#00332f] to-[#004d47] text-white hover:shadow-lg transform hover:scale-[1.02]'
                              }`}
                          >
                            {isSubmitting ? (
                              <>
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                <span>Sending...</span>
                              </>
                            ) : (
                              <>
                                <span>Send Message</span>
                                <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" fill="currentColor" viewBox="0 0 24 24">
                                  <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                                </svg>
                              </>
                            )}
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </Element>

      {/* FAQ Section */}
      <Element name="faq">
        <section id="faq" className="py-20 bg-base-200">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-bold text-base-content mb-4">
                Frequently Asked Questions
              </h2>
              <p className="text-lg text-base-content/70 max-w-2xl mx-auto">
                Find answers to common questions about OpiniQ and our services.
              </p>
            </div>

            <div className="max-w-4xl mx-auto space-y-4">
              {[
                {
                  q: "How do I book an appointment through OpiniQ?",
                  a: "Simply download the OpiniQ app, create your profile, search for doctors in your area, and book an appointment that fits your schedule. It's that easy!"
                },
                {
                  q: "How does the second opinion feature work?",
                  a: "Upload your medical reports and diagnosis, select a specialist, and get a comprehensive second opinion from qualified doctors. You can also schedule video consultations for detailed discussions."
                },
                {
                  q: "Is my medical information secure?",
                  a: "Absolutely! We use industry-standard encryption and security measures to protect your medical information. Your data is stored securely and only accessible to you and your chosen healthcare providers."
                },
                {
                  q: "What types of doctors are available on OpiniQ?",
                  a: "OpiniQ features a wide range of specialists including general practitioners, cardiologists, dermatologists, orthopedists, gynecologists, and many more. You can filter by specialty, location, and availability."
                },
                {
                  q: "Are there any fees for using OpiniQ?",
                  a: "The OpiniQ app is free to download and use for booking appointments. Consultation fees are set by individual doctors and are clearly displayed before booking. Second opinion services have transparent pricing with no hidden costs."
                },
                {
                  q: "Can I cancel or reschedule my appointment?",
                  a: "Yes, you can cancel or reschedule your appointment through the app up to 24 hours before your scheduled time. Some doctors may have different cancellation policies, which will be clearly stated when booking."
                }
              ].map((item, index) => (
                <div key={index} className="collapse collapse-plus bg-base-100 shadow-lg">
                  <input type="checkbox" />
                  <div className="collapse-title text-xl font-medium">{item.q}</div>
                  <div className="collapse-content">
                    <p className="text-base-content/70">{item.a}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </Element>


      {/* Footer */}
      {/* Footer Section */}
      <footer className="relative bg-gradient-to-br from-[#00332f] to-[#004d47] text-white overflow-hidden">
        {/* Background Decorations */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-64 h-64 bg-white rounded-full blur-3xl"></div>
          <div className="absolute bottom-10 right-10 w-80 h-80 bg-white rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-white rounded-full blur-3xl"></div>
        </div>



        <div className="container mx-auto px-4 py-16 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">

            {/* Logo and Brand Section */}
            <div className="lg:col-span-2">


              <div className="mb-8">
                <h4 className="text-xl font-bold text-white mb-3">Second opinion - Simplified</h4>
                <p className="text-white/80 text-lg leading-relaxed max-w-md">
                  Your trusted healthcare companion for making informed medical decisions with confidence.
                </p>
              </div>

              <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                <p className="text-white/90 font-semibold mb-2">Ready to get started?</p>
                <p className="text-white/70 text-sm mb-4">Join thousands of patients making better healthcare decisions.</p>
                <a href='https://play.google.com/store/apps/details?id=com.opiniqapp' target="_blank" rel="noopener noreferrer" className="bg-white text-[#00332f] px-6 py-3 rounded-xl font-semibold hover:bg-white/90 transition-all inline-block duration-300 hover:scale-105 shadow-lg">
                  Download App
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-xl font-bold text-white mb-6">Quick Links</h4>
              <div className="space-y-4">
                <Link to="features" smooth={true} duration={500} offset={-80} className="group flex items-center text-white/80 hover:text-white transition-colors duration-300 cursor-pointer">
                  <svg className="w-4 h-4 mr-3 group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                  Features
                </Link>
                <Link to="about" smooth={true} duration={500} offset={-80} className="group flex items-center text-white/80 hover:text-white transition-colors duration-300 cursor-pointer">
                  <svg className="w-4 h-4 mr-3 group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                  Why Second Opinion
                </Link>
                <Link to="contact" smooth={true} duration={500} offset={-80} className="group flex items-center text-white/80 hover:text-white transition-colors duration-300 cursor-pointer">
                  <svg className="w-4 h-4 mr-3 group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                  Contact Us
                </Link>
                <Link to="faq" smooth={true} duration={500} offset={-80} className="group flex items-center text-white/80 hover:text-white transition-colors duration-300 cursor-pointer">
                  <svg className="w-4 h-4 mr-3 group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                  FAQ
                </Link>

                <RouterLink to="/login" smooth={true} duration={500} offset={-80} className="group flex items-center text-white/80 hover:text-white transition-colors duration-300 cursor-pointer">
                  <svg className="w-4 h-4 mr-3 group-hover:translate-x-1 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                  Hospital Login
                </RouterLink>
              </div>
            </div>

            {/* Legal & Social */}
            <div>
              <h4 className="text-xl font-bold text-white mb-6">Connect</h4>

              {/* Social Media */}
              <div className="flex space-x-4 mb-8">
                <a href="https://www.instagram.com/opin_iq/?hl=en" target="_blank" rel="noopener noreferrer" className="group w-12 h-12 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/20 hover:bg-white hover:text-[#00332f] transition-all duration-300 hover:scale-110">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                  </svg>
                </a>
                <a href="https://www.facebook.com/profile.php?id=61582886134843" target="_blank" rel="noopener noreferrer" className="group w-12 h-12 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center border border-white/20 hover:bg-white hover:text-[#00332f] transition-all duration-300 hover:scale-110">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </a>
              </div>

              {/* Legal Links */}
              <div className="space-y-3">
                <a href="#" className="block text-white/80 hover:text-white transition-colors duration-300 text-sm">Privacy Policy</a>
                <a href="#" className="block text-white/80 hover:text-white transition-colors duration-300 text-sm">Terms of Service</a>
                <a href="#" className="block text-white/80 hover:text-white transition-colors duration-300 text-sm">Cookie Policy</a>
              </div>
            </div>
          </div>

          {/* Bottom Section */}
          <div className="border-t border-white/20 mt-12 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center">
              <div className="text-white/70 text-sm mb-4 md:mb-0">
                © 2025 OpiniQ - An iMerge Product. All rights reserved.
              </div>
              <div className="flex items-center space-x-6 text-sm text-white/70">
                <span>Made with ❤️ for better healthcare</span>

              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
