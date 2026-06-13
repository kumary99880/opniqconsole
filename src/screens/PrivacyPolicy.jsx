import React from 'react';

export default function PrivacyPolicy() {
  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="bg-white shadow-md rounded-lg overflow-hidden">
        <div className="px-6 py-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Privacy Policy</h1>
          <p className="text-gray-600 mb-8">Last Updated: {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
          
          <div className="space-y-8">
            {/* Introduction */}
            <section>
              <h2 className="text-xl font-semibold text-[#00332f] mb-4">Introduction</h2>
              <p className="text-gray-700 mb-3">
                OpiniQ ("we," "our," or "us") is committed to protecting your privacy. This Privacy Policy explains how your personal information is collected, used, and disclosed by OpiniQ.
              </p>
              <p className="text-gray-700 mb-3">
                This Privacy Policy applies to our website, and its associated subdomains (collectively, our "Service") alongside our application, OpiniQ. By accessing or using our Service, you signify that you have read, understood, and agree to our collection, storage, use, and disclosure of your personal information as described in this Privacy Policy and our Terms of Service.
              </p>
            </section>

            {/* Information We Collect */}
            <section>
              <h2 className="text-xl font-semibold text-[#00332f] mb-4">Information We Collect</h2>
              
              <h3 className="text-lg font-medium text-gray-800 mb-2">Information you provide to us</h3>
              <p className="text-gray-700 mb-3">
                We collect information you provide directly to us when you register for an account, create or modify your profile, set preferences, sign-up for or make purchases through the Service. This information may include your name, email address, phone number, billing information, and profile information.
              </p>
              
              <h3 className="text-lg font-medium text-gray-800 mb-2">Information we collect automatically</h3>
              <p className="text-gray-700 mb-3">
                When you use our Service, we automatically collect certain information about your device and usage of the Service. This information includes:
              </p>
              <ul className="list-disc pl-6 text-gray-700 mb-3">
                <li className="mb-1">Device information: We collect device-specific information such as your hardware model, operating system version, unique device identifiers, and mobile network information.</li>
                <li className="mb-1">Log information: We collect log information when you use our Service, including access times, pages viewed, IP address, and the page you visited before navigating to our Service.</li>
                <li className="mb-1">Usage information: We collect information about your usage of the Service, such as the actions you take and the features you use.</li>
                <li className="mb-1">Location information: We may collect information about your location when you access our Service, including precise location data.</li>
              </ul>
            </section>

            {/* How We Use Your Information */}
            <section>
              <h2 className="text-xl font-semibold text-[#00332f] mb-4">How We Use Your Information</h2>
              <p className="text-gray-700 mb-3">
                We use the information we collect to:
              </p>
              <ul className="list-disc pl-6 text-gray-700 mb-3">
                <li className="mb-1">Provide, maintain, and improve our Service;</li>
                <li className="mb-1">Process transactions and send related information, including confirmations and invoices;</li>
                <li className="mb-1">Send technical notices, updates, security alerts, and support and administrative messages;</li>
                <li className="mb-1">Respond to your comments, questions, and requests, and provide customer service;</li>
                <li className="mb-1">Communicate with you about products, services, offers, promotions, and events, and provide other news or information about us;</li>
                <li className="mb-1">Monitor and analyze trends, usage, and activities in connection with our Service;</li>
                <li className="mb-1">Detect, investigate, and prevent fraudulent transactions and other illegal activities and protect the rights and property of OpiniQ and others;</li>
                <li className="mb-1">Personalize and improve the Service and provide content or features that match user profiles or interests.</li>
              </ul>
            </section>

            {/* Sharing of Information */}
            <section>
              <h2 className="text-xl font-semibold text-[#00332f] mb-4">Sharing of Information</h2>
              <p className="text-gray-700 mb-3">
                We may share the information we collect in various ways, including:
              </p>
              <ul className="list-disc pl-6 text-gray-700 mb-3">
                <li className="mb-1">With vendors, consultants, and other service providers who need access to such information to carry out work on our behalf;</li>
                <li className="mb-1">In response to a request for information if we believe disclosure is in accordance with, or required by, any applicable law, regulation, or legal process;</li>
                <li className="mb-1">If we believe your actions are inconsistent with our user agreements or policies, or to protect the rights, property, and safety of OpiniQ or others;</li>
                <li className="mb-1">In connection with, or during negotiations of, any merger, sale of company assets, financing, or acquisition of all or a portion of our business by another company;</li>
                <li className="mb-1">Between and among OpiniQ and our current and future parents, affiliates, subsidiaries, and other companies under common control and ownership;</li>
                <li className="mb-1">With your consent or at your direction.</li>
              </ul>
            </section>

            {/* Your Rights and Choices */}
            <section>
              <h2 className="text-xl font-semibold text-[#00332f] mb-4">Your Rights and Choices</h2>
              <p className="text-gray-700 mb-3">
                You have certain rights and choices regarding the personal information we collect and how it's used:
              </p>
              <ul className="list-disc pl-6 text-gray-700 mb-3">
                <li className="mb-1">Account Information: You may update, correct, or delete your account information at any time by logging into your account or contacting us.</li>
                <li className="mb-1">Cookies: Most web browsers are set to accept cookies by default. If you prefer, you can usually choose to set your browser to remove or reject browser cookies.</li>
                <li className="mb-1">Promotional Communications: You may opt out of receiving promotional emails from us by following the instructions in those emails. If you opt out, we may still send you non-promotional emails, such as those about your account or our ongoing business relations.</li>
                <li className="mb-1">Data Subject Rights: Depending on your location, you may have certain rights regarding your personal information, such as the right to request access, correction, deletion, restriction, or portability of your data.</li>
              </ul>
            </section>

            {/* Data Security */}
            <section>
              <h2 className="text-xl font-semibold text-[#00332f] mb-4">Data Security</h2>
              <p className="text-gray-700 mb-3">
                We take reasonable measures to help protect information about you from loss, theft, misuse, unauthorized access, disclosure, alteration, and destruction. However, no security system is impenetrable, and we cannot guarantee the security of our systems 100%.
              </p>
            </section>

            {/* Children's Privacy */}
            <section>
              <h2 className="text-xl font-semibold text-[#00332f] mb-4">Children's Privacy</h2>
              <p className="text-gray-700 mb-3">
                Our Service is not directed to children under the age of 13, and we do not knowingly collect personal information from children under 13. If we learn we have collected personal information of a child under 13, we will delete such information.
              </p>
            </section>

            {/* Changes to this Privacy Policy */}
            <section>
              <h2 className="text-xl font-semibold text-[#00332f] mb-4">Changes to this Privacy Policy</h2>
              <p className="text-gray-700 mb-3">
                We may change this Privacy Policy from time to time. If we make changes, we will notify you by revising the date at the top of the policy and, in some cases, we may provide you with additional notice (such as adding a statement to our website or sending you a notification).
              </p>
            </section>

            {/* Contact Us */}
            <section>
              <h2 className="text-xl font-semibold text-[#00332f] mb-4">Contact Us</h2>
              <p className="text-gray-700 mb-3">
                If you have any questions about this Privacy Policy, please contact us at:
              </p>
              <div className="bg-gray-50 p-4 rounded-md">
                <p className="text-gray-700 mb-1"><strong>Email:</strong> opiniq@imerge.in</p>
                <p className="text-gray-700 mb-1"><strong>Address:</strong> 4th Floor, Alpha Block, SSPDL Alphacity, Rajiv Gandhi Salai, Navalur, Tamil Nadu 600130</p>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
