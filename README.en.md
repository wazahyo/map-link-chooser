# Map Link Chooser

[日本語](README.md) · [Live demo](https://wazahyo.github.io/map-link-chooser/examples/index.html)

A lightweight JavaScript map service chooser. Framework independent, zero runtime dependencies, no build step or API key required.

## Installation

Serve map-link-chooser.js and map-link-chooser.css from the same version.

```html
<link rel="stylesheet" href="map-link-chooser.css">
<script src="map-link-chooser.js"></script>
<button id="map">Open in maps</button>
<script>
const chooser = new MapLinkChooser({locale:'en'});
document.querySelector('#map').onclick = () => chooser.open({lat:35.1709,lng:136.8815,name:'Nagoya Station'});
</script>
```

### npm / CDN

The initial 1.0.0 release is being prepared. The following fixed-version examples are for use after publication; registry/CDN retrieval is still unverified. Publishing requires npm authentication and confirmation of the name/publishing rights. Install a local tarball using `npm install /path/to/package.tgz`.

```sh
npm install map-link-chooser@1.0.0
```

Pin the CDN JS/CSS to the same version (publication pending):

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/map-link-chooser@1.0.0/map-link-chooser.css">
<script src="https://cdn.jsdelivr.net/npm/map-link-chooser@1.0.0/map-link-chooser.js"></script>
<button id="map">Open in maps</button>
<script>
const chooser = new MapLinkChooser({locale:'en'});
document.querySelector('#map').onclick = () => chooser.open({lat:35.1709,lng:136.8815,name:'Nagoya Station'});
</script>
```

After installing a tarball using the current name, use CommonJS:

```js
const MapLinkChooser = require('map-link-chooser');
const links = new MapLinkChooser().getLinks({lat:35.1709,lng:136.8815,name:'Nagoya Station'});
console.log(links);
```

For browsers, serve the installed JS/CSS and load them using script/link as above. main is map-link-chooser.js; style is map-link-chooser.css. CSS is not loaded automatically. Node needs a DOM for open(). No dedicated ES Modules entry or minified files are added in this release.

## API and configuration

| API | Behavior |
| --- | --- |
| `new MapLinkChooser(options={})` | Set options |
| `getLinks({lat,lng,name})` | Return visible `{label,url}[]` |
| `open({lat,lng,name})` | Replace the existing dialog and open; returns undefined |
| `close()` | Close this instance; no-op if closed; returns undefined |

Coordinates are finite WGS84 numbers, including latitude [-90,90] and longitude [-180,180] endpoints. Numeric strings are rejected. Optional names become `String(name ?? '')`. Input is not stored; coordinate systems are not converted.

| Option | Default / behavior |
| --- | --- |
| providers | `['google','apple','yahoo','osm']`; order/duplicates preserved; empty arrays allowed |
| autoDetectDevice | true; false disables filtering |
| locale | 'ja'; exact match uses Japanese, any other value uses English |
| title | A truthy value overrides the default heading |

Built-in IDs: google/apple/yahoo/navitime/osm/gsi. NAVITIME and GSI Maps require explicit selection.

```js
const chooser = new MapLinkChooser({providers:[
  'google',
  {id:'apple',devices:['ios']},
  {label:'Custom map',url:point=>'https://example.com/?lat='+point.lat+'&lng='+point.lng}
]});
```

Built-in references accept only id/devices. Omitted/undefined devices inherit the built-in condition (currently unrestricted). Empty arrays hide entries. Device values are ios/android/desktop, estimated from browser information, not installed apps. Custom providers contain label, a url function and optional devices. A function-valued url selects the custom form even with an id. Settings changes affect the next getLinks/open call; open lists do not refresh automatically.

### Errors and safety

Invalid coordinates throw `RangeError('Invalid coordinates')`. Invalid providers throw `TypeError('Invalid provider')`. Unknown IDs/extra keys in built-in references throw `TypeError('Invalid built-in provider configuration')`; invalid device arrays throw `TypeError('Invalid provider devices')`. Validation occurs in getLinks/open, not construction. Built-in reference validation still runs with filtering disabled.

Only absolute HTTP(S) URLs are accepted; other schemes throw `TypeError('Only HTTP(S) URLs are supported')`. URL parsing errors and custom url function exceptions propagate. Text uses textContent. Links open in a new tab with noopener/noreferrer. Accepting HTTP(S) does not guarantee external site or redirect safety.

## CSS

Override after loading the stylesheet:

```css
.map-link-chooser { --mlc-accent-color: #1756aa; --mlc-max-width: 32rem; }
.mlc-link { font-weight: bold; }
```

Nine variables: --mlc-background, --mlc-color, --mlc-border-color, --mlc-border-radius, --mlc-max-width, --mlc-font-size, --mlc-accent-color, --mlc-hover, --mlc-backdrop.

Six classes: .map-link-chooser, .mlc-title, .mlc-name, .mlc-list, .mlc-link, .mlc-cancel.

## Compatibility and limitations

Targets current iOS Safari, Android Chrome and desktop Chrome/Edge/Firefox/Safari. Native dialog support is required. OS/browser settings determine app or web opening. App detection and launch are not guaranteed. Use providers/devices to restrict entries such as Apple Maps.

NAVITIME returned to Tokyo Station for negative coordinates; GSI Maps did not display overseas locations at fixed zoom 17. Both were removed from defaults; limitations remain with explicit selection. See [official sources and display records](https://github.com/wazahyo/map-link-chooser/blob/main/docs/specs/1/url-verification.md).

Limited #2 acceptance on 2026-12-02: the user reported no problems on iPhone/Android; model, OS/browser version and service/app-state details were not supplied. Windows Chrome 158.0.8127.37 displayed Nagoya Station on the four default web maps and returned to the demo. Edge was incomplete due to setup; desktop Safari/Firefox were allowed to remain untested. This does not guarantee all environments, locations or app launches. See [details](https://github.com/wazahyo/map-link-chooser/blob/main/docs/specs/2/test-plan.md).

## Development and verification

Node18+ runs `npm test`: 21 product tests, two infrastructure tests and one Pages test. Browser development uses Node24.

```sh
npm ci
npx playwright install chromium
npm run test:browser:runner
npm run test:browser
npm run test:demo
npm run test:package
```

Playwright is development-only. Product DOM checks (21 at two sizes), runner tests (four), demo checks (three sizes) and isolated real-tarball installation/API/DOM checks are separate. Normal browser regression does not contact external maps. Real devices, real keys, external display and post-publication npm/CDN checks are separate. CI runs existing Node18/24 and Node24 browser checks on PRs, main pushes and manual triggers; run package checks separately using the command above.

The demo is examples/index.html, supporting coordinates, names, service selection/order and themes without persisting input. `npm run prepare:pages` prepares Pages content; manual Publish demo on main publishes it. Recovery requires restoring a verified version, rechecking and republishing; reverting source alone does not restore served content. See the [operations record](https://github.com/wazahyo/map-link-chooser/blob/main/docs/specs/6/test-plan.md).

[Current specification](https://github.com/wazahyo/map-link-chooser/blob/main/docs/features/map-link-chooser/current-spec.md) · [Change log](https://github.com/wazahyo/map-link-chooser/blob/main/docs/features/map-link-chooser/change-log.md) · [Testing policy](https://github.com/wazahyo/map-link-chooser/blob/main/docs/testing-policy.md) · [Contributor instructions](https://github.com/wazahyo/map-link-chooser/blob/main/AGENTS.md)

## License

[MIT](LICENSE) · Copyright (c) 2026 wazahyo.
