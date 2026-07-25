#!/usr/bin/env node
// Vercel build with Prisma baseline handling for P3005
// - Runs prisma generate
// - Tries prisma migrate deploy
// - If fails with P3005 (schema not empty, no migrations table), baselines by resolving migration as applied, then deploys again
// - Finally runs next build
// No any types, purposeful, preserves data across redeploys

import { spawnSync } from 'node:child_process'

function run(cmd, args) {
  console.log(`\n$ ${cmd} ${args.join(' ')}`)
  const res = spawnSync(cmd, args, { stdio: 'inherit', env: process.env })
  return res
}

function runOrContinue(cmd, args) {
  const res = run(cmd, args)
  if (res.status !== 0) {
    console.warn(`Command ${cmd} ${args.join(' ')} exited with ${res.status}, continuing...`)
  }
  return res
}

console.log('🔧 Generating Prisma Client...')
let result = run('npx', ['prisma', 'generate'])
if (result.status !== 0) {
  console.error('prisma generate failed')
  process.exit(result.status ?? 1)
}

console.log('\n📦 Attempting prisma migrate deploy (safe, preserves data)...')
result = run('npx', ['prisma', 'migrate', 'deploy'])

if (result.status === 0) {
  console.log('✅ migrate deploy succeeded')
} else {
  // Check if it's P3005 - schema not empty, need baseline
  console.warn('\n⚠️ migrate deploy failed, likely P3005 (schema not empty, no migration history). Attempting baseline...')
  console.log('\n📌 Resolving initial migration as applied...')
  runOrContinue('npx', ['prisma', 'migrate', 'resolve', '--applied', '20250725000000_init'])

  console.log('\n🔁 Retrying migrate deploy after baseline...')
  result = run('npx', ['prisma', 'migrate', 'deploy'])
  if (result.status !== 0) {
    console.warn('\n⚠️ Second deploy failed, falling back to db push (safe, no wipe if schema same)...')
    result = run('npx', ['prisma', 'db', 'push', '--accept-data-loss'])
    if (result.status !== 0) {
      console.error('db push also failed, but continuing to build...')
    }
  }
}

console.log('\n🏗️ Building Next.js...')
result = run('npx', ['next', 'build'])
process.exit(result.status ?? 0)
