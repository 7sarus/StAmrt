# StAmrt

StAmrt is a customizable browser start page with editable bookmark tiles, favicons, and optional Noctalia colors and wallpaper. Use it as a website or set it as Firefox's new-tab page.

[Open the live start page](https://7sarus.github.io/StAmrt/)

![StAmrt start page](screenshot.png)

## Add bookmarks

Click the gear button, then add, edit, or remove links. StAmrt saves them in the current browser profile. Tiles use each site's favicon when available and show the name's first letter as a fallback.

## Requirements

- The hosted start page needs a modern browser. It has no server-side runtime or package dependencies.
- For a local copy, use Python 3's built-in web server or another static web server.
- The Noctalia theme generator and Firefox add-on builder need Python 3.11 or newer. They use only Python's standard library; no `pip install` is needed.
- Noctalia theme sync needs Linux, a Wayland session, and [Noctalia Shell](https://github.com/noctalia-dev/noctalia).
- The new-tab add-on needs Firefox 115 or newer. Building it uses Bash; `zip` is needed only for the packaged `.xpi`.
- Node.js 18 or newer is only needed to run `db.test.js`.

## Run locally

```sh
git clone https://github.com/7sarus/StAmrt.git
cd StAmrt
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000).

## Sync the Noctalia theme (Linux and Wayland)

Install and run [Noctalia Shell](https://noctalia.dev/). StAmrt reads its GTK colors from `~/.config/gtk-3.0/noctalia.css` (with a GTK 4 fallback) and the wallpaper path from `~/.local/state/noctalia/settings.toml`.

From the StAmrt repository, generate `theme.css`:

```sh
./noctalia/stamrt-theme.py
```

Reload the start page to see the generated theme. To regenerate it whenever Noctalia changes its palette, add this to a TOML file under `~/.config/noctalia/`:

```toml
[hooks]
colors_changed = "python3 /path/to/StAmrt/noctalia/stamrt-theme.py"
```

Replace `/path/to/StAmrt` with the full path to your clone. If that file already has a `[hooks]` section, add only the `colors_changed` line to it. See the [Noctalia hook guide](https://docs.noctalia.dev/noctalia/automation/hooks/) for hook details.

## Use StAmrt as your Firefox new tab

Build the unpacked add-on:

```sh
./build-addon.sh
```

In Firefox, open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on**, then select `addons/firefox/manifest.json`. This temporary install is for testing and goes away when Firefox closes. To create `addons/stamrt-firefox.xpi`, run `./build-addon.sh --pack`; Firefox requires a signed add-on for permanent installation. See [Mozilla's temporary installation guide](https://extensionworkshop.com/documentation/develop/temporary-installation-in-firefox/).

## Related tools

- [Noctalia Shell](https://github.com/noctalia-dev/noctalia) provides the Linux desktop colors and wallpaper used by the optional theme sync. See the [Noctalia setup docs](https://docs.noctalia.dev/noctalia/getting-started/installation/).
- [Pywalfox](https://github.com/Frewacom/pywalfox) themes Firefox and Thunderbird from Pywal colors. It is a separate project, not a StAmrt dependency; StAmrt reads Noctalia's GTK colors directly.
- Python's [`tomllib`](https://docs.python.org/3/library/tomllib.html) is part of Python 3.11 and reads Noctalia's `settings.toml`.

## Tests

```sh
node --test db.test.js
python3 -m unittest noctalia/test_stamrt_theme.py
```
