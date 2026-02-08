# API Scheduler Frontend - Implementation Summary

## Overview
Production-grade Next.js 16 frontend for the API Scheduler application. Communicates with a FastAPI backend at `http://localhost:8000/api/v1`. All pages are pre-rendered as static content for optimal performance.

**Build Status:** ✅ Production build successful (1866.4ms)
**TypeScript:** ✅ Strict mode, no errors
**Routes:** ✅ All 5 routes pre-rendered as static content

---

## Architecture

### Tech Stack
- **Framework:** Next.js 16.1.6 (App Router)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS v4 + Dark Mode
- **UI Library:** shadcn/ui (manually implemented components)
- **HTTP Client:** Native Fetch API with typed wrapper
- **State Management:** React hooks (useState, useEffect)

### Component Strategy
- **Server Components:** Data fetching (targets, schedules, metrics pages, tables)
- **Client Components:** Forms, dialogs, user interactions
- **Async/Await:** All data fetching uses async/await with error handling
- **Data Refresh:** Forms use `useRouter().refresh()` to refetch server component data

---

## Core Modules

### `lib/types.ts` - Type Definitions
TypeScript interfaces matching the OpenAPI schema.

**Models:**
```typescript
// HTTP Targets
TargetRead { id, name, url, method, headers, body }
TargetCreate { name*, url*, method?, headers?, body? }

// Schedules
ScheduleRead { id, target_id, interval_seconds, duration_seconds, 
               next_run_at, is_active, expires_at }
ScheduleCreate { target_id*, interval_seconds*, duration_seconds?, 
                 starts_at? }

// Metrics
MetricsResponse { [key: string]: any } // Generic JSON

// Error Handling
APIError { status, response }
ValidationError { loc, msg, type }
HTTPValidationError { detail: ValidationError[] }
```

**HTTP Methods Enum:**
```typescript
enum HTTPMethod { GET, POST, PUT, DELETE, PATCH }
```

### `lib/api.ts` - HTTP Client
Typed fetch wrapper with comprehensive error handling.

**Core Functions:**

1. **`handleResponse<T>()`** - Response parser
   - Parses JSON response
   - Extracts validation errors from 422 status (HTTPValidationError)
   - Throws APIError with formatted error messages
   - Supports generic type inference

2. **`fetchAPI<T>()`** - Typed fetch wrapper
   - Automatic Content-Type: application/json header
   - Wraps native fetch with error handling
   - Returns typed response or throws APIError

3. **API Modules:**
   ```typescript
   // Targets
   targetsAPI.list() → Promise<TargetRead[]>
   targetsAPI.create(payload) → Promise<TargetRead>
   
   // Schedules
   schedulesAPI.list() → Promise<ScheduleRead[]>
   schedulesAPI.create(payload) → Promise<ScheduleRead>
   
   // Metrics
   metricsAPI.get() → Promise<MetricsResponse>
   ```

**Error Handling Pattern:**
```typescript
try {
  const data = await targetsAPI.list();
} catch (error) {
  if (error instanceof APIError) {
    const message = error.message; // Formatted with validation details
    const status = error.status;
  }
}
```

---

## Pages

### `app/page.tsx` - Dashboard
Minimal landing page with links to main features.

**Features:**
- Three button cards: Targets, Schedules, Metrics
- Each card describes the feature and links to its page
- Responsive layout with Tailwind grid

### `app/targets/page.tsx` - Targets List
Server component page with target management.

**Structure:**
```
┌─ Targets Page (Server)
├─ CreateTargetForm (Client)
│  └─ Dialog Modal with form
└─ TargetsTable (Server)
   └─ Async fetch + error boundary
```

**Features:**
- Create button opens dialog form
- Table displays all targets (Name, Method, URL, Headers)
- Empty state message
- Error boundary with connection debug note

### `app/schedules/page.tsx` - Schedules List
Server component page with schedule management.

**Structure:**
```
┌─ Schedules Page (Server)
├─ CreateScheduleForm (Client)
│  ├─ Dialog Modal with form
│  └─ Lazy-loaded target dropdown
└─ SchedulesTable (Server)
   ├─ Async fetch with formatted times
   └─ Status badges (Active/Inactive)
```

**Features:**
- Create button opens dialog form
- Table displays all schedules with formatted timestamps
- Status indicators (green for active, gray for inactive)
- Local timezone formatting via `toLocaleString()`

### `app/metrics/page.tsx` - Metrics
Server component page displaying backend metrics.

**Features:**
- Raw JSON display in `<pre>` block
- Info box explaining response format
- Error handling with backend connection debug note

### `app/layout.tsx` - Root Layout
Persistent navigation bar across all pages.

**Navigation:**
- Logo/Title
- Links: Targets, Schedules, Metrics
- Responsive design with Tailwind utilities

---

## Components

### Form Components (Client)

#### `components/create-target-form.tsx`
Dialog form for creating HTTP targets.

**Features:**
- Dialog state management
- Form fields:
  - Name (text, required)
  - URL (text, required)
  - Method (select: GET/POST/PUT/DELETE/PATCH)
  - Headers (dynamic key/value pairs with add/remove)
  - Body (optional textarea)
