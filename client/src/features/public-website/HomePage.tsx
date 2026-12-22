import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchPublicWebsite,
  fetchPublicServices,
  fetchPublicReviews,
  type PublicServiceItem,
} from '@/api/public';
import { applyThemeTokens } from '@/lib/theme';
import { CLINIC_HERO_HEADLINE, SEOHead } from './SEOHead';
import { StatePage } from './StatePage';
import { PublicSectionRenderer } from './PublicSectionRenderer';

export function HomePage() {
  const queryClient = useQueryClient();
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);

  const websiteQuery = useQuery({
    queryKey: ['public', 'website'],
    queryFn: fetchPublicWebsite,
    retry: 1,
    staleTime: 1000 * 60 * 5, // 5 minutes cache
  });

  const servicesQuery = useQuery({
    queryKey: ['public', 'services'],
    queryFn: fetchPublicServices,
    retry: 1,
    staleTime: 1000 * 60 * 5,
  });

  const reviewsQuery = useQuery({
    queryKey: ['public', 'reviews'],
    queryFn: fetchPublicReviews,
    retry: 1,
    staleTime: 1000 * 60 * 5,
  });

  // Apply published theme tokens to CSS custom properties
  useEffect(() => {
    if (websiteQuery.data?.snapshot.theme) {
      applyThemeTokens(websiteQuery.data.snapshot.theme);
    }
  }, [websiteQuery.data?.snapshot.theme]);

  function handleSelectService(service: PublicServiceItem) {
    setSelectedServiceId(service.id);
  }

  function handleReviewSubmitted() {
    queryClient.invalidateQueries({ queryKey: ['public', 'reviews'] });
  }

  // Loading state
  if (websiteQuery.isLoading) {
    return (
      <StatePage busy title="Getting the clinic ready">
        <p>This can take up to a minute if nobody has visited for a while.</p>
      </StatePage>
    );
  }

  // Website not published yet state
  if (websiteQuery.isError) {
    const isNotPublished = (websiteQuery.error as { status?: number })?.status === 404;

    if (isNotPublished) {
      // Keep unpublished or unverified clinic content out of the public page.
      return (
        <main>
          <StatePage title="Website not published">
            <p>This clinic website is being updated. Please check back soon.</p>
          </StatePage>
          <SEOHead
            seo={{
              title: 'Website not published',
              description: 'This clinic website has not been published yet.',
              canonicalPath: '/',
              socialImageMediaId: null,
            }}
            clinicName="Dental clinic"
          />
        </main>
      );
    }

    return (
      <StatePage title="Unable to Load Clinic Information">
        <p>
          {websiteQuery.error instanceof Error
            ? websiteQuery.error.message
            : 'Connection error while contacting the clinic API.'}
        </p>
        <button type="button" onClick={() => websiteQuery.refetch()} className="btn btn-solid">
          Retry
        </button>
      </StatePage>
    );
  }

  if (!websiteQuery.data) {
    return null;
  }

  const { snapshot, clinic } = websiteQuery.data;
  const services = servicesQuery.data?.items || [];
  const reviews = reviewsQuery.data?.items || [];
  const isPrimaryClinic =
    clinic.name === 'Chakdaha Dental Clinic' && clinic.dentist.name === 'Dr. Kalyan Das';
  const renderedSnapshot = isPrimaryClinic
    ? {
        ...snapshot,
        sections: snapshot.sections.map((section) =>
          section.type === 'hero'
            ? {
                ...section,
                settings: { ...section.settings, headline: CLINIC_HERO_HEADLINE },
              }
            : section,
        ),
      }
    : snapshot;
  const dentistPortraitUrl = clinic.dentist.portraitMediaId
    ? websiteQuery.data.media[clinic.dentist.portraitMediaId]?.url
    : null;

  return (
    <>
      <SEOHead
        seo={snapshot.seo}
        clinicName={clinic.name}
        clinic={clinic}
        services={services}
        socialImageUrl={
          snapshot.seo.socialImageMediaId
            ? websiteQuery.data.media[snapshot.seo.socialImageMediaId]?.url
            : dentistPortraitUrl
        }
      />
      <PublicSectionRenderer
        snapshot={renderedSnapshot}
        clinic={clinic}
        media={websiteQuery.data.media ?? {}}
        services={services}
        servicesLoading={servicesQuery.isLoading}
        reviews={reviews}
        onSelectService={handleSelectService}
        onReviewSubmitted={handleReviewSubmitted}
        selectedServiceId={selectedServiceId}
      />
    </>
  );
}
