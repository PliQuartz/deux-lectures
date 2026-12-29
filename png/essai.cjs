// PliQuartz · The middle pixel · Le pixel du milieu
"use strict"

const assert = require("node:assert/strict")
const { readFileSync } = require("node:fs")
const { join } = require("node:path")
const { endianness } = require("node:os")
const { crc32, inflateSync } = require("node:zlib")

let version
try {
  version = require("pngjs/package.json").version
} catch (error) {
  if (error.code !== "MODULE_NOT_FOUND") throw error
}
if (version !== "7.0.0") {
  console.error("pngjs 7.0.0 requis / required · " + (version || "introuvable / missing"))
  process.exit(2)
}
const { PNG } = require("pngjs")

// Reference sensor counts, independent of both PNG.sync.read calls.
const threshold = 1024
const scans = [
  { id: "N", samples: [1024, 1023, 1285] },
  { id: "S", samples: [1023, 1024, 1285] },
  { id: "T", samples: [1023, 1024, 1285], clear: 1024 }
]

// Check only these three 3 × 1 fixtures. One unfiltered row in one IDAT.
function input({ id, samples, clear }) {
  const file = readFileSync(join(__dirname, id + ".png"))
  let pos = 8
  function chunk(tag) {
    const end = pos + 8 + file.readUInt32BE(pos)
    assert.equal(file.toString("ascii", pos + 4, pos + 8), tag, id)
    assert.equal(crc32(file.subarray(pos + 4, end)), file.readUInt32BE(end), tag)
    const body = file.subarray(pos + 8, end)
    pos = end + 4
    return body
  }
  assert.equal(file.subarray(0, 8).toString("hex"), "89504e470d0a1a0a")
  assert.equal(chunk("IHDR").toString("hex"), "00000003000000011000000000")
  if (clear !== undefined) {
    const key = chunk("tRNS")
    assert.equal(key.length, 2)
    assert.equal(key.readUInt16BE(), clear)
  }
  const row = inflateSync(chunk("IDAT"), { maxOutputLength: 7 })
  assert.equal(row.length, 7)
  assert.equal(row[0], 0)
  assert.deepEqual([1, 3, 5].map(k => row.readUInt16BE(k)), samples, id)
  assert.equal(chunk("IEND").length, 0)
  assert.equal(pos, file.length)
  return file
}

// Byte offsets start at the decoded view, even if its backing store is larger.
function check({ data, depth, colorType, width, height }, scan, size) {
  assert.deepEqual([depth, colorType, width, height], [16, 0, 3, 1])
  assert.equal(data.constructor, size === 2 ? Uint16Array : Buffer)
  assert.deepEqual([data.length, data.byteLength, data.BYTES_PER_ELEMENT], [12, 12 * size, size])
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength)
  const grey = scan.samples.map((value, i) => {
    const index = 4 * i
    const rgba = data.subarray(index, index + 4)
    const offset = rgba.byteOffset - data.byteOffset
    assert.equal(offset, index * size)
    const word = size === 2 ? view.getUint16(offset, endianness() === "LE") : view.getUint8(offset)
    assert.equal(word, data[index])
    const g = size === 2 ? value : Math.round(value / 257)
    const expected = value === scan.clear ? [0, 0, 0, 0] : [g, g, g, size === 2 ? 65535 : 255]
    assert.deepEqual(Array.from(rgba), expected, scan.id)
    return data[index]
  })
  const middle = data.subarray(4, 8)
  const offset = middle.byteOffset - data.byteOffset
  assert.equal(offset, 4 * size)
  const word = Buffer.from(middle.buffer, middle.byteOffset, size)
  const bytes = word.toString("hex").match(/../g).join(" ")
  return { grey, bytes, offset, middle, opaque: middle[3] !== 0 }
}

const results = scans.map(scan => {
  const file = input(scan)
  const before = Buffer.from(file)
  const low = check(PNG.sync.read(file), scan, 1)
  const full = check(PNG.sync.read(file, { skipRescale: true }), scan, 2)
  assert.deepEqual(file, before)
  return { id: scan.id, low, full, scaled: low.grey.map(g => g * 257) }
})

const scaled = results.filter(r => r.low.opaque && r.scaled[1] >= threshold).map(r => r.id)
const exact = results.filter(r => r.full.opaque && r.full.grey[1] >= threshold).map(r => r.id)
assert.deepEqual(scaled, ["N", "S"])
assert.deepEqual(exact, ["S"])

console.log("pngjs", version, "· depth 16 ·", endianness())
console.log("PNG    Buffer        ×257                 skipRescale")
for (const { id, low, full, scaled } of results) {
  console.log(id.padEnd(6), low.grey.join(" ").padEnd(13), scaled.join(" ").padEnd(20), full.grey.join(" "))
}
console.log("data[4] · décalage / offset → hex")
for (const { id, low, full } of results) {
  console.log(id, "· Buffer", low.offset, "→", low.bytes, "· Uint16Array", full.offset, "→", full.bytes)
}
console.log("≥", threshold, "· ×257", scaled.join(" "), "· 16-bit", exact.join(" "))
console.log("T · centre transparent / transparent middle pixel · RGBA", ...results[2].full.middle)
console.log("OK")
