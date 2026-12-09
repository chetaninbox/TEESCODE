import { Product, Category, SEOConfig, StoreGlobalSEO } from '../types';

export interface SEOHealthCheck {
  id: string;
  label: string;
  status: 'pass' | 'warning' | 'fail';
  message: string;
}

export interface SEOHealthResult {
  score: number;
  checks: SEOHealthCheck[];
}

/**
 * Generate Schema.org Product JSON-LD structured data
 */
export function generateProductSchema(product: Product, baseUrl = 'https://teescode.store'): string {
  const canonical = product.seo?.canonicalUrl || `${baseUrl}/products/${product.id}`;
  const schema = {
    '@context': 'https://schema.org/',
    '@type': 'Product',
    name: product.name,
    image: product.images && product.images.length > 0 ? product.images : undefined,
    description: product.description,
    sku: `BND-${product.id.toUpperCase()}`,
    mpn: `MPN-${product.id}`,
    brand: {
      '@type': 'Brand',
      name: 'teescode.store',
    },
    offers: {
      '@type': 'Offer',
      url: canonical,
      priceCurrency: 'INR',
      price: product.price,
      priceValidUntil: '2027-12-31',
      itemCondition: 'https://schema.org/NewCondition',
      availability: product.inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      seller: {
        '@type': 'Organization',
        name: 'teescode.store',
      },
    },
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: product.rating.toFixed(1),
      reviewCount: Math.max(product.reviewsCount || 1, 1),
      bestRating: '5',
      worstRating: '1',
    },
    category: product.category,
  };

  return JSON.stringify(schema, null, 2);
}

/**
 * Generate Schema.org Category / CollectionPage JSON-LD
 */
export function generateCategorySchema(
  category: Category,
  products: Product[] = [],
  baseUrl = 'https://teescode.store'
): string {
  const canonical = category.seo?.canonicalUrl || `${baseUrl}/categories/${category.id}`;
  const categoryProducts = products.filter(p => p.category === category.name || p.category === category.id);

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: category.name,
    description: category.description || `${category.name} solutions by teescode.store. Custom printing and bulk ordering.`,
    url: canonical,
    provider: {
      '@type': 'Organization',
      name: 'teescode.store',
      url: baseUrl,
    },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: categoryProducts.length,
      itemListElement: categoryProducts.slice(0, 10).map((prod, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: prod.name,
        url: `${baseUrl}/products/${prod.id}`,
      })),
    },
  };

  return JSON.stringify(schema, null, 2);
}

/**
 * Auto-generate optimal default SEO for a product
 */
export function generateDefaultProductSEO(product: Product, baseUrl = 'https://teescode.store'): SEOConfig {
  const title = `${product.name} | Custom Printing & Merchandise | teescode.store`;
  const desc = `Order ${product.name} with custom corporate branding from teescode.store. Starting at ₹${product.price}. Bulk discounts, instant mockup preview, GST invoicing.`;
  const canonical = `${baseUrl}/products/${product.id}`;
  const focusKeyword = product.name.toLowerCase();

  return {
    metaTitle: title.length > 60 ? title.substring(0, 57) + '...' : title,
    metaDescription: desc.length > 160 ? desc.substring(0, 157) + '...' : desc,
    canonicalUrl: canonical,
    ogTitle: `${product.name} | teescode.store`,
    ogDescription: desc,
    ogImage: product.images[0] || '',
    keywords: [product.name, 'corporate printing', 'custom merchandise', 'teescode.store', product.category],
    focusKeyword,
    robotsDirective: 'index, follow, max-image-preview:large',
    schemaMarkup: generateProductSchema(product, baseUrl),
    lastUpdated: new Date().toISOString().split('T')[0],
  };
}

/**
 * Auto-generate optimal default SEO for a category
 */
export function generateDefaultCategorySEO(
  category: Category,
  products: Product[] = [],
  baseUrl = 'https://teescode.store'
): SEOConfig {
  const title = `${category.name} | teescode.store Custom B2B Branding`;
  const desc = `Explore premium ${category.name.toLowerCase()} at teescode.store. Custom printing, branded apparel, corporate merchandise, nationwide delivery with GST invoice.`;
  const canonical = `${baseUrl}/categories/${category.id}`;
  const focusKeyword = category.name.toLowerCase();

  return {
    metaTitle: title.length > 60 ? title.substring(0, 57) + '...' : title,
    metaDescription: desc.length > 160 ? desc.substring(0, 157) + '...' : desc,
    canonicalUrl: canonical,
    ogTitle: `${category.name} - teescode.store`,
    ogDescription: desc,
    ogImage: category.image || '',
    keywords: [category.name, 'bulk branding', 'custom printing India', 'corporate merchandise', 'teescode.store'],
    focusKeyword,
    robotsDirective: 'index, follow',
    schemaMarkup: generateCategorySchema(category, products, baseUrl),
    lastUpdated: new Date().toISOString().split('T')[0],
  };
}

