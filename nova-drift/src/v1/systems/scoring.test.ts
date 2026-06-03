import { describe, it, expect } from 'vitest'
import { SCORE } from '../entities/asteroid'

// Extra life logic extracted from collision.ts
function applyScore(
  currentScore: number,
  currentLives: number,
  points: number,
): { score: number; lives: number } {
  const before = Math.floor(currentScore / 10000)
  const newScore = currentScore + points
  const after = Math.floor(newScore / 10000)
  let lives = currentLives
  if (after > before && lives < 5) lives++
  return { score: newScore, lives }
}

describe('Scoring — point values', () => {
  it('small asteroid = 100', () => expect(SCORE.small).toBe(100))
  it('medium asteroid = 50', () => expect(SCORE.medium).toBe(50))
  it('large asteroid = 25', () => expect(SCORE.large).toBe(25))
})

describe('Extra life logic', () => {
  it('grants extra life at 10000 points', () => {
    const { lives } = applyScore(9975, 3, SCORE.small) // 9975 + 100 = 10075
    expect(lives).toBe(4)
  })

  it('grants extra life at 20000 points', () => {
    const { lives } = applyScore(19975, 3, SCORE.small)
    expect(lives).toBe(4)
  })

  it('does not grant extra life below 10000', () => {
    const { lives } = applyScore(5000, 3, SCORE.large)
    expect(lives).toBe(3)
  })

  it('caps lives at 5', () => {
    const { lives } = applyScore(9975, 5, SCORE.small)
    expect(lives).toBe(5)
  })

  it('does not cap lives below 5', () => {
    const { lives } = applyScore(9975, 4, SCORE.small)
    expect(lives).toBe(5)
  })

  it('grants at most 1 extra life per threshold crossing', () => {
    // Single shot can't jump two thresholds (points max 100)
    const { lives } = applyScore(9975, 2, SCORE.small) // crosses 10000 once
    expect(lives).toBe(3)
  })

  it('no life grant when score does not cross 10k boundary', () => {
    const { lives } = applyScore(10001, 3, SCORE.small)
    expect(lives).toBe(3)
  })
})
