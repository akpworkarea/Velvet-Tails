// Four belief tiles for Our Story delegating to shared FeatureTiles; props: { items = [] }.
import React from 'react';
import FeatureTiles from '../sections/FeatureTiles';

export default function BeliefTiles({ items = [] }) {
  return (
    <FeatureTiles
      eyebrow="OUR PHILOSOPHY & PROMISE"
      title="What We"
      accent="Believe"
      subtitle="Four commitments that guide every seam, stitch, and selection we craft for your family."
      items={items}
    />
  );
}
