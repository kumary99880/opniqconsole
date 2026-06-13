
import React, { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useParams, useNavigate } from 'react-router';
import axios from 'axios';
import {
  Save,
  X,
  ArrowLeft,
  DollarSign,
  Percent,
  Gift,
  Tag,
  Plus,
  Trash2,
  Check,
  AlertCircle,
  Loader2
} from 'lucide-react';

export default function MembershipForm() {
  const { id } = useParams(); // Get ID if editing
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [priceError, setPriceError] = useState("");

  const [success, setSuccess] = useState('');
  const isEditMode = Boolean(id);

  // State for dynamic discount display
  const [displayedDiscount, setDisplayedDiscount] = useState(null);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    watch,
    formState: { errors, isDirty }
  } = useForm({
    defaultValues: {
      name: '',
      price: '',
      selling_price: '',
      freeServices: {
        diagnosticCoupons: '',
        homeSampleCollection: '',
        teleconsultation: '',
        dietitianConsultation: '',
        dentalCheckup: '',
        woodPressedOil: ''
      },
      discounts: {
        bloodTests: '',
        doctorConsultation: '',
        pharmacy: '',
        nursing: '',
        hospitalisation: '',
        woodPressedOil: ''
      }
    }
  });

  // Watch price and selling_price for real-time discount calculation
  const price = watch('price');
  const selling_price = watch('selling_price');

  // Calculate discount whenever price or selling_price changes
  useEffect(() => {
    const priceNum = Number(price);
    const sellingNum = Number(selling_price);

    console.log("priceNum", priceNum)
    console.log("sellingNum", sellingNum)

    // Price or selling price empty → no error
    if (!priceNum || !sellingNum) {
      setPriceError("");
      setDisplayedDiscount(null);
      return;
    }

    // ❌ ERROR: Price must be greater than selling price
    if (priceNum <= sellingNum) {
      setPriceError("Price must be greater than Selling Price.");
      setDisplayedDiscount(null);
      return;
    }

    // ✔ VALID case → clear error
    setPriceError("");

    // ✔ Discount calculate
    const savings = priceNum - sellingNum;
    const percentage = ((savings / priceNum) * 100).toFixed(0);

    setDisplayedDiscount({
      savings,
      percentage
    });

  }, [price, selling_price]);




  // Fetch plan data if in edit mode
  useEffect(() => {
    if (isEditMode) {
      fetchPlan();
    }
  }, [id]);

  const fetchPlan = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(
        `${import.meta.env.VITE_ADMIN_API_URL}/membership/${id}`,
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (response.data.success) {
        const plan = response.data.data;
        reset({
          name: plan.name || '',
          price: plan.price || '',
          selling_price: plan.selling_price || '',
          freeServices: {
            diagnosticCoupons: plan.freeServices?.diagnosticCoupons || '',
            homeSampleCollection: plan.freeServices?.homeSampleCollection || '',
            teleconsultation: plan.freeServices?.teleconsultation || '',
            dietitianConsultation: plan.freeServices?.dietitianConsultation || '',
            dentalCheckup: plan.freeServices?.dentalCheckup || '',
            woodPressedOil: plan.freeServices?.woodPressedOil || ''
          },
          discounts: {
            bloodTests: plan.discounts?.bloodTests || '',
            doctorConsultation: plan.discounts?.doctorConsultation || '',
            pharmacy: plan.discounts?.pharmacy || '',
            nursing: plan.discounts?.nursing || '',
            hospitalisation: plan.discounts?.hospitalisation || '',
            woodPressedOil: plan.discounts?.woodPressedOil || ''
          }
        });

        // Calculate initial discount for display
        if (plan.price && plan.selling_price && plan.selling_price > plan.price) {
          const savings = plan.selling_price - plan.price;
          const percentage = ((savings / plan.selling_price) * 100).toFixed(0);
          setDisplayedDiscount({
            savings: savings,
            percentage: percentage
          });
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch plan details');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data) => {
    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('token');
      const url = isEditMode
        ? `${import.meta.env.VITE_ADMIN_API_URL}/membership/${id}`
        : `${import.meta.env.VITE_ADMIN_API_URL}/membership`;

      const method = isEditMode ? 'put' : 'post';

      
      const response = await axios[method](url, data, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        
        setSuccess(
          isEditMode
            ? 'Plan updated successfully!'
            : 'Plan created successfully!'
        );

        // Redirect after successful submission
        setTimeout(() => {
          navigate('/admin/membership');
        }, 1500);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        `Failed to ${isEditMode ? 'update' : 'create'} plan`
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-gray-600">Loading plan details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6">
      {/* Header */}
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <button
            onClick={() => navigate('/admin/memberships')}
            className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Plans
          </button>

          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                {isEditMode ? 'Edit Membership Plan' : 'Create New Membership Plan'}
              </h1>
              <p className="mt-2 text-gray-600">
                {isEditMode
                  ? 'Update plan details, services, and discounts'
                  : 'Configure a new membership plan with services and discounts'}
              </p>
            </div>

            <div className="mt-4 md:mt-0 flex items-center space-x-3">
              <button
                onClick={() => navigate('/admin/memberships')}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="membership-form"
                disabled={submitting || !isDirty}
                className="px-4 py-2 border border-transparent rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <Save className="w-4 h-4 mr-2" />
                )}
                {isEditMode ? 'Update Plan' : 'Create Plan'}
              </button>
            </div>
          </div>
        </div>

        {/* Success/Error Messages */}
        {success && (
          <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center">
              <Check className="w-5 h-5 text-green-500 mr-3" />
              <span className="text-green-800">{success}</span>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center">
              <AlertCircle className="w-5 h-5 text-red-500 mr-3" />
              <span className="text-red-800">{error}</span>
            </div>
          </div>
        )}

        {/* Form */}
        <form
          id="membership-form"
          onSubmit={handleSubmit(onSubmit)}
          className="bg-white rounded-xl shadow-lg overflow-hidden"
        >
          <div className="p-6 md:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Left Column - Basic Info */}
              <div>
                <div className="mb-8">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b border-gray-200">
                    Basic Information
                  </h2>

                  <div className="space-y-4">
                    {/* Plan Name */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Plan Name *
                      </label>
                      <select
                        {...register('name', { required: 'Plan name is required' })}
                        className={`block w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${errors.name ? 'border-red-300' : 'border-gray-300'
                          }`}
                      >
                        <option value="">Select Plan Type</option>
                        <option value="Budget">Budget</option>
                        <option value="Economy">Economy</option>
                        <option value="Premium">Premium</option>
                        <option value="Enterprise">Enterprise</option>
                      </select>
                      {errors.name && (
                        <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
                      )}
                    </div>

                    {/* Pricing */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Price (₹) *
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <DollarSign className="w-5 h-5 text-gray-400" />
                          </div>
                          <input
                            type="number"
                            {...register('price', {
                              required: 'Price is required',
                              min: { value: 1, message: 'Price must be greater than 0' }
                            })}
                            className={`block w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${errors.price ? 'border-red-300' : 'border-gray-300'
                              }`}
                            placeholder="9999"
                            step="0.01"
                          />
                        </div>
                        {errors.price && (
                          <p className="mt-1 text-sm text-red-600">{errors.price.message}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Selling Price (₹)
                        </label>
                        <div className="relative">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <DollarSign className="w-5 h-5 text-gray-400" />
                          </div>
                          <input
                            type="number"
                            {...register('selling_price', {
                              min: { value: 0, message: 'Price cannot be negative' }
                            })}
                            className={`block w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${errors.selling_price ? 'border-red-300' : 'border-gray-300'
                              }`}
                            placeholder="13576"
                            step="0.01"
                          />
                        </div>
                        {errors.selling_price && (
                          <p className="mt-1 text-sm text-red-600">{errors.selling_price.message}</p>
                        )}

                      </div>
                    </div>



                    {/* Discount Display (Read-only) */}
                    <div className="p-4 bg-blue-50 rounded-lg">
                      <h3 className="text-sm font-medium text-gray-700 mb-2">Discount Information</h3>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Effective Discount:</span>
                          <span className="text-lg font-bold text-green-600">
                            {displayedDiscount
                              ? `₹${displayedDiscount.savings.toLocaleString()} (${displayedDiscount.percentage}%)`
                              : 'Enter prices to calculate discount'
                            }
                          </span>
                        </div>
                        <div>
                          {priceError && (
                            <p className="text-red-500 text-sm">{priceError}</p>
                          )}

                        </div>
                        <div className="text-xs text-gray-500">
                          <p>Note: This discount is calculated automatically based on price difference.</p>
                          <p>Only the price values will be submitted, not this calculated discount.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column - Quick Stats */}
              <div className="lg:pl-8 lg:border-l lg:border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900 mb-6 pb-2 border-b border-gray-200">
                  Plan Summary
                </h2>

                <div className="space-y-4">
                  {displayedDiscount && (
                    <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                      <div className="flex items-center">
                        <Percent className="w-5 h-5 text-green-600 mr-3" />
                        <div>
                          <h3 className="font-medium text-green-900">Special Offer!</h3>
                          <p className="text-sm text-green-700">
                            Members save {displayedDiscount.percentage}% ({displayedDiscount.savings.toLocaleString()} ₹)
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="p-4 bg-blue-50 rounded-lg">
                    <div className="flex items-center">
                      <Gift className="w-5 h-5 text-blue-600 mr-3" />
                      <div>
                        <h3 className="font-medium text-blue-900">Free Services</h3>
                        <p className="text-sm text-blue-700">Configure in Free Services section</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-purple-50 rounded-lg">
                    <div className="flex items-center">
                      <Tag className="w-5 h-5 text-purple-600 mr-3" />
                      <div>
                        <h3 className="font-medium text-purple-900">Exclusive Discounts</h3>
                        <p className="text-sm text-purple-700">
                          Additional discounts on various services
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Free Services Section */}
            <div className="mt-12 pt-8 border-t border-gray-200">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-900">
                  Free Services Included
                </h2>
                <div className="flex items-center text-blue-600">
                  <Gift className="w-5 h-5 mr-2" />
                  <span className="text-sm font-medium">All services are free for members</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  {
                    key: 'diagnosticCoupons',
                    label: 'Diagnostic Coupons',
                    placeholder: '10, 20, 35',
                    description: 'Number of free diagnostic test coupons'
                  },
                  {
                    key: 'homeSampleCollection',
                    label: 'Home Sample Collection',
                    placeholder: '3, 5, 6 times',
                    description: 'Number of free home visits'
                  },
                  {
                    key: 'teleconsultation',
                    label: 'Teleconsultation',
                    placeholder: 'Number of sessions',
                    description: 'Free online doctor consultations'
                  },
                  {
                    key: 'dietitianConsultation',
                    label: 'Dietitian Consultation',
                    placeholder: 'Number of sessions',
                    description: 'Free diet planning sessions'
                  },
                  {
                    key: 'dentalCheckup',
                    label: 'Dental Checkup',
                    placeholder: 'Number of checkups',
                    description: 'Free dental examinations'
                  },
                  {
                    key: 'woodPressedOil',
                    label: 'Wood Pressed Oil',
                    placeholder: '1 Litre, 3 Litre',
                    description: 'Complimentary healthy oil'
                  }
                ].map((service) => (
                  <div key={service.key} className="p-4 border border-gray-200 rounded-lg hover:border-blue-300 transition-colors">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {service.label}
                    </label>
                    <input
                      type="text"
                      {...register(`freeServices.${service.key}`)}
                      className="block w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder={service.placeholder}
                    />
                    <p className="mt-2 text-xs text-gray-500">{service.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Discounts Section */}
            <div className="mt-12 pt-8 border-t border-gray-200">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-900">
                  Exclusive Discounts (Manual Configuration)
                </h2>
                <div className="flex items-center text-green-600">
                  <Tag className="w-5 h-5 mr-2" />
                  <span className="text-sm font-medium">Additional member benefits</span>
                </div>
              </div>

              <div className="mb-4 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                <div className="flex items-start">
                  <AlertCircle className="w-5 h-5 text-yellow-600 mr-2 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-yellow-800">
                      <strong>Note:</strong> These discounts are manually configured and will be stored in the database.
                      The price-based discount shown above is calculated automatically for display only.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                  {
                    key: 'bloodTests',
                    label: 'Blood Tests',
                    placeholder: 'Upto 70%',
                    description: 'Discount on laboratory blood tests'
                  },
                  {
                    key: 'doctorConsultation',
                    label: 'Doctor Consultation',
                    placeholder: '10%',
                    description: 'Discount on in-person consultations'
                  },
                  {
                    key: 'pharmacy',
                    label: 'Pharmacy',
                    placeholder: 'Upto 15%',
                    description: 'Discount on medicine purchases'
                  },
                  {
                    key: 'nursing',
                    label: 'Nursing Services',
                    placeholder: '0%, 10%',
                    description: 'Discount on nursing care'
                  },
                  {
                    key: 'hospitalisation',
                    label: 'Hospitalisation',
                    placeholder: '7%',
                    description: 'Discount on hospital bills'
                  },
                  {
                    key: 'woodPressedOil',
                    label: 'Wood Pressed Oil (Additional)',
                    placeholder: '5%',
                    description: 'Discount on additional oil purchases'
                  }
                ].map((discount) => (
                  <div key={discount.key} className="p-4 border border-gray-200 rounded-lg hover:border-green-300 transition-colors">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {discount.label}
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Percent className="w-5 h-5 text-gray-400" />
                      </div>
                      <input
                        type="text"
                        {...register(`discounts.${discount.key}`)}
                        className="block w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                        placeholder={discount.placeholder}
                      />
                    </div>
                    <p className="mt-2 text-xs text-gray-500">{discount.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Form Footer */}
          <div className="px-6 md:px-8 py-6 bg-gray-50 border-t border-gray-200">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between">
              <div className="mb-4 md:mb-0">
                <p className="text-sm text-gray-600">
                  {isEditMode
                    ? 'Make changes to the membership plan details'
                    : 'Fill in all required fields to create a new membership plan'}
                </p>
              </div>

              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={() => navigate('/admin/memberships')}
                  className="px-6 py-3 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || !isDirty}
                  className="px-6 py-3 border border-transparent rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      {isEditMode ? 'Updating...' : 'Creating...'}
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      {isEditMode ? 'Update Plan' : 'Create Plan'}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>

        {/* Help Text */}
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <AlertCircle className="w-5 h-5 text-blue-600" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-900">Important Notes</h3>
              <div className="mt-2 text-sm text-blue-700">
                <ul className="list-disc pl-5 space-y-1">
                  <li>Price-based discount is calculated automatically and shown for display only</li>
                  <li>Only price values are submitted to the server</li>
                  <li>Service discounts are configured separately and stored in database</li>
                  <li>Discount percentage updates in real-time as you change prices</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}