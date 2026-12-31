---
title: Stimulus Controllers
sidebar_position: 6
---

# Stimulus Controllers

Thelia 3 uses Stimulus for client-side JavaScript behavior. Stimulus connects JavaScript to DOM elements using data attributes.

:::tip Official Documentation
For complete Stimulus documentation, see [stimulus.hotwired.dev](https://stimulus.hotwired.dev/).
:::

## Twig helpers

Symfony UX provides Twig helpers for Stimulus:

```twig
{# Controller #}
<div {{ stimulus_controller('drawer') }}>

{# Controller with values #}
<div {{ stimulus_controller('gallery', {index: 0, autoplay: true}) }}>

{# Action #}
<button {{ stimulus_action('cart', 'add') }}>Add</button>
<input {{ stimulus_action('search', 'filter', 'input') }}>

{# Target #}
<div {{ stimulus_target('modal', 'content') }}>

{# Multiple controllers #}
<div {{ stimulus_controller('gallery')|stimulus_controller('lazy-load') }}>
```

## Flexy theme controllers

The Flexy theme includes several Stimulus controllers you can use directly:

| Controller | Purpose |
|------------|---------|
| `Molecules--MobileDrawer--base`, `Molecules--MobileDrawer--open` | A drawer, and a trigger placed elsewhere in the page |
| `Molecules--Modal--base`, `Molecules--Modal--open` | A dialog, and a trigger placed elsewhere in the page |
| `Molecules--Button--quantity` | Quantity field with its `-` and `+` buttons |
| `Molecules--Tooltip--base` | Tooltip display |
| `Layouts--Header--base` | Header behavior |
| `Layouts--ProductListing--base` | Filters of a product listing |
| `Organisms--ProductGallery--base` | Gallery of the product page |
| `simple-slider` | Slider |
| `sticky-observer` | Marks an element once it sticks |
| `live-refresh-on-focus` | Re-renders a LiveComponent when the visitor comes back to the tab |

A controller lives in one of two places, and its identifier follows its path:

- `assets/controllers/live_refresh_on_focus_controller.js` is `live-refresh-on-focus`,
- `components/Molecules/Modal/base_controller.js` is `Molecules--Modal--base`.

A file named `*_controller.js` in one of these directories is registered without a build step. `FlexyBundle` adds both directories of the active theme, and of the themes it inherits from, to `stimulus.controller_paths`, and points `stimulus.controllers_json` at the `assets/controllers.json` of the nearest theme that has one.

`controller_paths` is a list, so a module can add its own directory to it. `controllers_json` is a
single value. It names the manifest that enables Symfony UX packages, and the theme owns it.
`php Thelia debug:config stimulus` prints the resolved paths.

:::note
The table above lists part of them. The authoritative list is the `assets/controllers/` and `components/` directories of the theme.
:::

### Usage example

```twig
{# Flexy's modal, opened by a button placed anywhere in the page #}
<twig:Molecules:Button:Base
    {{ ...stimulus_controller('Molecules--Modal--open', {id: 'size-guide'}) }}
    {{ ...stimulus_action('Molecules--Modal--open', 'open', 'click') }}
>
    Size guide
</twig:Molecules:Button:Base>

<twig:Molecules:Modal:Base id="size-guide" labelledby="size-guide-title">
    <h2 id="size-guide-title">Size guide</h2>
</twig:Molecules:Modal:Base>
```

## Integrating with LiveComponents

Stimulus works alongside LiveComponents for client-side animations and effects:

```twig
{# LiveComponent with Stimulus for UI animations #}
<div {{ attributes }}
     data-controller="animation"
     data-action="addPseToCart@document->animation#pulse">
    <twig:Organisms:ProductCard:Base :product="product" />
</div>
```

### Listening to cart events

The events that LiveComponents send to each other with `emit()` stay between components. For a script, the cart components also dispatch two browser events once a change went through, `addPseToCart` and `removePseFromCart`, with `{pse, quantity}` as detail:

```javascript
// assets/controllers/cart_animation_controller.js
import { Controller } from '@hotwired/stimulus';

export default class extends Controller {
    connect() {
        this.onAddToCart = this.handleAddToCart.bind(this);
        document.addEventListener('addPseToCart', this.onAddToCart);
    }

    disconnect() {
        document.removeEventListener('addPseToCart', this.onAddToCart);
    }

    handleAddToCart(event) {
        const cartIcon = document.querySelector('[data-cart-icon]');
        cartIcon.classList.add('animate-bounce');
        setTimeout(() => cartIcon.classList.remove('animate-bounce'), 500);
    }
}
```

## Creating custom controllers

### 1. Create the controller

```javascript
// assets/controllers/my_controller.js
import { Controller } from '@hotwired/stimulus';

export default class extends Controller {
    static targets = ['output'];
    static values = { message: String };

    greet() {
        this.outputTarget.textContent = this.messageValue;
    }
}
```

### 2. Use in templates

```twig
<div data-controller="my" data-my-message-value="Hello!">
    <button data-action="my#greet">Greet</button>
    <p data-my-target="output"></p>
</div>
```

Stimulus automatically discovers controllers from `assets/controllers/` using naming conventions.

### 3. Load it on demand

Added in Flexy 1.3.

A controller file without a marker is imported by the controllers module that StimulusBundle generates, so the browser downloads it on every page, whether the page uses it or not. A comment before the class makes StimulusBundle register the controller through a dynamic `import()` instead, the first time an element with its identifier appears in the document. That includes an element that arrives with a LiveComponent render or a Turbo visit.

```javascript
import { Controller } from '@hotwired/stimulus';

/* stimulusFetch: 'lazy' */
export default class extends Controller {
    // ...
}
```

Flexy marks the controllers of its page components this way (accordion, modal, tooltip, password field, range slider, product listing, countdown, cart line quantity and others). Nine stay in the start-up graph, because the header renders them on every page, because other controllers look them up by identifier, or because a click could reach them before they are loaded:

- `live-refresh-on-focus`
- `sticky-observer`
- `Layouts--Header--base`
- `Molecules--MobileDrawer--base` and `Molecules--MobileDrawer--open`
- `Organisms--HeaderMenuItem--base`
- `Organisms--HeaderProfile--base`
- `Organisms--LangSelect--base`
- `Organisms--AddressCard--base`

A new controller of the theme has to carry the comment unless it is in this list. The `LazyControllersTest` of the theme fails otherwise, and it fails too when a controller of the list carries the comment. A custom theme or a module serving a single page should add the comment as well, and keep it off a controller that something else needs registered before the first interaction.

## Next steps

- [LiveComponents](./live-components) - Server-side reactivity
- [Flexy Theme](./flexy-theme/) - See controllers in action
