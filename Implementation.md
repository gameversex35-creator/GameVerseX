# GameVerseX Website — Exact UI & Layout Implementation

You are working on the **GameVerseX Website** project.

Project folder: `GameVerseX_website`

Your first task is to build the complete basic website structure and UI by carefully studying the two reference images already provided in the Antigravity workspace.

## 1. Reference Images — Mandatory

There are two reference images in the Antigravity folder:

**Reference 1 — Main Website Structure**
`Gemini_Generated_Image_k4mwfsk4mwfsk4mw.png`

This is the primary reference for the overall website design, homepage layout, visual identity, navigation, content arrangement, spacing, and overall appearance.

**Reference 2 — Website Sections**
`Website_sections.png`

This reference defines the individual website sections and their page layouts.

### Important instructions
- Open and inspect BOTH images before writing any code.
- Study the complete layout, including small visual details.
- Follow the reference images as closely as possible.
- Do not create your own alternative design.
- Do not rearrange sections or invent a different layout.
- Do not omit any visible section.
- Preserve the visual hierarchy, alignment, proportions, spacing, colors, typography, card arrangements, and component placement.
- If a detail is unclear, use the closest reasonable interpretation of the reference rather than redesigning it.
- The reference images are the source of truth.

## 2. Project Objective

Build a complete, responsive, frontend-only GameVerseX website foundation.

The website must have a consistent design system and dedicated pages for all four main modules:

1. Plugin Store
2. Game Hub Guide
3. Marketplace
4. Game Discovery

Create the homepage and all required navigation routes.

The website should feel like one unified gaming platform, not four unrelated websites.

## 3. Development Approach

Before coding:

1. Inspect the existing project folder.
2. Check whether a frontend project already exists.
3. Inspect the two reference images.
4. Prepare a clean and scalable folder structure.
5. Identify reusable UI components.
6. Then implement the website.

Do not unnecessarily overwrite existing files or replace working configurations.

If the project is empty, initialize a suitable modern frontend project.

Preferred stack:
- React
- TypeScript
- Vite
- Tailwind CSS, if appropriate
- Lucide React for icons

Avoid unnecessary dependencies.

## 4. Website Structure

Implement the following pages and navigation:

### A. Home Page
Reproduce the homepage according to the main reference image.

Include every section visible in the reference, maintaining its original structure and visual hierarchy.

### B. Plugin Store
Create a dedicated Plugin Store page.

Build its visual layout using the Website_sections.png reference.

Use placeholder plugin cards, images, categories, and descriptions where actual content is unavailable.

### C. Game Hub Guide
Create a dedicated Game Hub Guide page.

Follow its corresponding reference layout.

Use placeholder game guides, tutorial cards, and article content.

### D. Marketplace
Create a dedicated Marketplace page.

Follow its corresponding reference layout.

Use placeholder marketplace listings and product cards.

### E. Game Discovery
Create a dedicated Game Discovery page.

Follow its corresponding reference layout.

Use placeholder game cards, banners, categories, and game information.

## 5. UI and Design Requirements

The most important requirement is visual accuracy.

- Match the reference images as closely as possible.
- Maintain consistent typography throughout the website.
- Match the reference colors and backgrounds.
- Reproduce card shapes, borders, shadows, and spacing.
- Maintain consistent button styles.
- Use appropriate gaming-related placeholder images.
- Maintain the same navigation and section hierarchy.
- Ensure that all pages feel visually connected.
- Make the website responsive for desktop, tablet, and mobile.
- Avoid unnecessary animations and visual effects.
- Do not introduce excessive neon or RGB effects unless they appear in the references.

Do not simplify the reference design just to make implementation easier.

## 6. Navigation and Routing

Implement working navigation between:
- Home
- Plugin Store
- Game Hub Guide
- Marketplace
- Game Discovery

Use proper frontend routing.

All navigation links should open their respective pages without reloading the entire application unnecessarily.

Maintain consistent header, footer, and shared layout components wherever the reference indicates they should be shared.

## 7. Functionality — NOT REQUIRED YET

This is only the first development stage.

Do NOT implement:
- MongoDB connection
- Backend APIs
- Authentication systems
- Payment systems
- Plugin installation
- Actual marketplace transactions
- Complex search functionality
- User review submission
- Real-time features
- Admin dashboard logic

Use static placeholder data to demonstrate how the finished website will look.

Buttons and controls can have visual states, but do not pretend that unfinished backend functionality works.

Keep the code organized so these features can be implemented later.

## 8. Code Architecture

Create a modular and maintainable structure.

Suggested structure:

src/
  assets/
  components/
    layout/
    common/
    cards/
  pages/
    Home/
    PluginStore/
    GameHubGuide/
    Marketplace/
    GameDiscovery/
  data/
  hooks/
  styles/
  types/
  App.tsx
  main.tsx

You may adjust this structure when necessary, but keep pages, components, and placeholder data organized separately.

Avoid putting the entire website into one large component.

## 9. Quality Verification

After implementation:

1. Run the development server.
2. Check that every route opens correctly.
3. Check that there are no missing assets.
4. Check the browser console for errors.
5. Check responsive behavior.
6. Verify that all required sections are present.
7. Compare the finished UI against BOTH reference images.
8. Fix noticeable differences in layout, spacing, sizing, and styling.

Do not claim that the design matches perfectly without actually checking it.

## 10. Final Report

When finished, provide:

- Project structure created.
- Pages implemented.
- Shared components created.
- Technologies used.
- Commands to run the website.
- Any differences from the reference images that still need attention.
- Confirmation that backend and functionality have intentionally been left for the next development stage.

## FINAL PRIORITY

**Reproduce the UI and design structure shown in the two supplied reference images as accurately as possible.**

Do not redesign, reinterpret, or unnecessarily improve the design.

Build the complete GameVerseX website foundation first. Actual functionality will be developed and distributed among the team members in a later stage.

Start by inspecting both reference images and the existing project folder.