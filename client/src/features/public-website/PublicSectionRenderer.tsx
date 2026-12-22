import { Fragment } from 'react';
import type { ClinicInfo, WebsiteSnapshot } from '@dental/shared';
import type { PublicMediaItem, PublicReviewItem, PublicServiceItem } from '@/api/public';
import { HeaderSection } from './sections/HeaderSection';
import { Journey } from '@/features/experience/Journey';
import { MoreTreatments } from '@/features/experience/MoreTreatments';
import { ArrivalSection } from './sections/ArrivalSection';
import { ServicesSection } from './sections/ServicesSection';
import { DentistSection } from './sections/DentistSection';
import { WhyChooseUsSection } from './sections/WhyChooseUsSection';
import { ReviewsSection } from './sections/ReviewsSection';
import { GallerySection } from './sections/GallerySection';
import { AppointmentSection } from './sections/AppointmentSection';
import { ContactSection } from './sections/ContactSection';
import { FooterSection } from './sections/FooterSection';
import { MobileActionBar } from './MobileActionBar';

interface PublicSectionRendererProps {
  snapshot: WebsiteSnapshot;
  clinic: ClinicInfo;
  media?: Record<string, PublicMediaItem>;
  services: PublicServiceItem[];
  servicesLoading?: boolean;
  reviews: PublicReviewItem[];
  onSelectService?: (service: PublicServiceItem) => void;
  onReviewSubmitted?: () => void;
  selectedServiceId?: string | null;
}

export function PublicSectionRenderer({
  snapshot,
  clinic,
  media = {},
  services,
  servicesLoading = false,
  reviews,
  onSelectService,
  onReviewSubmitted,
  selectedServiceId,
}: PublicSectionRendererProps) {
  const headerSection = snapshot.sections.find((s) => s.type === 'header');
  const footerSection = snapshot.sections.find((s) => s.type === 'footer');
  const galleryPortraitId = snapshot.sections.find(
    (section) => section.type === 'gallery' && section.enabled,
  );
  const firstGalleryPortraitId =
    galleryPortraitId?.type === 'gallery' ? galleryPortraitId.settings.mediaIds[0] : undefined;
  const heroSection = snapshot.sections.find((s) => s.type === 'hero');
  const arrivalPhotoIds = [
    heroSection?.type === 'hero' ? heroSection.settings.imageMediaId : null,
    ...(galleryPortraitId?.type === 'gallery' ? galleryPortraitId.settings.mediaIds : []),
  ].filter(
    (id): id is string =>
      Boolean(id) && id !== (clinic.dentist.portraitMediaId ?? firstGalleryPortraitId),
  );
  const bodySections = snapshot.sections.filter(
    (s) => s.type !== 'header' && s.type !== 'footer' && s.type !== 'trust' && s.enabled,
  );

  return (
    <>
      {/* Header */}
      {headerSection && headerSection.enabled && headerSection.type === 'header' && (
        <HeaderSection
          key={headerSection.id}
          clinic={clinic}
          media={media}
          navigation={snapshot.navigation}
          settings={{ showLogo: headerSection.settings.showLogo }}
          layoutVariant={headerSection.layoutVariant}
        />
      )}

      {/* Main Content Body */}
      <main id="main-content">
        {bodySections.map((section) => {
          switch (section.type) {
            case 'hero':
              return (
                <Fragment key={section.id}>
                  <Journey
                    clinic={clinic}
                    settings={section.settings}
                    services={services}
                    onSelectService={onSelectService}
                  />
                  <MoreTreatments services={services} onSelectService={onSelectService} />
                  <ArrivalSection clinic={clinic} media={media} photoIds={arrivalPhotoIds} />
                </Fragment>
              );

            case 'services':
              return (
                <ServicesSection
                  key={section.id}
                  phone={clinic.contact.phone}
                  services={services}
                  isLoading={servicesLoading}
                  settings={section.settings}
                  onSelectService={onSelectService}
                />
              );

            case 'dentist':
              return (
                <DentistSection
                  key={section.id}
                  dentist={{
                    ...clinic.dentist,
                    portraitMediaId:
                      clinic.dentist.portraitMediaId ?? firstGalleryPortraitId ?? null,
                  }}
                  media={media}
                  settings={section.settings}
                  layoutVariant={section.layoutVariant}
                />
              );

            case 'whyChooseUs':
              return (
                <WhyChooseUsSection
                  key={section.id}
                  settings={section.settings}
                  layoutVariant={section.layoutVariant}
                />
              );

            case 'reviews':
              return (
                <ReviewsSection
                  key={section.id}
                  reviews={reviews}
                  settings={section.settings}
                  layoutVariant={section.layoutVariant}
                  onReviewSubmitted={onReviewSubmitted}
                />
              );

            case 'gallery':
              return (
                <GallerySection
                  key={section.id}
                  settings={{
                    ...section.settings,
                    // The portrait already has its own section, so do not repeat it here.
                    mediaIds: section.settings.mediaIds.filter(
                      (id) => id !== clinic.dentist.portraitMediaId,
                    ),
                  }}
                  media={media}
                  layoutVariant={section.layoutVariant}
                />
              );

            case 'appointment':
              return (
                <AppointmentSection
                  key={section.id}
                  services={services}
                  settings={section.settings}
                  layoutVariant={section.layoutVariant}
                  preselectedServiceId={selectedServiceId}
                />
              );

            case 'contact':
              return (
                <ContactSection
                  key={section.id}
                  clinic={clinic}
                  settings={section.settings}
                  layoutVariant={section.layoutVariant}
                />
              );

            default:
              return null;
          }
        })}
      </main>

      <MobileActionBar
        clinic={clinic}
        canBook={bodySections.some((section) => section.type === 'appointment')}
      />

      {/* Footer */}
      {footerSection && footerSection.enabled && footerSection.type === 'footer' && (
        <FooterSection
          key={footerSection.id}
          clinic={clinic}
          footer={snapshot.footer}
          settings={footerSection.settings}
          navigation={snapshot.navigation}
          canBook={bodySections.some((section) => section.type === 'appointment')}
          layoutVariant={footerSection.layoutVariant}
        />
      )}
    </>
  );
}
