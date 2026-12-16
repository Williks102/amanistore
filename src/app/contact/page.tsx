import type { Metadata } from 'next';
import { ContactView } from '@/components/ContactView';
import { pageMetadata } from '@/lib/seo';
import { SITE } from '@/lib/site';

export const metadata: Metadata = pageMetadata({ title: SITE.seo.contactTitle, description: SITE.seo.contactDescription, path: '/contact' });

export default function ContactPage() {
  return <ContactView />;
}
