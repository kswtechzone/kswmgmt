'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

const faqs = [
  {
    question: 'What is KSWMS and how does it work?',
    answer:
      'KSWMS is a cloud-based warehouse management system that helps businesses track inventory, manage orders, and optimize warehouse operations. It provides real-time visibility into stock levels, locations, and movements across multiple warehouses.',
  },
  {
    question: 'How long does it take to get started?',
    answer:
      'Most customers are up and running within a week. Our onboarding process includes guided setup, data import tools, and dedicated support to ensure a smooth transition.',
  },
  {
    question: 'Can I integrate KSWMS with my existing systems?',
    answer:
      'Yes, KSWMS offers a comprehensive API and pre-built integrations with popular ERP systems, e-commerce platforms, and shipping carriers. Our team can help with custom integrations as needed.',
  },
  {
    question: 'Is my data secure?',
    answer:
      'Absolutely. We employ enterprise-grade security measures including encryption at rest and in transit, role-based access control, regular security audits, and SOC 2 compliance.',
  },
  {
    question: 'Do you offer support during the trial?',
    answer:
      'Yes, all trial accounts include access to our knowledge base, email support, and onboarding assistance. Professional and Enterprise plans include priority chat and phone support.',
  },
  {
    question: 'Can I change my plan later?',
    answer:
      'You can upgrade or downgrade your plan at any time. Changes take effect immediately, and we prorate billing to ensure you only pay for what you use.',
  },
];

export function FAQAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggle = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <section className="section-padding bg-gray-50 dark:bg-gray-950">
      <div className="container-page">
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
              Frequently Asked{' '}
              <span className="gradient-text">Questions</span>
            </h2>
            <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
              Everything you need to know about KSWMS.
            </p>
          </div>

          <div className="mt-16 space-y-3">
            {faqs.map((faq, index) => (
              <div
                key={index}
                className="rounded-xl border border-gray-200 bg-white transition-shadow hover:shadow-sm dark:border-gray-800 dark:bg-gray-900"
              >
                <button
                  className="flex w-full items-center justify-between px-6 py-5 text-left"
                  onClick={() => toggle(index)}
                  aria-expanded={openIndex === index}
                >
                  <span className="text-base font-semibold text-gray-900 dark:text-white">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={cn(
                      'h-5 w-5 flex-shrink-0 text-gray-500 transition-transform duration-200',
                      openIndex === index && 'rotate-180'
                    )}
                  />
                </button>
                <div
                  className={cn(
                    'overflow-hidden transition-all duration-200',
                    openIndex === index ? 'max-h-96' : 'max-h-0'
                  )}
                >
                  <div className="border-t border-gray-200 px-6 py-4 dark:border-gray-800">
                    <p className="text-gray-600 dark:text-gray-400">{faq.answer}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
