import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'

const distDir = resolve('dist')
const sourceIndex = resolve(distDir, 'index.js')
const sourceRegistry = resolve(distDir, 'registry.js')
const targetIndex = resolve(distDir, 'index.cjs')
const targetRegistry = resolve(distDir, 'registry.cjs')

if (!existsSync(distDir)) {
  mkdirSync(distDir, { recursive: true })
}

if (!existsSync(sourceIndex)) {
  throw new Error(`Missing build artifact: ${sourceIndex}`)
}

if (!existsSync(sourceRegistry)) {
  throw new Error(`Missing build artifact: ${sourceRegistry}`)
}

copyFileSync(sourceIndex, targetIndex)
copyFileSync(sourceRegistry, targetRegistry)
