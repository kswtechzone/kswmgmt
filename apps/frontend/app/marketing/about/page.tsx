import type { Metadata } from 'next';
import { Card, CardContent } from '@/components/ui/card';
import { Target, Eye, Heart } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About',
  description: 'Learn about KSWMS, our mission, and our team.',
};

const values = [
  {
    icon: Target,
    title: 'Our Mission',
    description:
      'To empower businesses of all sizes with intelligent warehouse management tools that reduce complexity, eliminate waste, and unlock growth.',
  },
  {
    icon: Eye,
    title: 'Our Vision',
    description:
      'A world where every warehouse operates at peak efficiency, powered by data-driven insights and seamless automation.',
  },
  {
    icon: Heart,
    title: 'Our Values',
    description:
      'Customer-first, innovation-driven, and committed to excellence. We believe in building products that make a real difference.',
  },
];

const team = [
  { name: 'Alex Nguyen', role: 'CEO & Co-Founder', bio: '15+ years in supply chain technology. Previously led engineering at LogiTech.' },
  { name: 'Sarah Mitchell', role: 'CTO & Co-Founder', bio: 'Former architect at AWS. Passionate about building scalable cloud solutions.' },
  { name: 'James Wilson', role: 'Head of Product', bio: 'Product leader with experience at Oracle and SAP. Focused on user-centric design.' },
  { name: 'Priya Patel', role: 'VP of Engineering', bio: 'Distributed systems expert. Leads our global engineering team across 3 continents.' },
];

export default function AboutPage() {
  return (
    <div className="section-padding">
      <div className="container-page">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white sm:text-5xl">
            About <span className="gradient-text">KSWMS</span>
          </h1>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
            We&apos;re on a mission to revolutionize warehouse management for the modern era.
          </p>
        </div>

        <div className="mt-16 grid gap-8 md:grid-cols-3">
          {values.map((value) => {
            const Icon = value.icon;
            return (
              <Card key={value.title} className="text-center">
                <CardContent className="pt-6">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-100 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400">
                    <Icon className="h-7 w-7" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">{value.title}</h3>
                  <p className="mt-3 text-gray-600 dark:text-gray-400">{value.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="mt-24">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
              Our Story
            </h2>
          </div>

          <div className="mx-auto mt-8 max-w-3xl space-y-6 text-lg text-gray-600 dark:text-gray-400">
            <p>
              KSWMS was founded in 2020 by a team of supply chain veterans and software engineers who saw firsthand
              the limitations of traditional warehouse management systems. Many solutions on the market were either
              too complex and expensive for small to mid-size businesses, or too basic to handle growth.
            </p>
            <p>
              We set out to build a modern, cloud-native WMS that combines enterprise-grade capabilities with
              the simplicity and affordability that growing businesses need. Our platform is built on a
              multi-tenant architecture that scales from single-location startups to multi-warehouse enterprises.
            </p>
            <p>
              Today, KSWMS powers operations for over 500 companies across 30 countries, processing millions
              of orders annually. We continue to invest heavily in our platform, adding new features and
              integrations based on customer feedback.
            </p>
          </div>
        </div>

        <div className="mt-24">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-white">
              Our Team
            </h2>
            <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
              Meet the people behind KSWMS.
            </p>
          </div>

          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((member) => (
              <Card key={member.name} className="text-center">
                <CardContent className="pt-6">
                  <div className="mx-auto mb-4 h-20 w-20 rounded-full bg-gradient-to-br from-brand-400 to-secondary-500" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{member.name}</h3>
                  <p className="text-sm font-medium text-brand-600 dark:text-brand-400">{member.role}</p>
                  <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">{member.bio}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