/**
 * Validate JSON-LD syntax
 */
export function validateJsonLd(text: string): { valid: boolean; error?: string } {
  if (!text || !text.trim()) {
    return { valid: false, error: 'Schema markup is empty' };
  }
  try {
    const parsed = JSON.parse(text);
    if (!parsed['@context'] || !parsed['@type']) {
      return { valid: false, error: 'Missing standard "@context" or "@type" attributes' };
    }
    return { valid: true };
  } catch (err) {
    return { valid: false, error: err instanceof Error ? err.message : 'Invalid JSON syntax' };
  }
}

/**
 * Calculate SEO audit health score and checklist
 */
export function calculateSEOHealth(seo?: SEOConfig): SEOHealthResult {
  const checks: SEOHealthCheck[] = [];
  let score = 100;

  // 1. Meta Title Check
  const title = seo?.metaTitle?.trim() || '';
  if (!title) {
    checks.push({
      id: 'title-missing',
      label: 'Meta Title',
      status: 'fail',
      message: 'Meta title is missing. Search engines will generate an arbitrary snippet.',
    });
    score -= 30;
  } else if (title.length < 30) {
    checks.push({
      id: 'title-short',
      label: 'Meta Title Length',
      status: 'warning',
      message: `Meta title is short (${title.length} chars). Target 30-60 characters for best CTR.`,
    });
    score -= 10;
  } else if (title.length > 60) {
    checks.push({
      id: 'title-long',
      label: 'Meta Title Length',
      status: 'warning',
      message: `Meta title is too long (${title.length} chars). Google may truncate it after 60 chars.`,
    });
    score -= 10;
  } else {
    checks.push({
      id: 'title-pass',
      label: 'Meta Title Length',
      status: 'pass',
      message: `Optimal length (${title.length}/60 characters). Matches SERP display standards.`,
    });
  }

  // 2. Meta Description Check
  const desc = seo?.metaDescription?.trim() || '';
  if (!desc) {
    checks.push({
      id: 'desc-missing',
      label: 'Meta Description',
      status: 'fail',
      message: 'Meta description is missing. Crucial for search click-through rate.',
    });
    score -= 30;
  } else if (desc.length < 100) {
    checks.push({
      id: 'desc-short',
      label: 'Meta Description Length',
      status: 'warning',
      message: `Description is brief (${desc.length} chars). Recommended range: 120-160 characters.`,
    });
    score -= 10;
  } else if (desc.length > 165) {
    checks.push({
      id: 'desc-long',
      label: 'Meta Description Length',
      status: 'warning',
      message: `Description exceeds standard SERP snippet limit (${desc.length}/160 chars).`,
    });
    score -= 8;
  } else {
    checks.push({
      id: 'desc-pass',
      label: 'Meta Description Length',
      status: 'pass',
      message: `Ideal snippet length (${desc.length}/160 characters). High engagement potential.`,
    });
  }

  // 3. Canonical URL Check
  const canonical = seo?.canonicalUrl?.trim() || '';
  if (!canonical) {
    checks.push({
      id: 'canonical-missing',
      label: 'Canonical URL',
      status: 'warning',
      message: 'No canonical URL declared. Helps prevent duplicate content penalties.',
    });
    score -= 15;
  } else if (!canonical.startsWith('http://') && !canonical.startsWith('https://')) {
    checks.push({
      id: 'canonical-invalid',
      label: 'Canonical URL',
      status: 'fail',
      message: 'Canonical URL must be absolute (include https://).',
    });
    score -= 15;
  } else {
    checks.push({
      id: 'canonical-pass',
      label: 'Canonical URL',
      status: 'pass',
      message: 'Proper absolute canonical URL is specified.',
    });
  }

  // 4. Schema.org JSON-LD Structured Data
  const schemaStr = seo?.schemaMarkup?.trim() || '';
  if (!schemaStr) {
    checks.push({
      id: 'schema-missing',
      label: 'Schema.org JSON-LD',
      status: 'warning',
      message: 'No structured data provided. Rich snippets (star ratings, prices) will not render.',
    });
    score -= 15;
  } else {
    const val = validateJsonLd(schemaStr);
    if (!val.valid) {
      checks.push({
        id: 'schema-invalid',
        label: 'Schema.org JSON-LD Syntax',
        status: 'fail',
        message: `JSON-LD syntax error: ${val.error}`,
      });
      score -= 20;
    } else {
      checks.push({
        id: 'schema-pass',
        label: 'Schema.org JSON-LD Syntax',
        status: 'pass',
        message: 'Valid Schema.org markup. Ready for Google rich snippet indexing.',
      });
    }
  }

  // 5. Focus Keyword Check
  if (seo?.focusKeyword) {
    const kw = seo.focusKeyword.toLowerCase();
    const inTitle = title.toLowerCase().includes(kw);
    const inDesc = desc.toLowerCase().includes(kw);
    if (inTitle && inDesc) {
      checks.push({
        id: 'kw-pass',
        label: 'Focus Keyword Alignment',
        status: 'pass',
        message: `"${seo.focusKeyword}" found in both title and description.`,
      });
    } else if (inTitle || inDesc) {
      checks.push({
        id: 'kw-partial',
        label: 'Focus Keyword Alignment',
        status: 'warning',
        message: `"${seo.focusKeyword}" is present in ${inTitle ? 'title only' : 'description only'}.`,
      });
      score -= 5;
    } else {
      checks.push({
        id: 'kw-missing',
        label: 'Focus Keyword Alignment',
        status: 'warning',
        message: `Focus keyword "${seo.focusKeyword}" was not found in title or description.`,
      });
      score -= 8;
    }
  }

  return {
    score: Math.max(0, Math.min(100, score)),
    checks,
  };
}

