import type { PublicServiceItem } from '@/api/public';

export function formatPrice(service: PublicServiceItem): string {
  switch (service.priceType) {
    case 'fixed':
      return service.price !== null && Number.isFinite(service.price) && service.price >= 0
        ? `₹${service.price.toLocaleString('en-IN')}`
        : 'Contact for pricing';
    case 'starting_at':
      return service.minPrice !== null && Number.isFinite(service.minPrice) && service.minPrice >= 0
        ? `From ₹${service.minPrice.toLocaleString('en-IN')}`
        : 'Contact for pricing';
    case 'range':
      if (
        service.minPrice !== null &&
        service.maxPrice !== null &&
        Number.isFinite(service.minPrice) &&
        Number.isFinite(service.maxPrice) &&
        service.minPrice >= 0 &&
        service.maxPrice >= service.minPrice
      ) {
        return `₹${service.minPrice.toLocaleString('en-IN')} – ₹${service.maxPrice.toLocaleString('en-IN')}`;
      }
      return 'Contact for pricing';
    case 'quote':
      return 'Contact for pricing';
    default:
      return 'Contact clinic';
  }
}
