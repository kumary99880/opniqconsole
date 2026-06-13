import React, { useState } from 'react';
import { 
  CheckCircle, 
  Shield, 
  CreditCard, 
  Wallet, 
  Smartphone,
  Home as HomeIcon,
  Video,
  HeartPulse,
  Package,
  ArrowLeft,
  Lock
} from 'lucide-react';

const CheckoutPage = () => {
  const [selectedPlan, setSelectedPlan] = useState('PREMIUM');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [formData, setFormData] = useState({
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: '',
    upiId: '',
    phonepe: '',
    gpay: ''
  });

  const packages = {
    BUDGET: {
      name: 'BUDGET',
      price: 4999,
      originalPrice: 7349,
      savings: '32%',
      duration: '4 months',
      coupons: '10 Coupons',
      color: 'blue'
    },
    ECONOMY: {
      name: 'ECONOMY',
      price: 9999,
      originalPrice: 15151,
      savings: '34%',
      duration: '2 months',
      coupons: '20 Coupons',
      color: 'green'
    },
    PREMIUM: {
      name: 'PREMIUM',
      price: 15999,
      originalPrice: 24998,
      savings: '36%',
      duration: '3 months',
      coupons: '35 Coupons',
      color: 'amber'
    }
  };

  const selectedPackage = packages[selectedPlan];

  const features = [
    { icon: HeartPulse, label: 'Diagnostic Tests', value: selectedPlan === 'BUDGET' ? '3 Times' : selectedPlan === 'ECONOMY' ? '5 Times' : '6 Times' },
    { icon: HomeIcon, label: 'Home Sample Collection', value: selectedPlan === 'BUDGET' ? '3 Times' : selectedPlan === 'ECONOMY' ? '5 Times' : '10 Times' },
    { icon: Video, label: 'Teleconsultation', value: selectedPlan === 'BUDGET' ? '3 Times' : selectedPlan === 'ECONOMY' ? '5 Times' : '10 Times' },
    { icon: Package, label: 'Doctor Consultation', value: selectedPlan === 'BUDGET' ? '1 Time' : selectedPlan === 'ECONOMY' ? '2 Times' : '3 Times' },
    { icon: Package, label: 'Dental & Vision', value: selectedPlan === 'BUDGET' ? '1 Time' : selectedPlan === 'ECONOMY' ? '2 Times' : '3 Times' },
    { icon: Package, label: 'Wood Pressed Oil', value: selectedPlan === 'BUDGET' ? '1 Liter' : selectedPlan === 'ECONOMY' ? '3 Liters' : '3 Liters' }
  ];

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    alert(`Thank you for purchasing the ${selectedPackage.name} plan! Payment processed successfully.`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">Membership Checkout</h1>
          <p className="text-gray-600">Complete your purchase and unlock premium health benefits</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Package Selection & Summary */}
          <div className="lg:col-span-2 space-y-8">
            {/* Package Selection */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <Package className="w-6 h-6 text-blue-600" />
                Select Your Plan
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                {Object.values(packages).map((pkg) => (
                  <div
                    key={pkg.name}
                    onClick={() => setSelectedPlan(pkg.name)}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      selectedPlan === pkg.name
                        ? pkg.color === 'blue'
                          ? 'border-blue-500 bg-blue-50'
                          : pkg.color === 'green'
                          ? 'border-green-500 bg-green-50'
                          : 'border-amber-500 bg-amber-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className={`font-bold ${
                        pkg.color === 'blue' ? 'text-blue-600' :
                        pkg.color === 'green' ? 'text-green-600' : 'text-amber-600'
                      }`}>
                        {pkg.name}
                      </span>
                      {selectedPlan === pkg.name && (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      )}
                    </div>
                    <div className="text-2xl font-bold text-gray-800">¥{pkg.price.toLocaleString()}</div>
                    <div className="text-sm text-gray-500 line-through">¥{pkg.originalPrice.toLocaleString()}</div>
                    <div className={`text-sm font-bold mt-1 ${
                      pkg.color === 'blue' ? 'text-blue-600' :
                      pkg.color === 'green' ? 'text-green-600' : 'text-amber-600'
                    }`}>
                      Save {pkg.savings}
                    </div>
                  </div>
                ))}
              </div>

              {/* Package Features */}
              <div className="border-t pt-6">
                <h3 className="font-bold text-gray-800 mb-4">Package Includes:</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {features.map((feature, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-white rounded-lg shadow-sm">
                          <feature.icon className="w-4 h-4 text-blue-600" />
                        </div>
                        <span className="text-gray-700">{feature.label}</span>
                      </div>
                      <span className="font-bold text-gray-800">{feature.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <CreditCard className="w-6 h-6 text-blue-600" />
                Payment Method
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <button
                  onClick={() => setPaymentMethod('card')}
                  className={`p-4 rounded-xl border-2 flex flex-col items-center justify-center gap-2 ${
                    paymentMethod === 'card'
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <CreditCard className="w-8 h-8 text-gray-700" />
                  <span className="font-medium">Credit/Debit Card</span>
                </button>

                <button
                  onClick={() => setPaymentMethod('upi')}
                  className={`p-4 rounded-xl border-2 flex flex-col items-center justify-center gap-2 ${
                    paymentMethod === 'upi'
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <Smartphone className="w-8 h-8 text-gray-700" />
                  <span className="font-medium">UPI</span>
                </button>

                <button
                  onClick={() => setPaymentMethod('wallet')}
                  className={`p-4 rounded-xl border-2 flex flex-col items-center justify-center gap-2 ${
                    paymentMethod === 'wallet'
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <Wallet className="w-8 h-8 text-gray-700" />
                  <span className="font-medium">Wallet</span>
                </button>
              </div>

              {/* Payment Form */}
              {paymentMethod === 'card' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-gray-700 text-sm font-bold mb-2">
                      Card Number
                    </label>
                    <input
                      type="text"
                      name="cardNumber"
                      value={formData.cardNumber}
                      onChange={handleInputChange}
                      placeholder="1234 5678 9012 3456"
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      maxLength="19"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-700 text-sm font-bold mb-2">
                      Cardholder Name
                    </label>
                    <input
                      type="text"
                      name="cardName"
                      value={formData.cardName}
                      onChange={handleInputChange}
                      placeholder="John Doe"
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-gray-700 text-sm font-bold mb-2">
                        Expiry Date
                      </label>
                      <input
                        type="text"
                        name="expiryDate"
                        value={formData.expiryDate}
                        onChange={handleInputChange}
                        placeholder="MM/YY"
                        className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        maxLength="5"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-700 text-sm font-bold mb-2">
                        CVV
                      </label>
                      <input
                        type="text"
                        name="cvv"
                        value={formData.cvv}
                        onChange={handleInputChange}
                        placeholder="123"
                        className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        maxLength="3"
                      />
                    </div>
                  </div>
                </div>
              )}

              {paymentMethod === 'upi' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-gray-700 text-sm font-bold mb-2">
                      UPI ID
                    </label>
                    <input
                      type="text"
                      name="upiId"
                      value={formData.upiId}
                      onChange={handleInputChange}
                      placeholder="username@upi"
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div className="text-sm text-gray-600">
                    You'll be redirected to your UPI app to complete the payment
                  </div>
                </div>
              )}

              {paymentMethod === 'wallet' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-gray-700 text-sm font-bold mb-2">
                      PhonePe Number
                    </label>
                    <input
                      type="text"
                      name="phonepe"
                      value={formData.phonepe}
                      onChange={handleInputChange}
                      placeholder="Enter PhonePe number"
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-700 text-sm font-bold mb-2">
                      Google Pay
                    </label>
                    <input
                      type="text"
                      name="gpay"
                      value={formData.gpay}
                      onChange={handleInputChange}
                      placeholder="Enter Google Pay UPI ID"
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Order Summary */}
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-6">
              <h2 className="text-xl font-bold text-gray-800 mb-6">Order Summary</h2>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Plan</span>
                  <span className="font-bold text-gray-800">{selectedPackage.name}</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Duration</span>
                  <span className="font-medium text-gray-800">{selectedPackage.duration}</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Coupons Included</span>
                  <span className="font-medium text-blue-600">{selectedPackage.coupons}</span>
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Savings</span>
                  <span className="font-bold text-green-600">Save {selectedPackage.savings}</span>
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between items-center text-lg">
                    <span className="font-bold text-gray-800">Total Amount</span>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-gray-900">¥{selectedPackage.price.toLocaleString()}</div>
                      <div className="text-sm text-gray-500 line-through">¥{selectedPackage.originalPrice.toLocaleString()}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Security & Guarantee */}
              <div className="mb-6 space-y-3">
                <div className="flex items-start gap-2 text-sm text-gray-600">
                  <Lock className="w-4 h-4 text-green-500 mt-0.5" />
                  <span>Secure SSL encrypted payment</span>
                </div>
                <div className="flex items-start gap-2 text-sm text-gray-600">
                  <Shield className="w-4 h-4 text-green-500 mt-0.5" />
                  <span>7-day money back guarantee</span>
                </div>
                <div className="flex items-start gap-2 text-sm text-gray-600">
                  <CheckCircle className="w-4 h-4 text-green-500 mt-0.5" />
                  <span>Instant activation after payment</span>
                </div>
              </div>

              {/* Terms & Conditions */}
              <div className="mb-6">
                <label className="flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="mt-1"
                    required
                  />
                  <span className="text-gray-600">
                    I agree to the <a href="#" className="text-blue-600 hover:underline">Terms & Conditions</a> and <a href="#" className="text-blue-600 hover:underline">Privacy Policy</a>
                  </span>
                </label>
              </div>

              {/* Complete Purchase Button */}
              <button
                onClick={handleSubmit}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold py-4 px-6 rounded-xl text-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
              >
                <Lock className="w-5 h-5" />
                Complete Purchase
              </button>

              <div className="mt-4 text-center text-sm text-gray-500">
                <p>You'll be redirected to secure payment gateway</p>
              </div>
            </div>

            {/* Help & Support */}
            <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
              <h3 className="font-bold text-gray-800 mb-2">Need Help?</h3>
              <p className="text-sm text-gray-600 mb-3">
                Our support team is here to help you with any questions.
              </p>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-gray-700">
                  <span className="font-medium">Email:</span>
                  <span>support@healthcare.com</span>
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <span className="font-medium">Phone:</span>
                  <span>1800-123-4567</span>
                </div>
                <div className="flex items-center gap-2 text-gray-700">
                  <span className="font-medium">Hours:</span>
                  <span>24/7 Support</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Back Button */}
        <div className="mt-8">
          <button
            onClick={() => window.history.back()}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 font-medium"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Membership Plans
          </button>
        </div>

        {/* Important Note */}
        <div className="mt-8 p-4 bg-amber-50 rounded-xl border border-amber-200">
          <p className="text-sm text-amber-800">
            <strong>Note:</strong> This is not a Mediciam Policy. All services are provided by our healthcare partners. 
            Terms and conditions apply. Wood pressed oil selection includes Groundnut, Coconut, or Sesame oil.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;