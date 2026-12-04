// Announcement bar from GET /api/content/banners?placement=announcement; props: none.
import React from 'react';
import { Link } from 'react-router-dom';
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
    <span>
      {b.title}
      {b.subtitle ? (
        <span className="hidden sm:inline text-white/80 font-semibold"> · {b.subtitle}</span>
      ) : null}
    </span>
  );

  return (
    <aside
      aria-label="Announcement"
      className="bg-velvet-plum text-white py-[9px] px-4 text-center text-[11px] sm:text-xs font-body font-bold tracking-[0.1em] uppercase flex items-center justify-center select-none"
    >
      {b.ctaUrl ? (
        isExternal(b.ctaUrl) ? (
          <a
            href={b.ctaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={cn('hover:underline underline-offset-4 rounded', recipes.focusRing)}
          >
            {text}
          </a>
        ) : (
          <Link
            to={b.ctaUrl}
            className={cn('hover:underline underline-offset-4 rounded', recipes.focusRing)}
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
