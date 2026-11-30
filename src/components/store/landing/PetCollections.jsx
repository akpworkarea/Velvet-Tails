// Editorial curations section for Dogs/Cats landing page; props: { petName, cards = [] }.
import React from 'react';
import EditorialCards from '../sections/EditorialCards';

export default function PetCollections({ petName, cards = [] }) {
  if (!cards.length) return null;

  const items = cards.map((card) => ({
    ...card,
    to: card.to
      .replace(/pet=(dog|cat)\b/, (_, k) => `pet=${k}s`)
      .replace(/&dept=[^&]*/, ''),
  }));

  return (
    <EditorialCards
      eyebrow="TAILORED COLLECTIONS"
      title={`Explore Our ${petName.replace(/s$/, '')}`}
      accent="Collections"
      items={items}
    />
  );
}
