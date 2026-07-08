import { scoreHand } from './cardValues';
import { createDeck, dealCards, drawFromPile, topCard } from './deck';
import { canPlayCard, hasPlayableCard, isValidGabond, } from './rules';
import { DIFFICULTY_SECONDS, WINNING_SCORE } from './types';
function defaultNames(count) {
    return Array.from({ length: count }, (_, i) => `Spelare ${i + 1}`);
}
function createInitialRoundState(players, difficulty, existingScores) {
    const deck = createDeck();
    const { hands, drawPile: initialDrawPile } = dealCards(deck, players.length);
    const nextPlayers = players.map((player, index) => ({
        ...player,
        hand: hands[index],
        score: existingScores[index] ?? player.score,
    }));
    let drawPile = [...initialDrawPile];
    let starter;
    while (drawPile.length > 0) {
        const candidate = drawPile.shift();
        if (candidate.rank !== '8') {
            starter = candidate;
            break;
        }
        drawPile.push(candidate);
    }
    if (!starter) {
        starter = { id: 'fallback', suit: 'hearts', rank: '5', deckIndex: 0 };
    }
    return {
        phase: 'playing',
        players: nextPlayers,
        currentPlayerIndex: 0,
        direction: 1,
        drawPile,
        discardPile: [starter],
        activeSuit: null,
        drawStack: 0,
        lastPlayWasEight: false,
        drewSinceLastEight: false,
        difficulty,
        turnStartedAt: Date.now(),
        roundWinnerId: null,
        loserId: null,
        message: `${nextPlayers[0].name} börjar.`,
        pendingSuitChoice: false,
        pendingCardId: null,
    };
}
function nextIndex(current, direction, total) {
    return (current + direction + total) % total;
}
function advancePlayer(state, steps = 1) {
    let index = state.currentPlayerIndex;
    for (let i = 0; i < steps; i += 1) {
        index = nextIndex(index, state.direction, state.players.length);
    }
    return index;
}
function applyPenalty(state, playerIndex, reason) {
    const players = state.players.map((p) => ({ ...p, hand: [...p.hand] }));
    const pile = [...state.drawPile];
    if (pile.length > 0) {
        const { drawn, pile: rest } = drawFromPile(pile, 1);
        players[playerIndex].hand.push(...drawn);
        state = { ...state, drawPile: rest };
    }
    const nextPlayerIndex = advancePlayer({ ...state, currentPlayerIndex: playerIndex }, 1);
    const playerName = players[playerIndex].name;
    return {
        ...state,
        players,
        currentPlayerIndex: nextPlayerIndex,
        turnStartedAt: Date.now(),
        pendingSuitChoice: false,
        pendingCardId: null,
        drewSinceLastEight: true,
        message: `${playerName} fick straffkort: ${reason.message}`,
    };
}
function finishRound(state, winnerId) {
    const players = state.players.map((player) => {
        if (player.id === winnerId)
            return player;
        return { ...player, score: player.score + scoreHand(player.hand) };
    });
    const loser = players.find((p) => p.score >= WINNING_SCORE);
    const winner = players.find((p) => p.id === winnerId);
    if (loser) {
        return {
            ...state,
            players,
            phase: 'gameOver',
            roundWinnerId: winnerId,
            loserId: loser.id,
            message: `${loser.name} har nått ${WINNING_SCORE} poäng och förlorar!`,
        };
    }
    return {
        ...state,
        players,
        phase: 'roundEnd',
        roundWinnerId: winnerId,
        message: `${winner?.name ?? 'Spelaren'} gick ut! Poäng tilldelade.`,
    };
}
function playCardOnPile(state, playerIndex, cardId, chosenSuit) {
    const players = state.players.map((p) => ({ ...p, hand: [...p.hand] }));
    const hand = players[playerIndex].hand;
    const cardIndex = hand.findIndex((c) => c.id === cardId);
    if (cardIndex === -1)
        return state;
    const [card] = hand.splice(cardIndex, 1);
    const discardPile = [...state.discardPile, card];
    let direction = state.direction;
    let drawStack = state.drawStack;
    let skipSteps = 0;
    let activeSuit = null;
    let lastPlayWasEight = false;
    let drewSinceLastEight = false;
    switch (card.rank) {
        case 'K':
            direction = direction === 1 ? -1 : 1;
            break;
        case '3':
            skipSteps = 1;
            break;
        case '8':
            activeSuit = chosenSuit;
            lastPlayWasEight = true;
            break;
        case '2':
            drawStack = drawStack > 0 ? drawStack + 2 : 2;
            break;
        default:
            break;
    }
    if (hand.length === 0) {
        return finishRound({
            ...state,
            players,
            discardPile,
            direction,
            drawStack: 0,
            activeSuit,
            lastPlayWasEight,
            drewSinceLastEight,
        }, players[playerIndex].id);
    }
    let nextPlayerIndex = advancePlayer({ ...state, direction, currentPlayerIndex: playerIndex }, 1 + skipSteps);
    if (drawStack > 0) {
        const nextPlayer = players[nextPlayerIndex];
        return {
            ...state,
            players,
            discardPile,
            direction,
            drawStack,
            activeSuit,
            lastPlayWasEight,
            drewSinceLastEight,
            currentPlayerIndex: nextPlayerIndex,
            turnStartedAt: Date.now(),
            pendingSuitChoice: false,
            pendingCardId: null,
            message: `${nextPlayer.name} måste lägga 2:a eller plocka ${drawStack} kort.`,
        };
    }
    return {
        ...state,
        players,
        discardPile,
        direction,
        drawStack: 0,
        activeSuit,
        lastPlayWasEight,
        drewSinceLastEight,
        currentPlayerIndex: nextPlayerIndex,
        turnStartedAt: Date.now(),
        pendingSuitChoice: false,
        pendingCardId: null,
        message: `Nästa tur: ${players[nextPlayerIndex].name}`,
    };
}
function resolveDraw(state, playerIndex, count, reason) {
    const players = state.players.map((p) => ({ ...p, hand: [...p.hand] }));
    const pile = [...state.drawPile];
    const { drawn, pile: rest } = drawFromPile(pile, Math.min(count, pile.length));
    players[playerIndex].hand.push(...drawn);
    const nextPlayerIndex = advancePlayer({ ...state, currentPlayerIndex: playerIndex }, 1);
    return {
        ...state,
        players,
        drawPile: rest,
        drawStack: 0,
        currentPlayerIndex: nextPlayerIndex,
        turnStartedAt: Date.now(),
        drewSinceLastEight: true,
        pendingSuitChoice: false,
        pendingCardId: null,
        message: reason,
    };
}
export function createInitialState() {
    return {
        phase: 'setup',
        players: [],
        currentPlayerIndex: 0,
        direction: 1,
        drawPile: [],
        discardPile: [],
        activeSuit: null,
        drawStack: 0,
        lastPlayWasEight: false,
        drewSinceLastEight: false,
        difficulty: 'easy',
        turnStartedAt: Date.now(),
        roundWinnerId: null,
        loserId: null,
        message: 'Välj antal spelare och svårighetsgrad.',
        pendingSuitChoice: false,
        pendingCardId: null,
    };
}
export function gameReducer(state, action) {
    switch (action.type) {
        case 'START_GAME': {
            const names = action.names.length === action.playerCount
                ? action.names
                : defaultNames(action.playerCount);
            const players = names.map((name, id) => ({
                id,
                name,
                hand: [],
                score: 0,
            }));
            return createInitialRoundState(players, action.difficulty, players.map(() => 0));
        }
        case 'NEW_GAME':
            return createInitialState();
        case 'NEXT_ROUND':
            return createInitialRoundState(state.players, state.difficulty, state.players.map((p) => p.score));
        case 'SELECT_SUIT': {
            if (!state.pendingSuitChoice || !state.pendingCardId)
                return state;
            const playerIndex = state.currentPlayerIndex;
            return playCardOnPile(state, playerIndex, state.pendingCardId, action.suit);
        }
        case 'CANCEL_SUIT_CHOICE':
            return {
                ...state,
                pendingSuitChoice: false,
                pendingCardId: null,
                message: 'Välj ett kort att lägga.',
            };
        case 'PLAY_CARD': {
            if (state.phase !== 'playing')
                return state;
            if (action.playerId !== state.currentPlayerIndex) {
                return applyPenalty(state, action.playerId, {
                    code: 'out_of_turn',
                    message: 'Du försökte lägga kort när det inte var din tur.',
                });
            }
            const elapsed = (Date.now() - state.turnStartedAt) / 1000;
            const limit = DIFFICULTY_SECONDS[state.difficulty];
            if (elapsed > limit) {
                return applyPenalty(state, action.playerId, {
                    code: 'timeout',
                    message: `Tiden gick ut (${limit} s).`,
                });
            }
            const player = state.players[action.playerId];
            const card = player.hand.find((c) => c.id === action.cardId);
            if (!card)
                return state;
            const validation = canPlayCard(card, player.hand, state.discardPile, state.activeSuit, state.drawStack, state.lastPlayWasEight, state.drewSinceLastEight);
            if (!validation.ok) {
                if (validation.reason.includes('specialkort')) {
                    return applyPenalty(state, action.playerId, {
                        code: 'special_finish',
                        message: validation.reason,
                    });
                }
                return applyPenalty(state, action.playerId, {
                    code: 'wrong_card',
                    message: validation.reason,
                });
            }
            if (card.rank === '8') {
                return {
                    ...state,
                    pendingSuitChoice: true,
                    pendingCardId: card.id,
                    message: 'Välj färg innan du lägger 8:an.',
                };
            }
            return playCardOnPile(state, action.playerId, action.cardId, null);
        }
        case 'DRAW_CARD': {
            if (state.phase !== 'playing')
                return state;
            if (action.playerId !== state.currentPlayerIndex) {
                return applyPenalty(state, action.playerId, {
                    code: 'out_of_turn',
                    message: 'Du försökte plocka kort när det inte var din tur.',
                });
            }
            const player = state.players[action.playerId];
            if (state.drawStack > 0) {
                return resolveDraw(state, action.playerId, state.drawStack, `${player.name} plockade ${state.drawStack} kort.`);
            }
            if (hasPlayableCard(player.hand, state.discardPile, state.activeSuit, state.drawStack, state.lastPlayWasEight, state.drewSinceLastEight)) {
                return applyPenalty(state, action.playerId, {
                    code: 'wrong_card',
                    message: 'Du har ett giltigt kort att lägga.',
                });
            }
            return resolveDraw(state, action.playerId, 1, `${player.name} plockade ett kort.`);
        }
        case 'GABOND': {
            if (state.phase !== 'playing')
                return state;
            if (action.playerId !== state.currentPlayerIndex) {
                return applyPenalty(state, action.playerId, {
                    code: 'out_of_turn',
                    message: 'Du försökte gabonda när det inte var din tur.',
                });
            }
            const elapsed = (Date.now() - state.turnStartedAt) / 1000;
            const limit = DIFFICULTY_SECONDS[state.difficulty];
            if (elapsed > limit) {
                return applyPenalty(state, action.playerId, {
                    code: 'timeout',
                    message: `Tiden gick ut (${limit} s).`,
                });
            }
            const player = state.players[action.playerId];
            if (!isValidGabond(player.hand, state.discardPile, state.activeSuit)) {
                return applyPenalty(state, action.playerId, {
                    code: 'wrong_card',
                    message: 'Fel gabond — summan på handen matchar inte högst kort.',
                });
            }
            const hasSpecial = player.hand.some((c) => ['K', '8', '2', '3'].includes(c.rank));
            if (hasSpecial && player.hand.length === 1) {
                return applyPenalty(state, action.playerId, {
                    code: 'special_finish',
                    message: 'Du får inte gå ut på ett specialkort.',
                });
            }
            const players = state.players.map((p) => p.id === player.id ? { ...p, hand: [] } : { ...p, hand: [...p.hand] });
            return finishRound({ ...state, players }, player.id);
        }
        case 'TICK': {
            if (state.phase !== 'playing')
                return state;
            const elapsed = (Date.now() - state.turnStartedAt) / 1000;
            const limit = DIFFICULTY_SECONDS[state.difficulty];
            if (elapsed <= limit)
                return state;
            if (state.pendingSuitChoice) {
                return applyPenalty(state, state.currentPlayerIndex, {
                    code: 'eight_no_suit',
                    message: 'Du valde inte färg innan du lade 8:an.',
                });
            }
            return applyPenalty(state, state.currentPlayerIndex, {
                code: 'timeout',
                message: `Tiden gick ut (${limit} s).`,
            });
        }
        default:
            return state;
    }
}
export function getTopDisplayCard(state) {
    return topCard(state.discardPile);
}
