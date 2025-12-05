# Xpand Form Suite - Design Guidelines

## Design Approach

**System-Based Design with Modern SaaS Patterns**

This form builder follows productivity-focused design principles inspired by Linear, Notion, and Airtable. The emphasis is on clarity, efficiency, and professional credibility suitable for healthcare/compliance contexts.

**Core Principles:**
- Information hierarchy through typography and spacing
- Clean, spacious layouts that reduce cognitive load
- Consistent, predictable interactions
- Professional aesthetic that builds trust

---

## Typography System

**Font Stack:** Inter (primary), SF Pro Display (fallback)
- Use via Google Fonts CDN: `@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap')`

**Hierarchy:**
- **Page Titles:** text-3xl, font-semibold (Admin Dashboard, Form Builder)
- **Section Headers:** text-2xl, font-semibold
- **Card Titles:** text-lg, font-medium
- **Body/Labels:** text-base, font-normal
- **Descriptions/Helper Text:** text-sm, font-normal
- **Metadata/Timestamps:** text-xs, font-normal

**Line Heights:**
- Headlines: leading-tight
- Body text: leading-relaxed
- Dense data tables: leading-snug

---

## Layout & Spacing System

**Spacing Primitives:** Use Tailwind units: 2, 4, 6, 8, 12, 16, 24
- Component padding: p-4 to p-8
- Section spacing: mb-8 to mb-12
- Card gaps: gap-6
- Form field spacing: space-y-4
- Between major sections: mb-16 to mb-24

**Container System:**
- **Admin pages:** max-w-7xl mx-auto px-6 py-8
- **Form builder:** max-w-6xl mx-auto px-6 py-6
- **Public forms:** max-w-2xl mx-auto px-4 py-12
- **Full-width tables:** w-full with inner max-w-7xl

**Grid Patterns:**
- Form list cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6
- Field editor: Single column with right sidebar for properties
- Submission table: Full-width responsive table

---

## Component Library

### Navigation & Shell

**Admin Header:**
- Fixed top navigation: h-16, border-b
- Logo/brand: left-aligned, text-xl font-semibold
- Admin indicator badge: "Admin Panel" with admin icon
- No extensive navigation needed (simple MVP)

**Sidebar (Optional for Form Builder):**
- Left sidebar: w-64, fixed position
- Section list with expand/collapse
- Field palette below

### Admin Dashboard Components

**Form Card:**
- Rounded corners: rounded-lg
- Border: border
- Padding: p-6
- Shadow on hover: hover:shadow-md transition
- Layout: Vertical stack
  - Title: text-lg font-semibold mb-2
  - Description: text-sm mb-4 line-clamp-2
  - Metadata row: flex justify-between items-center text-xs
  - Action buttons row: flex gap-2 mt-4

**Action Buttons:**
- Primary CTA: "Create New Form" - large button, px-6 py-3, rounded-lg, font-medium
- Secondary actions: Icon buttons or text links
- Danger actions (delete): Icon with confirm dialog

**Empty State:**
- Centered layout: min-h-screen flex items-center justify-center
- Icon (document outline): size-16 mb-4
- Headline: text-xl font-semibold mb-2
- Description: text-sm mb-6
- CTA button: Primary style

### Form Creation Flow

**Natural Language Input:**
- Large textarea: min-h-32, rounded-lg, border, p-4
- Placeholder with example
- Character count indicator
- Generate button: Primary style, full-width on mobile

**PDF Upload Zone:**
- Drag-and-drop area: border-2 border-dashed rounded-lg p-12
- Icon (cloud upload): size-12
- Instructions: text-center
- File restrictions note: text-xs

**Loading States:**
- Spinner with message: "Analyzing PDF..." or "Generating form..."
- Progress indication if possible

### Form Builder Interface

**Canvas Layout:**
- Two-column split: 2/3 canvas, 1/3 properties panel on desktop
- Stacked on mobile

**Canvas Area:**
- Form preview container: rounded-lg, border, p-8
- Title/description editable inline: Click to edit pattern
- Section cards: mb-8, border, rounded-lg, p-6
- Field items: flex layout with drag handle + content + actions