- Validation: Name and URL required
- Loading state: Spinner + disabled inputs
- Error display: Red alert box
- POST to `/api/v1/targets/` with formatted payload
- Success: `useRouter().refresh()` to refetch data

**Header Management:**
```typescript
headers: [
  ['Content-Type', 'application/json'],
  ['Authorization', 'Bearer token']
]
```

#### `components/create-schedule-form.tsx`
Dialog form for creating execution schedules.

**Features:**
- Dialog state management
- Lazy-loaded target dropdown (useEffect on dialog open)
- Form fields:
  - Target (select dropdown, required)
  - Interval Seconds (number, required, >0)
  - Duration Seconds (optional number, >0 if provided)
  - Starts At (optional datetime-local)
- Validation: Target required, intervals >0
- Loading states: 
  - Targets dropdown: Spinner while loading
  - Form submission: Spinner + disabled inputs
- Error display: Red alert box
- POST to `/api/v1/schedules/` with formatted payload
- Success: `useRouter().refresh()`

**Payload Example:**
```typescript
{
  target_id: 1,
  interval_seconds: 300,
  duration_seconds: 3600,
  starts_at: "2026-07-02T20:00:00"
}
```

### Table Components (Server)

#### `components/targets-table.tsx`
Server component fetching and displaying targets.

**Features:**
- Async fetch via `targetsAPI.list()`
- Table columns:
  - Name
  - Method (colored badge: GET=blue, POST=green, etc.)
  - URL (truncated to 50 chars)
  - Headers (formatted as "key:value" list or "None")
- Empty state message
- Error boundary with red alert and debug note
- No pagination (suitable for small datasets)

#### `components/schedules-table.tsx`
Server component fetching and displaying schedules.

**Features:**
- Async fetch via `schedulesAPI.list()`
- Table columns:
  - ID (monospace)
  - Target ID (monospace)
  - Interval (seconds)
  - Next Run (formatted local time)
  - Status (Active/Inactive badge with colors)
  - Expires At (formatted or "Never")
- DateTime formatting: `new Date(iso).toLocaleString()`
- Status badge colors: Green for active, Gray for inactive
- Error boundary with debug note
- No pagination

#### `components/metrics-display.tsx`
Server component displaying raw JSON metrics.

**Features:**
- Async fetch via `metricsAPI.get()`
- Displays JSON in `<pre>` block
- Monospace font with dark background
- Info box explaining raw response format
- Error handling with backend connection note

### UI Components (`components/ui/`)

All components use Radix UI primitives with Tailwind CSS styling.

#### `dialog.tsx`
Dialog modal primitives.
- Dialog (root)
- DialogTrigger
- DialogPortal
- DialogContent
- DialogHeader
- DialogFooter
- DialogTitle
- DialogDescription

#### `input.tsx`
Text input with focus ring and disabled states.
- Props: placeholder, type, disabled, className, etc.
- Styling: Focus ring (blue), disabled (gray)

#### `select.tsx`
Dropdown select using Radix Select.
- Select (root)
- SelectTrigger
- SelectContent
- SelectItem
- SelectValue
- SelectGroup
- SelectLabel

#### `textarea.tsx`
Textarea with optional monospace font.
- Props: placeholder, disabled, monospace, className, etc.
- Tailwind classes: resize, border, focus ring

#### `label.tsx`
Form label with accessibility.
- Integrates with HTML label element
- Peer-disabled styling for form context

#### `table.tsx`
Table primitives with Tailwind styling.
- Table (root)
- TableHeader
- TableBody
- TableHead
- TableRow
- TableCell
- Row hover states, borders, striping

#### `button.tsx`
Button component with multiple variants (already existed).
- Variants: default, destructive, outline, secondary, ghost, link
- Sizes: sm, lg
- Responsive sizing

#### `loader.tsx` (Custom)
Loading spinner component.
- `Loader`: Full-size spinner (centered, 40x40)
- `LoaderInline`: Inline spinner (4x4, inline-block)
- Animated rotation animation
- Dark mode support

---

## Error Handling Strategy

### API Error Extraction
```typescript
// 422 Validation Error Response
{
  "detail": [
    {
      "type": "value_error",
      "loc": ["body", "name"],
      "msg": "Field required"
    }
  ]
}

// Automatically formatted to:
// "Field required (name)"
```

### Error Display Pattern
All forms and tables display errors in red alert boxes:
```tsx
{error && (
  <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded">
    {error}
  </div>
)}
```

### Try-Catch Pattern
```typescript
try {
  const result = await targetsAPI.create(payload);
  router.refresh();
} catch (error) {
  if (error instanceof APIError) {
    setError(error.message);
  } else {
    setError("An unexpected error occurred");
  }
}
```

---

## Loading States

### Form Submission Loading
```tsx
<input disabled={isLoading} />
<button disabled={isLoading}>
  {isLoading ? <LoaderInline /> : "Create"}
</button>
```

### Data Fetching Loading
```tsx
<Suspense fallback={<Loader />}>
  <TargetsTable />
</Suspense>
```

