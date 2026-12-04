# LiM UI

DOM helpers and a configuration-driven component builder for browser projects.
The toolkit has no runtime dependencies and uses native JavaScript modules.

Built for my own projects and shared in case it's useful to others. It's an
early release, so the API may change.

[Try the demo](https://ronaldvdkraan-netizen.github.io/lim-ui/dist/demo.html)

## A Form In One Object

This form updates a greeting as you type, manages preferences, and handles an
image selection, with the controls and their behavior in one configuration.

```html
<link rel="stylesheet" href="./styles.css">
<div id="app"></div>

<script type="module">
import LiMUI from './lim-ui.js';

new LiMUI.Component({
    el: '#app',
    components: {
        name: {
            type: 'input',
            label: 'Your name',
            description: 'This will appear in the greeting.',
            input: (event, component) => {
                component.getSibling('message').setText(`Hello, ${event.target.value || 'there'}!`);
            },
        },
        theme: {
            type: 'select',
            label: 'Theme',
            options: { light: 'Light', dark: 'Dark' },
            value: 'light',
        },
        updates: {
            type: 'checkbox',
            label: 'Send me updates',
            value: true,
        },
        image: {
            type: 'filedrop',
            label: 'Profile image',
            accept: '.png,.jpg,.jpeg',
            multiple: false,
            drop: (files, component) => {
                const file = files[0];
                const size = (file.size / 1024).toFixed(1);
                component.getSibling('imageInfo').setText(`${file.name} (${size} KB)`);
            },
            clear: (event, component) => {
                component.getSibling('imageInfo').setText('No image selected.');
            },
        },
        imageInfo: { type: 'div', text: 'No image selected.', aria: { live: 'polite' } },
        save: {
            type: 'button',
            text: 'Save preferences',
            click: (event, component) => {
                const form = component.parent;
                const name = form.getValue('name') || 'there';
                const theme = form.getValue('theme');
                const updates = form.getValue('updates') ? 'on' : 'off';
                component.getSibling('message').setText(`Saved for ${name}: ${theme} theme, updates ${updates}.`);
            },
        },
        message: { type: 'div', text: 'Hello, there!' },
    },
});
</script>
```

Standard event handlers such as `input` and `click` receive the browser event
and the component that raised it. The file drop handler receives the selected
files and the component instead.
`component.parent` is the form; `component.getSibling(name)` finds another
control. `setText` inserts text safely, while `setHTML` accepts raw HTML.
The image stays in the browser; this example does not upload it to a server.

## Built Files

The example assumes `lim-ui.js` and `styles.css` are beside your HTML file;
adjust the paths if you put them elsewhere. The stylesheet is optional. Serve
the files over HTTP, since browser modules generally cannot be loaded directly
from `file://` URLs.

`dist/lim-ui.js` is the complete, minified ES module with no runtime
dependencies. `dist/styles.css` contains the compiled component styles.
`dist/dom.js` and `dist/components.js` are small compatibility entry points that
re-export from `lim-ui.js`; keep that file alongside them. The package export
paths are `lim-ui`, `lim-ui/dom`, `lim-ui/components`, and `lim-ui/styles.css`.

The built files are included in `dist/`; the package is private and has not yet
been published. The build also includes `dist/demo.html`, `dist/demo.js`, and a
demo stylesheet; these are optional and only needed to run the playground.

The main module exports `Dom`, `Components`, `Component`, `DomUtils`,
`TimeUtils`, `ColorUtils` and `StringUtils`, as well as a default `LiMUI`
namespace. `StringUtils.wordCount` counts whitespace-separated words; its random
string helper uses `Math.random()` and must not be used for security tokens.

Imports are local to the module and do not create global variables. Use the
default `LiMUI.Component` as shown above, or rename a named import to avoid
clashes: `import { Component as LiMComponent } from './lim-ui.js'`.

## Components

`Component` creates a container and manages a named collection of controls.
Pass a DOM element, or a configuration object with `el` (an element or CSS
selector), `container` (an existing element or selector), `class`, `id`, `style`,
`click`, and `components`. A container is created when none is provided.

Each entry in `components` is a configuration object. Common options include
`type`, `label`, `labelClass`, `description`, `class`, `elementClass`, `style`,
`styles`, `elementStyle`, `elementStyles`, `value`, `visible`, and `hidden`.
Set `parentComponent` to an earlier component's name to nest a component inside
it. `preload`, `before`, `after`, and `load` hooks allow customization while a
component is created. Component configurations are extended with properties and
methods during construction, so use fresh objects for separate instances.

Event callbacks such as `click`, `change`, `input`, `keydown` and `focus` receive
`(event, component)`. For other events, use `on: ['event names', callback]`.
`keybind` accepts a key string or an object mapping keys to callbacks; shortcut
callbacks also receive `(event, component)`, and listeners are removed when
the container is removed. `classSwitch` uses `on`
and `off` as class names, so use its named event callbacks instead of `on` for
event registration. Inputs also support `alterValue`.

Available specialized types are `input`, `textarea`, `colorInput`, `timeInput`,
`select`, `iconsSelect`, `datalist`, `checkbox`, `switch`, `classSwitch`,
`radio`, `rangeSlider`, `tabs`, `anchor`, `header`, `html`, `icon`, `filedrop`,
`sortable`, and `canvas`. Other type names create an HTML element of that name,
such as `button` or `div`; omitting `type` uses the wrapper itself. See the
playground's code buttons for working configurations. `datalist` uses the
browser's native suggestion popup, whose appearance and position are controlled
by the browser and operating system.

`iconsSelect` renders icon choices as buttons with `icon-*` classes; choosing a
button updates the select and fires its `change` event. Styles targeting the old
`i` elements should target these buttons instead.

Use `addComponent(name, config)` or `addComponents(configs)` to add controls,
`getComponent(name)`, `getElement(name)`, `getWrapper(name)`, `getValue(name)`
and `setValue(name, value)` to access them, and `removeComponent(component)` or
`remove()` to clean up. Value methods are available on value-bearing controls;
not every type has a value. `hide()`, `show()`, `hideComponents(...)` and
`showComponents(...)` control visibility.

Sortable children can be dragged with a mouse, pen or touch. Its optional
`sortChange(component, fromIndex, toIndex)` callback runs after each move.
Make an item focusable (for example with `tabindex="0"`) to move it using
Alt+Up or Alt+Down. Interactive controls inside items keep their normal input.

File drop accepts `multiple`, `accept` (a comma-separated list or array of file
extensions and MIME types), and `drop(files, component)`. All selected or
dropped files must match `accept`. File type checks are a convenience, not a
security boundary; validate uploaded files on the server as well.

## Accessibility

Provide meaningful `label` text for controls. LiM UI links labels to native
inputs and automatically associates a `description` with its control. Radio
groups, switches, icon choices and tabs receive appropriate roles or state;
tabs support arrow keys, Home and End. File drop also supports Enter and Space.
Radio groups receive unique names by default so separate groups do not interfere;
set `groupName` to choose a field name for native form submission.

For additional attributes, pass `aria: { label: 'Search', live: 'polite' }`;
full names such as `'aria-label'` work too. These values override automatically
generated attributes on the main control. Set `aria: false` to disable automatic
ARIA attributes when providing your own accessible markup. Native label
associations and keyboard operation remain available.

Automatic attributes are not a substitute for testing: provide labels for
custom content, make sortable items focusable, and check keyboard and screen
reader behavior in your application. The custom range slider currently exposes
its text input, but its draggable track is not a keyboard-operable slider.

`styles/components.scss` provides optional component styles; the compiled
version is `dist/styles.css`. Override variables before compiling Sass:

```scss
@use './styles/components' with (
    $primary: #2c8069,
    $button-background: #2c8069,
    $control-border: #b7c8bf
);
```

Other defaults include `$gray`, `$green`, `$white`, `$border-radius`,
`$control-background`, `$control-color`, `$button-color`, and `$button-hover`.
The styles do not include an icon font. Playground layout and example-specific
decoration are separate from the library stylesheet.

## Development

Install a recent Node.js version supported by Vite (Node 20.19+ or 22.12+),
then run:

```sh
npm install
npm run dev
```

The development server opens the playground at `/demo.html` and updates as
JavaScript and Sass change. Vite and Sass are development dependencies, not
dependencies of the toolkit.

```sh
npm test       # JavaScript smoke and regression tests
npm run build  # minified library, CSS and playground in dist/
npm run check  # tests and build
```

Run the build and include the updated `dist/` files when changing the toolkit.
The tests use a small DOM stub; also exercise components in a real browser.
To try the built playground, serve `dist/` over HTTP and open `demo.html`.
The demo uses relative paths, so the complete `dist/` directory can also be
deployed to a static host such as GitHub Pages.

## Before publishing

Check that the package name is available and confirm the right to publish the
code. Review accessibility, browser support and each control's
behavior. Some controls still reflect the original editor's assumptions.

HTML options such as `html`, `description` and `setHTML` insert markup directly;
they do not sanitize input. Never pass untrusted HTML without sanitizing it.

## License

MIT. See [LICENSE](LICENSE).
