import { Link2, Mail, MapPin } from 'lucide-react';
import { Container, PageHeader, Window } from '@/components/primitives';
import { ContactForm } from '@/components/sections/ContactForm';
import { contentSource } from '@/lib/content';
import { pageMetadata } from '@/lib/seo';

export const metadata = pageMetadata({
  title: 'Contact',
  description:
    'Get in touch with Rohit Laishram about full stack or AI-integration roles and collaborations.',
  path: '/contact',
});

export default async function ContactPage() {
  const profile = await contentSource.getProfile();

  return (
    <Container className="flex flex-col gap-12 pt-12">
      <PageHeader
        path="~/contact"
        title="Contact"
        intro="Hiring, collaborating, or curious about something on this site? Send a message."
      />
      <div className="grid gap-6 lg:grid-cols-12">
        <Window
          path="~/contact/new-message"
          active
          aria-label="Contact form"
          className="lg:col-span-7"
        >
          <ContactForm email={profile.email} />
        </Window>
        <Window path="~/contact/links" aria-labelledby="direct" className="lg:col-span-5">
          <h2 id="direct" className="mb-4 text-h3 font-semibold">
            Direct
          </h2>
          <ul className="flex flex-col gap-3 text-body">
            <li>
              <a
                href={`mailto:${profile.email}`}
                className="inline-flex items-center gap-3 text-fg-muted hover:text-accent"
              >
                <Mail aria-hidden="true" className="size-4" />
                {profile.email}
              </a>
            </li>
            {profile.socialLinks.map((s) => {
              return (
                <li key={s.url}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-3 text-fg-muted hover:text-accent"
                  >
                    <Link2 aria-hidden="true" className="size-4" />
                    {s.url.replace('https://', '')}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              );
            })}
            <li className="inline-flex items-center gap-3 text-fg-muted">
              <MapPin aria-hidden="true" className="size-4" />
              {profile.location}
            </li>
          </ul>
        </Window>
      </div>
    </Container>
  );
}
