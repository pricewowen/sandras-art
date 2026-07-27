# Azure CDN and Image Optimization Plan

> **Not wired.** `AZURE_CDN_ENDPOINT` is not read by any service today. Catalog and reference images use direct Azure Blob URLs. This document is a future plan only — do not treat CDN as live env.

## Overview

This document outlines the Azure CDN strategy and image optimization approach for serving Sandra Armstrongwork images efficiently. Currently images are served directly from Azure Blob Storage. This plan describes how CDN will improve performance and reduce costs in production.

---

## Current Setup (Dev)

User browser
↓
Azure Blob Storage (direct)
↓
https://sandraartdevstorage.blob.core.windows.net/artworks/image.jpg

Images are served directly from Blob Storage. This works for dev but is not optimal for production because:
- No caching — every request hits the storage server
- Slower for users far from Canada Central
- Higher storage bandwidth costs

---

## Planned Setup (Production)

User browser
↓
Azure CDN endpoint
↓
Cache hit → serve from CDN edge server (fast)
Cache miss → fetch from Blob Storage → cache → serve

#### Benefits of CDN

| Benefit | Description |
|---|---|
| Faster load times | Images served from nearest edge server worldwide |
| Lower cost | Reduces Blob Storage bandwidth charges |
| Better availability | CDN caches images even if storage has issues |
| Scalability | Handles traffic spikes automatically |

---

## Azure CDN Options for Sprint 4

#### Option 1 — Azure CDN Standard from Microsoft (Recommended)

- Built into Azure Portal
- Easy integration with Blob Storage
- Basic caching rules
- Cost: ~$0.08 per GB served
- Best for: Small to medium traffic

#### Option 2 — Azure CDN from Akamai

- Better global coverage
- More advanced caching rules
- Higher cost
- Best for: High traffic production sites

#### Option 3 — Azure Front Door

- Most advanced option
- Includes WAF (Web Application Firewall)
- Global load balancing
- Best for: Enterprise level

**Recommendation for Sandra Armstrong:** Start with **Option 1** (Azure CDN Standard from Microsoft) — affordable, simple to set up, sufficient for Sandra's traffic.

---

## CDN Setup Plan (Sprint 4)

#### Step 1 — Create CDN Profile

1. Go to `portal.azure.com`
2. Search **CDN profiles**
3. Click **+ Create**
4. Fill in:
   - Name: `sandras-art-cdn`
   - Resource group: `sandras-art-dev-rg`
   - Pricing tier: Azure CDN Standard from Microsoft

#### Step 2 — Create CDN Endpoint

1. Inside CDN profile click **+ Endpoint**
2. Fill in:
   - Name: `sandras-art-images`
   - Origin type: Storage
   - Origin hostname: `sandraartdevstorage.blob.core.windows.net`
3. Click **Add**

#### Step 3 — CDN URL Format

After setup, artwork images will be served via:

https://sandras-art-images.azureedge.net/artworks/image.jpg

Instead of:

https://sandraartdevstorage.blob.core.windows.net/artworks/image.jpg

#### Step 4 — Update Environment Variables

AZURE_CDN_ENDPOINT=https://sandras-art-images.azureedge.net

---

## Caching Rules

| Content Type | Cache Duration | Reason |
|---|---|---|
| Artwork images (.jpg, .png, .webp) | 7 days | Images rarely change |
| Static assets (CSS, JS) | 24 hours | May update with deployments |
| API responses | No cache | Dynamic content |

---

## Image Optimization Plan

#### Option 1 — Resize on Upload (Recommended)

When Sandra uploads an artwork image:
1. artwork-service receives the image
2. Resize to standard sizes before uploading to Blob Storage:
   - Thumbnail: 300x300px (for portfolio grid)
   - Medium: 800x600px (for detail page)
   - Full: Original (for download/zoom)
3. Store all 3 sizes in Blob Storage

#### Option 2 — Azure CDN Image Optimization (Easier)

Azure CDN Standard from Microsoft includes basic image optimization:
- Enable Dynamic Site Acceleration on CDN endpoint
- CDN automatically compresses images
- No code changes needed

#### WebP Format

WebP is a modern image format that is 25-35% smaller than JPEG with the same quality.

Plan for Sprint 4:
- Convert uploaded images to WebP format
- Store both WebP and JPEG versions in Blob Storage
- Serve WebP to modern browsers, JPEG as fallback
- Next.js Image component handles WebP automatically

#### Lazy Loading

Lazy loading means images only load when the user scrolls to them — improves initial page load speed.

Implementation:
- Next.js Image component has lazy loading built-in by default
- All artwork images use `loading="lazy"`
- Hero/featured images use `loading="eager"`
- Reduces initial page load time significantly

---

## Blob Storage Containers

| Container | Purpose | Access |
|---|---|---|
| `artworks` | Sandra's portfolio images | Public blob |
| `references` | Client commission reference images | Private |

---

## Implementation Timeline

| Phase | Task | Sprint |
|---|---|---|
| Dev | Direct Blob Storage (current) | Sprint 2-3 ✅ |
| Production | Set up Azure CDN | Sprint 4 |
| Production | Image resize on upload | Sprint 4 |
| Production | WebP conversion | Sprint 4 |
| Production | CDN cache rules | Sprint 4 |
| Production | SAS tokens for references container | Sprint 4 |

---

## Estimated Cost

| Setup | Monthly Cost |
|---|---|
| Current (Blob only) | ~$2 CAD |
| With CDN added | ~$5-7 CAD |

CDN adds a small cost but saves on Blob Storage bandwidth with much better performance.

---

## Related Documents

- [blob-connection.md](blob-connection.md)
- [azure-resource-plan.md](azure-resource-plan.md)
- [app-settings.md](app-settings.md)
- [environment-urls.md](environment-urls.md)

---


