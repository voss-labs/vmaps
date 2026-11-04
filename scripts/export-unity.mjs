import { mkdir, readdir, rm, writeFile } from "node:fs/promises"
import { join, resolve } from "node:path"
import { chromium } from "playwright-core"
import { createServer } from "vite"
import { splitTextures } from "./split-textures.mjs"

const PAGE = "scripts/export-unity.html"
const TEXTURES = "textures"
const out = resolve(process.argv[2] ?? "export")

async function writeTextures(textures) {
  const folder = join(out, TEXTURES)
  await mkdir(folder, { recursive: true })
  const names = new Set(textures.map((t) => t.name))
  for (const file of await readdir(folder))
    if (!names.has(file.replace(/\.meta$/, ""))) await rm(join(folder, file))
  for (const { name, data } of textures)
    await writeFile(join(folder, name), data)
}

const server = await createServer({
  logLevel: "warn",
  server: { port: 0 },
  optimizeDeps: { entries: ["index.html", PAGE] },
})
await server.listen()
const browser = await chromium.launch({ channel: "chrome" })

try {
  const page = await browser.newPage()
  page.on("console", (m) => {
    if (m.type() === "warning" || m.type() === "error") console.warn(m.text())
  })
  page.on("pageerror", (e) => console.error(e))
  await page.goto(new URL(PAGE, server.resolvedUrls.local[0]).href)
  await page.waitForFunction(() => "vmapsExport" in window)
  const exported = Buffer.from(
    await page.evaluate(() => window.vmapsExport()),
    "base64"
  )
  const { glb, textures } = splitTextures(exported, TEXTURES)
  await mkdir(out, { recursive: true })
  const file = resolve(out, "campus.glb")
  await writeFile(file, glb)
  await writeTextures(textures)
  console.log(
    `Wrote ${file} (${(glb.length / 1e6).toFixed(1)} MB) and ${textures.length} textures`
  )
} finally {
  await browser.close()
  await server.close()
}
