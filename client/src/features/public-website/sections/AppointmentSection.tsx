import { useEffect, useId, useState, type ReactNode } from 'react';
import { useForm, type Resolver } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { publicAppointmentCreateSchema, type PublicAppointmentCreate } from '@dental/shared';
import { submitPublicAppointment, type PublicServiceItem } from '@/api/public';
import { Reveal } from '@/components/Reveal';
import { getClinicTodayIso } from '@/lib/clinic-hours';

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
      <label htmlFor={id} className="block text-sm font-semibold text-[var(--color-text)]">
        {label}
      </label>
      {children({
        id,
        className: 'form-control mt-1.5',
        'aria-invalid': Boolean(error),
        'aria-describedby': error ? `${id}-error` : undefined,
      })}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm text-red-600">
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
    <section id="appointment" className="scroll-mt-16 py-[var(--section-space)]">
      <div className="container-page">
        <Reveal className="ink-panel relative isolate overflow-hidden rounded-[2rem] p-5 shadow-2xl sm:p-8 md:rounded-[2.5rem] lg:p-14">
          <div aria-hidden="true" className="hero-aurora hero-aurora-one" />
          <div className="relative grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="space-y-7 pt-3 lg:col-span-5 lg:pt-0">
              <p className="eyebrow eyebrow-light">Book a visit</p>
              <h2 className="text-4xl leading-tight tracking-tight !text-white md:text-5xl">
                {settings.heading}
              </h2>
              <p className="text-lg leading-relaxed text-white/75">{settings.description}</p>

              <ol className="booking-steps space-y-6">
                {STEPS.map((step, index) => (
                  <li key={step.title} className="relative flex gap-4">
                    <span className="glass-chip relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold text-white">
                      {index + 1}
                    </span>
                    <span>
                      <span className="block font-semibold text-white">{step.title}</span>
                      <span className="block text-sm text-white/70">{step.detail}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <p className="text-sm text-white/70">
                No online payment is needed to send a request.
              </p>
            </div>

            <div className="rounded-3xl bg-[var(--color-surface)] p-6 shadow-2xl sm:p-8 lg:col-span-7">
              {submittedData ? (
                <div role="status" className="space-y-5 py-8 text-center">
                  <div className="success-pop mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-4xl text-emerald-700">
                    ✓
                  </div>
                  <h3 className="text-2xl md:text-3xl">Request Received Successfully</h3>
                  <p className="mx-auto max-w-md text-[var(--color-muted-text)]">
                    {settings.successMessage}
                  </p>
                  <p className="rounded-2xl bg-[var(--color-background)] p-4 text-sm text-[var(--color-muted-text)]">
                    Reference ID:{' '}
                    <strong className="break-all text-[var(--color-text)]">
                      {submittedData.id}
                    </strong>
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmittedData(null)}
                    className="btn-brand rounded-full px-6 py-3 font-semibold"
                  >
                    Submit another request
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
                  <div>
                    <h3 className="text-2xl">Request Consultation</h3>
                    <p className="mt-1 text-sm text-[var(--color-muted-text)]">
                      Only your name and phone number are required.
                    </p>
                  </div>

                  {apiError && (
                    <div
                      role="alert"
                      className="rounded-2xl border border-red-200 bg-red-50 p-3 text-sm text-red-800"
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
                        <input
                          {...field}
                          type="email"
                          autoComplete="email"
                          {...register('email')}
                        />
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
                      <legend className="text-sm font-semibold">Time of day</legend>
                      <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                        {TIME_SLOTS.map((slot) => (
                          <label key={slot} className="slot-option">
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
                    className="btn-brand w-full rounded-full py-4 font-bold disabled:opacity-50"
                  >
                    {isSubmitting ? 'Sending request…' : 'Send Appointment Request'}
                  </button>
                  <p className="text-center text-xs text-[var(--color-muted-text)]">
                    By submitting, you agree to be contacted by the clinic about this request.
                  </p>
                </form>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