/**
 * Apply SEO tags directly to the browser DOM head
 */
export function applySEOToDocument(seo: {
  title?: string;
  description?: string;
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  schemaMarkup?: string;
  robotsDirective?: string;
}) {
  if (typeof document === 'undefined') return;

  // 1. Update Title
  if (seo.title) {
    document.title = seo.title;
  }

  // 2. Update Meta Description
  if (seo.description) {
    let descMeta = document.querySelector('meta[name="description"]');
    if (!descMeta) {
      descMeta = document.createElement('meta');
      descMeta.setAttribute('name', 'description');
      document.head.appendChild(descMeta);
    }
    descMeta.setAttribute('content', seo.description);
  }

  // 3. Update Canonical Link
  if (seo.canonicalUrl) {
    let linkCanonical = document.querySelector('link[rel="canonical"]');
    if (!linkCanonical) {
      linkCanonical = document.createElement('link');
      linkCanonical.setAttribute('rel', 'canonical');
      document.head.appendChild(linkCanonical);
    }
    linkCanonical.setAttribute('href', seo.canonicalUrl);
  }

  // 4. Update OG Tags
  const updateMetaProperty = (prop: string, val?: string) => {
    if (!val) return;
    let meta = document.querySelector(`meta[property="${prop}"]`);
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('property', prop);
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', val);
  };

  updateMetaProperty('og:title', seo.ogTitle || seo.title);
  updateMetaProperty('og:description', seo.ogDescription || seo.description);
  updateMetaProperty('og:image', seo.ogImage);

  // 5. Update Robots
  if (seo.robotsDirective) {
    let metaRobots = document.querySelector('meta[name="robots"]');
    if (!metaRobots) {
      metaRobots = document.createElement('meta');
      metaRobots.setAttribute('name', 'robots');
      document.head.appendChild(metaRobots);
    }
    metaRobots.setAttribute('content', seo.robotsDirective);
  }

  // 6. Update JSON-LD Script
  if (seo.schemaMarkup) {
    try {
      // Validate first
      JSON.parse(seo.schemaMarkup);
      let scriptTag = document.getElementById('brandora-seo-schema');
      if (!scriptTag) {
        scriptTag = document.createElement('script');
        scriptTag.id = 'brandora-seo-schema';
        scriptTag.setAttribute('type', 'application/ld+json');
        document.head.appendChild(scriptTag);
      }
      scriptTag.textContent = seo.schemaMarkup;
    } catch {
      // ignore invalid json for DOM injection
    }
  }
}
