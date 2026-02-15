/**
 * Process raw images for the Gacha system.
 * Reads from raw_images/, resizes to max 800px width, converts to WebP 80%, saves to public/images/characters/.
 */

import sharp from 'sharp'
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const RAW_DIR = path.join(__dirname, 'raw_images')
const OUT_DIR = path.join(__dirname, 'public', 'images', 'characters')
const MAX_WIDTH = 800
const WEBP_QUALITY = 80

const IMAGE_EXTENSIONS = new Set([
  '.jpg', '.jpeg', '.png', '.gif', '.webp', '.tiff', '.tif', '.bmp', '.avif'
])

function getImageFiles(dir) {
  if (!fs.existsSync(dir)) {
    console.error(`Error: Folder "${dir}" does not exist.`)
    process.exit(1)
  }
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  const files = []
  for (const ent of entries) {
    const fullPath = path.join(dir, ent.name)
    if (ent.isFile() && IMAGE_EXTENSIONS.has(path.extname(ent.name).toLowerCase())) {
      files.push(fullPath)
    }
  }
  return files
}

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
    console.log(`Created directory: ${dir}`)
  }
}

async function processImage(inputPath) {
  const basename = path.basename(inputPath, path.extname(inputPath))
  const outputPath = path.join(OUT_DIR, `${basename}.webp`)

  const image = sharp(inputPath)
  const meta = await image.metadata()
  const width = meta.width ?? 0
  const height = meta.height ?? 0

  const resizeOpts = width > MAX_WIDTH
    ? { width: MAX_WIDTH, fit: 'inside', withoutEnlargement: true }
    : { withoutEnlargement: true }

  await image
    .resize(resizeOpts)
    .webp({ quality: WEBP_QUALITY })
    .toFile(outputPath)

  const outMeta = await sharp(outputPath).metadata()
  return {
    input: inputPath,
    output: outputPath,
    originalSize: `${width}x${height}`,
    newSize: `${outMeta.width}x${outMeta.height}`,
    sizeBytes: fs.statSync(outputPath).size
  }
}

async function main() {
  console.log('Gacha image processor')
  console.log('Input:  ', RAW_DIR)
  console.log('Output: ', OUT_DIR)
  console.log('Max width:', MAX_WIDTH, 'px | WebP quality:', WEBP_QUALITY + '%')
  console.log('---')

  ensureDir(OUT_DIR)
  const files = getImageFiles(RAW_DIR)

  if (files.length === 0) {
    console.log('No image files found in raw_images/.')
    return
  }

  for (const filePath of files) {
    try {
      const result = await processImage(filePath)
      console.log(
        `[OK] ${path.basename(filePath)} -> ${path.basename(result.output)} | ` +
        `${result.originalSize} -> ${result.newSize} | ${(result.sizeBytes / 1024).toFixed(1)} KB`
      )
    } catch (err) {
      console.error(`[FAIL] ${path.basename(filePath)}:`, err.message)
    }
  }

  console.log('---')
  console.log(`Done. Processed ${files.length} file(s).`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
