# StAmrt

A minimalist, customizable start page with optional Noctalia theming and a Firefox new-tab add-on.

[Open the live site](https://7sarus.github.io/StAmrt/)

![StAmrt start page](screenshot.png)

## Features

- Add, edit, and remove bookmark tiles; changes are saved in the browser.
- Uses favicons when available and falls back to the site's first letter.
- Syncs colors and wallpaper from Noctalia with the included theme generator.
- Optional Firefox add-on uses the same page as the new-tab screen.

## Run locally

```sh
git clone https://github.com/7sarus/StAmrt.git
cd StAmrt
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000).

## Noctalia theme

Run the generator to write `theme.css` from the current Noctalia palette and wallpaper:

```sh
./noctalia/stamrt-theme.py
```

## Firefox add-on

Build an unpacked add-on in `addons/firefox/`:

```sh
./build-addon.sh
```

Load `addons/firefox/manifest.json` from `about:debugging` → **This Firefox** → **Load Temporary Add-on**. To also create `addons/stamrt-firefox.xpi`, run `./build-addon.sh --pack`.

## Tests

```sh
node --test db.test.js
python3 -m unittest noctalia/test_stamrt_theme.py
```
