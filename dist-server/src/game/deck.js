import { CARDS_PER_PLAYER } from './types';
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const SUITS = ['hearts', 'diamonds', 'clubs', 'spades'];
export function createDeck() {
    const cards = [];
    for (const deckIndex of [0, 1]) {
        for (const suit of SUITS) {
            for (const rank of RANKS) {
                cards.push({
                    id: `${deckIndex}-${suit}-${rank}`,
                    suit,
                    rank,
                    deckIndex,
                });
            }
        }
    }
    return cards;
}
export function shuffle(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}
export function dealCards(deck, playerCount, cardsPerPlayer = CARDS_PER_PLAYER) {
    const shuffled = shuffle(deck);
    const hands = Array.from({ length: playerCount }, () => []);
    const dealTotal = Math.min(cardsPerPlayer * playerCount, shuffled.length - 1);
    for (let i = 0; i < dealTotal; i += 1) {
        hands[i % playerCount].push(shuffled[i]);
    }
    const drawPile = shuffled.slice(dealTotal);
    return { hands, drawPile };
}
export function drawFromPile(pile, count) {
    const drawn = pile.splice(0, count);
    return { drawn, pile };
}
export function topCard(discardPile) {
    return discardPile.length > 0 ? discardPile[discardPile.length - 1] : null;
}
