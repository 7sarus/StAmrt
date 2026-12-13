# StAmrt

StAmrt is a customizable browser start page for your bookmarks. It supports favicons, Noctalia colors and wallpaper, and an optional Firefox new-tab extension.

[Open the live start page](https://7sarus.github.io/StAmrt/)

![StAmrt start page](screenshot.png)

## Add your links

Open Settings to add, edit, or remove bookmark tiles. StAmrt saves links in the current browser profile and shows each site's favicon when available. If a site has no favicon, its tile uses the first letter of its name.

## Run locally

```sh
git clone https://github.com/7sarus/StAmrt.git
cd StAmrt
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000).

## Use Noctalia colors and wallpaper

Generate `theme.css` from your current Noctalia colors and wallpaper:

```sh
./noctalia/stamrt-theme.py
```

Run the script from Noctalia's `colors_changed` hook to refresh the theme when its colors change.

## Set up the Firefox new-tab page

Build the add-on files in `addons/firefox/`:

```sh
./build-addon.sh
```

In Firefox, open `about:debugging`, choose **This Firefox**, then **Load Temporary Add-on** and select `addons/firefox/manifest.json`. To create `addons/stamrt-firefox.xpi`, run `./build-addon.sh --pack`.

## Tests

```sh
node --test db.test.js
python3 -m unittest noctalia/test_stamrt_theme.py
```
