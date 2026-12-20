'use client';

/**
 * 09 — Book a test ride.
 *
 * Client-side validation + optional POST to NEXT_PUBLIC_BOOKING_ENDPOINT.
 * Without an endpoint the submit simulates success and clearly says so.
 */

import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { TEST_RIDE_CITIES, TEST_RIDE_PERKS } from '@/config/site';
import { SECTION_BY_ID } from '@/config/timeline';
import { usePrefersReducedMotion } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/utils';
import { SplitText } from '@/components/ui/SplitText';
import { Reveal } from '@/components/ui/Reveal';
import { ArrowRight, CheckIcon } from '@/components/ui/Icons';

type FieldName = 'name' | 'phone' | 'city' | 'date';
type FormValues = Record<FieldName, string>;
type FormErrors = Partial<Record<FieldName, string>>;
type Status = 'idle' | 'submitting' | 'success';
interface SubmittedRequest {
  name: string;
  phone: string;
  city: string;
  preferredDate: string;
}

const INITIAL_VALUES: FormValues = { name: '', phone: '', city: '', date: '' };
const FIELD_ORDER: FieldName[] = ['name', 'phone', 'city', 'date'];
const EASE = [0.16, 1, 0.3, 1] as const;

function validate(values: FormValues, minDate: string): FormErrors {
  const errors: FormErrors = {};

  if (values.name.trim().length < 2) {
    errors.name = 'Please enter your full name.';
  }

  const digits = values.phone.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 13) {
    errors.phone = 'Enter a valid phone number (10 to 13 digits).';
  }

  if (!values.city) {
    errors.city = 'Choose your city.';
  }

  if (!values.date) {
    errors.date = 'Pick a preferred date.';
  } else if (minDate && values.date < minDate) {
    errors.date = 'Choose today or a later date.';
  }

  return errors;
}

function prettyDate(iso: string): string {
  if (!iso) return '';
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
}

