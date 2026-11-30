// Purple ticket-style editorial lifestyle banner for Dogs/Cats landing page; props: { species, petName, pet }.
import React from 'react';
import { ArrowRight } from 'lucide-react';
import Container from '../sections/Container';
import ImageFrame from '../ui/ImageFrame';
import Button from '../ui/Button';

export default function PetLifestyleBanner({ species, petName, pet }) {
  const isDog = species === 'dog';

  return (
    <Container>
      <div className="bg-velvet-purple text-white border-3 border-velvet-plum rounded-card shadow-sticker-lg overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-center space-y-4">
            <span className="inline-block self-start text-xs md:text-[13px] font-body font-extrabold uppercase tracking-[0.14em] text-velvet-golden">
              {isDog ? 'OUTDOOR CANINE ADVENTURES' : 'THE PURR-FECT FIT'}
            </span>
            <h2 className="font-display font-semibold text-white text-[28px] sm:text-[36px] lg:text-[40px] leading-[1.12]">
              {isDog ? (
                <>
                  Engineered for Joyful Walks &amp;{' '}
                  <span className="inline-block bg-velvet-golden text-velvet-plum px-3 py-0.5 rounded-2xl border-2 border-velvet-plum -rotate-1">
                    Deep Naps
                  </span>
                </>
              ) : (
                <>
                  Whisker-Friendly Comfort &amp;{' '}
                  <span className="inline-block bg-velvet-golden text-velvet-plum px-3 py-0.5 rounded-2xl border-2 border-velvet-plum -rotate-1">
                    Royal Ease
                  </span>
                </>
              )}
            </h2>
            <p className="text-sm md:text-base text-white/90 leading-relaxed max-w-xl">
              {isDog
                ? 'Crafted with shock-absorbing non-chafing Italian velvet and anti-rust solid brass hardware that withstands the most enthusiastic trail zoomies.'
                : 'Zero-pressure breakaway clasps and wide shallow dining dishes designed specifically to protect sensitive feline sensory organs.'}
            </p>
            <div className="pt-1">
              <a href="#catalog" className="inline-block">
                <Button variant="gold" size="lg">
                  <span>Shop The Collection</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 bg-velvet-plum/35 flex items-center justify-center border-t-3 lg:border-t-0 lg:border-l-3 border-dashed border-velvet-golden">
            <ImageFrame
              src={pet?.image?.url}
              alt={petName}
              aspect="16/10"
              radius="md"
              outlined
              className="w-full max-w-[440px] border-velvet-golden shadow-sticker-sm"
            />
          </div>
        </div>
      </div>
    </Container>
  );
}
