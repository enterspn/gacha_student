/**
 * Gacha Engine — Classroom Legends
 *
 * Rates: 3★ 88%, 4★ 10%, 5★ 2%
 * Pity: guaranteed 5★ at 90 pulls. Soft pity: increased 5★ rate after 75 pulls.
 * Rate-Up: featured characters get boosted probability within their rarity tier.
 * 10-Pull Guarantee: at least one 4★+ in every 10-pull batch.
 */

export const PITY_MAX = 90
export const SOFT_PITY_START = 75
export const COST_SINGLE = 160
export const COST_TEN = 1600

const BASE_RATES = { 3: 0.88, 4: 0.10, 5: 0.02 }

/**
 * Get effective rates based on pity counter (soft pity ramp)
 * @param {number} pityCounter
 * @returns {{ r3: number, r4: number, r5: number }}
 */
function getRates(pityCounter) {
  if (pityCounter >= PITY_MAX) return { r3: 0, r4: 0, r5: 1 }
  if (pityCounter >= SOFT_PITY_START) {
    const softRate = 0.02 + (pityCounter - SOFT_PITY_START) * 0.06
    const r5 = Math.min(1, softRate)
    const r4 = (1 - r5) * (BASE_RATES[4] / (BASE_RATES[3] + BASE_RATES[4]))
    const r3 = 1 - r5 - r4
    return { r3, r4, r5 }
  }
  return { r3: BASE_RATES[3], r4: BASE_RATES[4], r5: BASE_RATES[5] }
}

/**
 * Roll one rarity (3, 4, or 5) based on rates
 * @param {number} pityCounter
 * @returns {{ rarity: number, resetPity: boolean }}
 */
export function rollRarity(pityCounter) {
  const { r3, r4, r5 } = getRates(pityCounter)
  const roll = Math.random()
  if (roll < r5) return { rarity: 5, resetPity: true }
  if (roll < r5 + r4) return { rarity: 4, resetPity: false }
  return { rarity: 3, resetPity: false }
}

/**
 * Pick a random character from pool with given rarity and theme (original behavior)
 * @param {Array<{ id: string, rarity: number, theme: string }>} pool
 * @param {number} rarity
 * @param {string} theme
 * @returns {object | null}
 */
export function pickCharacter(pool, rarity, theme) {
  const filtered = pool.filter((c) => c.rarity === rarity && c.theme === theme)
  if (filtered.length === 0) return null
  return filtered[Math.floor(Math.random() * filtered.length)]
}

/**
 * Pick a character with rate-up support.
 *
 * When featured characters exist at the rolled rarity, there is a
 * `rateUpChance` probability (0-1, e.g. 0.5 = 50%) that one of the
 * featured characters is selected. Otherwise a non-featured character
 * of the same rarity/theme is chosen.
 *
 * Falls back to standard `pickCharacter` when no featured characters
 * exist at the rolled rarity or when `featuredCharIds` is empty.
 *
 * @param {Array<{ id: string, rarity: number, theme: string }>} pool - All characters for this theme
 * @param {number} rarity - Rolled rarity (3, 4, or 5)
 * @param {string} theme - Banner theme
 * @param {string[]} featuredCharIds - Featured character document IDs
 * @param {number} rateUpChance - Rate-up probability 0-1 (e.g. 0.5 = 50%)
 * @returns {object | null}
 */
