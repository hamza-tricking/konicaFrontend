# Image URL Handling Guide

## Overview
This guide explains how to properly handle image URLs in the Konica application, especially for Google Drive links and HTML encoding issues.

## 🎯 Problem Statement
- Google Drive share URLs don't work directly in `<img>` tags
- HTML encoding issues (`&amp;` instead of `&`) break image display
- Next.js Image component requires explicit domain configuration
- Forms need proper data extraction to avoid stale state issues

## 🛠️ Solution Components

### 1. Image Utils (`src/utils/imageUtils.ts`)

```typescript
/**
 * Converts Google Drive share URL to direct image URL
 * Handles: https://drive.google.com/file/d/FILE_ID/view
 * To: https://drive.google.com/uc?export=view&id=FILE_ID
 */
export const convertGoogleDriveUrl = (url: string): string => {
  if (!url) return url;
  
  // Decode HTML entities first (handle &amp; -> &)
  const decodedUrl = url.replace(/&amp;/g, '&');
  
  // Match Google Drive share URL format
  const googleDriveMatch = decodedUrl.match(/https:\/\/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  
  if (googleDriveMatch) {
    const fileId = googleDriveMatch[1];
    return `https://drive.google.com/uc?export=view&id=${fileId}`;
  }
  
  return decodedUrl;
};

/**
 * Processes image URL for form submission
 * Converts Google Drive URLs and validates them
 */
export const processImageUrl = (url: string): string | null => {
  if (!url) return null;
  
  const convertedUrl = convertGoogleDriveUrl(url);
  
  if (isValidImageUrl(convertedUrl)) {
    return convertedUrl;
  }
  
  return null;
};

/**
 * Decodes URL for display (handles HTML entities)
 * Use this when displaying images from database
 */
export const decodeImageUrl = (url: string): string => {
  if (!url) return url;
  
  // Decode HTML entities
  return url.replace(/&amp;/g, '&');
};
```

### 2. Next.js Configuration (`next.config.ts`)

```typescript
images: {
  remotePatterns: [
    {
      protocol: 'https',
      hostname: 'drive.google.com',
      port: '',
      pathname: '/**',
    },
    {
      protocol: 'https',
      hostname: 'media.istockphoto.com',
      port: '',
      pathname: '/**',
    },
    // Add other image domains as needed
  ],
},
```

## 📝 Implementation Steps

### Step 1: Form Submission (Backend Data)

**When creating/editing items with images:**

```typescript
// In form submission handler
const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  
  // Get current form values using FormData
  const form = e.target as HTMLFormElement;
  const formData = new FormData(form);
  
  const photo = formData.get('photo') as string || state.photo;
  
  // Process image URL before sending to backend
  const processedData = {
    name: formData.get('name'),
    description: formData.get('description'),
    photo: photo ? processImageUrl(photo) : null, // ✅ Key step
    // ... other fields
  };
  
  await onSubmit(processedData);
};
```

### Step 2: Form Input Requirements

**All form inputs need `name` attributes:**

```typescript
<input
  type="url"
  name="photo"  // ✅ Required for FormData extraction
  value={state.photo}
  onChange={(e) => handleChange('photo', e.target.value)}
  placeholder="Enter image URL"
/>
```

### Step 3: Image Display (Frontend)

**When displaying images from database:**

```typescript
import Image from 'next/image';
import { decodeImageUrl } from '@/utils/imageUtils';

// In component
{item.photo && (
  <Image 
    src={decodeImageUrl(item.photo)}  // ✅ Key step
    alt={item.name}
    width={40}
    height={40}
    className="w-10 h-10 rounded-full object-cover"
  />
)}
```

## 🔄 Complete Pattern

### For New Image-Enabled Forms:

1. **Add `name` attributes** to all form inputs
2. **Import `processImageUrl`** in form component
3. **Process image URL** in form submission
4. **Import `decodeImageUrl`** in display component
5. **Use Next.js Image** component with decoded URL
6. **Add domain** to `next.config.ts` if needed

### Example: New Service Form

```typescript
// ServiceFormModal.tsx
import { processImageUrl } from '@/utils/imageUtils';

const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  
  const form = e.target as HTMLFormElement;
  const formData = new FormData(form);
  
  const photo = formData.get('photo') as string;
  
  const serviceData = {
    name: formData.get('name'),
    photo: photo ? processImageUrl(photo) : null, // ✅ Process
    // ... other fields
  };
  
  await onSubmit(serviceData);
};

// Don't forget name attributes!
<input name="photo" type="url" value={photo} onChange={...} />
```

```typescript
// ServicesManagement.tsx
import Image from 'next/image';
import { decodeImageUrl } from '@/utils/imageUtils';

{service.photo && (
  <Image 
    src={decodeImageUrl(service.photo)} // ✅ Decode
    alt={service.name}
    width={40}
    height={40}
    className="w-10 h-10 rounded-full object-cover"
  />
)}
```

## 🚨 Common Mistakes to Avoid

### ❌ Wrong: Using stale state
```typescript
const photo = state.photo; // ❌ Stale state
```

### ✅ Right: Using FormData
```typescript
const photo = formData.get('photo') as string; // ✅ Current value
```

### ❌ Wrong: Direct state submission
```typescript
await onSubmit(state); // ❌ Stale data
```

### ✅ Right: Processed data submission
```typescript
const processedData = {
  ...state,
  photo: processImageUrl(photo) // ✅ Processed
};
await onSubmit(processedData);
```

### ❌ Wrong: Using regular img tag
```typescript
<img src={item.photo} /> // ❌ No decoding, no optimization
```

### ✅ Right: Using Next.js Image with decoding
```typescript
<Image 
  src={decodeImageUrl(item.photo)} // ✅ Decoded + optimized
  alt={item.name}
  width={40}
  height={40}
/>
```

## 🧪 Testing Checklist

When implementing image handling for a new feature:

- [ ] Form inputs have `name` attributes
- [ ] `processImageUrl` used in form submission
- [ ] `decodeImageUrl` used in image display
- [ ] Next.js Image component used
- [ ] Domain added to `next.config.ts` (if new domain)
- [ ] Google Drive URLs convert correctly
- [ ] HTML encoding issues resolved
- [ ] Images display properly in UI

## 🎯 Quick Reference

| Situation | Function to Use | When |
|-----------|------------------|-----|
| Form submission | `processImageUrl()` | Before sending to backend |
| Image display | `decodeImageUrl()` | When rendering from database |
| Google Drive URL | `convertGoogleDriveUrl()` | Internal use by processImageUrl |
| New domain | Add to `next.config.ts` | Before deployment |

## 📁 File Locations

- **Utils**: `src/utils/imageUtils.ts`
- **Config**: `next.config.ts`
- **Forms**: Component form submission handlers
- **Display**: Component render methods

## 🔍 Debugging Tips

1. **Check console logs** for `Sending [type] data:` messages
2. **Verify network requests** contain processed URLs
3. **Check database** that URLs are saved correctly
4. **Test Google Drive URLs** convert to direct format
5. **Verify Next.js config** includes required domains

---

**Remember**: Always use FormData for current form values and process/decode URLs appropriately!
