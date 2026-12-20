import { useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronDown, Search } from 'lucide-react';
import { FAQ_ITEMS, HERO_CAMPAIGN_IMAGE, JOURNAL_ENTRIES } from '../data/catalog';
import { useAurayanStore } from '../store/useAurayanStore';
import { contactSchema } from '../utils/validation';
import { ProductCard } from '../components/ui/ProductCard';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16 space-y-14">
      <header className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-end border-b aurayan-hairline pb-12">
        <div className="lg:col-span-7 space-y-4">
          <p className="text-xs text-[#D4AF37]">About the Maison</p>
          <h1 className="font-display text-4xl sm:text-6xl text-[#F5F1E8]">Quiet monuments in glass and resin.</h1>
        </div>
        <p className="lg:col-span-5 text-base leading-relaxed text-[#B5AEA0]">
          AURAYAN approaches fragrance like architectural lighting: sculpting weight, shadow, and temperature before a single note touches the air.
        </p>
      </header>
      <div className="aspect-[16/7] w-full overflow-hidden border aurayan-hairline">
        <img src={HERO_CAMPAIGN_IMAGE} alt="AURAYAN obsidian flacon studio study" referrerPolicy="no-referrer" className="h-full w-full object-cover" />
      </div>
      <div className="grid grid-cols-1 gap-8 md:grid-cols-3 border-t aurayan-hairline pt-12">
        {[
          { num: '01', title: 'Architectural Form', copy: 'Each of the six demonstration flacons carries a distinct glass silhouette, base plinth, and weighted metallic cap.' },
          { num: '02', title: 'Transparent Demonstration', copy: 'Products, stock levels, and pricing are transparently marked as demonstration data until commercial launch specifications are supplied.' },
          { num: '03', title: 'Direct Fulfillment', copy: 'Orders run on Cash on Delivery with strict separation between fulfillment stages and payment collection status.' },
        ].map((item) => (
          <div key={item.num} className="space-y-2.5">
            <p className="font-mono text-xs text-[#D4AF37] tabular-nums">{item.num}</p>
            <h2 className="font-display text-2xl text-[#F5F1E8]">{item.title}</h2>
            <p className="text-sm leading-relaxed text-[#B5AEA0]">{item.copy}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function CraftsmanshipPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16 space-y-14">
      <header className="space-y-3 border-b aurayan-hairline pb-8">
        <p className="text-xs text-[#D4AF37]">Materials &amp; Process</p>
        <h1 className="font-display text-4xl sm:text-5xl text-[#F5F1E8]">Craftsmanship</h1>
        <p className="max-w-2xl text-base text-[#B5AEA0]">
          From thick smoked crystal plinths to fine micro-mist atomizer assemblies, every component is photographed and presented inside our Image Atelier.
        </p>
      </header>
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
        {[
          { step: '01', title: 'Heavy Smoked Glass', detail: 'UV-filtering tinted vessels stabilize fragile bergamot, cypress, and rose absolutes over prolonged aging.' },
          { step: '02', title: 'Brushed Brass Hardware', detail: 'Weighted magnetic caps and crimped atomizer collars finished in satin champagne gold and dark gunmetal.' },
          { step: '03', title: 'Slow Cold Maceration', detail: 'Concentrates rest in dark vessels to marry volatile citrus openings with resinous oud and labdanum bases.' },
          { step: '04', title: 'Layered Photo Inspection', detail: 'Explore aligned studio photography, cap-opening masking, and macro atomizer detail with zero WebGL.' },
        ].map((item) => (
          <div key={item.step} className="border aurayan-hairline bg-[#0E0E0D] p-7 space-y-3">
            <p className="font-mono text-xs text-[#D4AF37] tabular-nums">{item.step}</p>
            <h2 className="font-display text-2xl text-[#F5F1E8]">{item.title}</h2>
            <p className="text-sm leading-relaxed text-[#B5AEA0]">{item.detail}</p>
          </div>
        ))}
      </div>
      <div className="pt-4">
        <Link to="/atelier/aurayan-oud-royale" className="inline-flex h-11 items-center bg-[#D4AF37] px-6 text-xs font-semibold text-[#080808] hover:bg-[#E2C567] transition-colors">
          Open Image Atelier
        </Link>
      </div>
    </div>
  );
}

export function JournalPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16 space-y-12">
      <header className="space-y-3 border-b aurayan-hairline pb-8">
        <p className="text-xs text-[#D4AF37]">Editorial Monographs</p>
        <h1 className="font-display text-4xl sm:text-5xl text-[#F5F1E8]">Journal</h1>
      </header>
      <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
        {JOURNAL_ENTRIES.map((entry) => (
          <article key={entry.slug} className="border aurayan-hairline bg-[#0E0E0D] flex flex-col">
            {entry.imageUrl && (
              <div className="aspect-[4/3] overflow-hidden">
                <img src={entry.imageUrl} alt={entry.title} referrerPolicy="no-referrer" className="h-full w-full object-cover" />
              </div>
            )}
            <div className="p-6 flex flex-col flex-1 space-y-3">
              <p className="text-xs text-[#8B8477]">
                {entry.kicker} · {entry.date} · {entry.readTime}
              </p>
              <h2 className="font-display text-2xl text-[#F5F1E8]">{entry.title}</h2>
              <p className="text-sm text-[#B5AEA0] flex-1">{entry.excerpt}</p>
              <div className="space-y-2 pt-3 border-t aurayan-hairline text-xs leading-relaxed text-[#8B8477]">
                {entry.body.slice(0, 2).map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function ContactPage() {
  const submitMessage = useAurayanStore((s) => s.submitContactMessage);
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = contactSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? 'Please review the form fields.');
      return;
    }
    setError(null);
    submitMessage(parsed.data);
    setSubmitted(true);
    setForm({ name: '', email: '', subject: '', message: '' });
  };

  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-4">
          <p className="text-xs text-[#D4AF37]">Client Concierge</p>
          <h1 className="font-display text-4xl sm:text-5xl text-[#F5F1E8]">Contact the Atelier</h1>
          <p className="text-sm leading-relaxed text-[#B5AEA0]">
            Inquiries regarding Cash on Delivery orders, scent pairing consultations, or demonstration catalog specifications are logged directly to the admin inbox.
          </p>
          <div className="space-y-1.5 pt-4 text-sm text-[#B5AEA0] border-t aurayan-hairline">
            <p className="text-[#F5F1E8]">atelier@aurayan.example</p>
            <p>Monday – Saturday · 10:00 – 19:00</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="lg:col-span-7 border aurayan-hairline bg-[#0E0E0D] p-7 sm:p-9 space-y-4">
          {submitted && (
            <p className="border aurayan-hairline-gold bg-[#16130b] p-3 text-xs text-[#D4AF37]">
              Thank you — your message was saved and appears in the Administrator inbox.
            </p>
          )}
          {error && <p className="text-xs text-[#e37d8e]">{error}</p>}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="contact-name" className="block text-xs text-[#B5AEA0] mb-1.5">Full name</label>
              <input id="contact-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="h-11 w-full border aurayan-hairline bg-[#111110] px-3 text-sm text-[#F5F1E8]" />
            </div>
            <div>
              <label htmlFor="contact-email" className="block text-xs text-[#B5AEA0] mb-1.5">Email</label>
              <input id="contact-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="h-11 w-full border aurayan-hairline bg-[#111110] px-3 text-sm text-[#F5F1E8]" />
            </div>
          </div>
          <div>
            <label htmlFor="contact-subject" className="block text-xs text-[#B5AEA0] mb-1.5">Subject</label>
            <input id="contact-subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="h-11 w-full border aurayan-hairline bg-[#111110] px-3 text-sm text-[#F5F1E8]" />
          </div>
          <div>
            <label htmlFor="contact-message" className="block text-xs text-[#B5AEA0] mb-1.5">Message</label>
            <textarea id="contact-message" rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full border aurayan-hairline bg-[#111110] p-3 text-sm text-[#F5F1E8]" />
          </div>
          <button type="submit" className="h-11 bg-[#D4AF37] px-7 text-xs font-semibold text-[#080808] hover:bg-[#E2C567] transition-colors cursor-pointer">
            Send Inquiry
          </button>
        </form>
      </div>
    </div>
  );
}

export function SearchPage() {
  const products = useAurayanStore((s) => s.products);
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const matches = q
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.family.toLowerCase().includes(q) ||
          p.notes.some((n) => n.name.toLowerCase().includes(q)),
      )
    : products;

  return (
    <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12 py-12 sm:py-16 space-y-10">
      <div className="max-w-2xl space-y-4">
        <p className="text-xs text-[#D4AF37]">Catalog Search</p>
        <h1 className="font-display text-4xl sm:text-5xl text-[#F5F1E8]">Search Fragrances &amp; Notes</h1>
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B8477]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try saffron, rose, cypress, oud, leather..."
            className="h-12 w-full border aurayan-hairline bg-[#111110] pl-11 pr-4 text-sm text-[#F5F1E8] focus:border-[#D4AF37] focus:outline-none"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
        {matches.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  );
}

export function FaqPage() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <div className="mx-auto max-w-4xl px-5 sm:px-8 py-12 sm:py-16 space-y-10">
      <header className="space-y-3 border-b aurayan-hairline pb-8">
        <p className="text-xs text-[#D4AF37]">Client Guidance</p>
        <h1 className="font-display text-4xl sm:text-5xl text-[#F5F1E8]">Frequently Asked Questions</h1>
      </header>
      <div className="divide-y divide-white/10 border-b aurayan-hairline">
        {FAQ_ITEMS.map((item, idx) => {
          const open = openIdx === idx;
          return (
            <div key={item.q} className="py-5">
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setOpenIdx(open ? null : idx)}
                className="flex w-full items-center justify-between gap-4 text-left cursor-pointer"
              >
                <span className="font-display text-2xl text-[#F5F1E8]">{item.q}</span>
                <ChevronDown className={`h-5 w-5 shrink-0 text-[#D4AF37] transition-transform ${open ? 'rotate-180' : ''}`} />
              </button>
              {open && <p className="mt-3 text-sm leading-relaxed text-[#B5AEA0] max-w-2xl">{item.a}</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function LegalPage() {
  const { section } = useParams();
  const content: Record<string, { title: string; paragraphs: string[] }> = {
    privacy: {
      title: 'Privacy Policy',
      paragraphs: [
        'When connected to a live Supabase project, customer profiles, addresses, and orders are isolated via PostgreSQL Row Level Security so users may only read and manage their own records.',
        'In unconfigured preview mode, storefront data remains strictly inside your local browser storage and is not transmitted to external servers.',
      ],
    },
    terms: {
      title: 'Terms of Sale',
      paragraphs: [
        'All products, prices, ratings, and stock counts displayed on this site are demonstration records until official commercial catalog details are provided.',
        'Orders use Cash on Delivery exclusively; no online payment gateway is integrated or processed.',
      ],
    },
    shipping: {
      title: 'Shipping Policy',
      paragraphs: [
        'Complimentary standard shipping applies on orders above $180 after eligible discounts. Orders below $180 carry a flat $15 shipping charge.',
        'Carrier and tracking references are entered only after actual dispatch; fabricated courier tracking numbers are never generated.',
      ],
    },
    returns: {
      title: 'Returns & Refunds',
      paragraphs: [
        'Orders may be cancelled prior to dispatch from the Customer Dashboard or Track Order page, restoring inventory automatically.',
        'Delivered orders remain eligible to submit a return request for atelier review.',
      ],
    },
  };
  const page = content[section ?? 'privacy'] ?? content.privacy;

  return (
    <div className="mx-auto max-w-3xl px-5 sm:px-8 py-12 sm:py-16 space-y-6">
      <p className="text-xs text-[#D4AF37]">Legal</p>
      <h1 className="font-display text-4xl sm:text-5xl text-[#F5F1E8]">{page.title}</h1>
      <div className="space-y-4 text-sm leading-relaxed text-[#B5AEA0] border-t aurayan-hairline pt-6">
        {page.paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    </div>
  );
}

export function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-6 text-center space-y-5">
      <p className="font-mono text-xs text-[#D4AF37] tabular-nums">404</p>
      <h1 className="font-display text-5xl text-[#F5F1E8]">Passage Not Found</h1>
      <p className="text-sm text-[#B5AEA0]">
        The room you requested does not exist within the AURAYAN archive.
      </p>
      <Link to="/" className="h-11 inline-flex items-center bg-[#D4AF37] px-6 text-xs font-semibold text-[#080808] hover:bg-[#E2C567] transition-colors">
        Return Home
      </Link>
    </div>
  );
}
