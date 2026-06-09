import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms & Conditions',
  description: 'Terms and conditions for using KSWMS warehouse management system.',
};

export default function TermsPage() {
  return (
    <div className="section-padding">
      <div className="container-page">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white sm:text-5xl">
            Terms of <span className="gradient-text">Service</span>
          </h1>
          <p className="mt-4 text-sm text-gray-500 dark:text-gray-500">
            Last updated: January 1, 2024
          </p>

          <div className="mt-12 space-y-8 text-gray-600 dark:text-gray-400">
            <section>
              <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">1. Acceptance of Terms</h2>
              <p>
                By accessing or using KSWMS (&quot;the Service&quot;), you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use the Service.
              </p>
            </section>

            <section>
              <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">2. Description of Service</h2>
              <p>
                KSWMS provides a cloud-based warehouse management system that enables businesses to track inventory, manage orders, and optimize warehouse operations. The Service is provided on a subscription basis with various pricing tiers.
              </p>
            </section>

            <section>
              <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">3. User Responsibilities</h2>
              <p className="mb-4">As a user of the Service, you agree to:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Provide accurate and complete registration information</li>
                <li>Maintain the confidentiality of your account credentials</li>
                <li>Accept responsibility for all activities under your account</li>
                <li>Use the Service in compliance with all applicable laws and regulations</li>
                <li>Not attempt to disrupt or compromise the security of the Service</li>
                <li>Not use the Service for any unlawful or prohibited purpose</li>
              </ul>
            </section>

            <section>
              <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">4. Intellectual Property</h2>
              <p>
                The Service, including its code, design, logos, and documentation, is owned by KSWMS and protected by intellectual property laws. You are granted a limited, non-exclusive, non-transferable license to use the Service for your business operations during the subscription term.
              </p>
            </section>

            <section>
              <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">5. Data Ownership</h2>
              <p>
                You retain all rights to the data you input into the Service. KSWMS will not access, use, or share your data except as necessary to provide the Service or as required by law. We implement industry-standard security measures to protect your data.
              </p>
            </section>

            <section>
              <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">6. Payment Terms</h2>
              <p className="mb-4">Subscription fees are billed in advance on a monthly or annual basis. Key terms include:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Fees are non-refundable except as expressly stated</li>
                <li>We reserve the right to change pricing with 30 days notice</li>
                <li>Late payments may result in service suspension</li>
                <li>All fees are exclusive of applicable taxes</li>
              </ul>
            </section>

            <section>
              <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">7. Limitation of Liability</h2>
              <p>
                To the maximum extent permitted by law, KSWMS shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of the Service. Our total liability for any claim shall not exceed the amount you have paid us in the 12 months preceding the claim.
              </p>
            </section>

            <section>
              <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">8. Termination</h2>
              <p>
                Either party may terminate the agreement at any time with written notice. Upon termination, you will lose access to the Service and should export your data before the termination date. We will retain your data for 30 days after termination.
              </p>
            </section>

            <section>
              <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">9. Contact</h2>
              <p>
                For questions about these terms, please contact us at{' '}
                <a href="mailto:legal@kswms.cloud" className="text-brand-600 hover:underline dark:text-brand-400">
                  legal@kswms.cloud
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
