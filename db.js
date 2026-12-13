// Storage layer.
//
// Two backends, same API:
//   Firefox add-on (moz-extension:)  browser.storage.local
//   Plain page / GitHub Pages:        localStorage
//
// Swapping this file is all that is needed to run the same UI in both places.

const DB_KEY = "stamrt.sites";
const MIGRATED_KEY = "stamrt.removed-defaults-v1";
const REMOVED_DEFAULTS = [
  ["odinproject", "https://www.theodinproject.com"],
  ["mobilism", "https://mobilism.com"],
];

const DEFAULT_SITES = [
  ["gmail", "https://mail.google.com"],
  ["goodreads", "https://goodreads.com"],
  ["github", "https://github.com"],
  ["youtube", "https://youtube.com"],
  ["reddit", "https://reddit.com"],
  ["hardcover", "https://hardcover.app"],
];

const ext = typeof browser !== "undefined" ? browser.storage?.local : null;

const db = {
  seed() {
    return DEFAULT_SITES.map(([name, url]) => ({ id: uid(), name, url }));
  },

  async read() {
    try {
      if (ext) {
        const stored = await ext.get(DB_KEY);
        const value = stored[DB_KEY];
        return Array.isArray(value) ? value : null;
      }
      const raw = localStorage.getItem(DB_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : null;
    } catch {
      return null;
    }
  },

  async write(sites) {
    if (ext) {
      await ext.set({ [DB_KEY]: sites });
      return;
    }
    localStorage.setItem(DB_KEY, JSON.stringify(sites));
  },

  async getAll() {
    const stored = await this.read();
    if (stored) {
      const migrated = ext
        ? (await ext.get(MIGRATED_KEY))[MIGRATED_KEY]
        : localStorage.getItem(MIGRATED_KEY);
      if (migrated) return stored;

      const sites = stored.filter(
        (site) => !REMOVED_DEFAULTS.some(([name, url]) => site.name === name && site.url === url)
      );
      if (sites.length !== stored.length) await this.write(sites);
      if (ext) await ext.set({ [MIGRATED_KEY]: true });
      else localStorage.setItem(MIGRATED_KEY, "1");
      return sites;
    }
    const seeded = db.seed();
    await db.write(seeded);
    return seeded;
  },

  async add(site) {
    const sites = await this.getAll();
    sites.push(site);
    await this.write(sites);
    return sites;
  },

  async update(id, patch) {
    const sites = (await this.getAll()).map((s) => (s.id === id ? { ...s, ...patch } : s));
    await this.write(sites);
    return sites;
  },

  async remove(id) {
    const sites = (await this.getAll()).filter((s) => s.id !== id);
    await this.write(sites);
    return sites;
  },
};

function uid() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

// Accepts "hardcover.app", "https://hardcover.app", "http://x.com", etc.
function normalizeUrl(input) {
  const value = input.trim();
  if (!value) return null;
  const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    return new URL(withProtocol).href;
  } catch {
    return null;
  }
}
