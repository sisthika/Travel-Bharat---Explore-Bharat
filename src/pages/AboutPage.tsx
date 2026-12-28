import { useState } from 'react';
import { Mail, MapPin } from 'lucide-react';
import { STITCH_IMAGES } from '../data/atlas';
import { SafeImage } from '../components/SafeImage';

export function AboutPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <>
      {/* About Hero */}
      <section className="bg-surface-container border-b border-outline-variant py-16">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 flex flex-col gap-4">
              <span className="font-label text-[12px] font-semibold tracking-[0.5px] text-primary">
                About TravelBharat
              </span>
              <h1 className="font-headline text-[32px] leading-[1.15] md:text-[44px] font-medium tracking-[-0.01em] text-on-surface text-balance">
                An Editorial Digital Atlas of India&apos;s Living Heritage.
              </h1>
              <p className="font-body text-[17px] leading-[1.6] text-on-surface-variant max-w-[60ch]">
                TravelBharat was conceived to present every corner of India—all 28 States and 8 Union Territories—with the care, accuracy, and quiet dignity of a print monograph.
              </p>
            </div>
            <div className="lg:col-span-5">
              <figure className="bg-surface-container-lowest border border-outline-variant rounded-sm overflow-hidden">
                <div className="aspect-[16/10] overflow-hidden bg-surface-container-high">
                  <SafeImage
                    src={STITCH_IMAGES['about_editorial_atlas.jpg']}
                    alt="Archival TravelBharat atlas folio with antique brass compass and handwoven Indian textile"
                    fallbackLabel="TravelBharat Editorial Atlas"
                    priority
                  />
                </div>
                <figcaption className="px-4 py-2.5 border-t border-outline-variant font-label text-[12px] text-on-surface-variant">
                  TravelBharat Editorial Desk — Curating 28 States &amp; 8 Union Territories
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Mission + Cultural Preservation */}
      <section className="py-16 bg-surface">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-7 flex flex-col gap-8">
              <article className="flex flex-col gap-2.5 pb-8 border-b border-outline-variant">
                <span className="font-label text-[12px] font-semibold tracking-[0.4px] text-tertiary">
                  Project Vision &amp; Mission
                </span>
                <h2 className="font-headline text-[28px] font-medium text-on-surface">
                  Every State Given Equal Weight
                </h2>
                <p className="font-body text-[17px] leading-[1.68] text-on-surface-variant max-w-[65ch]">
                  Too often, travel guides reduce India to a handful of familiar circuits. TravelBharat maps the full breadth of the republic: from Arunachal Pradesh&apos;s orchid valleys and Mizoram&apos;s bamboo hills to Lakshadweep&apos;s coral lagoons and Chhattisgarh&apos;s ancient terracotta traditions.
                </p>
              </article>

              <article className="flex flex-col gap-2.5 pb-8 border-b border-outline-variant">
                <span className="font-label text-[12px] font-semibold tracking-[0.4px] text-secondary">
                  Explore India&apos;s Diversity
                </span>
                <h2 className="font-headline text-[28px] font-medium text-on-surface">
                  36 Regions, Infinite Geographies
                </h2>
                <p className="font-body text-[17px] leading-[1.68] text-on-surface-variant max-w-[65ch]">
                  Across six climatic zones, travelers encounter high-altitude Himalayan deserts, alluvial river plains, mangrove deltas, volcanic plateaus, and tropical archipelagos—each sustaining distinct architectural vocabularies, harvest festivals, and culinary lineages.
                </p>
              </article>

              <article className="flex flex-col gap-2.5">
                <span className="font-label text-[12px] font-semibold tracking-[0.4px] text-primary">
                  Cultural Preservation
                </span>
                <h2 className="font-headline text-[28px] font-medium text-on-surface">
                  Responsible Discovery &amp; Craft Stewardship
                </h2>
                <p className="font-body text-[17px] leading-[1.68] text-on-surface-variant max-w-[65ch]">
                  By spotlighting regional crafts, sacred groves, seasonal travel windows, and community-led heritage trails, TravelBharat encourages unhurried, respectful travel that sustains local artisans and fragile ecosystems.
                </p>
              </article>
            </div>

            {/* Contact Information & Inquiry Form */}
            <aside className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-sm p-6 lg:p-8 flex flex-col gap-6">
              <div className="flex flex-col gap-1.5 pb-4 border-b border-outline-variant">
                <span className="font-label text-[12px] font-semibold tracking-[0.4px] text-primary">
                  Contact &amp; Editorial Desk
                </span>
                <h2 className="font-headline text-[22px] font-medium text-on-surface">
                  Write to the Atlas Team
                </h2>
                <p className="font-body text-[13px] text-on-surface-variant">
                  Suggest a lesser-known heritage site, regional festival, or conservation initiative.
                </p>
              </div>

              <div className="flex flex-col gap-2.5 font-body text-[15px] text-on-surface">
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                  <span>editorial@travelbharat.atlas</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                  <span>Janpath Editorial Studio, New Delhi 110001</span>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4 pt-4 border-t border-outline-variant">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-[12px] font-semibold text-on-surface">Your Name</span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Aarav Mehta"
                    className="w-full px-3.5 py-2.5 rounded-sm border border-outline bg-surface text-[15px] text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-[12px] font-semibold text-on-surface">Email Address</span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="aarav@example.in"
                    className="w-full px-3.5 py-2.5 rounded-sm border border-outline bg-surface text-[15px] text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-[12px] font-semibold text-on-surface">Message or Regional Tip</span>
                  <textarea
                    rows={3}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share a heritage site or travel note..."
                    className="w-full px-3.5 py-2.5 rounded-sm border border-outline bg-surface text-[15px] text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                  />
                </label>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center px-6 py-3 rounded-sm bg-primary text-on-primary font-label text-[14px] font-semibold hover:bg-on-primary-container transition-colors cursor-pointer"
                >
                  Send Editorial Note
                </button>

                {submitted && (
                  <p className="font-body text-[13px] text-primary bg-primary-container p-3 rounded-sm" role="status">
                    Thank you. Your regional note has been recorded for our editorial desk.
                  </p>
                )}
              </form>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
