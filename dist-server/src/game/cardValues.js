export function cardValue(card) {
    const rank = typeof card === 'string' ? card : card.rank;
    if (rank === 'A')
        return 1;
    if (rank === 'J')
        return 11;
    if (rank === 'Q')
        return 12;
    if (rank === 'K')
        return 13;
    return Number(rank);
}
export function handSum(hand) {
    return hand.reduce((sum, card) => sum + cardValue(card), 0);
}
export function scoreHand(hand) {
    return handSum(hand);
}
