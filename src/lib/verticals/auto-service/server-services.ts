import { readPublicPortfolioServices } from '@/lib/db/public-portfolio-services';
import type { AutoService } from './data';

export function readAutoServices() {
  return readPublicPortfolioServices<Pick<AutoService, 'body' | 'whatToCheck'>>('auto-service');
}

export function readAutoService(slug: string) {
  return readAutoServices().find(service => service.slug === slug);
}
