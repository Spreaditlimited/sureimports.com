'use client';
import { executePublicCaptcha } from '@/lib/security/useRecaptchaV3';
import HeroPill from '@/components/home/HeroPill';
import styles from '@/components/home/EditorialPage.module.css';
import { useState, type ReactNode } from 'react';
import {
  Calendar,
  Clock,
  Tag,
  Share2,
  Globe,
  Linkedin,
  Facebook,
  Instagram,
  CheckCircle2,
  Link as LinkIcon,
  Mail,
  Download,
  Loader2,
} from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import type { BlogPost, BlogPublisher } from '../actions/blogActions';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { toast } from 'sonner';
import Image from 'next/image';
import { enhanceBlogTables } from '@/lib/blogHtml';
import { formatBlogDate } from '@/lib/blogDate';
import type { BlogJourneyLink } from '@/lib/seo/blogJourneyLinks';

// X (Twitter) icon component
const XIcon = ({ className }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

type BlogDisplayPost = Omit<BlogPost, 'content'> & { content?: string };

const BlogLeadMagnetCta = ({ post }: { post: BlogDisplayPost }) => {
  const magnet = post.leadMagnet;
  const [firstName, setFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [downloadUrl, setDownloadUrl] = useState('');

  if (!magnet) return null;

  const computedDownloadUrl = `/api/lead-magnets/${encodeURIComponent(magnet.slug)}/download`;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!firstName.trim()) {
      setError('Please enter your first name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setIsSubmitting(true);
    try {
      const origin =
        typeof window !== 'undefined'
          ? window.location.origin
          : 'https://www.sureimports.com';
      const urlWithEmail = `${origin}${computedDownloadUrl}?email=${encodeURIComponent(email.trim().toLowerCase())}&source=blog_lead_magnet`;
      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recaptchaToken: await executePublicCaptcha('subscribe'),
          email: email.trim(),
          first_name: firstName.trim(),
          segment_ids: ['67699403ee348d7f8cb68f3a'],
          source: 'blog_lead_magnet',
          message_variant: 'blog_lead_magnet',
          page_type: 'blog',
          page_url: typeof window !== 'undefined' ? window.location.href : null,
          pathname:
            typeof window !== 'undefined'
              ? window.location.pathname
              : `/blog/${post.slug}`,
          referrer:
            typeof document !== 'undefined' ? document.referrer || null : null,
          lead_magnet_slug: magnet.slug,
          lead_magnet_title: magnet.title,
          lead_magnet_download_url: urlWithEmail,
          offer_cta: magnet.recommendedCta || null,
        }),
      });
      const data = await response.json().catch(() => null);
      if (!response.ok)
        throw new Error(
          data?.error || 'Could not deliver the guide right now.',
        );
      setDownloadUrl(data?.leadMagnetDownloadUrl || urlWithEmail);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Could not deliver the guide right now.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="relative my-12 overflow-hidden rounded-[2rem] border border-slate-800 bg-slate-950 p-6 shadow-2xl sm:p-10 lg:p-12">
      {/* Subtle background glow */}
      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand-orange-500/10 blur-[80px]" />

      <div className="relative mx-auto grid max-w-3xl gap-8">
        {/* Left Column: Copy */}
        <div className="space-y-6 text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-brand-orange-500/20 bg-brand-orange-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-brand-orange-400">
            Free Import Guide
          </div>

          <div>
            <h2 className="text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
              {magnet.offerHeadline || magnet.title}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-400">
              {magnet.description}
            </p>
          </div>

          {magnet.bullets.length > 0 && (
            <ul className="grid gap-3 pt-2">
              {magnet.bullets.slice(0, 5).map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm text-slate-300"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-orange-400" />
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Right Column: Form / Success State */}
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 backdrop-blur-xl sm:p-8">
          {downloadUrl ? (
            <div className="flex flex-col items-center justify-center space-y-5 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">
                  You're all set!
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  The guide has been sent to your email. You can also access it
                  directly below.
                </p>
              </div>
              <a
                href={downloadUrl}
                download
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-orange-500 px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-brand-orange-500/20 transition-all hover:bg-brand-orange-600"
              >
                <Download className="h-4 w-4" />
                Download Guide Now
              </a>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-3">
                <input
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-sm text-white outline-none transition-all placeholder:text-slate-500 focus:border-brand-orange-500/50 focus:bg-white/[0.05] focus:ring-1 focus:ring-brand-orange-500/50"
                  placeholder="First name"
                  required
                />
                <input
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3.5 text-sm text-white outline-none transition-all placeholder:text-slate-500 focus:border-brand-orange-500/50 focus:bg-white/[0.05] focus:ring-1 focus:ring-brand-orange-500/50"
                  placeholder="Email address"
                  type="email"
                  required
                />
              </div>

              {error && (
                <p className="rounded-lg bg-red-500/10 px-3 py-2 text-xs font-medium text-red-400">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-orange-500 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-orange-500/20 transition-all hover:bg-brand-orange-600 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isSubmitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Mail className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                )}
                {isSubmitting
                  ? 'Sending guide...'
                  : magnet.buttonText || 'Send me the guide'}
              </button>

              <p className="text-center text-xs font-medium tracking-wide text-slate-300">
                Your information is secure. No spam.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
};

// Publisher Social Links Component
const PublisherSocialLinks = ({ publisher }: { publisher: BlogPublisher }) => {
  const socialLinks = [
    { url: publisher.publisherSocialX, icon: XIcon, label: 'X (Twitter)' },
    {
      url: publisher.publisherSocialLinkedin,
      icon: Linkedin,
      label: 'LinkedIn',
    },
    {
      url: publisher.publisherSocialFacebook,
      icon: Facebook,
      label: 'Facebook',
    },
    {
      url: publisher.publisherSocialInstagram,
      icon: Instagram,
      label: 'Instagram',
    },
    { url: publisher.publisherWebsite, icon: Globe, label: 'Website' },
  ].filter((link) => link.url);

  if (socialLinks.length === 0) return null;

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      {socialLinks.map((link) => (
        <a
          key={link.label}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 text-slate-400 transition-colors hover:bg-indigo-50 hover:text-indigo-600 dark:bg-slate-800/50 dark:hover:bg-indigo-900/30 dark:hover:text-indigo-400"
          title={link.label}
        >
          <link.icon className="h-4 w-4" />
        </a>
      ))}
    </div>
  );
};

// Lightweight local ImageWithFallback component
const ImageWithFallback = ({
  src,
  alt,
  className,
  width = 900,
  height = 560,
  fallbackSrc = '/images/new/images/logo.png',
  preload = false,
  sizes,
}: {
  src: string | { src: string };
  alt: string;
  className?: string;
  width?: number;
  height?: number;
  fallbackSrc?: string;
  preload?: boolean;
  sizes?: string;
}) => {
  const [hasError, setHasError] = useState(false);
  const source = typeof src === 'string' ? src : src && (src as any).src;
  const resolvedSrc = hasError ? fallbackSrc : source || fallbackSrc;
  return (
    <Image
      src={resolvedSrc}
      alt={alt}
      width={width}
      height={height}
      className={className}
      preload={preload}
      sizes={sizes}
      onError={() => setHasError(true)}
    />
  );
};

interface BlogDetailProps {
  post: BlogDisplayPost;
  relatedPosts?: BlogDisplayPost[];
  journeyLinks?: readonly BlogJourneyLink[];
  children?: ReactNode;
  onBack?: () => void;
  onSelectPost?: (slug: string) => void;
}

export default function BlogDetail({
  post,
  relatedPosts = [],
  journeyLinks = [],
  children,
}: BlogDetailProps) {
  const formatDate = formatBlogDate;

  const handleShare = async () => {
    if (navigator.share && post) {
      try {
        await navigator.share({
          title: post.title,
          text: post.excerpt,
          url: window.location.href,
        });
      } catch (err) {
        navigator.clipboard.writeText(window.location.href);
        toast.success('Link copied to clipboard');
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Link copied to clipboard');
    }
  };

  const isHtmlContent = (content: string) => {
    return /<[a-z][\s\S]*>/i.test(content);
  };

  return (
    <div className={`${styles.page} pb-24`}>
      <article className={styles.article}>
        {/* Article Header */}
        <header className="mb-12 text-center">
          <div className="mb-6 flex flex-wrap items-center justify-center gap-4 text-xs font-bold text-slate-500 dark:text-slate-400">
            <HeroPill>{post.category}</HeroPill>
            <span className="flex items-center gap-1.5 uppercase tracking-widest">
              <Calendar className="h-3.5 w-3.5" />
              {formatDate(post.publishDate)}
            </span>
            <span className="flex items-center gap-1.5 uppercase tracking-widest">
              <Clock className="h-3.5 w-3.5" />
              {post.readTime} min read
            </span>
          </div>

          <h1 className="mb-8 text-4xl font-black leading-[1.1] tracking-tight text-slate-900 dark:text-white sm:text-5xl md:text-6xl">
            {post.title}
          </h1>

          <p className="mx-auto max-w-3xl text-xl font-medium leading-relaxed text-slate-500 dark:text-slate-400">
            {post.excerpt}
          </p>

          {/* Author Bento Box */}
          <div className="mx-auto mt-12 flex max-w-2xl flex-col items-center justify-between gap-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900/50 sm:flex-row sm:px-8">
            <div className="flex items-center gap-4 text-left">
              <ImageWithFallback
                src={post.author.avatar}
                width={56}
                height={56}
                sizes="56px"
                alt={post.author.name}
                className="h-14 w-14 rounded-2xl object-cover ring-1 ring-slate-200 dark:ring-slate-700"
              />
              <div>
                <p className="font-bold text-slate-900 dark:text-white">
                  {post.author.name}
                </p>
                <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                  {post.author.role}
                </p>
              </div>
            </div>

            <Button
              onClick={handleShare}
              className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50 px-6 font-bold text-slate-600 hover:bg-slate-100 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-indigo-400 sm:w-auto"
            >
              <Share2 className="mr-2 h-4 w-4" /> Share Article
            </Button>
          </div>
        </header>

        {/* Hero Image */}
        <div className="relative mb-16 overflow-hidden rounded-[40px] border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900">
          <ImageWithFallback
            src={post.image}
            sizes="(max-width: 768px) 100vw, 960px"
            alt={post.title}
            className="h-[300px] w-full object-cover md:h-[500px]"
          />
          {post.featured && (
            <div className="absolute left-6 top-6">
              <Badge className="border-0 bg-brand-orange-500 px-4 py-1.5 text-[10px] font-black uppercase tracking-widest text-white shadow-lg hover:bg-brand-orange-600">
                Featured Report
              </Badge>
            </div>
          )}
        </div>

        {/* Article Content */}
        <div className="mx-auto max-w-3xl">
          <div className="blog-html-content">
            {children ??
              (isHtmlContent(post.content || '') ? (
                <div
                  dangerouslySetInnerHTML={{
                    __html: enhanceBlogTables(post.content || ''),
                  }}
                />
              ) : (
                <div className="whitespace-pre-wrap">{post.content}</div>
              ))}
          </div>

          {journeyLinks.length > 0 && (
            <nav
              aria-label="Related import services"
              className="mt-10 rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-900 sm:p-8"
            >
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                Put this guide to work
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {journeyLinks.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl border border-slate-200 bg-white p-5 transition hover:border-brand-orange-300 dark:border-slate-700 dark:bg-slate-950 dark:hover:border-brand-orange-500"
                  >
                    <span className="text-sm font-semibold text-brand-orange-600 dark:text-brand-orange-400">
                      {item.label}
                    </span>
                    <span className="mt-2 block text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {item.description}
                    </span>
                  </Link>
                ))}
              </div>
            </nav>
          )}

          <BlogLeadMagnetCta post={post} />

          {/* Tags */}
          {post.tags && post.tags.length > 0 && (
            <div className="mt-16 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-8 dark:border-slate-800">
              <span className="mr-2 text-sm font-bold uppercase tracking-widest text-slate-400">
                Filed Under:
              </span>
              {post.tags.map((tag) => (
                <Link key={tag} href={`/blog?tag=${encodeURIComponent(tag)}`}>
                  <span className="inline-flex cursor-pointer items-center rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600 transition-colors hover:bg-indigo-50 hover:text-indigo-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-indigo-900/30 dark:hover:text-indigo-400">
                    <Tag className="mr-1.5 h-3 w-3" /> {tag}
                  </span>
                </Link>
              ))}
            </div>
          )}

          {/* Publisher Bio Box */}
          <div className="mt-16 rounded-2xl border border-slate-200 bg-slate-50 p-8 dark:border-slate-800 dark:bg-slate-900/50 sm:p-10">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
              <ImageWithFallback
                src={post.author.avatar}
                width={96}
                height={96}
                sizes="96px"
                alt={post.author.name}
                className="h-24 w-24 flex-shrink-0 rounded-2xl object-cover ring-1 ring-slate-200 dark:ring-slate-700"
              />
              <div className="flex-1">
                <h3 className="mb-1 text-xl font-bold text-slate-900 dark:text-white">
                  Written by {post.author.name}
                </h3>
                <p className="mb-4 text-sm font-bold text-indigo-600 dark:text-indigo-400">
                  {post.author.role}
                </p>
                {post.publisher?.publisherBio && (
                  <p className="text-base font-medium leading-relaxed text-slate-600 dark:text-slate-400">
                    {post.publisher.publisherBio}
                  </p>
                )}
                {post.publisher && (
                  <PublisherSocialLinks publisher={post.publisher} />
                )}
              </div>
            </div>
          </div>
        </div>
      </article>

      {/* Blog HTML Content Styles (Dark & Light Mode Support) */}
      <style jsx global>{`
        .blog-html-content {
          font-family: inherit;
          font-size: 1.125rem; /* 18px */
          line-height: 2; /* 36px */
          color: #475569; /* slate-600 */
        }

        .dark .blog-html-content {
          color: #cbd5e1; /* slate-300 */
        }

        .blog-html-content h2 {
          font-size: 2rem;
          font-weight: 900;
          color: #0f172a; /* slate-900 */
          margin-top: 3.5rem;
          margin-bottom: 1.5rem;
          line-height: 1.3;
          letter-spacing: -0.025em;
        }

        .dark .blog-html-content h2 {
          color: #ffffff;
        }

        .blog-html-content h3 {
          font-size: 1.5rem;
          font-weight: 800;
          color: #1e293b; /* slate-800 */
          margin-top: 2.5rem;
          margin-bottom: 1rem;
          line-height: 1.4;
        }

        .dark .blog-html-content h3 {
          color: #f8fafc; /* slate-50 */
        }

        .blog-html-content p {
          margin-bottom: 1.5rem;
        }

        .blog-html-content strong,
        .blog-html-content b {
          font-weight: 700;
          color: #0f172a;
        }

        .dark .blog-html-content strong,
        .dark .blog-html-content b {
          color: #ffffff;
        }

        .blog-html-content a {
          color: #4f46e5; /* indigo-600 */
          font-weight: 600;
          text-decoration-line: underline;
          text-decoration-color: #c7d2fe;
          text-decoration-thickness: 2px;
          text-underline-offset: 4px;
          transition: all 0.2s ease;
        }

        .dark .blog-html-content a {
          color: #818cf8; /* indigo-400 */
          text-decoration-color: #3730a3;
        }

        .blog-html-content a:hover {
          color: #4338ca;
          text-decoration-color: #4f46e5;
        }

        .dark .blog-html-content a:hover {
          color: #a5b4fc;
          text-decoration-color: #818cf8;
        }

        /* Blockquotes - Notion Style */
        .blog-html-content blockquote {
          border-left: 4px solid #4f46e5; /* indigo-600 */
          background: #eef2ff; /* indigo-50 */
          padding: 1.5rem 2rem;
          border-radius: 0 1rem 1rem 0;
          margin: 2.5rem 0;
          font-style: italic;
          color: #312e81; /* indigo-900 */
          font-weight: 500;
          font-size: 1.25rem;
        }

        .dark .blog-html-content blockquote {
          border-left-color: #6366f1; /* indigo-500 */
          background: rgba(79, 70, 229, 0.1);
          color: #c7d2fe; /* indigo-200 */
        }

        .blog-html-content blockquote p {
          margin-bottom: 0;
        }

        /* Lists */
        .blog-html-content ul {
          list-style: none;
          padding-left: 0.5rem;
          margin-bottom: 2rem;
          margin-top: 1rem;
        }

        .blog-html-content ul li {
          position: relative;
          padding-left: 2rem;
          margin-bottom: 0.75rem;
        }

        .blog-html-content ul li::before {
          content: '•';
          position: absolute;
          left: 0.5rem;
          color: #4f46e5; /* indigo-600 */
          font-weight: 900;
          font-size: 1.5rem;
          line-height: 1.5rem;
        }

        .dark .blog-html-content ul li::before {
          color: #818cf8;
        }

        .blog-html-content ol {
          padding-left: 1.5rem;
          margin-bottom: 2rem;
          margin-top: 1rem;
        }

        .blog-html-content ol li {
          margin-bottom: 0.75rem;
          padding-left: 0.5rem;
        }

        .blog-html-content ol li::marker {
          color: #4f46e5;
          font-weight: 700;
        }

        .dark .blog-html-content ol li::marker {
          color: #818cf8;
        }

        /* Responsive data tables */
        .blog-html-content .blog-table-scroll {
          width: 100%;
          max-width: 100%;
          margin: 2.5rem 0;
          overflow-x: auto;
          overflow-y: hidden;
          border: 1px solid #e2e8f0;
          border-radius: 1rem;
          background: #ffffff;
          box-shadow: 0 1px 2px rgb(15 23 42 / 0.04);
          overscroll-behavior-inline: contain;
          scrollbar-width: thin;
          scrollbar-color: #94a3b8 #f1f5f9;
          -webkit-overflow-scrolling: touch;
        }

        .blog-html-content .blog-table-scroll:focus-visible {
          outline: 3px solid rgb(99 102 241 / 0.35);
          outline-offset: 3px;
        }

        .blog-html-content .blog-table-scroll::-webkit-scrollbar {
          display: block;
          height: 0.65rem;
        }

        .blog-html-content .blog-table-scroll::-webkit-scrollbar-track {
          background: #f1f5f9;
        }

        .blog-html-content .blog-table-scroll::-webkit-scrollbar-thumb {
          border: 2px solid #f1f5f9;
          border-radius: 999px;
          background: #94a3b8;
        }

        .blog-html-content .blog-table-scroll table {
          width: 100%;
          min-width: 42rem;
          max-width: none;
          border-collapse: separate;
          border-spacing: 0;
          font-size: 0.9375rem;
          line-height: 1.55;
          text-align: left;
        }

        .blog-html-content .blog-table-scroll th,
        .blog-html-content .blog-table-scroll td {
          min-width: 10rem;
          padding: 1rem;
          border-right: 1px solid #e2e8f0;
          border-bottom: 1px solid #e2e8f0;
          vertical-align: top;
          white-space: normal;
        }

        .blog-html-content .blog-table-scroll th:first-child,
        .blog-html-content .blog-table-scroll td:first-child {
          min-width: 12rem;
        }

        .blog-html-content .blog-table-scroll th {
          background: #f8fafc;
          color: #0f172a;
          font-size: 0.8125rem;
          font-weight: 800;
          line-height: 1.4;
        }

        .blog-html-content .blog-table-scroll td {
          color: #475569;
        }

        .blog-html-content .blog-table-scroll th:last-child,
        .blog-html-content .blog-table-scroll td:last-child {
          border-right: 0;
        }

        .blog-html-content .blog-table-scroll tbody tr:last-child td {
          border-bottom: 0;
        }

        .blog-html-content .blog-table-scroll tbody tr:nth-child(even) td {
          background: #f8fafc;
        }

        .blog-html-content .blog-table-scroll tbody tr:hover td {
          background: #eef2ff;
        }

        .blog-html-content .blog-table-scroll td > :last-child,
        .blog-html-content .blog-table-scroll th > :last-child {
          margin-bottom: 0;
        }

        .dark .blog-html-content .blog-table-scroll {
          border-color: #334155;
          background: #0f172a;
          box-shadow: none;
          scrollbar-color: #64748b #1e293b;
        }

        .dark .blog-html-content .blog-table-scroll::-webkit-scrollbar-track {
          background: #1e293b;
        }

        .dark .blog-html-content .blog-table-scroll::-webkit-scrollbar-thumb {
          border-color: #1e293b;
          background: #64748b;
        }

        .dark .blog-html-content .blog-table-scroll th,
        .dark .blog-html-content .blog-table-scroll td {
          border-color: #334155;
        }

        .dark .blog-html-content .blog-table-scroll th {
          background: #1e293b;
          color: #f8fafc;
        }

        .dark .blog-html-content .blog-table-scroll td {
          color: #cbd5e1;
        }

        .dark
          .blog-html-content
          .blog-table-scroll
          tbody
          tr:nth-child(even)
          td {
          background: rgb(30 41 59 / 0.55);
        }

        .dark .blog-html-content .blog-table-scroll tbody tr:hover td {
          background: rgb(49 46 129 / 0.28);
        }

        @media (max-width: 640px) {
          .blog-html-content .blog-table-scroll {
            margin: 2rem 0;
            border-radius: 0.875rem;
          }

          .blog-html-content .blog-table-scroll th,
          .blog-html-content .blog-table-scroll td {
            min-width: 9.5rem;
            padding: 0.875rem;
          }

          .blog-html-content .blog-table-scroll th:first-child,
          .blog-html-content .blog-table-scroll td:first-child {
            min-width: 11rem;
          }
        }

        /* Images inside content */
        .blog-html-content img {
          max-width: 100%;
          height: auto;
          border-radius: 1.5rem;
          margin: 2.5rem 0;
          border: 1px solid #e2e8f0;
          box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
        }

        .dark .blog-html-content img {
          border-color: #1e293b;
        }
      `}</style>

      {/* Related Articles */}
      {relatedPosts.length > 0 && (
        <section className="public-solid-section mt-16 border-t border-slate-200 bg-slate-50 py-16 dark:border-slate-800 dark:bg-slate-900/50">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
            <div className="mb-12 text-center">
              <h2 className="mb-4 text-3xl font-black text-slate-900 dark:text-white">
                Keep Reading
              </h2>
              <p className="text-lg font-medium text-slate-500 dark:text-slate-400">
                Explore more insights on this topic
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
              {relatedPosts.map((relatedPost) => (
                <Link
                  key={relatedPost.id}
                  href={`/blog/${relatedPost.slug}`}
                  className="block h-full outline-none"
                >
                  <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-300 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-500/10 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700 dark:hover:shadow-none">
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                      <ImageWithFallback
                        src={relatedPost.image}
                        alt={relatedPost.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute left-4 top-4">
                        <Badge className="border-0 bg-white/90 text-slate-900 backdrop-blur-sm hover:bg-white dark:bg-slate-900/90 dark:text-white">
                          {relatedPost.category}
                        </Badge>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col p-6 sm:p-8">
                      <div className="mb-4 flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-500 dark:text-slate-400">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="h-4 w-4" />
                          {formatDate(relatedPost.publishDate)}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock className="h-4 w-4" />
                          {relatedPost.readTime} min
                        </span>
                      </div>

                      <h3 className="mb-4 text-xl font-bold leading-snug text-slate-900 transition-colors group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                        {relatedPost.title}
                      </h3>

                      <p className="mb-6 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        {relatedPost.excerpt}
                      </p>

                      <div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-6 dark:border-slate-800">
                        <div className="flex items-center gap-3">
                          <ImageWithFallback
                            src={relatedPost.author.avatar}
                            width={40}
                            height={40}
                            sizes="40px"
                            alt={relatedPost.author.name}
                            className="h-10 w-10 rounded-full border border-slate-200 dark:border-slate-700"
                          />
                          <div>
                            <p className="text-sm font-bold text-slate-900 dark:text-white">
                              {relatedPost.author.name}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
