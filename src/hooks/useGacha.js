import { useState, useCallback, useEffect } from 'react'
import {
  getCharactersByTheme,
  performGachaUpdate,
  getStudentBannerPity,
  addRecentActivity,
} from '../firebase/services'
import { rollMultiple, COST_SINGLE, COST_TEN } from '../utils/gachaEngine'
import { useAuth } from '../contexts/AuthContext'

/**
 * Banner-aware gacha hook.
 *
 * When `bannerId` and `bannerData` are provided the hook uses per-banner
 * pity tracking, rate-up options, and banner-specific costs.
 *
 * Falls back to legacy behaviour (global pity, hardcoded costs) when
 * called with just a `theme` string for backward compatibility.
 *
 * @param {string} theme - 'football' | 'anime' | 'famous'
 * @param {object} [opts]
 * @param {string} [opts.bannerId]   - Firestore banner document ID
 * @param {object} [opts.bannerData] - Full banner document (costs, featured, rateUp, etc.)
 */
export function useGacha(theme, { bannerId, bannerData } = {}) {
  const { user, refreshUser } = useAuth()
  const [pool, setPool] = useState([])
  const [loading, setLoading] = useState(true)
  const [pulling, setPulling] = useState(false)
  const [error, setError] = useState(null)
  const [lastResults, setLastResults] = useState(null)

  // Derive costs from banner data or fall back to engine defaults
  const costSingle = bannerData?.costSingle ?? COST_SINGLE
  const costTen = bannerData?.costTen ?? COST_TEN

  // Derive pity — per-banner when bannerId is available, else legacy
  const pityCounter = bannerId
    ? getStudentBannerPity(user, bannerId)
    : (user?.pityCounter ?? 0)

  // Load character pool whenever theme changes
  useEffect(() => {
    if (!theme) return
    setLoading(true)
    setError(null)
    getCharactersByTheme(theme)
      .then(setPool)
      .catch((e) => {
        setError(e.message)
        setPool([])
      })
      .finally(() => setLoading(false))
  }, [theme])

  const pull = useCallback(
    async (count) => {
      if (!user || !theme || pool.length === 0) return null
      const cost = count === 10 ? costTen : costSingle
      if ((user.points ?? 0) < cost) {
        setError('Not enough Star Points')
        return null
      }
      setPulling(true)
      setError(null)
      setLastResults(null)
      try {
        const currentPity = bannerId
          ? getStudentBannerPity(user, bannerId)
          : (user.pityCounter ?? 0)

        // Build rate-up options when banner has featured characters
        const options = {}
        if (bannerData?.featuredCharacterIds?.length > 0 && bannerData.rateUpPercent > 0) {
          options.featuredCharIds = bannerData.featuredCharacterIds
          options.rateUpChance = bannerData.rateUpPercent / 100 // convert percent → 0-1
        }

        const { results, newPityCounter } = rollMultiple(
          count,
          currentPity,
          pool,
          theme,
          options,
        )

        const newItems = results.map((r) => ({ charId: r.char.id, theme: r.char.theme }))

        // Pass bannerId for per-banner pity tracking (undefined falls back to legacy)
        await performGachaUpdate(user.id, cost, newItems, newPityCounter, bannerId)
        setLastResults(results)
        await refreshUser(user.id)
        // Record each pull for "กิจกรรมล่าสุด" on profile
        const name = (c) => (c && c.char && c.char.name) ? c.char.name : 'ตัวละคร'
        await Promise.all(results.map((r) => addRecentActivity(user.id, 'pull', {
          characterName: name(r),
          rarity: r.rarity,
          theme: (r.char && r.char.theme) || theme,
          bannerId: bannerId || null,
        })))
        return results
      } catch (e) {
        setError(e.message ?? 'Summon failed')
        return null
      } finally {
        setPulling(false)
      }
    },
    [user, theme, pool, refreshUser, bannerId, bannerData, costSingle, costTen],
  )

  const summonOne = useCallback(() => pull(1), [pull])
  const summonTen = useCallback(() => pull(10), [pull])

  return {
    pool,
    loading,
    pulling,
    error,
    lastResults,
    points: user?.points ?? 0,
    pityCounter,
    summonOne,
    summonTen,
    canSummonOne: (user?.points ?? 0) >= costSingle,
    canSummonTen: (user?.points ?? 0) >= costTen,
    costSingle,
    costTen,
  }
}
