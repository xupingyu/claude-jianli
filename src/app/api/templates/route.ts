import { NextResponse } from 'next/server';

const TEMPLATES = [
  {
    id: 'modern',
    name: 'Modern',
    description: 'Clean and contemporary design. Great for tech and creative roles.',
    category: 'modern',
    isPremium: false,
    config: {
      primaryColor: '#2563eb',
      secondaryColor: '#f8fafc',
      fontFamily: 'Inter',
      fontSize: 11,
      lineHeight: 1.5,
      sectionSpacing: 16,
      showPhoto: false,
      layout: 'single-column',
    },
  },
  {
    id: 'classic',
    name: 'Classic',
    description: 'Traditional and formal layout. Perfect for finance and corporate.',
    category: 'classic',
    isPremium: false,
    config: {
      primaryColor: '#1e293b',
      secondaryColor: '#f1f5f9',
      fontFamily: 'Georgia',
      fontSize: 11,
      lineHeight: 1.6,
      sectionSpacing: 16,
      showPhoto: false,
      layout: 'single-column',
    },
  },
  {
    id: 'minimal',
    name: 'Minimal',
    description: 'Ultra-clean design. Content-focused with no distractions.',
    category: 'minimal',
    isPremium: false,
    config: {
      primaryColor: '#0f172a',
      secondaryColor: '#ffffff',
      fontFamily: 'Inter',
      fontSize: 11,
      lineHeight: 1.5,
      sectionSpacing: 14,
      showPhoto: false,
      layout: 'single-column',
    },
  },
];

export async function GET() {
  return NextResponse.json({ templates: TEMPLATES });
}
