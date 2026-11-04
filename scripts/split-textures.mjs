const GLB_MAGIC = 0x46546c67
const JSON_CHUNK = 0x4e4f534a
const BIN_CHUNK = 0x004e4942

function pad(buffer, fill) {
  const extra = (4 - (buffer.length % 4)) % 4
  return Buffer.concat([buffer, Buffer.alloc(extra, fill)])
}

function chunk(type, data) {
  const header = Buffer.alloc(8)
  header.writeUInt32LE(data.length, 0)
  header.writeUInt32LE(type, 4)
  return Buffer.concat([header, data])
}

function packGlb(gltf, bin) {
  const body = Buffer.concat([
    chunk(JSON_CHUNK, pad(Buffer.from(JSON.stringify(gltf)), 0x20)),
    chunk(BIN_CHUNK, pad(bin, 0)),
  ])
  const header = Buffer.alloc(12)
  header.writeUInt32LE(GLB_MAGIC, 0)
  header.writeUInt32LE(2, 4)
  header.writeUInt32LE(12 + body.length, 8)
  return Buffer.concat([header, body])
}

// Embedded images reach Unity uncompressed. As separate files, Unity's texture importer can compress them per platform.
export function splitTextures(glb, folder) {
  const jsonLength = glb.readUInt32LE(12)
  const gltf = JSON.parse(glb.subarray(20, 20 + jsonLength).toString())
  const bin = glb.subarray(20 + jsonLength + 8)
  const slice = (view) => {
    const start = view.byteOffset ?? 0
    return bin.subarray(start, start + view.byteLength)
  }

  const imageViews = new Set(gltf.images.map((image) => image.bufferView))
  const textures = gltf.images.map((image, i) => {
    const name = `texture-${String(i).padStart(3, "0")}.png`
    const data = slice(gltf.bufferViews[image.bufferView])
    delete image.bufferView
    image.uri = `${folder}/${name}`
    return { name, data }
  })

  const kept = []
  const parts = []
  const remap = new Map()
  let offset = 0
  gltf.bufferViews.forEach((view, i) => {
    if (imageViews.has(i)) return
    const data = pad(slice(view), 0)
    remap.set(i, kept.length)
    kept.push({ ...view, byteOffset: offset })
    parts.push(data)
    offset += data.length
  })
  gltf.bufferViews = kept
  for (const accessor of gltf.accessors)
    accessor.bufferView = remap.get(accessor.bufferView)
  gltf.buffers[0].byteLength = offset

  return { glb: packGlb(gltf, Buffer.concat(parts)), textures }
}
