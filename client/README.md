# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## Styling convention

All styling lives in style modules under `src/components/styles` — never inline in JSX.

- Every component/page `Foo.jsx` has a matching `src/components/styles/Foo.styles.js` that exports `export const styles = { ... }`, a plain object of MUI `sx` objects keyed by element role (`styles.root`, `styles.card`, `styles.title`, ...).
- JSX only references them: `<Box sx={styles.card}>`. Combine with the array form when needed: `sx={[styles.chip, selected && styles.chipSelected]}`.
- Values that depend on props, state or the theme are functions that return the style: `styles.bar(left, width)` or `(theme) => ({ ... })`.
- All `.styles.js` files live in `src/components/styles/`. Styles shared by more than one component live in `src/components/styles/common.styles.js` and are referenced from each component's `.styles.js` (`title: common.authTitle`).
- Use theme tokens (`"text.secondary"`, `"divider"`, `brand.*`) instead of hard-coded colours wherever a token exists.
- For plain DOM elements (`<img>`), export a style object and pass it by reference: `style={styles.image}`.
- `sx={{ ... }}` / `style={{ ... }}` object or arrow literals in JSX are rejected by ESLint (`no-restricted-syntax`, see `eslint.config.js`); `npm run lint` must pass.
- Moving styles must never change visual output. Presentation only: no logic in `.styles.js` beyond building the style value.
