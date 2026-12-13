const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { test } = require("node:test");
const vm = require("node:vm");

for (const file of ["db.js", "addons/firefox/db.js"]) {
  test(`${file} removes retired defaults once`, async () => {
    const storage = new Map([
      ["stamrt.sites", JSON.stringify([
        { id: "1", name: "odinproject", url: "https://www.theodinproject.com" },
        { id: "2", name: "mobilism", url: "https://mobilism.com" },
        { id: "3", name: "mobilism", url: "https://custom.example" },
      ])],
    ]);
    const context = {
      localStorage: {
        getItem: (key) => storage.get(key) ?? null,
        setItem: (key, value) => storage.set(key, value),
      },
    };

    vm.runInNewContext(`${readFileSync(file, "utf8")}\nglobalThis.testDb = db;`, context);
    const sites = await context.testDb.getAll();
    assert.deepEqual([...sites.map((site) => site.id)], ["3"]);

    await context.testDb.add({ id: "4", name: "mobilism", url: "https://mobilism.com" });
    assert.deepEqual(
      JSON.parse(storage.get("stamrt.sites")).map((site) => site.id),
      ["3", "4"]
    );
  });
}