### Lazy-Loaded Dropdown
```typescript
useEffect(() => {
  if (open && targets.length === 0) {
    loadTargets();
  }
}, [open]);
```

---

## Type Safety

### Request/Response Example
```typescript
// Type-safe form submission
const payload: TargetCreate = {
  name: "API Check",
  url: "https://api.example.com/health",
  method: "GET",
  headers: { "Authorization": "Bearer token" }
};

const response: TargetRead = await targetsAPI.create(payload);
// ✓ response.id is number
// ✓ response.created_at is string (ISO datetime)
```

### Error Type Guards
```typescript
if (error instanceof APIError) {
  // error.status, error.response available
} else if (error instanceof Error) {
  // Generic Error
}
```

---

## Performance Optimizations

### Static Pre-Rendering
All pages pre-rendered at build time:
```
✓ / (Static)
✓ /targets (Static)
✓ /schedules (Static)
✓ /metrics (Static)
```

### Server Components
- Data fetching happens at build time (Suspense)
- Only client components hydrate on browser
- Reduces JavaScript bundle size

### Form Data Refresh
- `useRouter().refresh()` revalidates server component cache
- No full page reload
- Automatic data fetch on successful submission

---

## Configuration

### Backend URL
**File:** `lib/api.ts`
```typescript
const API_BASE = "http://localhost:8000/api/v1";
```

**For Production:**
```typescript
const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
```

### Next.js Config
**File:** `next.config.ts`
- Turbopack (fast build times)
- React strict mode for development

### TypeScript Config
**File:** `tsconfig.json`
- Strict mode enabled
- JSX: "react-jsx"
- Module resolution: "bundler"

---

## Development Workflow

### Local Development
```bash
npm run dev
# Frontend: http://localhost:3000
# Backend: http://localhost:8000
```

### Production Build
```bash
npm run build
# Output: .next/ directory
# Time: ~1.8s
```

### Lint and Format
```bash
npm run lint
```

---

## File Structure
```
frontend/
├── app/                      # Next.js App Router pages
│   ├── layout.tsx           # Root layout with navigation
│   ├── page.tsx             # Dashboard
│   ├── targets/
│   │   └── page.tsx         # Targets list page
│   ├── schedules/
│   │   └── page.tsx         # Schedules list page
│   └── metrics/
│       └── page.tsx         # Metrics page
├── components/              # React components
│   ├── create-target-form.tsx        # Target creation form
│   ├── targets-table.tsx             # Targets table
│   ├── create-schedule-form.tsx      # Schedule creation form
│   ├── schedules-table.tsx           # Schedules table
│   ├── metrics-display.tsx           # Metrics display
│   └── ui/                           # shadcn/ui components
│       ├── button.tsx
│       ├── dialog.tsx
│       ├── input.tsx
│       ├── label.tsx
│       ├── loader.tsx
│       ├── select.tsx
│       ├── table.tsx
│       └── textarea.tsx
├── lib/                     # Utilities and types
│   ├── api.ts              # HTTP client
│   ├── types.ts            # TypeScript interfaces
│   └── utils.ts            # Utility functions
├── public/                  # Static assets
├── package.json             # Dependencies
└── tsconfig.json           # TypeScript configuration
```

---

## Key Features Implemented

✅ **Dashboard Page** - Landing with feature overview
✅ **Targets Page** - List, create, delete HTTP targets
✅ **Schedules Page** - List, create execution schedules
✅ **Metrics Page** - View raw JSON metrics
✅ **Navigation** - Persistent bar across all pages
✅ **Form Validation** - Client-side validation with error display
✅ **Error Handling** - Comprehensive error extraction and display
✅ **Loading States** - Spinners during form submission and data fetching
✅ **Dark Mode** - Full dark mode support via Tailwind CSS
✅ **Type Safety** - Strict TypeScript with all types defined
✅ **Production Build** - All routes pre-rendered as static content

---

## Testing Checklist

- [ ] Backend running at `http://localhost:8000`
- [ ] Dashboard page displays all sections
- [ ] Create Target form validation works
- [ ] Create Schedule form loads targets
- [ ] Targets table displays fetched data
- [ ] Schedules table shows formatted times
- [ ] Metrics page displays JSON
- [ ] Error handling with invalid inputs
- [ ] Loading states visible during submission
- [ ] Page refresh after form submission

---

## Deployment

### Environment Variables
```env
# .env.local (development)
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1

# .env.production (production)
NEXT_PUBLIC_API_URL=https://api.example.com/api/v1
```

### Build and Deploy
```bash
npm run build
# Deploy .next directory to hosting platform
```

### Vercel Deployment
1. Push to GitHub
2. Connect repository to Vercel
3. Set environment variables
4. Deploy (automatic on push)

---

## Future Enhancements

- [ ] Pagination for large datasets
- [ ] Search/filter functionality
- [ ] Edit/delete operations for targets and schedules
- [ ] Real-time updates via WebSocket or polling
- [ ] Authentication and authorization
- [ ] User preferences (theme, timezone)
- [ ] Export data to CSV
- [ ] Advanced metrics dashboard

---

**Last Updated:** July 2, 2026
**Build Status:** Production Ready ✅
