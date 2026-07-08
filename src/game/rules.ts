import { cardValue, handSum } from './cardValues'
import { topCard } from './deck'
import type { Card, Rank, Suit } from './types'
import { SPECIAL_RANKS } from './types'

export function effectiveSuit(top: Card, activeSuit: Suit | null): Suit {
  return top.rank === '8' && activeSuit ? activeSuit : top.suit
}

export function isSpecialRank(rank: Rank): boolean {
  return SPECIAL_RANKS.includes(rank)
}

export function canPlayEight(state: { lastPlayWasEight: boolean; drewSinceLastEight: boolean }): boolean {
  if (!state.lastPlayWasEight) return true
  return state.drewSinceLastEight
}

export function matchesCard(
  card: Card,
  top: Card,
  activeSuit: Suit | null,
  drawStack: number,
): boolean {
  if (drawStack > 0) {
    return card.rank === '2'
  }

  if (card.rank === '8') {
    return canPlayEight({ lastPlayWasEight: top.rank === '8', drewSinceLastEight: false })
  }

  const suit = effectiveSuit(top, activeSuit)
  return card.suit === suit || card.rank === top.rank
}

export function canPlayCard(
  card: Card,
  hand: Card[],
  discardPile: Card[],
  activeSuit: Suit | null,
  drawStack: number,
  lastPlayWasEight: boolean,
  drewSinceLastEight: boolean,
): { ok: true } | { ok: false; reason: string } {
  const top = topCard(discardPile)
  if (!top) return { ok: false, reason: 'Ingen hög att matcha mot.' }

  if (drawStack > 0 && card.rank !== '2') {
    return { ok: false, reason: `Du måste lägga en 2:a eller plocka ${drawStack} kort.` }
  }

  if (card.rank === '8') {
    if (!canPlayEight({ lastPlayWasEight, drewSinceLastEight })) {
      return { ok: false, reason: 'Du får inte lägga en 8:a direkt efter en annan 8:a.' }
    }
    return { ok: true }
  }

  const suit = effectiveSuit(top, activeSuit)
  if (card.suit === suit || card.rank === top.rank) {
    if (hand.length === 1 && isSpecialRank(card.rank)) {
      return {
        ok: false,
        reason: 'Du får inte gå ut på ett specialkort. Plocka upp ett kort istället.',
      }
    }
    return { ok: true }
  }

  return { ok: false, reason: 'Kortet matchar inte färg eller valör.' }
}

export function hasPlayableCard(
  hand: Card[],
  discardPile: Card[],
  activeSuit: Suit | null,
  drawStack: number,
  lastPlayWasEight: boolean,
  drewSinceLastEight: boolean,
): boolean {
  return hand.some((card) =>
    canPlayCard(card, hand, discardPile, activeSuit, drawStack, lastPlayWasEight, drewSinceLastEight).ok,
  )
}

export function isValidGabond(hand: Card[], discardPile: Card[], activeSuit: Suit | null): boolean {
  const top = topCard(discardPile)
  if (!top || hand.length === 0) return false
  const targetValue = cardValue(top.rank === '8' && activeSuit ? { ...top, suit: activeSuit } : top)
  return handSum(hand) === targetValue
}

export function gabondTargetValue(discardPile: Card[], _activeSuit: Suit | null): number | null {
  const top = topCard(discardPile)
  if (!top) return null
  return cardValue(top)
}
