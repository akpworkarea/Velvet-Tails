// Static admin navigation group and item definitions including live counter badge keys; exports: ADMIN_NAV_GROUPS.
import {
  LayoutDashboard,
  Package,
  RotateCcw,
  Banknote,
  Boxes,
  FolderTree,
  Layers,
  Image as ImageIcon,
  Percent,
  Receipt,
  Settings,
  Star,
  Mail,
  Bell,
  ShoppingBag,
  FileUp,
} from 'lucide-react';

export const ADMIN_NAV_GROUPS = [
  {
    title: 'Overview',
    items: [{ to: '/admin', label: 'Dashboard', Icon: LayoutDashboard, end: true }],
  },
  {
    title: 'Sales',
    items: [
      { to: '/admin/orders', label: 'Orders', Icon: Package, badge: 'orders' },
      { to: '/admin/refunds', label: 'Refunds', Icon: Banknote, badge: 'refunds' },
      { to: '/admin/returns', label: 'Returns', Icon: RotateCcw, badge: 'returns' },
      { to: '/admin/discounts', label: 'Discounts', Icon: Percent },
    ],
  },
  {
    title: 'Catalog',
    items: [
      { to: '/admin/products', label: 'Products', Icon: ShoppingBag, except: '/admin/products/bulk-import' },
      { to: '/admin/products/bulk-import', label: 'Bulk import', Icon: FileUp },
      { to: '/admin/inventory', label: 'Inventory', Icon: Boxes },
      { to: '/admin/catalog', label: 'Animals & categories', Icon: FolderTree },
      { to: '/admin/collections', label: 'Collections', Icon: Layers },
    ],
  },
  {
    title: 'Storefront',
    items: [
      { to: '/admin/banners', label: 'Banners', Icon: ImageIcon },
      { to: '/admin/reviews', label: 'Reviews', Icon: Star, badge: 'reviews' },
      { to: '/admin/contact', label: 'Contact inbox', Icon: Mail, badge: 'contact' },
      { to: '/admin/waitlist', label: 'Waitlist', Icon: Bell },
      { to: '/admin/newsletter', label: 'Newsletter', Icon: Mail },
    ],
  },
  {
    title: 'Configuration',
    items: [
      { to: '/admin/tax', label: 'Tax', Icon: Receipt },
      { to: '/admin/settings', label: 'Store settings', Icon: Settings },
    ],
  },
];

export default ADMIN_NAV_GROUPS;
