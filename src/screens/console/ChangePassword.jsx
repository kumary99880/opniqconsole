import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Lock, Eye, EyeOff, CheckCircle, AlertCircle } from 'lucide-react';
import axios from 'axios';
import useAuth from '../../contexts/AuthContext';
import { useNavigate } from 'react-router';

// Move PasswordInput component outside to prevent recreation on every render
const PasswordInput = ({ name, label, placeholder, showPassword, onToggle, validation, register, errors }) => (
  <div className="space-y-2">
    <label htmlFor={name} className="block text-sm font-medium text-gray-700">
      {label}
    </label>
    <div className="relative">
      <input
        type={showPassword ? 'text' : 'password'}
        id={name}
        placeholder={placeholder}
        {...register(name, validation)}
        className={`w-full px-4 py-3 pr-12 border rounded-lg transition-colors outline-none ${errors[name] ? 'border-red-500' : 'border-gray-300'
          }`}
        style={{
          borderColor: errors[name] ? '#ef4444' : '#d1d5db'
        }}
        onFocus={(e) => {
          e.target.style.borderColor = '#00332f';
          e.target.style.boxShadow = `0 0 0 3px rgba(0, 51, 47, 0.1)`;
        }}
        onBlur={(e) => {
          e.target.style.borderColor = errors[name] ? '#ef4444' : '#d1d5db';
          e.target.style.boxShadow = 'none';
        }}
      />
      <button
        type="button"
        onClick={() => onToggle(name.replace('Password', '').toLowerCase())}
        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
      >
        {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
      </button>
    </div>
    {errors[name] && (
      <p className="text-sm text-red-600 flex items-center gap-1">
        <AlertCircle size={16} />
        {errors[name].message}
      </p>
    )}
  </div>
);

export default function ChangePassword() {
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: {
      currentPassword: '',
      confirmPassword: ''
    }
  });

  const navigate = useNavigate();

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    confirm: false
  });
  const [message, setMessage] = useState({ type: '', text: '' });

  const { user ,setUser} = useAuth();

  // Watch password fields for real-time validation
  const watchCurrentPassword = watch('currentPassword');
  const watchConfirmPassword = watch('confirmPassword');

  const togglePasswordVisibility = (field) => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  const onSubmit = async (data) => {
    setMessage({ type: '', text: '' });

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${import.meta.env.VITE_CONSOLE_API_URL}/change-password`,
        {
          currentPassword: data.currentPassword,
          newPassword: data.confirmPassword // Using confirmPassword as the new password
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.data.success) {
        setMessage({
          type: 'success',
          text: response.data.message
        });

        // IMPORTANT: Update user in AuthContext
        setUser(prev => ({
          ...prev,
          isPasswordChanged: true
        }));

        // Navigate to dashboard
        navigate('/console/dashboard');

        reset();
      } else {
        setMessage({
          type: 'error',
          text: response.data.message || 'Failed to change password. Please try again.'
        });
      }

    } catch (error) {
      console.error('Error changing password:', error);
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Failed to change password. Please try again.'
      });
    }
  };

  return (
    <div className="max-w-2xl mx-auto mt-16">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
          <Lock style={{ color: '#00332f' }} size={28} />
          Change Password
        </h1>
        <p className="text-gray-600 mt-2">
          Update your password to keep your account secure
        </p>
      </div>

      {/* User Info Card */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold text-lg" style={{ backgroundColor: '#00332f' }}>
            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{user?.name || 'User'}</h3>
            <p className="text-gray-600">{user?.email || 'user@example.com'}</p>
          </div>
        </div>
      </div>

      {/* Change Password Form */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Message Display */}
          {message.text && (
            <div className={`p-4 rounded-lg flex items-center gap-3 ${message.type === 'success'
                ? 'bg-green-50 text-green-800 border border-green-200'
                : 'bg-red-50 text-red-800 border border-red-200'
              }`}>
              {message.type === 'success' ? (
                <CheckCircle size={20} />
              ) : (
                <AlertCircle size={20} />
              )}
              {message.text}
            </div>
          )}

          {/* Current Password */}
          <PasswordInput
            name="currentPassword"
            label="Current Password"
            placeholder="Enter your current password"
            showPassword={showPasswords.current}
            onToggle={togglePasswordVisibility}
            register={register}
            errors={errors}
            validation={{
              required: 'Current password is required'
            }}
          />

          {/* Confirm Password (New Password) */}
          <PasswordInput
            name="confirmPassword"
            label="New Password"
            placeholder="Enter your new password"
            showPassword={showPasswords.confirm}
            onToggle={togglePasswordVisibility}
            register={register}
            errors={errors}
            validation={{
              required: 'New password is required',
              minLength: {
                value: 8,
                message: 'Password must be at least 8 characters long'
              },
              validate: {
                differentFromCurrent: (value) =>
                  value !== watchCurrentPassword || 'New password must be different from current password',
                hasUppercase: (value) =>
                  /[A-Z]/.test(value) || 'Password must contain at least one uppercase letter',
                hasLowercase: (value) =>
                  /[a-z]/.test(value) || 'Password must contain at least one lowercase letter',
                hasNumber: (value) =>
                  /\d/.test(value) || 'Password must contain at least one number'
              }
            }}
          />

          {/* Password Requirements */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-2">Password Requirements:</h4>
            <ul className="text-sm text-gray-600 space-y-1">
              <li className="flex items-center gap-2">
                <div
                  className={`w-2 h-2 rounded-full ${watchConfirmPassword && watchConfirmPassword.length >= 8 ? '' : 'bg-gray-300'}`}
                  style={watchConfirmPassword && watchConfirmPassword.length >= 8 ? { backgroundColor: '#00332f' } : {}}
                ></div>
                At least 8 characters long
              </li>
              <li className="flex items-center gap-2">
                <div
                  className={`w-2 h-2 rounded-full ${watchConfirmPassword && /[A-Z]/.test(watchConfirmPassword) ? '' : 'bg-gray-300'}`}
                  style={watchConfirmPassword && /[A-Z]/.test(watchConfirmPassword) ? { backgroundColor: '#00332f' } : {}}
                ></div>
                Contains uppercase letter
              </li>
              <li className="flex items-center gap-2">
                <div
                  className={`w-2 h-2 rounded-full ${watchConfirmPassword && /[a-z]/.test(watchConfirmPassword) ? '' : 'bg-gray-300'}`}
                  style={watchConfirmPassword && /[a-z]/.test(watchConfirmPassword) ? { backgroundColor: '#00332f' } : {}}
                ></div>
                Contains lowercase letter
              </li>
              <li className="flex items-center gap-2">
                <div
                  className={`w-2 h-2 rounded-full ${watchConfirmPassword && /\d/.test(watchConfirmPassword) ? '' : 'bg-gray-300'}`}
                  style={watchConfirmPassword && /\d/.test(watchConfirmPassword) ? { backgroundColor: '#00332f' } : {}}
                ></div>
                Contains number
              </li>
              <li className="flex items-center gap-2">
                <div
                  className={`w-2 h-2 rounded-full ${watchConfirmPassword && watchConfirmPassword !== watchCurrentPassword ? '' : 'bg-gray-300'}`}
                  style={watchConfirmPassword && watchConfirmPassword !== watchCurrentPassword ? { backgroundColor: '#00332f' } : {}}
                ></div>
                Different from current password
              </li>
            </ul>
          </div>

          {/* Submit Button */}
          <div className="flex gap-4 pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 text-white py-3 px-6 rounded-lg font-medium focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
              style={{
                backgroundColor: '#00332f',
                '--tw-ring-color': '#00332f'
              }}
              onMouseEnter={(e) => {
                if (!isSubmitting) e.target.style.backgroundColor = '#004d47';
              }}
              onMouseLeave={(e) => {
                if (!isSubmitting) e.target.style.backgroundColor = '#00332f';
              }}
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Changing Password...
                </>
              ) : (
                <>
                  <Lock size={20} />
                  Change Password
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                reset();
                setMessage({ type: '', text: '' });
              }}
              className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 focus:ring-2 focus:ring-offset-2 transition-colors"
              style={{ '--tw-ring-color': '#00332f' }}
            >
              Reset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}