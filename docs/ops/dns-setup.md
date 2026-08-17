# Production DNS Setup Guide

## Current State
Production frontend is live at the default Azure-managed hostname:
sandras-art-prod-frontend-f2fpadbqdahbd0e9.canadacentral-01.azurewebsites.net
HTTPS is enforced by Azure App Service.

## Custom Domain Binding (When Domain Available)

When the client acquires and registers a custom domain, follow these steps:

### 1. Domain Registration
Register the domain with a registrar (GoDaddy, Namecheap, Azure Domains, etc.).

### 2. DNS Configuration
In your registrar's DNS settings, add one of the following:

**Option A: A Record (direct IP)**
- Type: A
- Name: `@` (root domain)
- Value: Get the outbound IP from Azure Portal → Frontend App Service → Properties → Virtual IP Address
- TTL: 3600

**Option B: CNAME (recommended for Azure)**
- Type: CNAME
- Name: `www`
- Value: `sandras-art-prod-frontend-f2fpadbqdahbd0e9.canadacentral-01.azurewebsites.net`
- TTL: 3600

### 3. Azure App Service Custom Domain Binding
1. Azure Portal → `sandras-art-prod-frontend` App Service
2. Settings → Custom domains → Add custom domain
3. Enter the domain (e.g., `sandrasart.com`)
4. Azure verifies ownership by asking you to add a DNS TXT record — follow the prompt
5. Once verified, click Bind

### 4. TLS Certificate
Azure App Service automatically provisions and manages a free SSL certificate for custom domains. HTTPS will be active immediately after binding.

To use a custom/third-party certificate:
1. Obtain the `.pfx` file from your certificate provider
2. Portal → Frontend App Service → TLS/SSL settings → Private Key Certificates
3. Upload the `.pfx`
4. Add TLS/SSL binding with the certificate

### 5. Update Documentation
Once the domain is live:
- Update `README.md` with the production URL
- Update any GBP (Google Business Profile) or public listings with the custom domain
- Update `docs/client/` and `docs/handover/` with the final URL

## Verification
Test the custom domain works:
```bash
curl -I https://yourdomain.com
```
Expected response: `HTTP/1.1 200 OK` with HTTPS (no mixed-content errors in browser console).