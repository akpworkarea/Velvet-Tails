// Read-only product page for the admin. Changes are made on the Edit screen.
import React, { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Pencil } from 'lucide-react';
import api from '@/services/api';
import useFetch from '@/hooks/useFetch';
import usePageTitle from '@/hooks/usePageTitle';
import { formatPrice } from '@/utils/formatters';
import { cn } from '@/utils/cn';
import { PageHeader, Card, Btn, Alert, StatusPill, Spinner } from './ui/kit';
import useLayout from './bulk-import/useLayout';
import ActionBar from './bulk-import/ActionBar';

const Block = ({ title, children }) => (
  <Card className="p-4 md:p-5 min-w-0">
    <h2 className="mb-2 font-display font-semibold text-lg text-velvet-plum">{title}</h2>
    {children}
  </Card>
);

const Facts = ({ rows }) => (
  <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[13px]">
    {rows.filter(([, v]) => v !== '' && v != null).map(([k, v]) => (
      <React.Fragment key={k}>
        <dt className="text-velvet-muted">{k}</dt>
        <dd className="m-0 font-semibold break-words">{v}</dd>
      </React.Fragment>
    ))}
  </dl>
);

export default function AdminProductView() {
  const { id } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const { mobile, desktop } = useLayout();
  const [shown, setShown] = useState(0);

  const { data, loading, error } = useFetch(async () => {
    const [{ data: one }, { data: v }] = await Promise.all([api.get(`/admin/products/${id}`), api.get(`/admin/products/${id}/variants`)]);
    return { product: one.product, variants: v.variants || [] };
  }, `view:${id}`);
  const p = data?.product;
  usePageTitle(`${p?.title || 'Product'} · Admin`);

  const back = (
    <Link to="/admin/products" className="mb-2 inline-flex min-h-[44px] items-center gap-2 text-[13px] font-bold text-velvet-purple hover:underline">
      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
      Back to products
    </Link>
  );
  if (loading && !p) return <Spinner />;
  if (!p) return <>{back}<Alert>{error || 'Product not found'}</Alert></>;

  const variants = data.variants;
  const images = p.images || [];
  const active = p.isActive !== false;
  const low = variants.filter((v) => v.isActive !== false && v.inventory > 0 && v.inventory <= 5).length;
  const out = variants.filter((v) => v.isActive !== false && v.inventory === 0).length;
  const notes = [
    !active && 'This product is hidden from the shop.',
    !images.length && 'This product has no photo.',
    p.inventory === 0 && 'Out of stock.',
    p.inventory > 0 && p.inventory <= 5 && `Low stock: ${p.inventory} left.`,
    out > 0 && p.inventory > 0 && `${out} variant${out === 1 ? ' is' : 's are'} out of stock.`,
    low > 0 && `${low} variant${low === 1 ? ' has' : 's have'} low stock.`,
  ].filter(Boolean);
  // variant prices come in rupees from this API; the product's own price is in paise
  const priceOf = (v) => formatPrice(v.price != null ? v.price * 100 : p.price);
  const variantName = (v) => [v.color?.name, v.size?.label].filter(Boolean).join(' / ') || 'Variant';

  const edit = () => navigate(`/admin/products/${id}/edit`);
  const buttons = (
    <>
      <Btn onClick={edit}>
        <Pencil className="w-4 h-4" aria-hidden="true" />
        Edit
      </Btn>
      {active ? (
        <a href={`/products/${p.slug || p._id}`} target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center gap-1.5 text-[13px] font-bold text-velvet-purple hover:underline">
          <ExternalLink className="w-4 h-4" aria-hidden="true" />
          View in shop
        </a>
      ) : (
        <span className="text-xs text-velvet-muted">Hidden products can’t be opened in the shop.</span>
      )}
    </>
  );

  return (
    <>
      {back}
      <PageHeader title={p.title} actions={!mobile && <div className="flex items-center gap-3">{buttons}</div>}>
        <span className="flex flex-wrap items-center gap-2">
          {p.productCode}
          <StatusPill tone={active ? 'good' : 'bad'}>{active ? 'Active' : 'Hidden'}</StatusPill>
          {p.isFeatured && <StatusPill>Featured</StatusPill>}
          {p.isBestseller && <StatusPill>Bestseller</StatusPill>}
        </span>
      </PageHeader>

      {state?.created && (
        <Alert tone="success" className="mb-3">
          Product created.{' '}
          {!variants.length && (
            <button type="button" className="min-h-[32px] font-extrabold underline" onClick={edit}>Add variants</button>
          )}
        </Alert>
      )}
      {notes.length > 0 && <Alert tone="warning" className="mb-3">{notes.join(' ')}</Alert>}

      <div className={cn('grid gap-4 items-start', !mobile && 'grid-cols-2', desktop && 'grid-cols-[minmax(0,2fr)_minmax(0,3fr)]')}>
        <Card className="p-3 min-w-0">
          {!images.length ? (
            <p className="p-8 text-center text-[13px] text-velvet-muted">No photos</p>
          ) : mobile ? (
            <div className="flex snap-x snap-mandatory gap-2 overflow-x-auto" aria-label="Photos, swipe to see more">
              {images.map((im, i) => <img key={im.publicId || im.url} src={im.url} alt={`${p.title}, photo ${i + 1}`} className="w-full shrink-0 snap-center aspect-square rounded-console object-cover" />)}
            </div>
          ) : (
            <>
              <img src={images[shown]?.url || images[0].url} alt={`${p.title}, photo ${shown + 1}`} className="w-full aspect-square rounded-console object-cover" />
              <div className="flex flex-wrap gap-2 mt-2">
                {images.map((im, i) => (
                  <button key={im.publicId || im.url} type="button" aria-label={`Show photo ${i + 1}`} aria-pressed={i === shown} onClick={() => setShown(i)} className={cn('w-14 h-14 overflow-hidden rounded-console border-2', i === shown ? 'border-velvet-purple' : 'border-transparent')}>
                    <img src={im.url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </>
          )}
        </Card>

        <Block title="Summary">
          <Facts
            rows={[
              ['Price', formatPrice(p.price)],
              ['MRP', p.originalPrice ? formatPrice(p.originalPrice) : ''],
              ['Stock', variants.length ? `${p.inventory} (total of variants)` : p.inventory],
              ['Animal', p.petType?.name],
              ['Category', p.category?.name],
              ['Subcategory', p.subcategory?.name],
              ['Brand line', p.brandLine],
              ['Material', p.material],
              ['Tags', (p.tags || []).join(', ')],
            ]}
          />
        </Block>
      </div>

      <div className="grid gap-4 mt-4">
        <Block title={`Variants (${variants.length})`}>
          {!variants.length ? (
            <p className="text-[13px] text-velvet-muted">No variants. This product sells from its own stock.</p>
          ) : desktop ? (
            <table className="w-full text-[13px]">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-velvet-muted">
                  {['Variant', 'SKU', 'Price', 'Stock', 'Status'].map((h) => <th key={h} scope="col" className="py-2 pr-3">{h}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-velvet-line">
                {variants.map((v) => (
                  <tr key={v.id}>
                    <td className="py-2 pr-3 font-semibold">{variantName(v)}</td>
                    <td className="py-2 pr-3 break-all text-velvet-muted">{v.sku}</td>
                    <td className="py-2 pr-3 tabular-nums">{priceOf(v)}</td>
                    <td className="py-2 pr-3 tabular-nums">{v.inventory}</td>
                    <td className="py-2">{v.isActive === false ? 'Hidden' : 'Active'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <ul className={cn('list-none m-0 p-0 grid gap-2', !mobile && 'grid-cols-2')}>
              {variants.map((v) => (
                <li key={v.id} className="min-w-0 rounded-console border border-velvet-line p-3 text-[13px]">
                  <strong className="block">{variantName(v)}</strong>
                  <span className="block break-all text-xs text-velvet-muted">{v.sku}</span>
                  <span className="block tabular-nums">{priceOf(v)} · Stock {v.inventory}{v.isActive === false ? ' · Hidden' : ''}</span>
                </li>
              ))}
            </ul>
          )}
        </Block>

        <Block title="Description">
          <div className="space-y-3 text-[13px] break-words whitespace-pre-line">
            {p.shortDescription && <p className="font-semibold">{p.shortDescription}</p>}
            <p>{p.description}</p>
            {(p.highlights || []).length > 0 && <p><strong>Highlights:</strong> {p.highlights.map((h) => h.label).join(', ')}</p>}
            {(p.sections || []).map((s) => (
              <div key={s.key || s.title}>
                <strong>{s.title}</strong>
                <p>{s.body}</p>
              </div>
            ))}
          </div>
        </Block>

        <Block title="Shipping">
          <Facts
            rows={[
              ['Package size', p.dimensions ? `${p.dimensions.length} × ${p.dimensions.breadth} × ${p.dimensions.height} cm` : ''],
              ['Weight', p.dimensions ? `${p.dimensions.weight} kg` : ''],
            ]}
          />
        </Block>
      </div>

      {mobile && <ActionBar>{buttons}</ActionBar>}
    </>
  );
}
