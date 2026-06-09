'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { MapPin, Phone, Mail, Clock, Send } from 'lucide-react';

const contactInfo = [
  { icon: MapPin, label: 'Address', value: '123 Innovation Drive, Suite 400, San Francisco, CA 94105' },
  { icon: Phone, label: 'Phone', value: '+1 (555) 123-4567' },
  { icon: Mail, label: 'Email', value: 'hello@kswms.cloud' },
  { icon: Clock, label: 'Hours', value: 'Mon-Fri 9:00 AM - 6:00 PM PST' },
];

export default function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simulate API call
    await new Promise((r) => setTimeout(r, 1500));
    setIsSubmitting(false);
    setSubmitted(true);
  };

  return (
    <div className="section-padding">
      <div className="container-page">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white sm:text-5xl">
            Get in <span className="gradient-text">Touch</span>
          </h1>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
            Have a question or want to learn more? We&apos;d love to hear from you.
          </p>
        </div>

        <div className="mt-16 grid gap-12 lg:grid-cols-2">
          <div>
            {submitted ? (
              <Card className="text-center">
                <CardContent className="py-12">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30">
                    <Send className="h-8 w-8 text-green-600 dark:text-green-400" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">Message Sent!</h3>
                  <p className="mt-2 text-gray-600 dark:text-gray-400">
                    Thank you for reaching out. Our team will get back to you within 24 hours.
                  </p>
                  <Button className="mt-6" variant="outline" onClick={() => setSubmitted(false)}>
                    Send Another Message
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid gap-6 sm:grid-cols-2">
                  <Input label="First Name" id="firstName" placeholder="John" required />
                  <Input label="Last Name" id="lastName" placeholder="Doe" required />
                </div>
                <Input label="Email" id="email" type="email" placeholder="john@example.com" required />
                <Input label="Company" id="company" placeholder="Your Company" />
                <div>
                  <label htmlFor="message" className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Message
                  </label>
                  <textarea
                    id="message"
                    rows={5}
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-gray-900 placeholder-gray-400 transition-colors focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100 dark:placeholder-gray-500"
                    placeholder="Tell us about your needs..."
                    required
                  />
                </div>
                <Button type="submit" className="w-full" isLoading={isSubmitting}>
                  {isSubmitting ? 'Sending...' : 'Send Message'}
                </Button>
              </form>
            )}
          </div>

          <div className="space-y-6">
            {contactInfo.map((info) => {
              const Icon = info.icon;
              return (
                <div key={info.label} className="flex items-start gap-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-100 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">{info.label}</h3>
                    <p className="mt-0.5 text-gray-600 dark:text-gray-400">{info.value}</p>
                  </div>
                </div>
              );
            })}

            <div className="mt-8 rounded-2xl bg-gray-100 p-6 dark:bg-gray-800">
              <h3 className="font-semibold text-gray-900 dark:text-white">Sales Inquiries</h3>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                For sales-related questions, please contact our sales team at{' '}
                <a href="mailto:sales@kswms.cloud" className="text-brand-600 hover:underline dark:text-brand-400">
                  sales@kswms.cloud
                </a>
              </p>
            </div>

            <div className="rounded-2xl bg-gray-100 p-6 dark:bg-gray-800">
              <h3 className="font-semibold text-gray-900 dark:text-white">Technical Support</h3>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                Existing customers can reach support at{' '}
                <a href="mailto:support@kswms.cloud" className="text-brand-600 hover:underline dark:text-brand-400">
                  support@kswms.cloud
                </a>{' '}
                or through the in-app chat.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
