import { useState } from 'react';
import type { PublicReviewItem } from '@/api/public';
import { Reveal } from '@/components/Reveal';
import { ReviewModal } from '../ReviewModal';

interface ReviewsSectionProps {
  reviews: PublicReviewItem[];
  settings: {
    heading: string;
    description: string;
    allowPublicSubmission: boolean;
  };
  layoutVariant?: string;
  onReviewSubmitted?: () => void;
}

export function ReviewsSection({
  reviews,
  settings,
  layoutVariant = 'cards',
  onReviewSubmitted,
}: ReviewsSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);

  const averageRating = reviews.length
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <section
      id="reviews"
      className="scroll-mt-16 bg-[var(--color-surface)] py-[var(--section-space)]"
    >
      <div className="container-page space-y-10">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl space-y-3">
            <p className="eyebrow">Patient stories</p>
            <h2 className="text-4xl leading-tight tracking-tight md:text-6xl">
              {settings.heading}
            </h2>
            {settings.description && (
              <p className="text-base text-[var(--color-muted-text)] md:text-lg">
                {settings.description}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {averageRating && (
              <div className="flex items-center gap-2 rounded-full border border-black/10 bg-[var(--color-background)] px-5 py-2.5 text-sm">
                <span className="text-base font-bold text-amber-500">★ {averageRating}</span>
                <span className="text-xs text-[var(--color-muted-text)]">
                  ({reviews.length} approved review{reviews.length > 1 ? 's' : ''})
                </span>
              </div>
            )}
            {settings.allowPublicSubmission && (
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="btn-brand rounded-full px-6 py-3 text-sm font-semibold"
              >
                Leave a review
              </button>
            )}
          </div>
        </div>

        {/* Reviews Listing */}
        {reviews.length === 0 ? (
          <div className="rounded-[var(--radius-card)] border border-dashed border-black/15 bg-[var(--color-surface)] p-12 text-center space-y-3">
            <p className="text-lg font-medium text-[var(--color-text)]">
              No published patient reviews yet.
            </p>
            <p className="text-sm text-[var(--color-muted-text)] max-w-md mx-auto">
              We uphold strict confidentiality. Reviews undergo administrative review before being
              published.
            </p>
            {settings.allowPublicSubmission && (
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="mt-2 inline-block text-sm font-semibold text-[var(--color-primary)] hover:underline"
              >
                Be the first to leave a review →
              </button>
            )}
          </div>
        ) : (
          <div
            className={`grid gap-6 ${
              reviews.length === 1
                ? 'mx-auto max-w-3xl'
                : layoutVariant === 'grid'
                  ? 'sm:grid-cols-2 md:grid-cols-4'
                  : 'sm:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {reviews.map((review, index) => (
              <Reveal
                key={review.id}
                delayMs={Math.min(index, 5) * 70}
                className="review-card relative flex flex-col justify-between overflow-hidden rounded-3xl border border-black/5 bg-[var(--color-background)] p-7"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div
                      role="img"
                      className="flex text-lg text-amber-500"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }).map((_, i) => (
                        <span key={i} className={i < review.rating ? 'opacity-100' : 'opacity-25'}>
                          ★
                        </span>
                      ))}
                    </div>
                    {review.createdAt && (
                      <span className="text-xs text-[var(--color-muted-text)]">
                        {new Date(review.createdAt).toLocaleDateString(undefined, {
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    )}
                  </div>
                  <p className="font-[family-name:var(--font-heading)] text-xl leading-relaxed text-[var(--color-text)]">
                    "{review.message}"
                  </p>
                </div>

                <div className="mt-6 border-t border-black/5 pt-3">
                  <p className="font-semibold text-[var(--color-secondary)]">
                    {review.displayName}
                  </p>
                  <p className="text-xs text-[var(--color-muted-text)]">Approved review</p>

                  {/* Clinic response if provided */}
                  {review.adminResponse && (
                    <div className="mt-3 rounded-[var(--radius-button)] bg-[var(--color-background)] p-3 text-xs">
                      <p className="font-semibold text-[var(--color-secondary)]">
                        Clinic Response:
                      </p>
                      <p className="mt-0.5 text-[var(--color-muted-text)]">
                        {review.adminResponse}
                      </p>
                    </div>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        )}
      </div>

      <ReviewModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmitted={onReviewSubmitted}
      />
    </section>
  );
}
