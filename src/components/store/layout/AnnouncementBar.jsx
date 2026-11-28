// Announcement bar from GET /api/content/banners?placement=announcement; props: none.
import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import useFetch from '@/hooks/useFetch';
import { getBanners } from '@/services/catalogApi';
import { isExternal } from '@/hooks/useMenu';
import { recipes } from '@/theme/recipes';
import { cn } from '@/utils/cn';

export default function AnnouncementBar() {
  const { data } = useFetch(() => getBanners('announcement'), 'announcement');
  const banners = data?.banners || [];
  if (!banners.length) return null;
  const b = banners[0];

  const text = (
    <span className="inline-flex items-center gap-2 font-bold">
      <Sparkles className="w-3.5 h-3.5 text-velvet-golden shrink-0" aria-hidden="true" />
      <span>
        {b.title}
        {b.subtitle ? <span className="hidden sm:inline text-velvet-golden"> · {b.subtitle}</span> : null}
      </span>
    </span>
  );

  return (
    <aside
      aria-label="Announcement"
      className="bg-velvet-plum text-velvet-lavender py-2.5 px-4 text-center text-[13px] md:text-sm font-body tracking-wider uppercase flex items-center justify-center gap-2 select-none"
    >
      {b.ctaUrl ? (
        isExternal(b.ctaUrl) ? (
          <a
            href={b.ctaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn('hover:text-velvet-golden transition-colors rounded', recipes.focusRing)}
          >
            {text}
          </a>
        ) : (
          <Link
            to={b.ctaUrl}
            className={cn('hover:text-velvet-golden transition-colors rounded', recipes.focusRing)}
          >
            {text}
          </Link>
        )
      ) : (
        text
      )}
    </aside>
  );
}
