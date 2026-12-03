// Purple ticket-style guarantee banner for Our Story page; props: { bullets = [], image }.
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import Container from '../sections/Container';
import ImageFrame from '../ui/ImageFrame';
import Button from '../ui/Button';

export default function GuaranteeBanner({ bullets = [], image }) {
  return (
    <Container>
      <div className="bg-velvet-purple text-white border-3 border-velvet-plum rounded-card shadow-sticker-lg overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-center space-y-5">
            <span className="inline-block self-start text-xs md:text-[13px] font-body font-extrabold uppercase tracking-[0.14em] text-velvet-golden">
              THE VELVET TAILS GUARANTEE
            </span>

            <h2 className="font-display font-semibold text-white text-[28px] sm:text-[36px] lg:text-[40px] leading-[1.12]">
              Thoughtfully Chosen,{' '}
              <span className="inline-block mt-1.5 bg-velvet-golden text-velvet-plum px-3 py-0.5 rounded-2xl border-2 border-velvet-plum -rotate-2">
                Devotedly Preserved.
              </span>
            </h2>

            <p className="text-sm md:text-base text-white/90 leading-relaxed max-w-xl">
              Every detail is engineered with an uncompromising respect for pet physiology and household aesthetic integrity.
            </p>

            {bullets.length > 0 && (
              <ul className="space-y-3 pt-1">
                {bullets.map((bullet, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="w-[26px] h-[26px] rounded-full bg-velvet-golden border-2 border-velvet-plum text-velvet-plum flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3.5 h-3.5" strokeWidth={3} />
                    </span>
                    <span className="text-sm font-bold text-white leading-snug">
                      {bullet}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <div className="pt-1">
              <Link to="/shop?tag=bestseller" className="inline-block">
                <Button variant="gold" size="lg">
                  <span>Shop Bestsellers</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 bg-velvet-plum/35 flex items-center justify-center border-t-3 lg:border-t-0 lg:border-l-3 border-dashed border-velvet-golden">
            <ImageFrame
              src={image}
              alt="Golden puppy sleeping comfortably"
              aspect="4/3"
              radius="md"
              outlined
              className="w-full max-w-[360px] border-velvet-golden shadow-sticker-sm"
            />
          </div>
        </div>
      </div>
    </Container>
  );
}
