import { useState } from 'react';
import type { PublicReviewItem } from '@/api/public';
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

const LONG_QUOTE = 90;

function Stars({ rating }: { rating: number }) {
  return (
    <span role="img" className="stars" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, index) => (
        <span key={index} data-off={index >= rating || undefined}>
          ★
        </span>
      ))}
    </span>
  );
}

export function ReviewsSection({ reviews, settings, onReviewSubmitted }: ReviewsSectionProps) {
  const [modalOpen, setModalOpen] = useState(false);

  const averageRating = reviews.length
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <section id="reviews">
      <div className="wrap band">
        <div className="section-head split">
          <div>
            <p className="eyebrow">In their words</p>
            <h2>{settings.heading}</h2>
            {settings.description && <p className="lead mt-5">{settings.description}</p>}
          </div>
          <div className="score">
            {averageRating && (
              <>
                <strong>{averageRating}</strong>
                <span>
                  <Stars rating={Math.round(Number(averageRating))} />
                  <span className="block">
                    from {reviews.length} review{reviews.length > 1 ? 's' : ''}
                  </span>
                </span>
              </>
            )}
            {settings.allowPublicSubmission && (
              <button type="button" onClick={() => setModalOpen(true)} className="btn">
                Leave a review
              </button>
            )}
          </div>
        </div>

        {reviews.length === 0 ? (
          <p className="empty-note">
            No reviews yet. If you have visited the clinic, yours could be the first.
          </p>
        ) : (
          <div className="quotes">
            {reviews.map((review) => (
              <figure key={review.id} className="quote">
                <div>
                  <Stars rating={review.rating} />
                  <blockquote data-long={review.message.length > LONG_QUOTE}>
                    {review.message}
                  </blockquote>
                  <figcaption>
                    <strong>{review.displayName}</strong>
                    {review.createdAt && (
                      <span className="text-[var(--color-muted-text)]">
                        {', '}
                        {new Date(review.createdAt).toLocaleDateString('en-IN', {
                          month: 'long',
                          year: 'numeric',
                        })}
                      </span>
                    )}
                  </figcaption>
                </div>
                {review.adminResponse && (
                  <div className="reply">
                    <strong className="block">Reply from the clinic</strong>
                    <p>{review.adminResponse}</p>
                  </div>
                )}
              </figure>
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
