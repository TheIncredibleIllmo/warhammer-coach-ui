# UI

React app of Road to 1000, a coach for new Warhammer 40,000 players. Design: [docs/frontend-design.md](https://github.com/TheIncredibleIllmo/warhammer-coach/blob/main/docs/frontend-design.md).

```bash
npm install
npm run dev:mock     # no back end needed, MSW answers
npm run storybook    # every component and page state on port 6006
npm run check        # lint and types
npm test             # unit, integration and story tests
npm run api:types    # after a change of the API contract; needs the API repo beside this one
```

The Storybook tests need Chromium once: `npx playwright install chromium`.

> Unofficial fan project, not affiliated with Games Workshop.
