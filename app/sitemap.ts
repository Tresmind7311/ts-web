import type { MetadataRoute } from 'next';
import { childServicePages } from '@/data/services/child-pages';
import { staffAugmentationService, blockchainDevelopmentService, digitalMarketingService } from '@/data/services/new-parent-services';

const origin = 'https://tresmind.com';

export default function sitemap(): MetadataRoute.Sitemap {
    return [
        '/',
        '/services',
        '/about',
        '/careers',
        '/services/mobile-app-development',
        '/services/ai-development',
        '/services/software-development',
        '/services/web-development',
        '/services/graphic-designing',
        '/services/cloud-consulting',
        `/services/${staffAugmentationService.slug}`,
        `/services/${blockchainDevelopmentService.slug}`,
        `/services/${digitalMarketingService.slug}`,
        '/portfolio',
        '/contact',
        '/privacy-policy',
        '/terms-and-conditions',
        ...childServicePages.map(page => `${page.parentPath}/${page.slug}`),
    ].map((path) => ({ url: `${origin}${path}` }));
}
