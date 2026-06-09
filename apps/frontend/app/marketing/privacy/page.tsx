import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'KSWMS privacy policy - how we collect, use, and protect your data.',
};

export default function PrivacyPage() {
  return (
    <div className="section-padding">
      <div className="container-page">
        <div className="mx-auto max-w-3xl">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white sm:text-5xl">
            Privacy <span className="gradient-text">Policy</span>
          </h1>
          <p className="mt-4 text-sm text-gray-500 dark:text-gray-500">
            Last updated: January 1, 2024
          </p>

          <div className="mt-12 space-y-8 text-gray-600 dark:text-gray-400">
            <section>
              <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">1. Introduction</h2>
              <p>
                KSWMS (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;) is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our warehouse management system and related services.
              </p>
            </section>

            <section>
              <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">2. Information We Collect</h2>
              <p className="mb-4">We collect information that you provide directly to us, including:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Account registration information (name, email address, company name)</li>
                <li>Billing and payment information</li>
                <li>Profile information and preferences</li>
                <li>Data related to your warehouse operations (inventory, orders, customers)</li>
                <li>Communications you send to us</li>
              </ul>
              <p className="mt-4">We also automatically collect certain information when you use our service:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Log data (IP address, browser type, pages visited)</li>
                <li>Device information</li>
                <li>Usage patterns and preferences</li>
                <li>Cookies and similar tracking technologies</li>
              </ul>
            </section>

            <section>
              <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">3. How We Use Your Information</h2>
              <p className="mb-4">We use the collected information for the following purposes:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>To provide, maintain, and improve our services</li>
                <li>To process transactions and send related information</li>
                <li>To send technical notices, updates, security alerts, and support messages</li>
                <li>To respond to your comments, questions, and requests</li>
                <li>To monitor and analyze trends, usage, and activities</li>
                <li>To detect, prevent, and address technical issues and fraud</li>
                <li>To comply with legal obligations</li>
              </ul>
            </section>

            <section>
              <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">4. Data Security</h2>
              <p>
                We implement appropriate technical and organizational security measures to protect your personal information. This includes encryption at rest and in transit, regular security audits, access controls, and employee training. However, no method of transmission over the Internet or electronic storage is 100% secure.
              </p>
            </section>

            <section>
              <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">5. Data Retention</h2>
              <p>
                We retain your personal information for as long as your account is active or as needed to provide you with our services. We will retain and use your information as necessary to comply with our legal obligations, resolve disputes, and enforce our agreements.
              </p>
            </section>

            <section>
              <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">6. Your Rights</h2>
              <p className="mb-4">Depending on your location, you may have the following rights regarding your personal data:</p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Right to access your personal data</li>
                <li>Right to rectification of inaccurate data</li>
                <li>Right to erasure (&quot;right to be forgotten&quot;)</li>
                <li>Right to restrict processing</li>
                <li>Right to data portability</li>
                <li>Right to object to processing</li>
              </ul>
            </section>

            <section>
              <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">7. Contact Us</h2>
              <p>
                If you have any questions about this Privacy Policy, please contact us at{' '}
                <a href="mailto:privacy@kswms.cloud" className="text-brand-600 hover:underline dark:text-brand-400">
                  privacy@kswms.cloud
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
