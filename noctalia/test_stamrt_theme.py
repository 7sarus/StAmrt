import importlib.util
import os
import tempfile
import unittest

MODULE_PATH = os.path.join(os.path.dirname(__file__), "stamrt-theme.py")
spec = importlib.util.spec_from_file_location("stamrt_theme", MODULE_PATH)
stamrt_theme = importlib.util.module_from_spec(spec)
spec.loader.exec_module(stamrt_theme)


class StamrtThemeTests(unittest.TestCase):
    def test_read_gtk_defines_resolves_aliases_and_keeps_unresolved_safe(self):
        with tempfile.TemporaryDirectory() as tmp:
            css = os.path.join(tmp, "noctalia.css")
            with open(css, "w", encoding="utf-8") as handle:
                handle.write(
                    "@define-color window_bg_color #ffffff;\n"
                    "@define-color view_bg_color @window_bg_color;\n"
                    "@define-color card_bg_color #f0f0f0;\n"
                    "@define-color window_fg_color #111111;\n"
                    "@define-color accent_bg_color @missing_token;\n"
                    "@define-color accent_fg_color #ffffff;\n"
                    "@define-color destructive_bg_color rgba(255,0,0,1);\n"
                )
            defines = stamrt_theme.read_gtk_defines(css)
            self.assertEqual(defines["view_bg_color"], "#ffffff")
            pal = stamrt_theme.resolve_palette(gtk_path=css, gtk4_path=css)
            self.assertEqual(pal["bg"], "#ffffff")
            self.assertEqual(pal["bg-deep"], "#ffffff")
            self.assertEqual(pal["accent"], stamrt_theme.FALLBACK["accent"])
            self.assertEqual(pal["danger"], stamrt_theme.FALLBACK["danger"])
            rendered = stamrt_theme.render_css(pal, "none")
            self.assertIn("color-scheme: light;", rendered)

    def test_dark_mode_and_wallpaper_fallback(self):
        with tempfile.TemporaryDirectory() as tmp:
            css = os.path.join(tmp, "noctalia.css")
            wall = os.path.join(tmp, "bg.png")
            settings = os.path.join(tmp, "settings.toml")
            open(wall, "wb").close()
            with open(css, "w", encoding="utf-8") as handle:
                handle.write(
                    "@define-color window_bg_color #000000;\n"
                    "@define-color card_bg_color #101012;\n"
                    "@define-color window_fg_color #f2f2f3;\n"
                    "@define-color accent_bg_color #6767e4;\n"
                    "@define-color accent_fg_color #05040e;\n"
                )
            with open(settings, "w", encoding="utf-8") as handle:
                handle.write(f'[wallpaper.monitors.DP-1]\npath = "{wall}"\n')

            pal = stamrt_theme.resolve_palette(gtk_path=css, gtk4_path=css)
            wp = stamrt_theme.read_wallpaper(settings)
            self.assertEqual(wp, wall)
            rendered = stamrt_theme.render_css(pal, f'url("file://{wp}")')
            self.assertIn("color-scheme: dark;", rendered)
            self.assertNotIn("--wal-color", rendered)


if __name__ == "__main__":
    unittest.main()
