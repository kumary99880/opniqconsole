import axios from 'axios';
import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import useAuth from '../../contexts/AuthContext';
import { Navigate, useNavigate } from 'react-router';

export default function Login() {
   
    const {
        register,
        handleSubmit,
        formState: { errors }
    } = useForm();


    const { login, loggedIn, user } = useAuth()
    const navigate = useNavigate()

    const onSubmit = async (data) => {
        // Handle login logic here
        console.log('Login attempt with:', data);
        try {
            const response = await axios.post(`${import.meta.env.VITE_ADMIN_API_URL}/login`, data);
            const jsonResponse = response.data;
            if (jsonResponse.success) {
                login(jsonResponse.token, jsonResponse.user._id, jsonResponse.user)
                if (jsonResponse.user.role == 'Admin') {
                    navigate('/admin/dashboard')
                } else if (jsonResponse.user.role == 'Hospital Admin') {
                    navigate('/console/dashboard')
                }
                else if (jsonResponse.user.role == 'Doctor') {
                    navigate('/doctor/dashboard')
                }

            } else {
                alert('Invalid password')
            }
        } catch (error) {
            alert('Invalid username or password')
        }
    };

    return (
        loggedIn && user?.role == 'Admin' ?
            <Navigate to="/admin/dashboard" /> :
            loggedIn && user?.role == 'Hospital Admin' ?
                <Navigate to="/console/dashboard" /> :
                loggedIn && user?.role == 'Doctor' ?
                    <Navigate to="/doctor/dashboard" /> :
                    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4" style={{ fontFamily: '"Poppins", sans-serif' }}>
                        <div className="card w-full max-w-md bg-white shadow-xl rounded-lg overflow-hidden">
                            <div className="p-8">
                                <div className="flex flex-col items-center mb-8">
                                    <img
                                        src="/images/logo.png"
                                        alt="OpiniQ Logo"
                                        className="h-20 mb-4"
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = '/favicon.ico';
                                        }}
                                    />
                                    <p className="text-gray-500 text-center mt-2">Enter your credentials to access the admin panel</p>
                                </div>

                                <form onSubmit={handleSubmit(onSubmit)}>
                                    <div className="mb-6">
                                        <label className="block text-gray-600 mb-2 text-left">
                                            Username
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="amar@imerge.in"
                                            className={`w-full px-4 py-3 rounded-lg border ${errors.username ? 'border-red-500' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-[#00332f]/20`}
                                            {...register("username", { required: "Username is required" })}
                                        />
                                        {errors.username && (
                                            <p className="text-red-500 text-sm mt-1">{errors.username.message}</p>
                                        )}
                                    </div>



                                    <div className="mb-4">
                                        <label className="block text-gray-600 mb-2 text-left">
                                            Password
                                        </label>
                                        <input
                                            type="password"
                                            placeholder="••••••••"
                                            className={`w-full px-4 py-3 rounded-lg border ${errors.password ? 'border-red-500' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-[#00332f]/20`}
                                            {...register("password", { required: "Password is required" })}
                                        />
                                        {errors.password && (
                                            <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>
                                        )}
                                    </div>

                                    <div className="text-left mb-6">
                                        <a href="#" className="text-gray-500 text-sm hover:text-[#00332f]">Forgot password?</a>
                                    </div>

                                    <div className="text-left">
                                        <button
                                            type="submit"
                                            className="px-8 py-3 rounded-md text-white font-medium"
                                            style={{ backgroundColor: '#00332f' }}
                                        >
                                            Login
                                        </button>
                                    </div>
                                </form>

                                

                            </div>

                        </div>
                    </div>
    )
}
