// Store tax configuration page using Plum Console FormSections, ToggleRows, TaxExplainer, and Alert; props: none.
import { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchTaxConfig, updateTaxConfig, clearError } from '@/features/taxSlice.js';
import { PageHeader, Btn, Alert, Spinner, StickyActionBar } from './ui/kit';
import TaxDetailsCard from './rules/TaxDetailsCard';
import TaxSettingsCard from './rules/TaxSettingsCard';
import TaxExplainer from './rules/TaxExplainer';

export default function TaxConfig() {
  const dispatch = useDispatch();
  const { config, isLoading, error } = useSelector((state) => state.tax);

  const [formData, setFormData] = useState({
    name: '',
    rate: '',
    inclusive: false,
    isActive: true,
    description: '',
  });

  const [successMessage, setSuccessMessage] = useState('');
  const timerRef = useRef(null);

  useEffect(() => {
    dispatch(fetchTaxConfig());
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [dispatch]);

  useEffect(() => {
    if (config) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFormData({
        name: config.name || '',
        rate: config.rate || '',
        inclusive: config.inclusive ?? false,
        isActive: config.isActive ?? true,
        description: config.description || '',
      });
    }
  }, [config]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMessage('');

    const taxData = {
      name: formData.name,
      rate: parseFloat(formData.rate),
      inclusive: formData.inclusive,
      isActive: formData.isActive,
    };

    if (formData.description) {
      taxData.description = formData.description;
    }

    try {
      await dispatch(updateTaxConfig(taxData)).unwrap();
      setSuccessMessage('Tax configuration updated successfully!');
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      console.error('Failed to update tax config:', err);
    }
  };

  if (isLoading && !config) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3">
        <Spinner className="!py-0" />
        <p className="text-xs font-semibold text-velvet-muted">Loading tax configuration...</p>
      </div>
    );
  }

  const saveLabel = isLoading ? 'Saving...' : 'Save Configuration';

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-[880px] pb-24 lg:pb-6 scroll-pb-28">
      <PageHeader
        title="Tax"
        accent="Configuration"
        actions={
          <Btn type="submit" busy={isLoading}>
            {saveLabel}
          </Btn>
        }
      />

      {error && (
        <Alert tone="error" onClose={() => dispatch(clearError())}>
          {error}
        </Alert>
      )}

      {successMessage && <Alert tone="success">{successMessage}</Alert>}

      <TaxDetailsCard formData={formData} onChange={handleChange} />
      <TaxSettingsCard formData={formData} onChange={handleChange} />
      <TaxExplainer />

      <StickyActionBar
        floating
        className="lg:hidden"
        actions={
          <Btn type="submit" busy={isLoading}>
            {saveLabel}
          </Btn>
        }
      />
    </form>
  );
}
