'use client';

import { useMemo, useRef, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { ErrorMessage } from '@/components/common/ErrorMessage';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { FormInput } from '@/components/forms/FormInput';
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
      await submitContactMessage({
        name: values.name.trim(),
        email: values.email.trim(),
        subject: values.subject.trim(),
        message: values.message.trim(),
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
        className="rounded-lg border border-brand-green/30 bg-white p-8 text-center"
      >
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-brand-green/10 text-brand-green">
          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
        </div>
        <h3 className="mt-4 font-heading text-xl font-semibold text-brand-navy">
          {t('successTitle')}
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-brand-charcoal/85">
          {t('successDescription')}
        </p>
        <div className="mt-5">
          <Button
            type="button"
            variant="outline"
            onClick={() => setSubmitted(false)}
          >
            {t('sendAnother')}
          </Button>
        </div>
      </div>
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