export function BookRideSection() {
  const section = SECTION_BY_ID.book;
  const reduced = usePrefersReducedMotion();
  const endpoint = process.env.NEXT_PUBLIC_BOOKING_ENDPOINT;

  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<Status>('idle');
  const [formError, setFormError] = useState<string | null>(null);
  const [minDate, setMinDate] = useState('');
  const [submitted, setSubmitted] = useState<SubmittedRequest | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const now = new Date();
    const iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    setMinDate(iso);
  }, []);

  const endpointConfigured = Boolean(endpoint);
  const submitting = status === 'submitting';

  const updateField = (field: FieldName, value: string) => {
    setValues((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => {
      if (!previous[field]) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
    setFormError(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    const nextErrors = validate(values, minDate);
    setErrors(nextErrors);
    setFormError(null);

    if (Object.keys(nextErrors).length > 0) {
      const firstInvalid = FIELD_ORDER.find((field) => nextErrors[field]);
      if (firstInvalid) document.getElementById(`book-${firstInvalid}`)?.focus();
      return;
    }

    const payload: SubmittedRequest & { interest: string; source: string } = {
      name: values.name.trim(),
      phone: values.phone.trim(),
      city: values.city,
      preferredDate: values.date,
      interest: 'Classic 350 — Stealth Black',
      source: 'classic350-stealth-landing',
    };

    setStatus('submitting');

    try {
      if (endpoint) {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!response.ok) throw new Error(`Request failed with ${response.status}`);
      } else {
        // Demo mode: keep the success state visible long enough to feel real.
        await new Promise((resolve) => setTimeout(resolve, 900));
      }
      setSubmitted(payload);
      setStatus('success');
      setErrors({});
    } catch {
      setStatus('idle');
      setFormError('We could not send your request. Please try again, or call our test ride desk.');
    }
  };

  const resetForm = () => {
    setValues(INITIAL_VALUES);
    setErrors({});
    setSubmitted(null);
    setFormError(null);
    setStatus('idle');
  };

  const formattedDate = useMemo(() => prettyDate(submitted?.preferredDate ?? ''), [submitted]);

  const fieldClass = (field: FieldName) =>
    cn('glass-field', errors[field] && '!border-[#d47a6a]');

  return (
    <section
      id="book"
      data-story-section="book"
      className="story-section"
      style={{ height: `${section.heightVh}svh` }}
      aria-labelledby="book-title"
    >
      <div className="story-sticky" data-story-content>
        {/* Shade behind the form; the right side stays transparent for the bike */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden lg:block"
          style={{
            background:
              'linear-gradient(90deg, rgba(7,7,8,0.94) 0%, rgba(7,7,8,0.78) 34%, rgba(7,7,8,0.25) 54%, transparent 72%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 lg:hidden"
          style={{
            background:
              'linear-gradient(to bottom, rgba(7,7,8,0.82) 0%, rgba(7,7,8,0.22) 30%, rgba(7,7,8,0.72) 56%, rgba(7,7,8,0.96) 100%)',
          }}
        />

        <div className="relative z-10 mx-auto h-full w-full max-w-[1800px] px-5 pb-[4.75rem] pt-20 sm:px-8 sm:pb-6 sm:pt-24 md:px-12 lg:px-14">
          <div className="flex h-full flex-col lg:w-[52%] lg:max-w-[590px]">
            {/* Copy */}
            <div className="shrink-0">
              <div className="flex items-center gap-3">
                <span className="eyebrow !text-copper">09</span>
                <span className="h-px w-8 bg-copper/50" aria-hidden="true" />
                <span className="eyebrow">Book a test ride</span>
              </div>
              <SplitText
                as="h2"
                id="book-title"
                lines={['The thump', 'is waiting.']}
                className="display-section mt-2.5 text-bone !text-[clamp(2.65rem,5.1vw,5.4rem)] sm:mt-3"
                lineClassNames={['', 'text-copper-bright']}
              />
              <Reveal delay={0.2} className="mt-3 hidden max-w-md text-sm leading-relaxed text-bone/65 sm:block">
                <p>
                  Feel the 349 cc single for yourself. Pick a day, pick a city, and we&rsquo;ll have the keys ready.
                </p>
              </Reveal>
              <Reveal delay={0.3} className="mt-4 hidden flex-wrap gap-x-5 gap-y-2 md:flex">
                {TEST_RIDE_PERKS.map((perk) => (
                  <span
                    key={perk}
                    className="inline-flex items-center gap-2 font-sans text-[0.56rem] font-medium uppercase tracking-[0.22em] text-bone/55"
                  >
                    <span className="h-1 w-1 rounded-full bg-copper-bright" aria-hidden="true" />
                    {perk}
                  </span>
                ))}
              </Reveal>
            </div>

            {/* Form panel */}
            <div
              className="thin-scroll glass-panel pointer-events-auto mt-4 max-h-[56svh] overflow-y-auto rounded-2xl p-4 sm:mt-5 sm:max-h-[62svh] sm:rounded-3xl sm:p-6 lg:max-h-none lg:overflow-visible lg:p-7"
              data-lenis-prevent
            >
              <AnimatePresence mode="wait" initial={false}>
                {status === 'success' && submitted ? (
                  <motion.div
                    key="success"
                    role="status"
                    aria-live="polite"
                    initial={reduced ? false : { opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduced ? undefined : { opacity: 0, y: -12 }}
                    transition={{ duration: reduced ? 0 : 0.55, ease: EASE }}
                    className="py-1"
                  >
                    <div className="flex items-start gap-4">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-copper text-[#0a0a0a]">
                        <CheckIcon />
                      </span>
                      <div>
                        <h3 className="font-display text-[2rem] leading-none tracking-[0.04em] text-bone">
                          Request received.
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-bone/70">
                          Thanks, {submitted.name.split(' ')[0]}. We&rsquo;ll call{' '}
                          <span className="text-bone">{submitted.phone}</span> to confirm your Stealth Black test
                          ride in <span className="text-bone">{submitted.city}</span> on{' '}
                          <span className="text-bone">{formattedDate}</span>.
                        </p>
                      </div>
                    </div>

                    <dl className="mt-5 grid grid-cols-2 gap-3 rounded-xl border border-white/10 bg-black/25 p-4 text-sm">
                      <div>
                        <dt className="font-sans text-[0.54rem] font-medium uppercase tracking-[0.24em] text-steel">
                          Machine
                        </dt>
                        <dd className="mt-1 text-bone/85">Classic 350 · Stealth Black</dd>
                      </div>
                      <div>
                        <dt className="font-sans text-[0.54rem] font-medium uppercase tracking-[0.24em] text-steel">
                          Preferred date
                        </dt>
                        <dd className="mt-1 text-bone/85">{formattedDate}</dd>
                      </div>
                    </dl>

                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={resetForm}
                        className="btn btn-ghost !px-5 !py-2.5 !text-[0.6rem]"
                        data-cursor="hover"
                        suppressHydrationWarning
                      >
                        Book another ride
                      </button>
                      <span className="font-sans text-[0.6rem] leading-relaxed text-steel">
                        {endpointConfigured
                          ? 'Your request was sent to our test ride desk.'
                          : 'Concept demo — no real booking was sent.'}
                      </span>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    ref={formRef}
                    noValidate
                    onSubmit={handleSubmit}
                    initial={reduced ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduced ? undefined : { opacity: 0, y: -10 }}
                    transition={{ duration: reduced ? 0 : 0.4, ease: EASE }}
                    aria-label="Book a Classic 350 test ride"
                  >
                    <div className="grid gap-3.5 sm:grid-cols-2 sm:gap-x-4">
                      {/* Name */}
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="book-name"
                          className="font-sans text-[0.56rem] font-medium uppercase tracking-[0.24em] text-bone/55"
                        >
                          Full name
                        </label>
                        <input
                          id="book-name"
                          name="name"
                          type="text"
                          autoComplete="name"
                          placeholder="Arjun Mehta"
                          value={values.name}
                          onChange={(event) => updateField('name', event.target.value)}
                          className={fieldClass('name')}
                          aria-invalid={errors.name ? true : undefined}
                          aria-describedby={errors.name ? 'book-name-error' : undefined}
                          suppressHydrationWarning
                          required
                        />
                        {errors.name ? (
                          <p id="book-name-error" role="alert" className="text-[0.68rem] text-[#e09a8c]">
                            {errors.name}
                          </p>
                        ) : null}
                      </div>

                      {/* Phone */}
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="book-phone"
                          className="font-sans text-[0.56rem] font-medium uppercase tracking-[0.24em] text-bone/55"
                        >
                          Phone number
                        </label>
                        <input
                          id="book-phone"
                          name="phone"
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          placeholder="+91 98765 43210"
                          value={values.phone}
                          onChange={(event) => updateField('phone', event.target.value)}
                          className={fieldClass('phone')}
                          aria-invalid={errors.phone ? true : undefined}
                          aria-describedby={errors.phone ? 'book-phone-error' : undefined}
                          suppressHydrationWarning
                          required
                        />
                        {errors.phone ? (
                          <p id="book-phone-error" role="alert" className="text-[0.68rem] text-[#e09a8c]">
                            {errors.phone}
                          </p>
                        ) : null}
                      </div>

                      {/* City */}
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="book-city"
                          className="font-sans text-[0.56rem] font-medium uppercase tracking-[0.24em] text-bone/55"
                        >
                          City
                        </label>
                        <select
                          id="book-city"
                          name="city"
                          autoComplete="address-level2"
                          value={values.city}
                          onChange={(event) => updateField('city', event.target.value)}
                          className={cn(fieldClass('city'), 'appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'8\' viewBox=\'0 0 12 8\'%3E%3Cpath d=\'M1 1.5 6 6.5l5-5\' fill=\'none\' stroke=\'%23b08d57\' stroke-width=\'1.4\'/%3E%3C/svg%3E")] bg-[length:12px_8px] bg-[right_1rem_center] bg-no-repeat pr-9')}
                          aria-invalid={errors.city ? true : undefined}
                          aria-describedby={errors.city ? 'book-city-error' : undefined}
                          suppressHydrationWarning
                          required
                        >
                          <option value="" disabled>
                            Select city
                          </option>
                          {TEST_RIDE_CITIES.map((city) => (
                            <option key={city} value={city}>
                              {city}
                            </option>
                          ))}
                        </select>
                        {errors.city ? (
                          <p id="book-city-error" role="alert" className="text-[0.68rem] text-[#e09a8c]">
                            {errors.city}
                          </p>
                        ) : null}
                      </div>

                      {/* Date */}
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="book-date"
                          className="font-sans text-[0.56rem] font-medium uppercase tracking-[0.24em] text-bone/55"
                        >
                          Preferred date
                        </label>
                        <input
                          id="book-date"
                          name="date"
                          type="date"
                          min={minDate || undefined}
                          value={values.date}
                          onChange={(event) => updateField('date', event.target.value)}
                          className={cn(fieldClass('date'), '[color-scheme:dark]')}
                          aria-invalid={errors.date ? true : undefined}
                          aria-describedby={errors.date ? 'book-date-error' : undefined}
                          suppressHydrationWarning
                          required
                        />
                        {errors.date ? (
                          <p id="book-date-error" role="alert" className="text-[0.68rem] text-[#e09a8c]">
                            {errors.date}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    {formError ? (
                      <p
                        role="alert"
                        className="mt-3.5 rounded-xl border border-[#d47a6a]/40 bg-[#d47a6a]/10 px-3.5 py-2.5 text-[0.72rem] leading-relaxed text-[#f0b8ab]"
                      >
                        {formError}
                      </p>
                    ) : null}

                    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="btn btn-primary pointer-events-auto w-full !py-3.5 disabled:cursor-wait disabled:opacity-70 sm:w-auto sm:!px-7"
                        data-magnetic
                        data-cursor="hover"
                        suppressHydrationWarning
                      >
                        {submitting ? (
                          <>
                            <span
                              aria-hidden="true"
                              className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-black/25 border-t-black"
                            />
                            Reserving
                          </>
                        ) : (
                          <>
                            Book my test ride
                            <ArrowRight />
                          </>
                        )}
                      </button>
                      <p className="font-sans text-[0.6rem] leading-relaxed text-steel">
                        No payment. No obligation.
                        <br className="hidden sm:block" /> We&rsquo;ll call to confirm your slot.
                      </p>
                    </div>

                    <p className="mt-3 font-sans text-[0.56rem] leading-relaxed text-steel/60">
                      By submitting, you agree to be contacted about this test ride request. Concept demo — no real
                      booking is created unless a booking endpoint is configured.
                    </p>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default BookRideSection;
