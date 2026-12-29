# My Lists

Keep lists of TV shows, movies, games and more. Data is stored on the phone in SQLite.

## Run it

    pnpm install
    pnpm expo start

Scan the QR code with Expo Go (SDK 58). Phone and computer must be on the same Wi-Fi.
This app is made for phones; the web version (`w`) is not set up.

## Code

- `src/db.ts` database tables and queries
- `src/HomeScreen.tsx` all lists
- `src/ListScreen.tsx` one list, with search and filters
- `src/ItemForm.tsx` add and edit an item
- `src/ui.tsx` colors and shared components