export function pickCharacterWithRateUp(pool, rarity, theme, featuredCharIds, rateUpChance) {
  // If no featured characters configured, fall back to standard pick
  if (!featuredCharIds || featuredCharIds.length === 0) {
    return pickCharacter(pool, rarity, theme)
  }

  // Filter pool by rarity and theme
  const rarityPool = pool.filter((c) => c.rarity === rarity && c.theme === theme)
  if (rarityPool.length === 0) return null

  // Split into featured and non-featured
  const featuredSet = new Set(featuredCharIds)
  const featured = rarityPool.filter((c) => featuredSet.has(c.id))
  const nonFeatured = rarityPool.filter((c) => !featuredSet.has(c.id))

  // If no featured characters at this rarity, standard pick from full pool
  if (featured.length === 0) {
    return rarityPool[Math.floor(Math.random() * rarityPool.length)]
  }

  // Roll rate-up chance
  if (Math.random() < rateUpChance) {
    // Won rate-up — pick from featured characters
    return featured[Math.floor(Math.random() * featured.length)]
  }

  // Lost rate-up — pick from non-featured characters
  if (nonFeatured.length === 0) {
    // Edge case: all characters at this rarity are featured, pick from featured anyway
    return featured[Math.floor(Math.random() * featured.length)]
  }
  return nonFeatured[Math.floor(Math.random() * nonFeatured.length)]
}

/**
 * Ensure at least one 4★+ character in a 10-pull batch.
 *
 * If none of the 10 results are 4★ or higher, the **last** result
 * (index 9) is upgraded to a random 4★ character using the same
 * rate-up logic. The 4★ guarantee does NOT reset the 5★ pity counter.
 *
 * @param {Array<{ char: object, rarity: number }>} results - The 10 roll results
 * @param {Array} pool - Character pool
 * @param {string} theme - Banner theme
 * @param {string[]} featuredCharIds - Featured character IDs (may be empty)
 * @param {number} rateUpChance - Rate-up probability 0-1
 * @returns {Array<{ char: object, rarity: number }>} Modified results with guarantee applied
 */
export function applyTenPullGuarantee(results, pool, theme, featuredCharIds, rateUpChance) {
  if (results.length < 10) return results

  const hasHighRarity = results.some((r) => r.rarity >= 4)
  if (hasHighRarity) return results

  // Upgrade the last slot to 4★
  const guaranteedChar =
    featuredCharIds && featuredCharIds.length > 0
      ? pickCharacterWithRateUp(pool, 4, theme, featuredCharIds, rateUpChance)
      : pickCharacter(pool, 4, theme)

  if (guaranteedChar) {
    results[results.length - 1] = { char: guaranteedChar, rarity: 4 }
  }

  return results
}

/**
 * Perform multiple rolls and return results + new pity counter.
 *
 * Accepts an optional `options` parameter for rate-up and featured
 * character support. When omitted, behaves identically to the original
 * implementation (backward compatible).
 *
 * @param {number} count - Number of pulls (1 or 10)
 * @param {number} pityCounter - Current pity counter for this banner
 * @param {Array} pool - Characters for this banner's theme
 * @param {string} theme - Banner theme
 * @param {object} [options] - Optional rate-up configuration
 * @param {string[]} [options.featuredCharIds] - Featured character IDs
 * @param {number} [options.rateUpChance] - Rate-up probability 0-1
 * @returns {{ results: Array<{ char: object, rarity: number }>, newPityCounter: number }}
 */
export function rollMultiple(count, pityCounter, pool, theme, options = {}) {
  const { featuredCharIds = [], rateUpChance = 0 } = options
  const usesRateUp = featuredCharIds.length > 0 && rateUpChance > 0

  const results = []
  let newPity = pityCounter

  for (let i = 0; i < count; i++) {
    const { rarity, resetPity } = rollRarity(newPity)

    const char = usesRateUp
      ? pickCharacterWithRateUp(pool, rarity, theme, featuredCharIds, rateUpChance)
      : pickCharacter(pool, rarity, theme)

    if (char) results.push({ char, rarity })

    if (resetPity) newPity = 0
    else newPity += 1
  }

  // Apply 10-pull guaranteed 4★+ when doing a 10-pull
  if (count === 10 && results.length === 10) {
    applyTenPullGuarantee(results, pool, theme, featuredCharIds, rateUpChance)
  }

  return { results, newPityCounter: newPity }
}
