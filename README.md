# olympus-theme

The shared look of the [olympus-cluster](https://github.com/olympus-cluster) web apps: a [UIkit 3](https://getuikit.com) theme in LESS. Each app sets two colours and gets the rest: light and dark mode, readable text on every surface, fonts with Greek letters, and a logo.

[DESIGN.md](DESIGN.md) explains the look and the rules behind it.

## Use it in an Angular app

```sh
npm install https://github.com/olympus-cluster/olympus-theme/releases/download/v1.1.0/olympus-theme-1.1.0.tgz
```

`src/styles.less`:

```less
@import "olympus-theme/less/olympus.less";
@olympus-primary: #0b5f66;
@olympus-accent:  #a3263f;
```

An app that already has a palette here can import that instead: `@import "olympus-theme/palettes/hera.less";`

- Both colours must be plain colours such as `#0b5f66`, not CSS variables.
- **Primary** is where you are and what you can do. **Accent** is what needs attention, such as a count or "Overdue". Avoid pure red, green and amber: they belong to danger, success and warning, which are the same in every app.
- Dark mode follows the device. `<html data-theme="light">` or `"dark"` forces one.
- Needs LESS 4. `ng new --style=less` installs it; an app that used SCSS or CSS needs `npm install -D less@^4.2.0`. The theme uses a LESS plugin, which LESS 5 no longer supports.
- For a word that needs attention, such as "Overdue", use `<span class="ol-attention">`.

Create the app with `ng new <name> --ssr --style=less`. The theme adds about 170 kB of styles (19 kB compressed), so a growing app may pass Angular's 500 kB warning; raise the `initial` budget in `angular.json` when it does.

### Logo and icon

In `angular.json`, add to `assets`:

```json
{ "glob": "hera.svg", "input": "node_modules/olympus-theme/logos", "output": "logos" },
{ "glob": "hera-icon.svg", "input": "node_modules/olympus-theme/dist", "output": "logos" }
```

```html
<link rel="icon" href="/logos/hera-icon.svg">

<a class="uk-navbar-item uk-logo" href="/">
  <svg class="ol-logo" viewBox="0 0 64 64" aria-hidden="true"><use href="/logos/hera.svg#logo"/></svg> Hera
</a>
```

The logo takes the size and colour of the text around it.

### UIkit's JavaScript with server rendering

Menus, dialogs, tabs and icons need UIkit's JavaScript, which only runs in a browser. Load it after the first render:

```ts
import { afterNextRender, Component } from '@angular/core';

export class App {
  constructor() {
    afterNextRender(async () => {
      const [{ default: UIkit }, { default: Icons }] = await Promise.all([import('uikit'), import('uikit/dist/js/uikit-icons')]);
      UIkit.use(Icons);
    });
  }
}
```

TypeScript also needs `src/uikit.d.ts`:

```ts
declare module 'uikit';
declare module 'uikit/dist/js/uikit-icons';
```

Add `"allowedCommonJsDependencies": ["uikit"]` to the build options in `angular.json` to silence Angular's CommonJS warning.

UIkit moves some elements, such as dialogs, to the end of `<body>`. Don't put `@if` or `@for` directly around an element UIkit controls; keep it in the page and open it with `UIkit.modal('#id').show()`.

## Use it without LESS

`npm run build` writes one stylesheet per palette to `dist/`, with its fonts beside it. Copy `dist/hera.css` and `dist/fonts/`.

## Add an app

1. `palettes/<god>.less`: two colours, each with a few words on where it comes from.
2. `logos/<god>.svg`: one symbol on a 64 by 64 grid, following section 5 of DESIGN.md. Copy the shape of an existing file; the `id="logo"` group matters.
3. Add the palette to the table and the two colour tables in section 3 of DESIGN.md, then run `node scripts/design-tables.js`.
4. `npm test`. It checks the contrast of the new palette on every surface.

## Work on the theme

```sh
npm install
npm run demo   # http://localhost:4400, every component in every palette
npm test
```

| Path | What it holds |
|---|---|
| `less/olympus.less` | The entry point |
| `less/olympus-plugin.js` | Works out every colour from the two inputs |
| `less/palette.less` | Writes those colours as `--ol-*` variables for each mode and coloured surface |
| `less/tokens.less` | Points UIkit's variables at them; sizes, spacing, radius |
| `less/components/` | The look of each component |

## Licences

Olympus is under the [MIT License](LICENSE). GFS Didot and Commissioner are under the SIL Open Font License; copies are in `fonts/`. UIkit is MIT.
