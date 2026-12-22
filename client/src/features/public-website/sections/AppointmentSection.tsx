import { useEffect, useId, useState, type ReactNode } from 'react';
import { useForm, type Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { publicAppointmentCreateSchema, type PublicAppointmentCreate } from '@dental/shared';
import { submitPublicAppointment, type PublicServiceItem } from '@/api/public';
import { getClinicTodayIso } from '@/lib/clinic-hours';
import { ToothMark } from '../ToothMark';

interface AppointmentSectionProps {
  services: PublicServiceItem[];
  settings: {
    heading: string;
    description: string;
    successMessage: string;
  };
  layoutVariant?: string;
  preselectedServiceId?: string | null;
}

const TIME_SLOTS = ['Morning', 'Afternoon', 'Evening'];

const STEPS = [
  {
    title: 'Send your request',
    detail: 'Share a preferred date, time of day, and the reason for your visit.',
  },
  { title: 'We call you back', detail: 'The clinic checks the schedule and confirms by phone.' },
  { title: 'Come in', detail: 'Visit the clinic at your confirmed time.' },
];

const schemaResolver = zodResolver(publicAppointmentCreateSchema);

/** Untouched inputs hold '', which the schema rejects for optional fields, so drop blanks first. */
const appointmentResolver: Resolver<PublicAppointmentCreate> = (values, context, options) => {
  const filled = Object.fromEntries(
    Object.entries(values)
      .map(([key, value]) => [key, typeof value === 'string' ? value.trim() : value])
      .filter(([, value]) => value !== ''),
  ) as PublicAppointmentCreate;
  return schemaResolver(filled, context, options);
};

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string | false;
  children: (props: {
    id: string;
    className: string;
    'aria-invalid': boolean;
    'aria-describedby'?: string;
  }) => ReactNode;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      {children({
        id,
        className: 'form-control',
        'aria-invalid': Boolean(error),
        'aria-describedby': error ? `${id}-error` : undefined,
      })}
      {error && (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}

export function AppointmentSection({
  services,
  settings,
  preselectedServiceId,
}: AppointmentSectionProps) {
  const [submittedData, setSubmittedData] = useState<{ id: string; message: string } | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<PublicAppointmentCreate>({
    resolver: appointmentResolver,
    defaultValues: {
      patientName: '',
      phone: '',
      email: '',
      requestedServiceId: preselectedServiceId || '',
      preferredDate: '',
      preferredTime: TIME_SLOTS[0],
      message: '',
    },
  });

  useEffect(() => {
    if (preselectedServiceId) {
      setValue('requestedServiceId', preselectedServiceId);
    }
  }, [preselectedServiceId, services, setValue]);

  async function onSubmit(data: PublicAppointmentCreate) {
    setApiError(null);
    try {
      setSubmittedData(await submitPublicAppointment(data));
      reset();
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Failed to submit appointment request');
    }
  }

  return (
    <section id="appointment">
      <div className="wrap band booking">
        <div>
          <p className="eyebrow">Book a visit</p>
          <h2>{settings.heading}</h2>
          <p className="lead mt-5">{settings.description}</p>
          <ol className="steps">
            {STEPS.map((step) => (
              <li key={step.title}>
                <span>
                  <strong>{step.title}</strong>
                  {step.detail}
                </span>
              </li>
            ))}
          </ol>
        </div>

        <div className="sheet on-field">
          {submittedData ? (
            <div role="status" className="space-y-5 py-6">
              <ToothMark className="success-pop" />
              <h3>Request Received Successfully</h3>
              <p className="max-w-md text-lg">{settings.successMessage}</p>
              <p className="text-base">
                Reference ID:{' '}
                <strong className="break-all text-[var(--color-text)]">{submittedData.id}</strong>
              </p>
              <button type="button" onClick={() => setSubmittedData(null)} className="btn">
                Submit another request
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
              <div>
                <h3>Request Consultation</h3>
                <p className="mt-2">Only your name and phone number are required.</p>
              </div>

              {apiError && (
                <div
                  role="alert"
                  className="rounded-2xl border border-red-200 bg-red-50 p-3 font-semibold text-red-800"
                >
                  {apiError}
                </div>
              )}

              <div className="grid gap-5 sm:grid-cols-2">
                <Field
                  label="Full name *"
                  error={errors.patientName && 'Please enter your full name.'}
                >
                  {(field) => (
                    <input
                      {...field}
                      type="text"
                      autoComplete="name"
                      {...register('patientName')}
                    />
                  )}
                </Field>
                <Field
                  label="Phone number *"
                  error={errors.phone && 'Please enter a valid phone number.'}
                >
                  {(field) => (
                    <input
                      {...field}
                      type="tel"
                      autoComplete="tel"
                      placeholder="+91"
                      {...register('phone')}
                    />
                  )}
                </Field>
                <Field
                  label="Email (optional)"
                  error={errors.email && 'Please check this email address.'}
                >
                  {(field) => (
                    <input {...field} type="email" autoComplete="email" {...register('email')} />
                  )}
                </Field>
                <Field label="Treatment">
                  {(field) => (
                    <select {...field} {...register('requestedServiceId')}>
                      <option value="">General check-up</option>
                      {services.map((service) => (
                        <option key={service.id} value={service.id}>
                          {service.name} ({service.category})
                        </option>
                      ))}
                    </select>
                  )}
                </Field>
                <Field
                  label="Preferred date (optional)"
                  error={errors.preferredDate && 'Please choose a valid date.'}
                >
                  {(field) => (
                    <input
                      {...field}
                      type="date"
                      min={getClinicTodayIso()}
                      {...register('preferredDate')}
                    />
                  )}
                </Field>
                <fieldset>
                  <legend className="field-label">Time of day</legend>
                  <div className="slots">
                    {TIME_SLOTS.map((slot) => (
                      <label key={slot}>
                        <input
                          type="radio"
                          value={slot}
                          className="sr-only"
                          {...register('preferredTime')}
                        />
                        {slot}
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>

              <Field
                label="Anything we should know? (optional)"
                error={errors.message && 'Please keep this under 1,000 characters.'}
              >
                {(field) => <textarea {...field} rows={3} {...register('message')} />}
              </Field>

              <button
                type="submit"
                disabled={isSubmitting}
                className="btn btn-solid w-full !min-h-16 text-lg"
              >
                {isSubmitting ? 'Sending request…' : 'Send Appointment Request'}
              </button>
              <p className="text-base">
                No online payment is needed. By submitting, you agree to be contacted by the clinic
                about this request.
              </p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
