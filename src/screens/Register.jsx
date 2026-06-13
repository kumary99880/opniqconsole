import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";

import { LoaderCircle } from "lucide-react";

import useAuth from "../contexts/AuthContext";
import { Navigate, useNavigate } from "react-router";

export default function Register() {
    const [step, setStep] = useState("login");
    const [phone, setPhone] = useState("");
    const [seconds, setSeconds] = useState(0);
    const [isExist, setIsExist] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const { login, loggedIn } = useAuth();

    const {
        register,
        handleSubmit,
        formState: { errors },
        getValues,
        reset,
    } = useForm();

    const navigate = useNavigate();

    // Countdown timer
    useEffect(() => {
        if (seconds > 0) {
            const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [seconds]);

    // Reset form after step change
    useEffect(() => {
        reset();
    }, [step]);

    const onSubmit = async (data) => {
        try {
            /**-----------------------------------------
             * STEP 1: SEND OTP
             ------------------------------------------*/
            if (step === "phone") {
                const res = await axios.post(
                    `${import.meta.env.VITE_API_URL}/send-otp`,
                    {
                        phone: data.phone,
                    }
                );

                if (res.data.success) {
                    setPhone(data.phone);
                    setIsExist(res.data.isExist);
                    setStep("otp");
                    setSeconds(60);
                    alert("OTP sent successfully!");
                } else {
                    alert(res.data.message || "Failed to send OTP");
                }
            }

            /**-----------------------------------------
             * STEP 2: VERIFY OTP
             ------------------------------------------*/
            else if (step === "otp") {
                const res = await axios.post(
                    `${import.meta.env.VITE_API_URL}/verify-otp`,
                    {
                        phone,
                        otp: data.otp,
                    }
                );

                if (!res.data.success) {
                    alert("Invalid OTP");
                    return;
                }

                // User exists → Login directly
                if (isExist) {
                    setStep("login");
                }
                // New user → Go to register
                else {
                    setStep("register");
                }
            }

            /**-----------------------------------------
             * STEP 3: LOGIN EXISTING USER
             ------------------------------------------*/
            else if (step === "login") {
                setIsLoading(true);
                const res = await axios.post(
                    `${import.meta.env.VITE_API_URL}/api/login`,
                    {
                        phone,
                        otp: data.otp,
                    }
                );

                if (res.data.success) {
                    login(res.data.token, res.data.user._id);
                    alert("Logged in successfully!");
                    navigate("/checkout", { replace: true });
                } else {
                    alert(res.data.message || "Login failed");
                }
                setIsLoading(false);
            }

            /**-----------------------------------------
             * STEP 4: REGISTER NEW USER
             ------------------------------------------*/
            else if (step === "register") {
                setIsLoading(true);
                const res = await axios.post(
                    `${import.meta.env.VITE_API_URL}/register`,
                    {
                        name: data.name,
                        username: data.username,
                        phone: data.phone,
                        dateOfBirth: data.dateOfBirth,
                        gender: data.gender,
                        email: data.email,

                    }
                );

                if (res.data.success) {
                    login(res.data.token, res.data.user._id);
                    alert("Registered successfully!");
                } else {
                    alert(res.data.message || "Registration failed");
                }
                setIsLoading(false);
            }
        } catch (err) {
            alert(err?.response?.data?.message || "Something went wrong");
            setIsLoading(false);
        }
    };

    const handleResend = () => {
        const phone = getValues("phone");
        setSeconds(60);

        axios.post(`${import.meta.env.VITE_BASE_URL}/api/send-otp`, { phone })
            .then(response => {
                if (response.data.success) {
                    alert("OTP resent successfully!");
                } else {
                    alert("Failed to resend OTP");
                }
            })
            .catch(error => {
                alert("Failed to resend OTP");
            });
    };

    if (loggedIn) return <Navigate to="/dashboard" />;

    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-gray-100 px-4">


            <form
                onSubmit={handleSubmit(onSubmit)}
                className="bg-white p-6 md:p-8 rounded-lg shadow-xl w-full max-w-lg"
            >
                <div className="flex flex-col items-center mb-8">
                    <img
                        src="/images/logo.png"
                        alt="OpiniQ Logo"
                        className="h-20 mb-4"

                    />
                    <p className="text-gray-500 text-center mt-2">Enter your credentials to access the admin panel</p>
                </div>

                <h2 className="text-2xl font-bold text-center mb-8">
                    {step === "register" && "Create Account"}
                    {step === "phone" && "Enter Phone Number"}
                    {step === "otp" && "Verify OTP"}
                    {step === "login" && "Login"}
                </h2>




                {/* PHONE STEP */}
                {step === "phone" && (
                    <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-bold mb-2">
                            Phone
                        </label>
                        <input
                            type="tel"
                            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Enter phone number"
                            {...register("phone", {
                                required: "Phone is required",
                                pattern: {
                                    value: /^[6-9]\d{9}$/,
                                    message: "Invalid phone number",
                                },
                            })}
                        />
                        {errors.phone && (
                            <p className="text-red-500 text-sm mt-1">{errors.phone.message}</p>
                        )}
                    </div>
                )}

                {/* OTP STEP */}
                {step === "otp" && (
                    <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-bold mb-2">
                            OTP
                        </label>
                        <input
                            type="text"
                            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Enter OTP"
                            {...register("otp", { required: "OTP is required" })}
                        />
                        {errors.otp && (
                            <p className="text-red-500 text-sm mt-1">{errors.otp.message}</p>
                        )}
                        <div className="text-xs mt-2">
                            {seconds > 0 ? (
                                <span className="text-gray-600">Resend OTP in {seconds}s</span>
                            ) : (
                                <button
                                    type="button"
                                    onClick={handleResend}
                                    className="text-blue-600 hover:text-blue-800 font-medium"
                                >
                                    Resend OTP
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {/* LOGIN STEP */}
                {step === "login" && (
                    <>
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

                    </>
                )}

                {/* REGISTER STEP */}
                {step === "register" && (
                    <>
                        <div className="grid grid-cols-2 gap-4">
                            {/* NAME */}
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-bold mb-2">
                                    Name
                                </label>
                                <input
                                    type="text"
                                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    {...register("name", { required: "Name is required" })}
                                    placeholder="Name"
                                />
                                {errors.name && (
                                    <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>
                                )}
                            </div>

                            {/* USERNAME */}
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-bold mb-2">
                                    Username
                                </label>
                                <input
                                    type="text"
                                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    {...register("username", {
                                        required: "Username is required",
                                        pattern: {
                                            value: /^\S+$/,
                                            message: "Username must not contain spaces",
                                        },
                                    })}
                                    placeholder="Username"
                                />
                                {errors.username && (
                                    <p className="text-red-500 text-sm mt-1">
                                        {errors.username.message}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            {/* EMAIL */}
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-bold mb-2">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    {...register("email", {
                                        required: "Email is required",
                                        pattern: {
                                            value: /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
                                            message: "Invalid email address",
                                        },
                                    })}
                                    placeholder="Email"
                                />
                                {errors.email && (
                                    <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>
                                )}
                            </div>

                            {/* phone */}
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-bold mb-2">
                                    Phone
                                </label>
                                <input
                                    type="tel"
                                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Enter phone number"
                                    {...register("phone", {
                                        required: "Phone is required",
                                        pattern: {
                                            value: /^[6-9]\d{9}$/,
                                            message: "Invalid phone number",
                                        },
                                    })}
                                />
                                {errors.phone && (
                                    <p className="text-red-500 text-sm mt-1">{errors.phone.message}</p>
                                )}
                            </div>

                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            {/* AGE */}
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-bold mb-2">
                                    Date of Birth
                                </label>
                                <input
                                    type="date"
                                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    {...register("dateOfBirth", {
                                        required: "Date of Birth is required",
                                        validate: (value) => {
                                            const today = new Date();
                                            const selectedDate = new Date(value);
                                            if (selectedDate > today) return "Date of Birth cannot be in the future";
                                            return true;
                                        },
                                    })}
                                />
                                {errors.dateOfBirth && (
                                    <p className="text-red-500 text-sm mt-1">{errors.dateOfBirth.message}</p>
                                )}
                            </div>


                            {/* GENDER */}
                            <div className="mb-4">
                                <label className="block text-gray-700 text-sm font-bold mb-2">
                                    Gender
                                </label>
                                <select
                                    {...register("gender", { required: "Gender is required" })}
                                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">Select Gender</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </select>
                                {errors.gender && (
                                    <p className="text-red-500 text-sm mt-1">
                                        {errors.gender.message}
                                    </p>
                                )}
                            </div>
                        </div>


                    </>
                )}

                {/* SUBMIT BUTTON */}
                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full mt-4 bg-[#00332f] text-white font-bold py-3 px-4 rounded focus:outline-none focus:shadow-outline flex justify-center items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                >
                    {isLoading ? (
                        <>
                            Please wait...
                            <LoaderCircle className="animate-spin h-5 w-5 text-white" />
                        </>
                    ) : step === "phone" ? (
                        "Send OTP"
                    ) : step === "otp" ? (
                        "Verify OTP"
                    ) : step === "login" ? (
                        "Login"
                    ) : (
                        "Register"
                    )}
                </button>

                <div className="pt-4">
                    {(step === "login" || step === "register") && (
                        <div className="mt-2 text-center text-sm">
                            <span className="text-gray-600">
                                {step === "login" ? "If you’re new?" : "Already have an account?"}
                            </span>

                            <button
                                type="button"
                                onClick={() =>
                                    setStep(step === "login" ? "register" : "login")
                                }
                                className="ml-1 font-semibold text-blue-600 hover:underline"
                            >
                                {step === "login" ? "Register" : "Login"}
                            </button>
                        </div>
                    )}
                </div>

            </form>


        </div>
    );
}