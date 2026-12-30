# @harjs/react-ui

A lightweight, premium, and fully type-safe UI component library built explicitly for modern React and Next.js applications to streamline application development.

[![npm version](https://img.shields.io/npm/v/@harjs/react-ui.svg?style=flat-square)](https://www.npmjs.com/package/@harjs/react-ui)
[![npm downloads](https://img.shields.io/npm/dm/@harjs/react-ui.svg?style=flat-square)](https://www.npmjs.com/package/@harjs/react-ui)
[![license](https://img.shields.io/npm/l/@harjs/react-ui.svg?style=flat-square)](https://github.com/kaancetin-f/harjs-design-react-ui/blob/main/LICENSE)
[![bundle size](https://img.shields.io/bundlephobia/minzip/@harjs/react-ui?style=flat-square)](https://bundlephobia.com/package/@harjs/react-ui)

---

## Features

- **Rich Component Ecosystem**: Out-of-the-box support for advanced architectural layout systems including dynamic Data Tables, Kanban Boards, Navigation Menus, Wizards (Steps), and Data Visualization Charts.
- **Strict Type-Safety**: Fully engineered with TypeScript generics and atomic prop-types, giving you predictive IntelliSense and rigid compile-time validations for complex structures like nested table filters and form models.
- **Integrated Form Validation**: Embedded runtime validation architectures equipped with step-by-step layout tracking, shape restrictions, and automatic UX viewport scrolling capabilities.
- **Granular Atomic Customization**: Built without monolithic design restrictions; every single foundation relies on independent atomic props (Variants, Colors, Sizes, Icons, Borders) allowing infinite flexibility without style pollution.

---

## Installation

To inject this package into your user interface layer workspace, execute the command corresponding to your package manager:

```bash
npm install @harjs/react-ui
```

## Usage

Import the stylesheet once at your app's entry point (for example `app/layout.tsx`, `pages/_app.tsx` or `main.tsx`). Components ship without CSS imports, so they render unstyled without it.

```tsx
import "@harjs/react-ui/styles.css";
import { Button } from "@harjs/react-ui";

export default function App() {
  return <Button>Save</Button>;
}
```

## Documentation

The docs site is [harjs.design](https://harjs.design). Its source lives in the [harjs-docs](https://github.com/kaancetin-f/harjs-docs) repository, together with the docs for `@harjs/vue-ui`.
