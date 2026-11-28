// Mega-menu data (guide §5 phase 2): catalog tree + "show in menu" collections + menu promo banner
import useFetch from './useFetch';
import { getMenu, getCollections, getBanners } from '@/services/catalogApi';

export default function useMenu() {
  const { data, loading } = useFetch(
    async () => {
      const [menu, cols, promo] = await Promise.allSettled([getMenu(), getCollections({ menu: true }), getBanners('menu_promo')]);
      return {
        petTypes: menu.status === 'fulfilled' ? menu.value.petTypes || [] : [],
        collections: cols.status === 'fulfilled' ? cols.value.collections || [] : [],
        promo: promo.status === 'fulfilled' ? promo.value.banners?.[0] || null : null,
      };
    },
    'menu'
  );
  return { petTypes: data?.petTypes || [], collections: data?.collections || [], promo: data?.promo || null, loading };
}

/** Banner CTA: site paths use the router, https:// links use <a> */
export const isExternal = (url = '') => /^https?:\/\//i.test(url);
