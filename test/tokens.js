/** Reads the --ol-* tokens of each scope out of compiled CSS. */
export function readTokens(css) {
  const read = (selector) => {
    // UIkit has rules for some of the same selectors, so take the one holding Olympus tokens.
    const body = css.split('\n}').find((rule) => rule.includes('--ol-page') && rule.trim().split(/,\n| \{/)[0] === selector);
    if (!body) throw new Error(`No tokens for ${selector}`);
    return Object.fromEntries([...body.matchAll(/--ol-([\w-]+): ([^;]+);/g)].map((m) => [m[1], m[2]]));
  };
  return {
    light: read(':root'),
    dark: read(":root[data-theme='dark']"),
    slab: read('.uk-light'),
    'painted-light': read('.uk-card-primary'),
    'painted-dark': read(":root[data-theme='dark'] .uk-card-primary"),
  };
}
