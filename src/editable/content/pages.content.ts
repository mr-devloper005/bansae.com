import { slot4BrandConfig } from '@/editable/theme/brand.config'

export const pagesContent = {
  home: {
    metadata: {
      title: 'Turn Curiosity into Discovery — Bansae',
      description: 'Explore businesses, read insightful articles, find local services, and connect with a community that cares about great content.',
      openGraphTitle: 'Bansae — Business & Article Discovery Platform',
      openGraphDescription: 'Explore businesses, read articles, find local services, and connect with a community that cares about great content.',
      keywords: ['business directory', 'article platform', 'local discovery', 'knowledge sharing', 'community'],
    },
    hero: {
      badge: 'Welcome to Bansae',
      title: ['Turn Curiosity into', 'Discovery.'],
      description: 'Explore businesses, read insightful articles, find local services, and connect with a community that cares about great content.',
      primaryCta: { label: 'Browse Articles', href: '/article' },
      secondaryCta: { label: 'Find Businesses', href: '/listing' },
      searchPlaceholder: 'Search for topics, articles, businesses…',
      focusLabel: 'Discover',
      featureCardBadge: 'latest community posts',
      featureCardTitle: 'Latest content from the Bansae community.',
      featureCardDescription: 'Articles, listings, and stories from community members updating every day.',
    },
    intro: {
      badge: 'About the platform',
      title: 'Built for reading, browsing, and connecting different kinds of content.',
      paragraphs: [
        'This site brings together article-style reading, visual browsing, and structured discovery so visitors can move naturally between different content types.',
        'Instead of separating stories, visuals, and supporting resources into disconnected surfaces, the platform keeps them connected in one place with consistent navigation and easier exploration.',
        'Whether someone starts with a story, an image-led post, a listing, or a resource page, they can keep discovering related content without friction.',
      ],
      sideBadge: 'At a glance',
      sidePoints: [
        'Reading-first homepage with stronger emphasis on stories and imagery.',
        'Connected sections for articles, visuals, listings, and supporting resources.',
        'Cleaner browsing rhythm designed to make exploration feel easier.',
        'Lightweight interactions that keep the experience fast and readable.',
      ],
      primaryLink: { label: 'Browse articles', href: '/article' },
      secondaryLink: { label: 'See visuals', href: '/image' },
    },
    cta: {
      badge: 'Start exploring',
      title: 'Explore articles, visuals, and resources through one connected experience.',
      description: 'Move between articles, image-led posts, listings, and resources through one clearer and more connected visual system.',
      primaryCta: { label: 'Browse Articles', href: '/article' },
      secondaryCta: { label: 'Contact Sales', href: '/contact' },
    },
    taskSection: {
      heading: 'Latest {label}',
      descriptionSuffix: 'Browse the newest posts in this section.',
    },
  },
  about: {
    badge: 'Our Story',
    title: 'A community platform for knowledge sharing and business discovery.',
    description: `${slot4BrandConfig.siteName} is built to connect curious minds with great content, local businesses, and a community that cares about sharing knowledge.`,
    paragraphs: [
      'We believe that great content should be easy to find and that local businesses deserve a space to be discovered by people who are genuinely looking for them.',
      'Whether you start with an article, a business listing, or a community discussion, Bansae keeps you connected to the content and people that matter.',
    ],
    values: [
      {
        title: 'Knowledge sharing',
        description: 'We make it easy for experts, writers, and everyday people to share what they know with a curious, engaged community.',
      },
      {
        title: 'Business discovery',
        description: 'From local services to national brands, Bansae helps businesses get found by the right people at the right time.',
      },
      {
        title: 'Community first',
        description: 'We build for real connections — between readers and writers, between customers and businesses, between ideas and action.',
      },
    ],
  },
  contact: {
    eyebrow: `Contact ${slot4BrandConfig.siteName}`,
    title: 'Get in touch with the Bansae team.',
    description: 'Have a question, want to list your business, or need help with your account? Tell us what you need and we\'ll get back to you quickly.',
    formTitle: 'Send a message',
  },

  search: {
    metadata: {
      title: 'Search',
      description: 'Search posts, topics, categories, and content across the site.',
    },
    hero: {
      badge: 'Search the archive',
      title: 'Find stories, listings, visuals, and resources faster.',
      description: 'Use keywords, categories, and content types to discover posts from every active section of the site.',
      placeholder: 'Search by keyword, topic, category, or title',
    },
    resultsTitle: 'Latest searchable content',
  },
  create: {
    metadata: {
      title: 'Create',
      description: 'Create and submit new content for the site.',
    },
    locked: {
      badge: 'Creator access',
      title: 'Login to create new content.',
      description: 'Use your account to open the publishing workspace and create posts for the active sections of this site.',
    },
    hero: {
      badge: 'Publishing workspace',
      title: 'Create content for every active section.',
      description: 'Choose the content type, add details, and prepare a clean post with images, links, summary, and body content.',
    },
    formTitle: 'Content details',
    submitLabel: 'Submit content',
    successTitle: 'Content submitted successfully.',
  },
  auth: {
    login: {
      metadataDescription: 'Login page for this site.',
      badge: 'Member access',
      title: 'Welcome back to your publishing space.',
      description: 'Login to continue browsing, managing submissions, and creating new content from your account.',
      formTitle: 'Login',
      submitLabel: 'Continue',
      noAccount: 'No account matched these details. Create an account first, then login.',
      success: 'Login successful. Redirecting...',
      createCta: 'Create an account',
    },
    signup: {
      metadataDescription: 'Signup page for this site.',
      badge: 'Site access',
      title: 'Create your account and start publishing.',
      description: 'Create an account to access the publishing workspace, save details, and submit content through the site.',
      formTitle: 'Create account',
      submitLabel: 'Create account',
      passwordShort: 'Use at least 4 characters for the password.',
      success: 'Account created successfully. Redirecting...',
      loginCta: 'Login',
    },
  },
  detailPages: {
    article: {
      relatedTitle: 'Related articles',
      fallbackTitle: 'Article details',
    },
    listing: {
      relatedTitle: 'Related listings',
      fallbackTitle: 'Listing details',
    },
    image: {
      relatedTitle: 'Related visuals',
      fallbackTitle: 'Image details',
    },
    profile: {
      relatedTitle: 'Suggested articles',
      fallbackDescription: 'Profile details will appear here once available.',
      visitButton: 'Visit Official Site',
    },
  },
} as const
