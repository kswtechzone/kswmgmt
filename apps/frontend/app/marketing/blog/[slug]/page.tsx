import type { Metadata } from 'next';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, ArrowLeft, Share2 } from 'lucide-react';
import { formatDate } from '@/lib/utils';

interface BlogPostPageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const title = params.slug.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  return {
    title,
    description: `Read about ${title.toLowerCase()} on the KSWMS blog.`,
  };
}

const blogContent = {
  'warehouse-automation-trends-2024': {
    title: 'Top Warehouse Automation Trends Shaping 2024',
    date: new Date('2024-11-15'),
    readTime: '5 min read',
    category: 'Industry Trends',
    author: 'Alex Nguyen',
    content: [
      'The warehouse automation landscape is evolving rapidly, driven by advances in artificial intelligence, robotics, and cloud computing. In 2024, several key trends are reshaping how warehouses operate.',
      'First, AI-powered picking robots are becoming more affordable and capable. These systems can now handle a wider variety of products and adapt to changing warehouse layouts in real-time. Machine learning algorithms optimize picking routes and reduce travel time by up to 40%.',
      'Second, cloud-based WMS platforms continue to gain market share over on-premise solutions. The flexibility, scalability, and lower upfront costs make cloud WMS attractive for businesses of all sizes. Integration capabilities have also improved significantly.',
      'Third, the Internet of Things (IoT) is enabling unprecedented visibility into warehouse operations. Smart sensors track equipment utilization, environmental conditions, and inventory movements, feeding data directly into analytics platforms.',
      'Fourth, autonomous mobile robots (AMRs) are becoming standard in distribution centers. These robots work alongside human workers, transporting goods and reducing walking time. The ROI on AMR deployments has improved as costs have decreased.',
      'Finally, sustainability is driving automation decisions. Warehouses are using energy-efficient systems, optimizing routes to reduce fuel consumption, and implementing paperless processes to minimize environmental impact.',
      'At KSWMS, we are committed to helping our customers leverage these trends through our continuously evolving platform.',
    ],
  },
};

export default function BlogPostPage({ params }: BlogPostPageProps) {
  const post = blogContent[params.slug as keyof typeof blogContent];

  if (!post) {
    return (
      <div className="section-padding">
        <div className="container-page text-center">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Post Not Found</h1>
          <p className="mt-4 text-gray-600 dark:text-gray-400">The blog post you&apos;re looking for doesn&apos;t exist.</p>
          <Button className="mt-6" asChild>
            <Link href="/marketing/blog">Back to Blog</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="section-padding">
      <div className="container-page">
        <div className="mx-auto max-w-3xl">
          <Button variant="ghost" className="mb-8 -ml-3" asChild>
            <Link href="/marketing/blog">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Blog
            </Link>
          </Button>

          <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500 dark:text-gray-500">
            <Badge variant="info">{post.category}</Badge>
            <span className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {formatDate(post.date)}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {post.readTime}
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
            {post.title}
          </h1>

          <div className="mt-4 flex items-center gap-4">
            <div className="h-10 w-10 rounded-full bg-gradient-to-br from-brand-400 to-secondary-500" />
            <div>
              <p className="font-medium text-gray-900 dark:text-white">{post.author}</p>
              <p className="text-sm text-gray-500 dark:text-gray-500">Staff Writer</p>
            </div>
            <Button variant="ghost" size="sm" className="ml-auto">
              <Share2 className="mr-2 h-4 w-4" />
              Share
            </Button>
          </div>

          <div className="mt-8 aspect-video w-full rounded-2xl bg-gradient-to-br from-brand-200 to-secondary-200 dark:from-brand-900 dark:to-secondary-900" />

          <article className="prose prose-gray mt-8 max-w-none dark:prose-invert">
            {post.content.map((paragraph, i) => (
              <p key={i} className="text-lg leading-relaxed text-gray-700 dark:text-gray-300">
                {paragraph}
              </p>
            ))}
          </article>

          <div className="mt-12 border-t border-gray-200 pt-8 dark:border-gray-800">
            <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
              <div className="h-16 w-16 flex-shrink-0 rounded-full bg-gradient-to-br from-brand-400 to-secondary-500" />
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-white">{post.author}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Supply chain technology expert and co-founder of KSWMS. Passionate about helping businesses optimize their warehouse operations.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
