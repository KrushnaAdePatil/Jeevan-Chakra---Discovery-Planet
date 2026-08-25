# Jeevan Chakra — Discovery Planet 🌍🌿

**Jeevan Chakra — Discovery Planet** is an interactive, single-screen encyclopedia of life on Earth. Dive from outer space through volumetric 3D clouds, oceans, and jungles to explore **1,909 species** organized across **34 Master Sections** covering every major biological kingdom—from Mammals, Birds, Fishes, and Butterflies to Trees, Flowers, Carnivorous Plants, Fungi, Microorganisms, Dinosaurs, and Ice Age Megafauna.

---

## ✨ Key Features

- **3D Earth Dive Intro (`Three.js` + `GSAP`):** Interactive Earth globe in space transitioning through 3D clouds, soaring birds, ocean, and jungle into the Kingdoms Hub.
- **34 Master Sections & 1,909+ Species:** Organized with priority ordering (everyday wildlife at the top; specialized, microscopic, and prehistoric kingdoms below) and unique cover photography for every section.
- **Rich Species Dossier:**
  - **Auto-Playing Wildlife Videos** with sound, automatic pause when opening YouTube or switching tabs, and full YouTube keyboard shortcuts (`Space`/`K` Play/Pause, `J`/`L`/`←`/`→` ±10s seek, hold `←`/`→` fast-scrub, `↑`/`↓` volume, `M` mute, `F` fullscreen, `0`–`9` jump %, `<`/`>` speed, `3× ←/→` previous/next species).
  - **Interactive Zoom & Pan Photo Gallery** (`100%`–`500%` zoom via wheel, double-click, or toolbar, with click/touch drag panning).
  - **Complete Profiles:** Diet, What It Eats, Natural Habitat, Scientific Taxonomy, Lifecycle Stages, Conservation Status, and 3+ Extraordinary Facts for every species.
- **17-Language Translation & Voice Narration:** Read and listen (`Web Speech API`) to any species dossier in **English, हिन्दी, मराठी, বাংলা, தமிழ், తెలుగు, ગુજરાતી, Español, Français, Deutsch, Português, Italiano, Русский, 日本語, 한국어, 中文, and العربية**.
- **Discovery Tools:**
  - **Surprise Me:** Opens a random species with a 5-second photo preview before auto-playing its video.
  - **Discovery Planet Quiz:** 5-question visual species quiz with balanced A/B/C/D options, score tracking, and direct links to species dossiers (returning straight to your quiz spot).
  - **Saved Collection (`localStorage`):** Bookmark favorite species across sessions.
  - **Smart Filters:** Search and filter by Subgroup, Diet, Region/Country, and Conservation Status.
- **Seamless Navigation & Mobile Support:** Full Browser Back/Forward (`history.pushState`/`popstate`), refresh persistence (`sessionStorage`), resume-where-you-left-off scroll/filter memory, and `100dvh` mobile-responsive layouts.

---

## 🛠️ Tech Stack

- **Framework & Language:** Next.js 16 (App Router), React 19, TypeScript 5
- **Styling & Animation:** Tailwind CSS 4, Framer Motion, GSAP, Lucide React
- **3D Graphics:** Three.js
- **Database / ORM:** PostgreSQL (`pg`), Drizzle ORM

---

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
