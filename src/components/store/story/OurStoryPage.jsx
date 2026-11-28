import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Sparkles, CheckCircle2, ShieldCheck, ArrowRight, Award, Truck, RefreshCw } from 'lucide-react';
import { FEATURES, SOCIAL, SHIPPING, RETURN_DAYS } from '@/config/storeRules';
import NewsletterStrip from '../ui/NewsletterStrip';

export default function OurStoryPage() {
  const coreValues = [
    {
      num: '01',
      title: 'Artisanal Craftsmanship',
      desc: 'Each piece begins with hand-selected vegetable-tanned leathers, buttery Italian velvets, and solid marine-grade brass hardware. Crafted in small batches by master artisans devoted to durable, heirloom-level stitching.',
      image: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=700&auto=format&fit=crop&q=80',
      imageRight: true,
    },
    {
      num: '02',
      title: 'Comfort & Health First',
      desc: 'Veterinary anatomy guides every contour. From wide, shallow ceramic bowls that eliminate feline whisker fatigue to pressure-distributing harnesses tested on over fifty dog breeds, well-being is never an afterthought.',
      image: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=700&auto=format&fit=crop&q=80',
      imageRight: false,
    },
    {
      num: '03',
      title: 'Durability Meets Everyday Life',
      desc: 'Pet luxury must endure joyful mud puddles, spirited zoomies, and daily routine. We integrate water-resistant linings, washable slipcovers, and scratch-resilient finishes that look magnificent year after year.',
      image: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=700&auto=format&fit=crop&q=80',
      imageRight: true,
    },
    {
      num: '04',
      title: 'Commitment to Safety',
      desc: 'Every batch is strictly lab-certified free of formaldehydes, phthalates, and lead-heavy dyes. Quick-release breakaway mechanisms safeguard tree-climbing cats, while reflective stitching protects night walkers.',
      image: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=700&auto=format&fit=crop&q=80',
      imageRight: false,
    },
  ];

  const beliefs = [
    {
      title: 'Unconditional Quality',
      desc: 'Hand-selected organic textiles, non-toxic vegetable dyes, and double-stitched reinforced durability tested by active furry companions.',
    },
    {
      title: 'Modern Aesthetic',
      desc: 'Elegant minimalism designed to complement refined interiors rather than clutter your cherished home living spaces.',
    },
    {
      title: 'Thoughtful Innovation',
      desc: 'Anatomically calibrated harness contours, whisker-fatigue-free ceramics, and orthopedic memory foam sleep sanctuaries.',
    },
    {
      title: 'Planet-First Devotion',
      desc: 'Sustainable botanical packaging, cruelty-free processes, and low-waste small-batch production that honors Mother Nature.',
    },
  ];

  const instagramPhotos = [
    'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1537151608828-ea2b11777ee8?w=400&auto=format&fit=crop&q=80',
    'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&auto=format&fit=crop&q=80',
  ];

  return (
    <div className="space-y-16 md:space-y-24 py-6 font-body text-velvet-ink overflow-x-hidden">
      
      {/* 1. DARK PLUM HERO WITH LIVING ROOM PHOTO matching Figma Image 1 */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="text-xs text-velvet-muted mb-4 flex items-center gap-2">
          <Link to="/" className="hover:text-velvet-purple">Home</Link>
          <span>/</span>
          <span className="text-velvet-ink font-semibold">Story</span>
        </nav>

        <div className="relative bg-gradient-to-r from-velvet-plum via-[#381B46] to-velvet-plum text-white rounded-3xl p-8 sm:p-14 lg:p-20 shadow-pop overflow-hidden">
          {/* Subtle background image overlay */}
          <div className="absolute inset-0 opacity-15 bg-cover bg-center pointer-events-none" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=1400&auto=format&fit=crop&q=80)' }} />

          <div className="relative max-w-2xl space-y-5 text-left z-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/10 border border-white/20 text-[10px] font-bold uppercase tracking-widest text-velvet-golden">
              <Sparkles className="w-3.5 h-3.5" />
              <span>OUR FOUNDING PHILOSOPHY</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-display leading-[1.15] font-bold">
              Made for the Moments That <span className="font-accent italic text-velvet-golden">Truly Matter.</span>
            </h1>

            <p className="text-xs sm:text-sm text-white/80 leading-relaxed max-w-xl">
              At The Velvet Tails, we believe unconditional love deserves unconditional quality. We craft timeless accessories and whisper-soft essentials so you can celebrate life's purest bond with luxury that lasts.
            </p>

            <div className="flex flex-wrap gap-4 pt-3">
              <a
                href="#founder-note"
                className="px-8 py-3.5 rounded-xl bg-velvet-purple hover:bg-velvet-purple-dark text-white text-xs font-bold uppercase tracking-wider transition-all shadow-md"
              >
                Explore Story
              </a>
              <Link
                to="/shop"
                className="px-8 py-3.5 rounded-xl border border-white/40 text-white hover:bg-white/10 text-xs font-bold uppercase tracking-wider transition-colors"
              >
                Explore Collections
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FOUNDER'S NOTE SECTION matching Figma Image 1 */}
      <section id="founder-note" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl border border-velvet-line shadow-card p-8 sm:p-14 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Left Founder Photo */}
          <div className="lg:col-span-6 relative">
            <div className="aspect-4/3 w-full rounded-2xl bg-velvet-lavender overflow-hidden border border-velvet-line shadow-md">
              <img
                src="https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=800&auto=format&fit=crop&q=80"
                alt="Elena Vance, Founder with golden retriever"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -bottom-4 left-6 bg-white/95 backdrop-blur-md rounded-xl py-2 px-4 border border-velvet-line shadow-pop text-[11px] text-velvet-ink font-semibold">
              ✨ Devoted to companion well-being
            </div>
          </div>

          {/* Right Founder Note Copy */}
          <div className="lg:col-span-6 space-y-4">
            <span className="text-[10px] font-bold uppercase tracking-widest text-velvet-golden-dark">
              FOUNDER'S NOTE
            </span>
            <h2 className="text-2xl sm:text-4xl font-display text-velvet-ink font-bold leading-tight">
              Because Every Pet Deserves <span className="font-accent italic text-velvet-purple">Something Special</span>
            </h2>
            <p className="text-xs sm:text-sm text-velvet-muted leading-relaxed">
              In 2021, The Velvet Tails began with a simple yet heartfelt observation: our pets give us unconditional love, yet their everyday essentials are often mass-produced, chemically treated, or aesthetically disconnected from our homes.
            </p>
            <p className="text-xs sm:text-sm text-velvet-muted leading-relaxed">
              We spent eighteen months partnering with veterinary ergonomic specialists and heritage textile weavers to create sensory-soft velvet accessories, whisker-friendly ceramics, and orthopedic sleep sanctuaries that celebrate this sacred bond.
            </p>

            <div className="pt-4 border-t border-velvet-line flex items-center justify-between">
              <div>
                <span className="font-accent italic text-xl text-velvet-purple block">Elena Vance</span>
                <span className="text-[10px] uppercase font-bold tracking-wider text-velvet-muted">Founder &amp; Creative Director</span>
              </div>
              <span className="text-xs text-velvet-golden-dark font-serif italic">Est. 2021</span>
            </div>
          </div>

        </div>
      </section>

      {/* 3. WHAT WE BELIEVE (4 CARDS) matching Figma Image 1 */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-velvet-golden-dark">
            OUR PHILOSOPHY &amp; PROMISE
          </span>
          <h2 className="text-2xl sm:text-4xl font-display text-velvet-ink font-bold">
            What We <span className="font-accent italic text-velvet-purple">Believe</span>
          </h2>
          <p className="text-xs sm:text-sm text-velvet-muted leading-relaxed">
            Four commitments that guide every seam, stitch, and selection we craft for your family.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {beliefs.map((b, idx) => (
            <div
              key={idx}
              className="bg-white rounded-3xl p-6 sm:p-8 border border-velvet-line shadow-card space-y-3 hover:shadow-pop transition-all duration-300"
            >
              <div className="w-10 h-10 rounded-full bg-velvet-lavender text-velvet-purple flex items-center justify-center font-bold text-xs">
                0{idx + 1}
              </div>
              <h4 className="font-display font-bold text-base text-velvet-ink">
                {b.title}
              </h4>
              <p className="text-xs text-velvet-muted leading-relaxed">
                {b.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. OUR CORE VALUES (4 Alternating Rows matching Figma Image 1) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="text-center max-w-xl mx-auto mb-6 space-y-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-velvet-golden-dark">
            ATELIER HERITAGE
          </span>
          <h2 className="text-2xl sm:text-4xl font-display text-velvet-ink font-bold">
            Our Core <span className="font-accent italic text-velvet-purple">Values</span>
          </h2>
        </div>

        {coreValues.map((val, idx) => (
          <div
            key={idx}
            className={`grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 items-center ${
              !val.imageRight ? 'lg:flex-row-reverse' : ''
            }`}
          >
            {/* Text side */}
            <div className={`lg:col-span-6 space-y-4 ${val.imageRight ? '' : 'lg:order-2'}`}>
              <span className="text-xs font-bold text-velvet-purple tracking-widest uppercase">
                {val.num}
              </span>
              <h3 className="text-2xl sm:text-3xl font-display font-bold text-velvet-ink leading-tight">
                {val.title}
              </h3>
              <p className="text-xs sm:text-sm text-velvet-muted leading-relaxed">
                {val.desc}
              </p>
            </div>

            {/* Image side */}
            <div className={`lg:col-span-6 ${val.imageRight ? '' : 'lg:order-1'}`}>
              <div className="aspect-16/10 rounded-3xl overflow-hidden shadow-card border border-velvet-line">
                <img
                  src={val.image}
                  alt={val.title}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* 5. THOUGHTFULLY CHOSEN, DEVOTEDLY PRESERVED */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-velvet-cream via-white to-velvet-lavender/40 rounded-3xl border border-velvet-line p-8 sm:p-14 shadow-card grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          <div className="lg:col-span-6">
            <div className="aspect-4/3 rounded-2xl overflow-hidden shadow-pop border border-velvet-line">
              <img
                src="https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=800&auto=format&fit=crop&q=80"
                alt="Golden puppy sleeping comfortably"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <span className="text-[10px] font-bold uppercase tracking-widest text-velvet-golden-dark">
              THE VELVET TAILS GUARANTEE
            </span>
            <h2 className="text-2xl sm:text-4xl font-display text-velvet-ink font-bold leading-tight">
              Thoughtfully Chosen, <br />
              <span className="font-accent italic text-velvet-purple">Devotedly Preserved.</span>
            </h2>
            <p className="text-xs sm:text-sm text-velvet-muted leading-relaxed">
              Every detail is engineered with an uncompromising respect for pet physiology and household aesthetic integrity.
            </p>

            <div className="space-y-3 pt-1 text-xs">
              {[
                'Hand-inspected double-reinforced stitching that endures active daily play',
                'Certified non-toxic, pet-safe vegetable dyes free of harsh petrochemicals',
                'Whisper-quiet solid brass hardware that never jingles or alarms sensitive ears',
                'Eco-friendly archival keepsake unboxing with 100% recyclable components'
              ].map((bullet, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-velvet-purple shrink-0 mt-0.5" />
                  <span className="text-velvet-ink text-xs">{bullet}</span>
                </div>
              ))}
            </div>

            <div className="pt-2">
              <Link
                to="/shop?tag=bestseller"
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-velvet-purple hover:bg-velvet-purple-dark text-white text-xs font-bold uppercase tracking-wider transition-all shadow-md"
              >
                <span>Shop Bestsellers</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

        </div>
      </section>

      {/* 6. FULL WIDTH DARK PLUM BANNER matching Figma Image 1 */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-velvet-plum text-white rounded-3xl p-10 sm:p-16 text-center space-y-5 shadow-pop">
          <span className="text-[10px] font-bold uppercase tracking-widest text-velvet-golden block">
            OUR PURPOSE
          </span>
          <h2 className="text-3xl sm:text-5xl font-display font-bold leading-tight">
            Pets Are Family.
          </h2>
          <p className="text-xs sm:text-base text-white/80 max-w-lg mx-auto leading-relaxed">
            And every family deserves to be treated with unconditional devotion, dignity, and comfortable luxury.
          </p>
          <div className="pt-2">
            <Link
              to="/shop"
              className="inline-block px-8 py-3.5 rounded-xl bg-velvet-golden hover:bg-velvet-golden-dark text-velvet-plum text-xs font-bold uppercase tracking-wider transition-all shadow-md"
            >
              Join The Velvet Tails
            </Link>
          </div>
        </div>
      </section>

      {/* 7. WHY CHOOSE THE VELVET TAILS (4 Cards) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 py-6 px-6 bg-white rounded-3xl border border-velvet-line shadow-card">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-velvet-lavender text-velvet-purple flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-velvet-ink">Premium Quality</h4>
              <p className="text-[11px] text-velvet-muted">Artisanal non-toxic craft</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-velvet-lavender text-velvet-purple flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-velvet-ink">Pet-Friendly Safe</h4>
              <p className="text-[11px] text-velvet-muted">100% vet-vetted materials</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-velvet-lavender text-velvet-purple flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-velvet-ink">Express Delivery</h4>
              <p className="text-[11px] text-velvet-muted">Free above ₹{SHIPPING.freeThresholdRupees}</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-velvet-lavender text-velvet-purple flex items-center justify-center shrink-0">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-velvet-ink">{RETURN_DAYS}-Day Returns</h4>
              <p className="text-[11px] text-velvet-muted">Happiness guaranteed</p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. AS SEEN ON INSTAGRAM (5 Photos Grid) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center space-y-1">
          <span className="text-[10px] font-bold uppercase tracking-widest text-velvet-golden-dark">
            COMMUNITY &amp; STORIES
          </span>
          <h3 className="font-display text-2xl sm:text-3xl font-bold text-velvet-ink">
            As Seen on Pet Parents
          </h3>
          <p className="text-xs text-velvet-muted">
            Tag @TheVelvetTails to share your companion's joyful moments
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {instagramPhotos.map((url, idx) => (
            <div key={idx} className="aspect-square rounded-2xl overflow-hidden border border-velvet-line shadow-xs">
              <img src={url} alt="" className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
            </div>
          ))}
        </div>
      </section>

      {/* 9. "Everything They Love. Everything They Need." Card */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-velvet-lavender via-white to-velvet-cream rounded-3xl p-8 sm:p-12 border border-velvet-line shadow-card grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-3">
            <span className="text-[10px] font-bold uppercase tracking-widest text-velvet-golden-dark">
              CURATED COMPLETE LUXURY
            </span>
            <h3 className="text-2xl sm:text-4xl font-display font-bold text-velvet-ink leading-tight">
              Everything They Love. <br />
              <span className="font-accent italic text-velvet-purple">Everything They Need.</span>
            </h3>
            <p className="text-xs sm:text-sm text-velvet-muted leading-relaxed max-w-md">
              From morning outdoor walks to cozy evening deep sleep snoozes, elevate every chapter of your companion's life.
            </p>
            <div className="pt-2">
              <Link
                to="/shop"
                className="inline-block px-8 py-3.5 rounded-xl bg-velvet-purple text-white hover:bg-velvet-purple-dark text-xs font-bold uppercase tracking-wider transition-all shadow-md"
              >
                Shop All
              </Link>
            </div>
          </div>

          <div className="lg:col-span-4">
            <div className="aspect-4/3 rounded-2xl overflow-hidden shadow-pop border border-velvet-line">
              <img
                src="https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=500&auto=format&fit=crop&q=80"
                alt="Happy puppy"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 10. NEWSLETTER STRIP */}
      <NewsletterStrip />

    </div>
  );
}
