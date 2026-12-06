'use client';

import { useMemo, useRef, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { FormInput } from '@/components/forms/FormInput';
import { FormSuccessCard } from '@/components/forms/FormSuccessCard';
import { FormTextarea } from '@/components/forms/FormTextarea';
import { Button } from '@/components/ui/button';
import { ApiError } from '@/services/api-client';
import { submitContactMessage } from '@/services/leads.service';

interface ContactFormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export function ContactForm() {
  const t = useTranslations('contact.form');
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const inFlightRef = useRef(false);

  const schema = useMemo(
    () =>
      z.object({
        name: z.string().trim().min(2, t('validation.nameMin')).max(120),
        email: z.string().trim().email(t('validation.emailInvalid')).max(255),
        subject: z.string().trim().min(3, t('validation.subjectMin')).max(200),
        message: z.string().trim().min(10, t('validation.messageMin')).max(3000),
      }),
    [t],
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      email: '',
      subject: '',
      message: '',
    },
  });

  const onSubmit = async (values: ContactFormValues) => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setSubmitError('');

    try {
      await submitContactMessage(values);
      setSubmitted(true);
      reset();
    } catch (error) {
      setSubmitError(
        error instanceof ApiError && error.message
          ? error.message
          : t('errorGeneric'),
      );
    } finally {
      inFlightRef.current = false;
    }
  };

  if (submitted) {
    return (
      <FormSuccessCard
        title={t('successTitle')}
        description={t('successDescription')}
        resetLabel={t('sendAnother')}
        onReset={() => setSubmitted(false)}
      />
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      {submitError ? <ErrorMessage message={submitError} /> : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <FormInput
          label={t('name')}
          placeholder={t('namePlaceholder')}
          required
          error={errors.name?.message}
          {...register('name')}
        />
        <FormInput
          label={t('email')}
          type="email"
          placeholder={t('emailPlaceholder')}
          required
          error={errors.email?.message}
          {...register('email')}
        />
      </div>

      <FormInput
        label={t('subject')}
        placeholder={t('subjectPlaceholder')}
        required
        error={errors.subject?.message}
        {...register('subject')}
      />

      <FormTextarea
        label={t('message')}
        placeholder={t('messagePlaceholder')}
        required
        error={errors.message?.message}
        {...register('message')}
      />

      <Button type="submit" size="lg" disabled={isSubmitting}>
        {isSubmitting ? <LoadingSpinner label={t('submitting')} /> : t('submit')}
      </Button>
    </form>
  );
}
