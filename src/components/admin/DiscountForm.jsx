// Create / edit discount code form using Plum Console FormSections, ToggleRow, and floating StickyActionBar; props: none.
import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import {
  createDiscount,
  updateDiscount,
  fetchDiscountById,
  clearCurrentDiscount,
  clearError,
} from '@/features/discountsSlice.js';
import { PageHeader, Btn, Alert, StickyActionBar } from './ui/kit';
import BasicInfoSection from './rules/BasicInfoSection';
import ValueSection from './rules/ValueSection';
import ValiditySection from './rules/ValiditySection';
import UsageLimitsSection from './rules/UsageLimitsSection';
import ConstraintsSection from './rules/ConstraintsSection';

export default function DiscountForm() {
  const { id } = useParams();
  const isEditMode = Boolean(id);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentDiscount, isLoading, error } = useSelector((state) => state.discounts);

  const [formData, setFormData] = useState({
    code: '',
    type: 'percentage',
    value: '',
    active: true,
    startsAt: '',
    endsAt: '',
    usageLimit: '',
    description: '',
    minOrderValue: '',
    maxDiscountAmount: '',
    firstTimeOnly: false,
  });

  useEffect(() => {
    if (isEditMode) {
      dispatch(fetchDiscountById(id));
    }
    return () => {
      dispatch(clearCurrentDiscount());
    };
  }, [dispatch, id, isEditMode]);

  useEffect(() => {
    if (isEditMode && currentDiscount) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormData({
        code: currentDiscount.code || '',
        type: currentDiscount.type || 'percentage',
        value:
          currentDiscount.type === 'fixed'
            ? (currentDiscount.value / 100).toFixed(2)
            : currentDiscount.value || '',
        active: currentDiscount.active ?? true,
        startsAt: currentDiscount.startsAt
          ? new Date(currentDiscount.startsAt).toISOString().slice(0, 16)
          : '',
        endsAt: currentDiscount.endsAt
          ? new Date(currentDiscount.endsAt).toISOString().slice(0, 16)
          : '',
        usageLimit: currentDiscount.usageLimit || '',
        description: currentDiscount.description || '',
        minOrderValue: currentDiscount.minOrderValue
          ? (currentDiscount.minOrderValue / 100).toFixed(2)
          : '',
        maxDiscountAmount: currentDiscount.maxDiscountAmount
          ? (currentDiscount.maxDiscountAmount / 100).toFixed(2)
          : '',
        firstTimeOnly: currentDiscount.firstTimeOnly ?? false,
      });
    }
  }, [currentDiscount, isEditMode]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const discountData = {
      code: formData.code.toUpperCase(),
      type: formData.type,
      value:
        formData.type === 'fixed'
          ? parseFloat(formData.value).toFixed(2)
          : parseFloat(formData.value),
      active: formData.active,
    };

    if (formData.startsAt) discountData.startsAt = new Date(formData.startsAt).toISOString();
    if (formData.endsAt) discountData.endsAt = new Date(formData.endsAt).toISOString();
    if (formData.usageLimit) discountData.usageLimit = parseInt(formData.usageLimit, 10);
    if (formData.description) discountData.description = formData.description;
    if (formData.minOrderValue) discountData.minOrderValue = parseFloat(formData.minOrderValue);
    if (formData.maxDiscountAmount) {
      discountData.maxDiscountAmount = parseFloat(formData.maxDiscountAmount);
    }
    discountData.firstTimeOnly = formData.firstTimeOnly;

    try {
      if (isEditMode) {
        await dispatch(updateDiscount({ id, updates: discountData })).unwrap();
      } else {
        await dispatch(createDiscount(discountData)).unwrap();
      }
      navigate('/admin/discounts');
    } catch (err) {
      console.error('Failed to save discount:', err);
    }
  };

  const submitLabel = isLoading
    ? 'Saving...'
    : isEditMode
      ? 'Update Discount'
      : 'Create Discount';

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-[880px] pb-24 lg:pb-6 scroll-pb-28">
      <div>
        <Link
          to="/admin/discounts"
          className="inline-flex items-center gap-1.5 min-h-console-touch md:min-h-0 py-1 text-xs font-extrabold text-velvet-muted hover:text-velvet-purple rounded transition-colors duration-fast focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-velvet-purple/20 mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          Back to Discounts
        </Link>

        <PageHeader
          title={isEditMode ? 'Edit' : 'New'}
          accent="discount"
          actions={
            <>
              <Btn variant="ghost" onClick={() => navigate('/admin/discounts')}>
                Cancel
              </Btn>
              <Btn type="submit" busy={isLoading}>
                {submitLabel}
              </Btn>
            </>
          }
        />
      </div>

      {error && (
        <Alert tone="error" onClose={() => dispatch(clearError())}>
          {error}
        </Alert>
      )}

      <BasicInfoSection formData={formData} onChange={handleChange} />
      <ValueSection formData={formData} onChange={handleChange} />
      <ValiditySection formData={formData} onChange={handleChange} />
      <UsageLimitsSection formData={formData} onChange={handleChange} />
      <ConstraintsSection formData={formData} onChange={handleChange} />

      <StickyActionBar
        floating
        actions={
          <>
            <Btn variant="outline" onClick={() => navigate('/admin/discounts')}>
              Cancel
            </Btn>
            <Btn type="submit" busy={isLoading}>
              {submitLabel}
            </Btn>
          </>
        }
      />
    </form>
  );
}
