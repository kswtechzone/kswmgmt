import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'FAQ',
  description: 'Frequently asked questions about KSWMS warehouse management system.',
};

const categoryFAQs = [
  {
    category: 'Getting Started',
    questions: [
      { q: 'How do I sign up for KSWMS?', a: 'Visit our registration page and create an account. You can start with a free 14-day trial — no credit card required.' },
      { q: 'What are the system requirements?', a: 'KSWMS is cloud-based, so you only need a modern web browser and internet connection. Mobile apps are available for iOS and Android.' },
      { q: 'Can I import my existing data?', a: 'Yes, we provide data import tools for products, inventory, customers, and orders. Our onboarding team will help with the migration.' },
    ],
  },
  {
    category: 'Account & Billing',
    questions: [
      { q: 'Can I change my plan later?', a: 'Yes, you can upgrade or downgrade at any time. Changes take effect immediately with prorated billing.' },
      { q: 'What payment methods do you accept?', a: 'We accept all major credit cards (Visa, Mastercard, Amex), PayPal, and ACH bank transfers for annual plans.' },
      { q: 'Is there a long-term contract?', a: 'No, all plans are month-to-month unless you choose an annual plan for a discount. Enterprise plans can have custom contract terms.' },
    ],
  },
  {
    category: 'Technical',
    questions: [
      { q: 'How secure is my data?', a: 'We use encryption at rest (AES-256) and in transit (TLS 1.3). Our infrastructure is SOC 2 compliant with regular third-party audits.' },
      { q: 'Do you offer an API?', a: 'Yes, we have a comprehensive RESTful API with detailed documentation. Professional and Enterprise plans include full API access.' },
      { q: 'What are your uptime guarantees?', a: 'Professional plans have a 99.9% uptime SLA, while Enterprise plans have 99.99%. We publish real-time status at status.kswms.cloud.' },
    ],
  },
  {
    category: 'Support',
    questions: [
      { q: 'What support options are available?', a: 'We offer email support for all plans, chat support for Professional and Enterprise, and phone support for Enterprise customers.' },
      { q: 'What are your support hours?', a: 'Email and chat support are available 24/7 for Professional and Enterprise plans. Phone support is available during business hours (PST).' },
      { q: 'Do you offer training?', a: 'Yes, we provide onboarding training for all new customers. Enterprise plans include dedicated training sessions for your team.' },
    ],
  },
];

export default function FAQPage() {
  return (
    <div className="section-padding">
      <div className="container-page">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white sm:text-5xl">
            Frequently Asked{' '}
            <span className="gradient-text">Questions</span>
          </h1>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
            Find answers to common questions about KSWMS.
          </p>
        </div>

        <div className="mt-16 mx-auto max-w-3xl space-y-12">
          {categoryFAQs.map((category) => (
            <div key={category.category}>
              <h2 className="mb-6 text-2xl font-bold text-gray-900 dark:text-white">
                {category.category}
              </h2>
              <div className="space-y-3">
                {category.questions.map((item, index) => (
                  <details
                    key={index}
                    className="group rounded-xl border border-gray-200 bg-white transition-shadow hover:shadow-sm dark:border-gray-800 dark:bg-gray-900"
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between px-6 py-5">
                      <span className="text-base font-semibold text-gray-900 dark:text-white">
                        {item.q}
                      </span>
                      <span className="ml-4 flex-shrink-0 text-gray-500 transition-transform group-open:rotate-45">
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                        </svg>
                      </span>
                    </summary>
                    <div className="border-t border-gray-200 px-6 py-4 dark:border-gray-800">
                      <p className="text-gray-600 dark:text-gray-400">{item.a}</p>
                    </div>
                  </details>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Still have questions?
          </h2>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            We&apos;re here to help you.
          </p>
          <Button className="mt-6" asChild>
            <Link href="/marketing/contact">Contact Support</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