**Field Item:**
- Border-b between fields (except last)
- Padding: py-4
- Layout: Drag handle | Icon | Label | Type badge | Required toggle | Edit/Delete icons
- Hover state: slight background change

**Properties Panel:**
- Sticky position
- Sections: Field Type, Label, Options, Validation
- Input groups: mb-4 spacing
- Toggle switches for boolean properties
- Dropdown for field type selection

**Section Management:**
- Add section button: Dashed border button, w-full
- Section header: Editable title with delete icon
- Collapsible sections

### Public Form Renderer

**Form Container:**
- Clean, centered layout
- Ample whitespace
- Form header: mb-12
  - Title: text-3xl font-bold mb-4
  - Description: text-lg

**Form Sections:**
- Section spacing: mb-12
- Section title: text-xl font-semibold mb-6, border-b pb-3

**Form Fields:**
- Consistent field layout: mb-6
- Label: text-sm font-medium mb-2, required indicator (*)
- Input fields: p-3, rounded-lg, border, w-full
- Helper text below: text-xs mt-1
- Error states: Red border, error message in red text

**Field Types:**
- Text/Email/Phone: Standard input, h-12
- Textarea: min-h-32
- Date: Native date picker
- Dropdown: Custom styled select with chevron icon
- Radio/Checkbox: Custom styled with labels, gap-3
- Multi-select: Checkbox group in border container

**Submit Section:**
- Prominent submit button: w-full md:w-auto px-12 py-4, text-lg
- Margin: mt-12

**Success State:**
- Replace form with success card
- Checkmark icon: size-16
- Success message: text-2xl font-semibold
- Next steps or close button

### Submissions View

**Table Layout:**
- Responsive table: Horizontal scroll on mobile
- Header row: font-semibold, border-b-2
- Data rows: border-b, hover:bg change
- Cell padding: px-4 py-3
- Actions column: Icon buttons (View, Export)

**Submission Detail Modal:**
- Overlay with modal: max-w-2xl
- Header: Submission ID + timestamp
- Content: Two-column layout for field label: value pairs
- Close button: top-right

**Export Button:**
- Icon (download) + "Export CSV"
- Secondary button style

---

## Icons

**Icon Library:** Heroicons via CDN
```html
<script src="https://cdn.jsdelivr.net/npm/heroicons@2.0.18/24/outline/index.js"></script>
```

**Icon Usage:**
- Document: Form cards, empty states
- Plus: Add actions
- Pencil: Edit actions
- Trash: Delete actions
- Cloud upload: PDF upload
- Bars (drag handle): Reorderable items
- Check: Success states, checkboxes
- X: Close, remove actions
- Download: Export
- Cog: Settings/properties

---

## Interactions & States

**Button States:**
- Default: Clear hierarchy
- Hover: Subtle background shift, no color change
- Active: Slight scale down
- Disabled: Reduced opacity, cursor-not-allowed

**Form Validation:**
- Real-time validation on blur
- Inline error messages
- Scroll to first error on submit

**Drag & Drop:**
- Drag handle visible on hover
- Dragging: Opacity reduced, cursor-move
- Drop zones: Dashed border indicator

**Loading:**
- Skeleton screens for data fetching
- Inline spinners for actions
- Full-page spinner for major transitions

---

## Images

No hero images or decorative imagery needed. This is a utility-focused B2B tool where:
- Empty states use icons instead of illustrations
- Form previews show actual form content
- Focus remains on functionality over visual flourish

---

## Responsive Behavior

**Breakpoints:**
- Mobile: base (< 768px) - stacked layouts, full-width buttons
- Tablet: md (768px+) - two-column grids
- Desktop: lg (1024px+) - three-column grids, sidebars appear

**Mobile Optimizations:**
- Hamburger menu if navigation grows
- Bottom sheet for properties panel
- Simplified table to cards
- Full-width form fields

---

## Accessibility

- All form inputs have associated labels
- Focus indicators on all interactive elements
- Keyboard navigation support (Tab, Enter, Escape)
- ARIA labels for icon-only buttons
- Color contrast ratios meet WCAG AA standards
- Error messages announced to screen readers