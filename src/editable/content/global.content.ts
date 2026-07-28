import { slot4BrandConfig } from '@/editable/theme/brand.config'

export const globalContent = {
  site: {
    name: slot4BrandConfig.siteName,
    tagline: slot4BrandConfig.tagline || 'Business & Article Discovery Platform',
    domain: slot4BrandConfig.domain,
    baseUrl: slot4BrandConfig.baseUrl,
  },
  nav: {
    tagline: 'Discover. Share. Connect.',
    primaryLinks: [
      { label: 'Articles', href: '/articles' },
      { label: 'Listings', href: '/listings' },
      { label: 'Contact', href: '/contact' },
    ],
    actions: {
      primary: { label: 'Join Community', href: '/signup' },
      secondary: { label: 'Submit Listing', href: '/create' },
    },
  },
  footer: {
    tagline: 'Discover. Share. Connect.',
    description: 'A knowledge-sharing platform where you can explore businesses, read insightful articles, find local services, and connect with a community that cares about great content.',
    columns: [
      {
        title: 'Explore',
        links: [
          { label: 'Articles', href: '/articles' },
          { label: 'Business Listings', href: '/listings' },
          { label: 'Search', href: '/search' },
        ],
      },
      {
        title: 'Company',
        links: [
          { label: 'About Us', href: '/about' },
          { label: 'Contact', href: '/contact' },
        ],
      },
    ],
    bottomNote: 'Built for knowledge sharing, business discovery, and community connection.',
  },
  commonLabels: {
    readMore: 'Read more',
    viewAll: 'View all',
    explore: 'Explore',
    latest: 'Latest',
    related: 'Related',
    published: 'updated',
  },
} as const
