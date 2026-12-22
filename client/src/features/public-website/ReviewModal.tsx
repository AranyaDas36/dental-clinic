import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { publicReviewCreateSchema, type PublicReviewCreate } from '@dental/shared';
import { submitPublicReview } from '@/api/public';
import { ToothMark } from './ToothMark';

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitted?: () => void;
}

export function ReviewModal({ isOpen, onClose, onSubmitted }: ReviewModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<PublicReviewCreate>({
    resolver: zodResolver(publicReviewCreateSchema),
    defaultValues: {
      displayName: '',
      rating: 5,
      message: '',
    },
  });

  const selectedRating = watch('rating');

  if (!isOpen) return null;

  async function onSubmit(data: PublicReviewCreate) {
    setIsSubmitting(true);
    setApiError(null);
    try {
      await submitPublicReview(data);
      setSuccess(true);
      reset();
      onSubmitted?.();
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Failed to submit review');
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleClose() {
    setSuccess(false);
    setApiError(null);
    onClose();
  }

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="review-modal-title" className="scrim">
      <div className="dialog sheet">
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close dialog"
          className="dialog-close"
        >
          &times;
        </button>

        {success ? (
          <div className="space-y-4">
            <ToothMark className="success-pop" />
            <h3 id="review-modal-title">Thank you for your feedback</h3>
            <p>
              The clinic reads each review before it goes on the website, so yours may take a little
              while to appear.
            </p>
            <button type="button" onClick={handleClose} className="btn btn-solid">
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="pr-12">
              <h3 id="review-modal-title">Share your clinic experience</h3>
              <p className="mt-2">Please leave out private medical details.</p>
            </div>

            {apiError && (
              <div
                role="alert"
                className="rounded-2xl border border-red-200 bg-red-50 p-3 font-semibold text-red-800"
              >
                {apiError}
              </div>
            )}

            <div>
              <span className="field-label">Your rating</span>
              <div className="star-pick" role="group" aria-label="Rating out of 5 stars">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setValue('rating', star, { shouldValidate: true })}
                    data-on={star <= (selectedRating || 5)}
                    aria-pressed={star === selectedRating}
                    aria-label={`${star} star${star > 1 ? 's' : ''}`}
                  >
                    ★
                  </button>
                ))}
              </div>
              {errors.rating && <p className="field-error">{errors.rating.message}</p>}
            </div>

            <div>
              <label htmlFor="review-name" className="field-label">
                Display name (first name or initials is fine)
              </label>
              <input
                id="review-name"
                type="text"
                {...register('displayName')}
                className="form-control"
              />
              {errors.displayName && <p className="field-error">{errors.displayName.message}</p>}
            </div>

            <div>
              <label htmlFor="review-message" className="field-label">
                Your comments
              </label>
              <textarea
                id="review-message"
                rows={4}
                {...register('message')}
                className="form-control"
              />
              {errors.message && <p className="field-error">{errors.message.message}</p>}
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <button type="submit" disabled={isSubmitting} className="btn btn-solid">
                {isSubmitting ? 'Submitting...' : 'Submit Review'}
              </button>
              <button type="button" onClick={handleClose} className="btn">
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
