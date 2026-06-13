import React, { useState, useEffect } from 'react';
import { Check, X, DollarSign, Percent, Plus, Edit, Trash2, Shield, Droplets, Stethoscope, Pill, Syringe, Home, User, ShoppingBag, RefreshCw } from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router';

export default function MembershipIndex() {
  const [allPlans, setAllPlans] = useState([]);
  const [budgetPlans, setBudgetPlans] = useState([]);
  const [economyPlans, setEconomyPlans] = useState([]);
  const [premiumPlans, setPremiumPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalPlans, setTotalPlans] = useState(0);
  const [deletePlanId, setDeletePlanId] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [activeTab, setActiveTab] = useState('all');

  const navigate = useNavigate();

  useEffect(() => {
    fetchPlans();
  }, [currentPage, activeTab]);

  const fetchPlans = async () => {
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      let url = `${import.meta.env.VITE_ADMIN_API_URL}/membership?page=${currentPage}&limit=10`;

      if (activeTab !== 'all') {
        url += `&name=${activeTab}`;
      }

      const response = await axios.get(url, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      if (response.data?.success && response.data.data) {
        const data = response.data.data;

        // ALL plans
        const plans = data.docs || [];
        setAllPlans(plans);

        // FILTER by name
        setBudgetPlans(plans.filter(p => p.name?.toLowerCase() === "budget"));
        setEconomyPlans(plans.filter(p => p.name?.toLowerCase() === "economy"));
        setPremiumPlans(plans.filter(p => p.name?.toLowerCase() === "premium"));

        setTotalPages(data.totalPages || 1);
        setTotalPlans(data.totalDocs || 0);
      } else {
        setAllPlans([]);
        setBudgetPlans([]);
        setEconomyPlans([]);
        setPremiumPlans([]);
        setTotalPages(1);
        setTotalPlans(0);
      }
    } catch (err) {
      console.error('Error fetching plans:', err);
      setError(err.response?.data?.message || 'Failed to fetch subscription plans');
    } finally {
      setLoading(false);
    }
  };



  const confirmDelete = async (id) => {
    const confirmDelete1 = window.confirm("Are you sure delete this plan")

    if (!confirmDelete1) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${import.meta.env.VITE_ADMIN_API_URL}/membership/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      fetchPlans();
      setShowDeleteModal(false);
      setDeletePlanId(null);
    } catch (err) {
      console.error('Error deleting plan:', err);
      setError(err.response?.data?.message || 'Failed to delete plan');
      setShowDeleteModal(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price);
  };

  const calculateSavings = (price, oldPrice) => {
    const savings = oldPrice - price;
    const percentage = ((savings / oldPrice) * 100).toFixed(0);
    return { savings, percentage };
  };

  const getPlanColor = (planName) => {
    switch (planName?.toLowerCase()) {
      case 'economy':
        return { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-800', badge: 'bg-green-100 text-green-800' };
      case 'budget':
        return { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-800', badge: 'bg-blue-100 text-blue-800' };
      case 'premium':
        return { bg: 'bg-purple-50', border: 'border-purple-200', text: 'text-purple-800', badge: 'bg-purple-100 text-purple-800' };
      default:
        return { bg: 'bg-gray-50', border: 'border-gray-200', text: 'text-gray-800', badge: 'bg-gray-100 text-gray-800' };
    }
  };

  const getServiceIcon = (serviceName) => {
    switch (serviceName) {
      case 'diagnosticCoupons':
        return <Syringe className="w-4 h-4" />;
      case 'homeSampleCollection':
        return <Home className="w-4 h-4" />;
      case 'teleconsultation':
        return <User className="w-4 h-4" />;
      case 'dietitianConsultation':
        return <Stethoscope className="w-4 h-4" />;
      case 'dentalCheckup':
        return <Shield className="w-4 h-4" />;
      case 'woodPressedOil':
        return <Droplets className="w-4 h-4" />;
      case 'bloodTests':
        return <Syringe className="w-4 h-4" />;
      case 'doctorConsultation':
        return <User className="w-4 h-4" />;
      case 'pharmacy':
        return <Pill className="w-4 h-4" />;
      case 'nursing':
        return <Shield className="w-4 h-4" />;
      case 'hospitalisation':
        return <Home className="w-4 h-4" />;
      default:
        return <Check className="w-4 h-4" />;
    }
  };

  const formatServiceName = (key) => {
    return key
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .replace('Upto ', 'Up to ');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Membership Package</h1>
            <p className="mt-2 text-gray-600">
              Manage all subscription plans and their benefits
            </p>
          </div>
          <div className="flex space-x-3 mt-4 sm:mt-0">
            <button
              onClick={fetchPlans}
              disabled={loading}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 flex items-center"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              onClick={() => navigate('/admin/memberships/create')}
              className="px-4 py-2 border border-transparent text-sm font-medium rounded-lg shadow-sm text-white bg-[#00332f] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 flex items-center">
              <Plus className="w-4 h-4 mr-2" />
              Add New Plan
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow p-6">
          <div className="flex items-center">
            <div className="rounded-lg bg-green-100 p-3">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Plans</p>
              <p className="text-2xl font-bold text-gray-900">{totalPlans}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow p-6">
          <div className="flex items-center">
            <div className="rounded-lg bg-blue-100 p-3">
              <Percent className="w-6 h-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Avg. Savings</p>
              <p className="text-2xl font-bold text-gray-900">
                {allPlans.length > 0
                  ? `${Math.round(allPlans.reduce((acc, plan) => {
                    const savings = calculateSavings(plan.price, plan.oldPrice);
                    return acc + parseFloat(savings.percentage);
                  }, 0) / allPlans.length)}%`
                  : '0%'
                }
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow p-6">
          <div className="flex items-center">
            <div className="rounded-lg bg-purple-100 p-3">
              <ShoppingBag className="w-6 h-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Value</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatPrice(allPlans.reduce((acc, plan) => acc + plan.oldPrice, 0))}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="bg-white rounded-xl shadow mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            <button
              onClick={() => setActiveTab('all')}
              className={`py-4 px-6 text-sm font-medium border-b-2 ${activeTab === 'all' ? 'border-[#00332f] text-[#00332f]' : 'border-transparent text-gray-500 hover:text-[#00332f] hover:border-gray-300'}`}
            >
              All Plans ({totalPlans})
            </button>
            <button
              onClick={() => setActiveTab('Budget')}
              className={`py-4 px-6 text-sm font-medium border-b-2 ${activeTab === 'Budget' ? 'border-[#00332f] text-[#00332f]' : 'border-transparent text-gray-500 hover:text-[#00332f] hover:border-gray-300'}`}
            >
              Budget
            </button>
            <button
              onClick={() => setActiveTab('Economy')}
              className={`py-4 px-6 text-sm font-medium border-b-2 ${activeTab === 'Economy' ? 'border-[#00332f] text-[#00332f]' : 'border-transparent text-gray-500 hover:text-[#00332f] hover:border-gray-300'}`}
            >
              Economy
            </button>
            <button
              onClick={() => setActiveTab('Premium')}
              className={`py-4 px-6 text-sm font-medium border-b-2 ${activeTab === 'Premium' ? 'border-[#00332f] text-[#00332f]' : 'border-transparent text-gray-500 hover:text-[#00332f] hover:border-gray-300'}`}
            >
              Premium
            </button>
          </nav>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <X className="h-5 w-5 text-red-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <div className="mt-1 text-sm text-red-700">
                <p>{error}</p>
              </div>
            </div>
          </div>
        </div>
      )}


      {/* All */}
      {
        activeTab === 'all' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {loading ? (
              <div className="col-span-2 flex justify-center items-center py-12">
                <RefreshCw className="w-8 h-8 animate-spin text-blue-600 mr-3" />
                <span className="text-lg text-gray-600">Loading plans...</span>
              </div>
            ) : allPlans.length === 0 ? (
              <div className="col-span-2 text-center py-12">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                  <ShoppingBag className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No plans found</h3>
                <p className="text-gray-500 max-w-md mx-auto">
                  {activeTab !== 'all' ? `No ${activeTab} plans available` : 'Get started by creating your first subscription plan'}
                </p>
                <button className="mt-6 px-6 py-3 border border-transparent text-base font-medium rounded-lg shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">
                  <Plus className="w-5 h-5 inline mr-2" />
                  Create New Plan
                </button>
              </div>
            ) : (
              allPlans.map((plan) => {
                const savings = calculateSavings(plan.price, plan.oldPrice);
                const colors = getPlanColor(plan.name);

                return (
                  <div key={plan._id} className={`rounded-2xl shadow-lg overflow-hidden ${colors.bg} ${colors.border} border`}>
                    {/* Plan Header */}
                    <div className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${colors.badge}`}>
                            {plan.name}
                          </span>
                          <h3 className="mt-2 text-2xl font-bold text-gray-900">{plan.name} Plan</h3>
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => navigate(`/admin/memberships/edit/${plan._id}`)}
                            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => confirmDelete(plan._id)}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Pricing */}
                      <div className="mb-6">
                        <div className="flex items-baseline mb-2">
                          <span className="text-4xl font-bold text-gray-900">{formatPrice(plan.price)}</span>
                          <span className="ml-2 text-sm text-gray-500">/year</span>
                        </div>
                        <div className="flex items-center">
                          <span className="text-lg line-through text-gray-500">{formatPrice(plan.selling_price)}</span>
                          <span className="ml-3 px-2 py-1 text-xs font-bold bg-green-100 text-green-800 rounded">
                            Discount  ({plan.discount}%)
                          </span>
                        </div>
                      </div>

                      {/* Free Services */}
                      <div className="mb-6">
                        <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-3">Free Services Included</h4>
                        <div className="grid grid-cols-2 gap-2">
                          {Object.entries(plan.freeServices).map(([key, value]) => (
                            <div key={key} className="flex items-center p-2 bg-white rounded-lg border border-gray-100">
                              <div className="flex-shrink-0 w-8 h-8 rounded-md bg-green-100 flex items-center justify-center text-green-600">
                                {getServiceIcon(key)}
                              </div>
                              <div className="ml-3">
                                <div className="text-xs text-gray-500">{formatServiceName(key)}</div>
                                <div className="text-sm font-semibold text-gray-900">{value}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Discounts */}
                      <div>
                        <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-3">Exclusive Discounts</h4>
                        <div className="grid grid-cols-2 gap-2">
                          {Object.entries(plan.discounts).map(([key, value]) => (
                            <div key={key} className="flex items-center p-2 bg-white rounded-lg border border-gray-100">
                              <div className="flex-shrink-0 w-8 h-8 rounded-md bg-blue-100 flex items-center justify-center text-blue-600">
                                <Percent className="w-4 h-4" />
                              </div>
                              <div className="ml-3">
                                <div className="text-xs text-gray-500">{formatServiceName(key)}</div>
                                <div className="text-sm font-semibold text-gray-900">{value}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
                      <div className="flex justify-between items-center text-sm text-gray-500">
                        <div className="flex items-center">
                          <span>Created: {new Date(plan.createdAt).toLocaleDateString()}</span>
                        </div>
                        <button className="px-4 py-2 text-sm font-medium text-white bg-[#00332f] rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">
                          Select Plan
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )
      }


      {/* budget */}

      {
        activeTab === 'Budget' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {loading ? (
              <div className="col-span-2 flex justify-center items-center py-12">
                <RefreshCw className="w-8 h-8 animate-spin text-blue-600 mr-3" />
                <span className="text-lg text-gray-600">Loading plans...</span>
              </div>
            ) : budgetPlans.length === 0 ? (
              <div className="col-span-2 text-center py-12">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                  <ShoppingBag className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No plans found</h3>
                <p className="text-gray-500 max-w-md mx-auto">
                  {activeTab !== 'all' ? `No ${activeTab} plans available` : 'Get started by creating your first subscription plan'}
                </p>
                <button className="mt-6 px-6 py-3 border border-transparent text-base font-medium rounded-lg shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">
                  <Plus className="w-5 h-5 inline mr-2" />
                  Create New Plan
                </button>
              </div>
            ) : (
              budgetPlans.map((plan) => {
                const savings = calculateSavings(plan.price, plan.oldPrice);
                const colors = getPlanColor(plan.name);

                return (
                  <div key={plan._id} className={`rounded-2xl shadow-lg overflow-hidden ${colors.bg} ${colors.border} border`}>
                    {/* Plan Header */}
                    <div className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${colors.badge}`}>
                            {plan.name}
                          </span>
                          <h3 className="mt-2 text-2xl font-bold text-gray-900">{plan.name} Plan</h3>
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => navigate(`/admin/memberships/edit/${plan._id}`)}
                            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => confirmDelete(plan._id)}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Pricing */}
                      <div className="mb-6">
                        <div className="flex items-baseline mb-2">
                          <span className="text-4xl font-bold text-gray-900">{formatPrice(plan.price)}</span>
                          <span className="ml-2 text-sm text-gray-500">/year</span>
                        </div>
                        <div className="flex items-center">
                          <span className="text-lg line-through text-gray-500">{formatPrice(plan.selling_price)}</span>
                          <span className="ml-3 px-2 py-1 text-xs font-bold bg-green-100 text-green-800 rounded">
                            Discount ({plan.discount}%)
                          </span>
                        </div>
                      </div>

                      {/* Free Services */}
                      <div className="mb-6">
                        <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-3">Free Services Included</h4>
                        <div className="grid grid-cols-2 gap-2">
                          {Object.entries(plan.freeServices).map(([key, value]) => (
                            <div key={key} className="flex items-center p-2 bg-white rounded-lg border border-gray-100">
                              <div className="flex-shrink-0 w-8 h-8 rounded-md bg-green-100 flex items-center justify-center text-green-600">
                                {getServiceIcon(key)}
                              </div>
                              <div className="ml-3">
                                <div className="text-xs text-gray-500">{formatServiceName(key)}</div>
                                <div className="text-sm font-semibold text-gray-900">{value}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Discounts */}
                      <div>
                        <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-3">Exclusive Discounts</h4>
                        <div className="grid grid-cols-2 gap-2">
                          {Object.entries(plan.discounts).map(([key, value]) => (
                            <div key={key} className="flex items-center p-2 bg-white rounded-lg border border-gray-100">
                              <div className="flex-shrink-0 w-8 h-8 rounded-md bg-blue-100 flex items-center justify-center text-blue-600">
                                <Percent className="w-4 h-4" />
                              </div>
                              <div className="ml-3">
                                <div className="text-xs text-gray-500">{formatServiceName(key)}</div>
                                <div className="text-sm font-semibold text-gray-900">{value}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
                      <div className="flex justify-between items-center text-sm text-gray-500">
                        <div className="flex items-center">
                          <span>Created: {new Date(plan.createdAt).toLocaleDateString()}</span>
                        </div>
                        <button className="px-4 py-2 text-sm font-medium text-white bg-[#00332f] rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">
                          Select Plan
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )
      }



      {/* Economy */}
      {
        activeTab === 'Economy' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {loading ? (
              <div className="col-span-2 flex justify-center items-center py-12">
                <RefreshCw className="w-8 h-8 animate-spin text-blue-600 mr-3" />
                <span className="text-lg text-gray-600">Loading plans...</span>
              </div>
            ) : economyPlans.length === 0 ? (
              <div className="col-span-2 text-center py-12">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                  <ShoppingBag className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No plans found</h3>
                <p className="text-gray-500 max-w-md mx-auto">
                  {activeTab !== 'all' ? `No ${activeTab} plans available` : 'Get started by creating your first subscription plan'}
                </p>
                <button className="mt-6 px-6 py-3 border border-transparent text-base font-medium rounded-lg shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">
                  <Plus className="w-5 h-5 inline mr-2" />
                  Create New Plan
                </button>
              </div>
            ) : (
              economyPlans.map((plan) => {
                const savings = calculateSavings(plan.price, plan.oldPrice);
                const colors = getPlanColor(plan.name);

                return (
                  <div key={plan._id} className={`rounded-2xl shadow-lg overflow-hidden ${colors.bg} ${colors.border} border`}>
                    {/* Plan Header */}
                    <div className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${colors.badge}`}>
                            {plan.name}
                          </span>
                          <h3 className="mt-2 text-2xl font-bold text-gray-900">{plan.name} Plan</h3>
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => navigate(`/admin/memberships/edit/${plan._id}`)}
                            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => confirmDelete(plan._id)}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Pricing */}
                      <div className="mb-6">
                        <div className="flex items-baseline mb-2">
                          <span className="text-4xl font-bold text-gray-900">{formatPrice(plan.price)}</span>
                          <span className="ml-2 text-sm text-gray-500">/year</span>
                        </div>
                        <div className="flex items-center">
                          <span className="text-lg line-through text-gray-500">{formatPrice(plan.selling_price)}</span>
                          <span className="ml-3 px-2 py-1 text-xs font-bold bg-green-100 text-green-800 rounded">
                            Save {formatPrice(savings.savings)} ({plan.discount}%)
                          </span>
                        </div>
                      </div>

                      {/* Free Services */}
                      <div className="mb-6">
                        <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-3">Free Services Included</h4>
                        <div className="grid grid-cols-2 gap-2">
                          {Object.entries(plan.freeServices).map(([key, value]) => (
                            <div key={key} className="flex items-center p-2 bg-white rounded-lg border border-gray-100">
                              <div className="flex-shrink-0 w-8 h-8 rounded-md bg-green-100 flex items-center justify-center text-green-600">
                                {getServiceIcon(key)}
                              </div>
                              <div className="ml-3">
                                <div className="text-xs text-gray-500">{formatServiceName(key)}</div>
                                <div className="text-sm font-semibold text-gray-900">{value}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Discounts */}
                      <div>
                        <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-3">Exclusive Discounts</h4>
                        <div className="grid grid-cols-2 gap-2">
                          {Object.entries(plan.discounts).map(([key, value]) => (
                            <div key={key} className="flex items-center p-2 bg-white rounded-lg border border-gray-100">
                              <div className="flex-shrink-0 w-8 h-8 rounded-md bg-blue-100 flex items-center justify-center text-blue-600">
                                <Percent className="w-4 h-4" />
                              </div>
                              <div className="ml-3">
                                <div className="text-xs text-gray-500">{formatServiceName(key)}</div>
                                <div className="text-sm font-semibold text-gray-900">{value}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
                      <div className="flex justify-between items-center text-sm text-gray-500">
                        <div className="flex items-center">
                          <span>Created: {new Date(plan.createdAt).toLocaleDateString()}</span>
                        </div>
                        <button className="px-4 py-2 text-sm font-medium text-white bg-[#00332f] rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">
                          Select Plan
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )
      }


      {/* Premium */}
      {
        activeTab === 'Premium' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {loading ? (
              <div className="col-span-2 flex justify-center items-center py-12">
                <RefreshCw className="w-8 h-8 animate-spin text-blue-600 mr-3" />
                <span className="text-lg text-gray-600">Loading plans...</span>
              </div>
            ) : premiumPlans.length === 0 ? (
              <div className="col-span-2 text-center py-12">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                  <ShoppingBag className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No plans found</h3>
                <p className="text-gray-500 max-w-md mx-auto">
                  {activeTab !== 'all' ? `No ${activeTab} plans available` : 'Get started by creating your first subscription plan'}
                </p>
                <button className="mt-6 px-6 py-3 border border-transparent text-base font-medium rounded-lg shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">
                  <Plus className="w-5 h-5 inline mr-2" />
                  Create New Plan
                </button>
              </div>
            ) : (
              premiumPlans.map((plan) => {
                const savings = calculateSavings(plan.price, plan.oldPrice);
                const colors = getPlanColor(plan.name);

                return (
                  <div key={plan._id} className={`rounded-2xl shadow-lg overflow-hidden ${colors.bg} ${colors.border} border`}>
                    {/* Plan Header */}
                    <div className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${colors.badge}`}>
                            {plan.name}
                          </span>
                          <h3 className="mt-2 text-2xl font-bold text-gray-900">{plan.name} Plan</h3>
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => navigate(`/admin/memberships/edit/${plan._id}`)}
                            className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => confirmDelete(plan._id)}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Pricing */}
                      <div className="mb-6">
                        <div className="flex items-baseline mb-2">
                          <span className="text-4xl font-bold text-gray-900">{formatPrice(plan.price)}</span>
                          <span className="ml-2 text-sm text-gray-500">/year</span>
                        </div>
                        <div className="flex items-center">
                          <span className="text-lg line-through text-gray-500">{formatPrice(plan.oldPrice)}</span>
                          <span className="ml-3 px-2 py-1 text-xs font-bold bg-green-100 text-green-800 rounded">
                            Save {formatPrice(savings.savings)} ({savings.percentage}%)
                          </span>
                        </div>
                      </div>

                      {/* Free Services */}
                      <div className="mb-6">
                        <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-3">Free Services Included</h4>
                        <div className="grid grid-cols-2 gap-2">
                          {Object.entries(plan.freeServices).map(([key, value]) => (
                            <div key={key} className="flex items-center p-2 bg-white rounded-lg border border-gray-100">
                              <div className="flex-shrink-0 w-8 h-8 rounded-md bg-green-100 flex items-center justify-center text-green-600">
                                {getServiceIcon(key)}
                              </div>
                              <div className="ml-3">
                                <div className="text-xs text-gray-500">{formatServiceName(key)}</div>
                                <div className="text-sm font-semibold text-gray-900">{value}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Discounts */}
                      <div>
                        <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wide mb-3">Exclusive Discounts</h4>
                        <div className="grid grid-cols-2 gap-2">
                          {Object.entries(plan.discounts).map(([key, value]) => (
                            <div key={key} className="flex items-center p-2 bg-white rounded-lg border border-gray-100">
                              <div className="flex-shrink-0 w-8 h-8 rounded-md bg-blue-100 flex items-center justify-center text-blue-600">
                                <Percent className="w-4 h-4" />
                              </div>
                              <div className="ml-3">
                                <div className="text-xs text-gray-500">{formatServiceName(key)}</div>
                                <div className="text-sm font-semibold text-gray-900">{value}</div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="px-6 py-4 bg-gray-50 border-t border-gray-100">
                      <div className="flex justify-between items-center text-sm text-gray-500">
                        <div className="flex items-center">
                          <span>Created: {new Date(plan.createdAt).toLocaleDateString()}</span>
                        </div>
                        <button className="px-4 py-2 text-sm font-medium text-white bg-[#00332f] rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">
                          Select Plan
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )
      }



      {/* Pagination */}
      {allPlans.length > 0 && (
        <div className="mt-8 bg-white rounded-xl shadow p-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
            <div className="text-sm text-gray-700 mb-4 sm:mb-0">
              Showing <span className="font-semibold">{allPlans.length}</span> of{' '}
              <span className="font-semibold">{totalPlans}</span> plans
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <span className="text-sm text-gray-700">
                Page <span className="font-semibold">{currentPage}</span> of{' '}
                <span className="font-semibold">{totalPages}</span>
              </span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}


    </div>
  );
}