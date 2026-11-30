// Closing plum CTA band for Dogs/Cats landing page with gold shadow and gold-outlined image; props: { species, petName, pet }.
import React from 'react';
import Container from '../sections/Container';
import ImageFrame from '../ui/ImageFrame';
import Button from '../ui/Button';

export default function PetCtaBand({ species, petName, pet }) {
  const isDog = species === 'dog';

  return (
    <Container>
      <div className="bg-velvet-plum text-white border-3 border-velvet-plum rounded-[36px] shadow-[8px_8px_0_theme(colors.velvet-golden)] overflow-hidden p-7 sm:p-10 lg:p-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4 text-center lg:text-left">
            <span className="inline-block text-xs md:text-[13px] font-body font-extrabold uppercase tracking-[0.14em] text-velvet-golden">
              ROYAL COMFORT
            </span>
            <h2 className="font-display font-semibold text-white text-[28px] sm:text-[36px] lg:text-[42px] leading-[1.12]">
              {isDog
                ? 'More Adventures. More Comfort. More Tail Wags.'
                : 'Quiet Comfort. Pure Love. Everything your Cat Adores.'}
            </h2>
            <p className="text-sm md:text-base text-velvet-lavender/90 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              {isDog
                ? 'Join over 50,000+ happy Indian dog parents who switched to certified non-toxic tactile gear.'
                : 'Hand-tailored textures crafted with love, warmth, and vet-certified feline safety.'}
            </p>
            <div className="pt-1">
              <a href="#catalog" className="inline-block">
                <Button variant="gold" size="lg">
                  Shop For Your {isDog ? 'Dog' : 'Cat'}
                </Button>
              </a>
            </div>
          </div>

          <div className="lg:col-span-4 flex justify-center lg:justify-end">
            <div className="w-full max-w-[224px]">
              <ImageFrame
                src={pet?.image?.url}
                alt={`${petName} companion`}
                aspect="5/4"
                radius="md"
                outlined
                className="w-full border-velvet-golden shadow-sticker-sm"
              />
            </div>
          </div>
        </div>
      </div>
    </Container>
  );
}
