# Pearl Dental

A dental clinic's website with online booking and the clinic's own desk. The design is our own. The rules in the parent folder's `CLAUDE.md` apply. This file adds what is specific to this app and wins where the two differ.

- **Look:** `src/app-config/pearl.css`. Colours are things in the room: `gum`, `wine`, `coral`, `mint`, `enamel`. `berry` is the red for text. Lalezar (`type-hero`, `type-display`, `type-heading`) for display, Readex Pro for the rest
- **Pictures:** `public/photos`, from Unsplash. No pictures of women, and none of the older doctor: the owner's choice
- **Voice:** Egyptian Arabic first, plain English second. Arabic is the starting language (`index.html`)
- **Motion** belongs to the public pages and has to mean something: the mouth opens, a bite is taken from a button, the appointment card prints. The desk (`/desk`) has none
- **The mouth:** `src/assets/icons/mouthShapes.ts` works out all 32 teeth from their widths. It is a mirror view: the patient's left is on the left. Teeth use the FDI numbers
- **Services, prices, doctors:** `src/lib/constants/clinic.ts`, the texts in `clinic.json`, and the rows in the `clinic` schema. Change all three together. The database has the last word
- **Times** are Cairo's everywhere. Use `@views/clinic` (`dayOf`, `startOf`, `formatTime`), never the browser's zone
- **Database:** the `clinic` schema of the shared `portfolio` project, with migration names starting `clinic_`. Everything is written through its functions (`book`, `move`, `cancel`, `set_status`…). An exclusion constraint makes double booking impossible
- **The desk** shows made-up patients to everyone except accounts listed in `clinic.staff`. Never show a visitor a real appointment
