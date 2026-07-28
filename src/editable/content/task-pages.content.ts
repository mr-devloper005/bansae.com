import type { TaskKey } from '@/lib/site-config'

export type TaskPageVoice = {
  eyebrow: string
  headline: string
  description: string
  filterLabel: string
  secondaryNote: string
  chips: string[]
}

export const taskPageVoices = {
  article: {
    eyebrow: 'Knowledge Hub',
    headline: 'Insightful articles written by our community.',
    description: 'Explore expert guides, how-to articles, news, and opinion pieces across dozens of topics — all written and shared by curious minds like yours.',
    filterLabel: 'Choose topic',
    secondaryNote: 'Filter by category to find content that matters to you.',
    chips: ['Expert guides', 'How-to articles', 'News & opinions', 'Community insights'],
  },
  classified: {
    eyebrow: 'Classifieds',
    headline: 'Deals, offers, and time-sensitive listings.',
    description: 'Browse classified ads for products, services, and opportunities. Fast to scan, practical, and action-oriented.',
    filterLabel: 'Filter category',
    secondaryNote: 'New listings added daily.',
    chips: ['Products', 'Services', 'Offers', 'Opportunities'],
  },
  sbm: {
    eyebrow: 'Saved Resources',
    headline: 'Curated bookmarks and useful resources.',
    description: 'A collection of the best links, tools, and references shared by the community. Discover what others are reading and bookmarking.',
    filterLabel: 'Filter collection',
    secondaryNote: 'Curated by community members.',
    chips: ['Tools', 'Resources', 'References', 'Collections'],
  },
  profile: {
    eyebrow: 'Community Members',
    headline: 'Discover people, brands, and experts.',
    description: 'Browse profiles of writers, businesses, and experts who contribute to the Bansae community. Connect and follow the ones that inspire you.',
    filterLabel: 'Filter profiles',
    secondaryNote: 'Find experts, businesses, and writers.',
    chips: ['Writers', 'Businesses', 'Experts', 'Creators'],
  },
  pdf: {
    eyebrow: 'Document Library',
    headline: 'Guides, reports, and downloadable resources.',
    description: 'Download PDFs, guides, reports, and reference materials shared by the community. Build your personal knowledge library.',
    filterLabel: 'Filter document type',
    secondaryNote: 'Free to download, no registration required.',
    chips: ['Guides', 'Reports', 'Templates', 'References'],
  },
  listing: {
    eyebrow: 'Business Directory',
    headline: 'Discover trusted local businesses and services.',
    description: 'Browse verified business listings with contact info, reviews, and location details. Whether you need a service or want to compare options, start here.',
    filterLabel: 'Filter business category',
    secondaryNote: 'Thousands of businesses listed and growing.',
    chips: ['Local services', 'Compare options', 'Read reviews', 'Contact directly'],
  },
  image: {
    eyebrow: 'Visual Gallery',
    headline: 'Inspiring images and visual stories.',
    description: 'Browse a gallery of community-contributed images, infographics, and visual content across all topics.',
    filterLabel: 'Filter visual category',
    secondaryNote: 'Visual content from the community.',
    chips: ['Photography', 'Infographics', 'Visual stories', 'Inspiration'],
  },
} satisfies Record<TaskKey, TaskPageVoice>
