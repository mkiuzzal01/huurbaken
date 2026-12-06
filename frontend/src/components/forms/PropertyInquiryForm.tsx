'use client';

import { useMemo, useRef, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { FormCheckbox } from '@/components/forms/FormCheckbox';
import { FormInput } from '@/components/forms/FormInput';
import { FormSelect } from '@/components/forms/FormSelect';
import { FormTextarea } from '@/components/forms/FormTextarea';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { ApiError } from '@/services/api-client';
import { submitPropertyLead } from '@/services/leads.service';
import { OccupancyStatus, PropertyType } from '@/types/lead';

const PROPERTY_TYPES: PropertyType[] = [
  'APARTMENT',
  'SINGLE_FAMILY_HOME',
  'MULTI_FAMILY_BUILDING',
  'RESIDENTIAL_INVESTMENT',
];

const OCCUPANCY_STATUSES: OccupancyStatus[] = [
  'FULLY_RENTED',
  'PARTIALLY_RENTED',
  'VACANT',
];

interface InquiryFormValues {
  fullName: string;
  email: string;
  phone: string;
  propertyAddress: string;
  postalCode: string;
  city: string;
  propertyType: string;
  numberOfUnits: string;
  occupancyStatus: string;
  estimatedValue?: string;
  message?: string;
  privacyConsent: boolean;
}

export function PropertyInquiryForm() {
  const t = useTranslations('inquiryForm');
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const inFlightRef = useRef(false);

  const schema = useMemo(
    () =>
      z.object({
        fullName: z.string().trim().min(2, t('validation.fullNameMin')).max(120),
        email: z.string().trim().email(t('validation.emailInvalid')).max(255),
        phone: z.string().trim().min(6, t('validation.phoneMin')).max(30),
        propertyAddress: z
          .string()
          .trim()
          .min(3, t('validation.addressMin'))
          .max(200),
        postalCode: z
          .string()
          .trim()
          .min(3, t('validation.postalCodeMin'))
          .max(20),
        city: z.string().trim().min(2, t('validation.cityMin')).max(100),
        propertyType: z
          .string()
          .refine(
            (val): val is PropertyType =>
              PROPERTY_TYPES.includes(val as PropertyType),
            t('validation.propertyTypeRequired'),
          ),
        numberOfUnits: z
          .string()
          .refine((val) => {
            const parsed = Number(val);
            return Number.isInteger(parsed) && parsed >= 1 && parsed <= 5000;
          }, t('validation.unitsMin')),
        occupancyStatus: z
          .string()
          .refine(
            (val): val is OccupancyStatus =>
              OCCUPANCY_STATUSES.includes(val as OccupancyStatus),
            t('validation.occupancyRequired'),
          ),
        estimatedValue: z
          .string()
          .optional()
          .refine((val) => {
            if (!val || val.trim() === '') return true;
            const parsed = Number(val);
            return Number.isFinite(parsed) && parsed >= 0;
          }, t('validation.estimatedValueInvalid')),
        message: z.string().max(3000).optional(),
        privacyConsent: z
          .boolean()
          .refine((val) => val === true, t('validation.privacyRequired')),
      }),
    [t],
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<InquiryFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      propertyAddress: '',
      postalCode: '',
      city: '',
      propertyType: '',
      numberOfUnits: '1',
      occupancyStatus: '',
      estimatedValue: '',
      message: '',
      privacyConsent: false,
    },
  });

  const propertyTypeOptions = [
    { value: 'APARTMENT', label: t('propertyTypeOptions.APARTMENT') },
    {
      value: 'SINGLE_FAMILY_HOME',
      label: t('propertyTypeOptions.SINGLE_FAMILY_HOME'),
    },
    {
      value: 'MULTI_FAMILY_BUILDING',
      label: t('propertyTypeOptions.MULTI_FAMILY_BUILDING'),
    },
    {
      value: 'RESIDENTIAL_INVESTMENT',
      label: t('propertyTypeOptions.RESIDENTIAL_INVESTMENT'),
    },
  ];

  const occupancyOptions = [
    { value: 'FULLY_RENTED', label: t('occupancyOptions.FULLY_RENTED') },
    {
      value: 'PARTIALLY_RENTED',
      label: t('occupancyOptions.PARTIALLY_RENTED'),
    },
    { value: 'VACANT', label: t('occupancyOptions.VACANT') },
  ];

  const onSubmit = async (values: InquiryFormValues) => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setSubmitError('');

    try {
      const parsedEstimatedValue =
        values.estimatedValue && values.estimatedValue.trim() !== ''
          ? Math.round(Number(values.estimatedValue))
          : undefined;

      await submitPropertyLead({
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        propertyAddress: values.propertyAddress.trim(),
        postalCode: values.postalCode.trim(),
        city: values.city.trim(),
        propertyType: values.propertyType as PropertyType,
        numberOfUnits: parseInt(values.numberOfUnits, 10),
        occupancyStatus: values.occupancyStatus as OccupancyStatus,
        ...(parsedEstimatedValue !== undefined
          ? { estimatedValue: parsedEstimatedValue }
          : {}),
        ...(values.message?.trim() ? { message: values.message.trim() } : {}),
        privacyConsent: true,
      });

      setSubmitted(true);
      reset();
    } catch (error) {
      if (error instanceof ApiError) {
        setSubmitError(error.message);
      } else {
        setSubmitError(t('errorGeneric'));
      }
    } finally {
      inFlightRef.current = false;
    }
  };

  if (submitted) {
    return (
      <div
        role="status"
        className="rounded-lg border border-brand-green/30 bg-white p-8 text-center shadow-sm"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-green/10 text-brand-green">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="mt-4 font-heading text-2xl font-semibold text-brand-navy">
          {t('successTitle')}
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-brand-charcoal/85">
          {t('successDescription')}
        </p>
        <div className="mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={() => setSubmitted(false)}
          >
            {t('submitAnother')}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-6 rounded-lg border border-brand-border bg-white p-6 shadow-sm sm:p-8"
    >
      {submitError ? <ErrorMessage message={submitError} /> : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <FormInput
            label={t('fields.fullName')}
            placeholder={t('fields.fullNamePlaceholder')}
            required
            error={errors.fullName?.message}
            {...register('fullName')}
          />
        </div>

        <FormInput
          label={t('fields.email')}
          type="email"
          placeholder={t('fields.emailPlaceholder')}
          required
          error={errors.email?.message}
          {...register('email')}
        />

        <FormInput
          label={t('fields.phone')}
          type="tel"
          placeholder={t('fields.phonePlaceholder')}
          required
          error={errors.phone?.message}
          {...register('phone')}
        />

        <div className="sm:col-span-2">
          <FormInput
            label={t('fields.propertyAddress')}
            placeholder={t('fields.propertyAddressPlaceholder')}
            required
            error={errors.propertyAddress?.message}
            {...register('propertyAddress')}
          />
        </div>

        <FormInput
          label={t('fields.postalCode')}
          placeholder={t('fields.postalCodePlaceholder')}
          required
          error={errors.postalCode?.message}
          {...register('postalCode')}
        />

        <FormInput
          label={t('fields.city')}
          placeholder={t('fields.cityPlaceholder')}
          required
          error={errors.city?.message}
          {...register('city')}
        />

        <FormSelect
          label={t('fields.propertyType')}
          placeholder={t('fields.propertyTypePlaceholder')}
          options={propertyTypeOptions}
          required
          error={errors.propertyType?.message}
          {...register('propertyType')}
        />

        <FormInput
          label={t('fields.numberOfUnits')}
          type="number"
          min={1}
          max={5000}
          required
          error={errors.numberOfUnits?.message}
          {...register('numberOfUnits')}
        />

        <FormSelect
          label={t('fields.occupancyStatus')}
          placeholder={t('fields.occupancyStatusPlaceholder')}
          options={occupancyOptions}
          required
          error={errors.occupancyStatus?.message}
          {...register('occupancyStatus')}
        />

        <FormInput
          label={t('fields.estimatedValue')}
          type="number"
          min={0}
          placeholder={t('fields.estimatedValuePlaceholder')}
          error={errors.estimatedValue?.message}
          {...register('estimatedValue')}
        />

        <div className="sm:col-span-2">
          <FormTextarea
            label={t('fields.message')}
            placeholder={t('fields.messagePlaceholder')}
            error={errors.message?.message}
            {...register('message')}
          />
        </div>
      </div>

      <FormCheckbox
        error={errors.privacyConsent?.message}
        label={
          <span>
            {t('fields.privacyConsentPrefix')}
            <Link
              href="/privacy-policy"
              className="font-medium text-brand-navy underline underline-offset-4 hover:text-brand-green"
            >
              {t('fields.privacyConsentLink')}
            </Link>
            {t('fields.privacyConsentSuffix')}
          </span>
        }
        {...register('privacyConsent')}
      />

      <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={isSubmitting}>
        {isSubmitting ? <LoadingSpinner label={t('submitting')} /> : t('submit')}
      </Button>
    </form>
  );
}
