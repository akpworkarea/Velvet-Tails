// Closing plum CTA band for Dogs/Cats landing page delegating to shared sections/CtaBand; props: { species, petName, pet }.
import React from 'react';
import CtaBand from '../sections/CtaBand';

export { CtaBand };

export default function PetCtaBand({ species, petName, pet }) {
  const isDog = species === 'dog';

  return (
    <CtaBand
      eyebrow="ROYAL COMFORT"
      title={
        isDog
          ? 'More Adventures. More Comfort. More Tail Wags.'
          : 'Quiet Comfort. Pure Love. Everything your Cat Adores.'
      }
      body={
        isDog
          ? 'Join over 50,000+ happy Indian dog parents who switched to certified non-toxic tactile gear.'
          : 'Hand-tailored textures crafted with love, warmth, and vet-certified feline safety.'
      }
      primaryCta={{ label: `Shop For Your ${isDog ? 'Dog' : 'Cat'}`, href: '#catalog' }}
      image={pet?.image?.url}
      imageAlt={`${petName} companion`}
      showImage
    />
  );
}
