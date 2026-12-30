# UI

React app. Design: [docs/frontend-design.md](../docs/frontend-design.md).

```bash
npm run dev:mock     # no back end needed, MSW answers
npm run storybook    # every component and page state on port 6006
npm run check        # lint, types, API contract
npm test             # unit, integration and story tests
```

The Storybook tests need Chromium once: `npx playwright install chromium`.
