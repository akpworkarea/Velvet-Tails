// Centered story speech-bubble band; props: { eyebrow, heading, headingAccent, body, ctaLabel = 'Read our story', ctaTo = '/our-story' }.
import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Container from './Container';
import Bubble from '../ui/Bubble';
import SectionHeading from '../ui/SectionHeading';
import Button from '../ui/Button';

export default function StoryBubble({
  eyebrow,
  heading,
  headingAccent,
  body,
  ctaLabel = 'Read our story',
  ctaTo = '/our-story',
}) {
  if (!heading && !body) return null;

  return (
    <Container>
      <div className="max-w-[860px] mx-auto pb-4">
        <Bubble tail="left" bodyClassName="p-7 md:p-10 text-center space-y-5">
          <SectionHeading
            eyebrow={eyebrow}
            title={heading}
            accent={headingAccent}
            className="!mb-0"
          />
          {body && (
            <p className="text-sm md:text-base text-velvet-muted leading-relaxed max-w-2xl mx-auto">
              {body}
            </p>
          )}
          {ctaTo && (
            <div className="pt-1">
              <Link to={ctaTo} className="inline-block">
                <Button variant="primary" size="lg">
                  <span>{ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          )}
        </Bubble>
      </div>
    </Container>
  );
}
