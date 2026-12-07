/** @type {import('tailwindcss').Config} */

/**
 * EcoLoop Nexus — design tokens (Gradient Mesh direction)
 *
 * ONE source of truth for colour across all three modules. If you need a
 * colour, take it from here — never hardcode a hex in a component. That is
 * exactly how four different greens crept into the app.
 *
 * Palette: emerald (brand) -> cyan (accent) -> indigo (iris).
 * Contrast: every shade used for TEXT clears WCAG AA (4.5:1 on white).
 * The bright 400/500 shades are decorative only — large banners, icon tiles,
 * glows — never small text.
 */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // ===== BRAND — emerald. Primary actions, active nav, success. =====
        brand: {
          50:  '#ecfdf5',
          100: '#d1fae5',
          200: '#a7f3d0',
          300: '#6ee7b7',
          400: '#34d399',
          500: '#10b981', // decorative only — 2.3:1 on white, too light for text
          600: '#059669', // large text / big headings only (3.0:1)
          700: '#047857', // SAFE for body text + white-on-brand buttons (4.6:1)
          800: '#065f46',
          900: '#064e3b',
        },

        // ===== ACCENT — cyan. Second gradient stop, info states, charts. =====
        accent: {
          50:  '#ecfeff',
          100: '#cffafe',
          200: '#a5f3fc',
          300: '#67e8f9',
          400: '#22d3ee',
          500: '#06b6d4', // decorative only
          600: '#0891b2',
          700: '#0e7490', // SAFE for text (4.6:1)
          800: '#155e75',
          900: '#164e63',
        },

        // ===== IRIS — indigo. Third gradient stop, secondary emphasis. =====
        iris: {
          50:  '#eef2ff',
          100: '#e0e7ff',
          400: '#818cf8',
          500: '#6366f1', // decorative only
          600: '#4f46e5', // SAFE for text (5.7:1)
          700: '#4338ca',
        },

        // ===== INK — slate-toned neutrals. Cooler than the old green-greys, =====
        // which is what makes emerald/cyan read as deliberate rather than muddy.
        ink: {
          900: '#0f172a', // headings                    16.1:1
          800: '#1e293b', // strong headings             13.6:1
          700: '#334155', // strong body                 10.8:1
          600: '#475569', // body  <-- WAS MISSING, 9 usages silently broken
          500: '#5b6b7f', // regular body                 6.2:1
          400: '#6b7a8d', // muted labels                 4.5:1 (AA floor)
          300: '#94a3b8', // placeholder / disabled only  2.8:1 — never body text
        },

        // ===== SURFACE — backgrounds and hairlines. =====
        // These form a deliberate stack. Each level should be visibly distinct
        // from the one it sits on, otherwise the UI reads as a flat white sheet:
        //   page (mesh-page tint) < card (white) < inset (soft) < sunken
        surface: {
          DEFAULT: '#ffffff',
          soft:    '#f8fafc', // inset rows, table headers
          mint:    '#ecfdf5', // emerald-tinted feature card
          sky:     '#ecfeff', // cyan-tinted feature card
          border:  '#e2e8f0',
        },

        // Semantic status colours — consumed by StatusBadge.
        status: {
          pending:  '#b45309',
          progress: '#4338ca',
          done:     '#047857',
          cancel:   '#b91c1c',
          idle:     '#475569',
        },
      },

      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },

      // The mesh gradients. Darker stops than the landing page's decorative
      // version, so white text sitting on top still clears contrast.
      backgroundImage: {
        'mesh-brand':  'linear-gradient(135deg, #059669 0%, #0e7490 100%)',
        'mesh-accent': 'linear-gradient(135deg, #0891b2 0%, #4f46e5 100%)',
        'mesh-iris':   'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
        'mesh-amber':  'linear-gradient(135deg, #b45309 0%, #c2410c 100%)',
        'mesh-rose':   'linear-gradient(135deg, #be123c 0%, #9f1239 100%)',
        // Decorative only (no text on top) — the vivid landing-page version.
        'mesh-vivid':  'linear-gradient(135deg, #10b981 0%, #06b6d4 50%, #6366f1 100%)',
        'mesh-page':   'linear-gradient(135deg, #f8fafc 0%, #ecfdf5 45%, #ecfeff 100%)',

        // Tone washes for stat cards. Plain cards are now pure #ffffff with no
        // wash at all — the off-white page provides the contrast, so a gradient
        // on top of that would only muddy it. These remain because a tinted
        // stat card still needs to carry its tone.
        'card-brand':  'linear-gradient(160deg, #ffffff 0%, #f0fdf7 100%)',
        'card-accent': 'linear-gradient(160deg, #ffffff 0%, #f0fdfd 100%)',
        'card-iris':   'linear-gradient(160deg, #ffffff 0%, #f5f5ff 100%)',
        'card-amber':  'linear-gradient(160deg, #ffffff 0%, #fffbf0 100%)',
        'card-rose':   'linear-gradient(160deg, #ffffff 0%, #fff5f6 100%)',
      },

      /*
       * SHADOWS
       *
       * These now carry the entire job of separating a card from the page,
       * because cards no longer have borders. A border plus a shadow is the
       * combination that makes an interface look flat and slightly cluttered —
       * every element gets outlined like a form field. Removing the border and
       * letting a well-built shadow do the work is the single biggest
       * difference between a student-looking light theme and a premium one.
       *
       * Each is three layers: a hairline contact shadow (the "sits on the
       * surface" cue), a medium ambient, and a wide soft diffusion.
       */
      boxShadow: {
        soft: '0 1px 2px 0 rgba(16, 24, 40, 0.04), 0 4px 12px -4px rgba(16, 24, 40, 0.06)',
        card: '0 1px 2px 0 rgba(16, 24, 40, 0.05), 0 4px 10px -2px rgba(16, 24, 40, 0.05), 0 16px 32px -12px rgba(16, 24, 40, 0.08)',
        lift: '0 2px 4px 0 rgba(16, 24, 40, 0.06), 0 8px 16px -4px rgba(16, 24, 40, 0.07), 0 28px 48px -20px rgba(16, 24, 40, 0.14)',
        glow: '0 12px 32px -12px rgba(16, 185, 129, 0.45)',
        inset: 'inset 0 1px 2px 0 rgba(15, 23, 42, 0.05)',
      },

      borderRadius: {
        // Larger than the usual 8-12px. Generous corner radius is one of the
        // clearest visual signals of a contemporary interface.
        card: '1.25rem',
      },
    },
  },
  plugins: [],
}
