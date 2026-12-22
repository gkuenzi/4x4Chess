/**
 * Advanced Bot AI for 4x4Chess
 * Two distinct difficulty levels with sophisticated strategic understanding
 * 
 * NORMAL: Good chess understanding, solid special piece knowledge, makes solid moves
 * HARD: Excellent strategic depth, exploits deck synergies, forces opponent into bad positions
 */

export const BOT_DIFFICULTY = {
  NORMAL: 'normal',
  HARD: 'hard',
};

export class BotAI {
  constructor(difficulty = BOT_DIFFICULTY.NORMAL) {
    this.difficulty = difficulty;
    
    // Piece values for material evaluation
    this.pieceValues = {
      pawn: 1,
      knight: 3,
      bishop: 3,
      rook: 5,
      queen: 9,
      titan: 9,
      pawnette: 1,
      droid: 1,
      risen: 5,
      gunslinger: 3,
      sheriff: 5,
      cupid: 4,
      pluto: 8,
      servant: 0.5,
      angel: 7,
      berserker: 6,
      beastrider: 4,
      novaQueen: 9,
      scientist: 5,
      valkyrie: 6,
      detonator: 4,
      oni: 5,
      miner: 3,
      bomber: 4,
      wizard: 4,
      dragon: 7,
      wendigo: 6,
      ninja: 3,
      samurai: 5,
      biblical: 7,
    };

    this.specialPieces = [
      'pluto', 'bomber', 'cupid', 'angel', 'gunslinger', 'sheriff', 'dragon',
      'berserker', 'beastrider', 'novaQueen', 'scientist', 'valkyrie',
      'detonator', 'oni', 'miner', 'wendigo', 'wizard', 'ninja', 'samurai',
      'biblical'
    ];

    // Deck type patterns for strategic understanding
    this.deckStrategies = {
      queen: { playstyle: 'control', strength: 'mobility', weakness: 'defense' },
      gunslinger: { playstyle: 'precision', strength: 'damage', weakness: 'flexibility' },
      pluto: { playstyle: 'control', strength: 'summoning', weakness: 'direct power' },
      angel: { playstyle: 'preservation', strength: 'revival', weakness: 'offense' },
      valk: { playstyle: 'aggression', strength: 'direct', weakness: 'defense' },
      knight: { playstyle: 'tactical', strength: 'positioning', weakness: 'simplicity' },
      demon: { playstyle: 'sacrifice', strength: 'conversion', weakness: 'sustainability' },
      feudal: { playstyle: 'synergy', strength: 'combos', weakness: 'dependency' },
      frontier: { playstyle: 'precision', strength: 'gunslinger', weakness: 'diversity' },
      biblical: { playstyle: 'mixed', strength: 'adaptation', weakness: 'consistency' },
    };
  }

  selectMove(gameState, botColor, getValidMovesFunc, centerPieces, sidePieces) {
    const possibleMoves = this.getPossibleMoves(
      gameState,
      botColor,
      getValidMovesFunc,
      centerPieces,
      sidePieces
    );

    if (possibleMoves.length === 0) {
      return null;
    }

    // Score each move with appropriate difficulty considerations
    const scoredMoves = possibleMoves.map((move) => ({
      ...move,
      score: this.difficulty === BOT_DIFFICULTY.HARD
        ? this.evaluateMoveHard(move, gameState, botColor, centerPieces, sidePieces)
        : this.evaluateMoveNormal(move, gameState, botColor, centerPieces, sidePieces),
    }));

    // Sort by score
    scoredMoves.sort((a, b) => b.score - a.score);

    // Difficulty-based selection
    if (this.difficulty === BOT_DIFFICULTY.NORMAL) {
      // Normal: picks from top 25-30% of moves with some randomness
      // This allows for good but not perfect play
      const topMoves = scoredMoves.slice(0, Math.max(4, Math.floor(scoredMoves.length * 0.3)));
      return topMoves[Math.floor(Math.random() * topMoves.length)];
    } else {
      // Hard: picks from top 10-15% with minimal randomness
      // This results in very strong strategic play
      const topMoves = scoredMoves.slice(0, Math.max(2, Math.floor(scoredMoves.length * 0.15)));
      const selectedIndex = Math.random() < 0.8 ? 0 : (topMoves.length > 1 ? 1 : 0);
      return topMoves[selectedIndex];
    }
  }

  getPossibleMoves(gameState, botColor, getValidMovesFunc, centerPieces, sidePieces) {
    const moves = [];
    const boardSize = Math.sqrt(centerPieces.length);

    // Side pieces
    for (let i = 0; i < sidePieces.length; i++) {
      const piece = sidePieces[i];
      if (!piece) continue;

      const validIndexes = getValidMovesFunc(piece, 'side', i, 2);
      validIndexes.forEach((targetIndex) => {
        moves.push({
          region: 'side',
          fromIndex: i,
          toIndex: targetIndex,
          piece,
        });
      });
    }

    // Center pieces
    for (let i = 0; i < centerPieces.length; i++) {
      const piece = centerPieces[i];
      if (!piece || piece.color !== botColor) continue;

      const validIndexes = getValidMovesFunc(piece, 'center', i, boardSize);
      validIndexes.forEach((targetIndex) => {
        moves.push({
          region: 'center',
          fromIndex: i,
          toIndex: targetIndex,
          piece,
        });
      });
    }

    return moves;
  }

  evaluateMoveNormal(move, gameState, botColor, centerPieces, sidePieces) {
    let score = 0;
    const opponentColor = botColor === 'white' ? 'black' : 'white';

    // 1. CAPTURE EVALUATION - prioritize taking enemy pieces
    if (move.region === 'center' || (move.region === 'side' && move.toIndex < 25)) {
      const targetPiece = centerPieces[move.toIndex];
      if (targetPiece && targetPiece.color === opponentColor) {
        const captureValue = this.pieceValues[targetPiece.pctype] || 2;
        score += captureValue * 10;
        
        if (captureValue >= 7) score += 15;
        if (targetPiece.pctype === 'queen' || targetPiece.pctype === 'titan') score += 25;
        if (this.specialPieces.includes(targetPiece.pctype)) score += 10;
      }
    }

    // 2. SPECIAL PIECE POSITIONING
    const piece = move.piece;
    if (this.specialPieces.includes(piece.pctype)) {
      score += this.evaluateSpecialPieceNormal(piece, move, centerPieces, botColor);
    }

    // 3. BOARD CONTROL - control center positions
    score += this.evaluateBoardControl(move, centerPieces, botColor);

    // 4. SAFETY - avoid danger
    score -= this.evaluateDanger(move, centerPieces, botColor, opponentColor);

    // 5. PIECE DEVELOPMENT - deploy pieces from side
    if (move.region === 'side' && piece) {
      score += this.evaluatePieceDevelopment(piece, move, centerPieces, botColor);
    }

    // Small randomness for Normal difficulty
    if (this.difficulty === BOT_DIFFICULTY.NORMAL) {
      score += (Math.random() - 0.5) * 2;
    }

    return score;
  }

  evaluateMoveHard(move, gameState, botColor, centerPieces, sidePieces) {
    let score = this.evaluateMoveNormal(move, gameState, botColor, centerPieces, sidePieces);

    // HARD BOT ENHANCED FEATURES

    // 1. STANDARD CHESS PRINCIPLES - Control center and key squares
    if (move.region === 'center') {
      const row = Math.floor(move.toIndex / 5);
      const col = move.toIndex % 5;
      
      // Center control (especially rows 1-3, cols 1-3)
      if (row >= 1 && row <= 3 && col >= 1 && col <= 3) {
        score += 8;
        // Extra bonus for very center squares
        if (row === 2 && col === 2) score += 10;
      }

      // Avoid edges (rows 0, 4; cols 0, 4) unless strategic
      if ((row === 0 || row === 4) && (col === 0 || col === 4)) score -= 3;
    }

    // 2. PIECE COORDINATION & SYNERGY DETECTION
    score += this.evaluatePieceSynergy(move, centerPieces, sidePieces, botColor);

    // 3. FORCING MOVES - Look for moves that limit opponent's options
    score += this.evaluateForcingMoves(move, centerPieces, botColor, gameState);

    // 4. DECK-SPECIFIC STRATEGY EXPLOITATION
    score += this.evaluateDeckStrategy(move, centerPieces, sidePieces, botColor, gameState);

    // 5. POSITIONAL ADVANTAGE - Consider pawn promotion and advancement
    score += this.evaluatePositionalAdvantage(move, botColor);

    // 6. TEMPO AND INITIATIVE - Moves that maintain initiative score higher
    score += this.evaluateTempo(move, centerPieces, botColor);

    // 7. DEFENSIVE POSITIONING - Protect important pieces
    score += this.evaluateDefensiveValue(move, centerPieces, botColor);

    return score;
  }

  evaluatePieceSynergy(move, centerPieces, sidePieces, botColor) {
    let synergScore = 0;
    const piece = move.piece;

    // Detect piece combinations that work well together
    if (piece.pctype === 'cupid') {
      // Cupid benefits from having other strong pieces nearby
      synergScore += 5;
    }

    if (piece.pctype === 'berserker') {
      // Berserker clears paths - position near allies for support
      const targetRow = Math.floor(move.toIndex / 5);
      const targetCol = move.toIndex % 5;
      
      // Check for allies that could follow
      for (let i = 0; i < centerPieces.length; i++) {
        const other = centerPieces[i];
        if (!other || other.color !== botColor || i === move.fromIndex) continue;
        
        const otherRow = Math.floor(i / 5);
        const otherCol = i % 5;
        
        if (Math.abs(otherRow - targetRow) <= 1 && Math.abs(otherCol - targetCol) <= 1) {
          synergScore += 3;
        }
      }
    }

    if (piece.pctype === 'pluto') {
      // Pluto's servants are valuable - position to maximize their effect
      synergScore += 4;
    }

    if (piece.pctype === 'dragon') {
      // Dragon shapeshifting is powerful
      synergScore += 6;
    }

    if (piece.pctype === 'bomber') {
      // Bomber disruption is tactical
      synergScore += 5;
    }

    // Combo with angel (can revive)
    for (let i = 0; i < centerPieces.length; i++) {
      const other = centerPieces[i];
      if (other && other.color === botColor && other.pctype === 'angel') {
        synergScore += 2;
      }
    }

    return synergScore;
  }

  evaluateForcingMoves(move, centerPieces, botColor, gameState) {
    let forcingScore = 0;
    const opponentColor = botColor === 'white' ? 'black' : 'white';
    const targetPiece = centerPieces[move.toIndex];

    // Captures force opponent to respond
    if (targetPiece && targetPiece.color === opponentColor) {
      forcingScore += 8;
      
      // Extra points for capturing high-value pieces
      const value = this.pieceValues[targetPiece.pctype] || 2;
      if (value >= 7) forcingScore += 10;
    }

    // Moves that threaten multiple opponent pieces
    if (move.region === 'center') {
      const row = Math.floor(move.toIndex / 5);
      const col = move.toIndex % 5;
      let threatsCreated = 0;

      for (let i = 0; i < centerPieces.length; i++) {
        const other = centerPieces[i];
        if (!other || other.color !== opponentColor) continue;

        const otherRow = Math.floor(i / 5);
        const otherCol = i % 5;
        const distance = Math.abs(row - otherRow) + Math.abs(col - otherCol);

        if (distance <= 2) threatsCreated++;
      }

      forcingScore += threatsCreated * 2;
    }

    return forcingScore;
  }

  evaluateDeckStrategy(move, centerPieces, sidePieces, botColor, gameState) {
    let deckScore = 0;
    const piece = move.piece;

    // Identify deck type from piece composition
    const deckType = this.identifyDeckType(centerPieces, sidePieces, botColor);

    // For gunslinger/frontier decks - position for precision strikes
    if (piece.pctype === 'gunslinger' || piece.pctype === 'sheriff') {
      deckScore += 6;
      if (move.region === 'center') deckScore += 3; // On board is better
    }

    // For pluto/demon decks - summon servants strategically
    if (piece.pctype === 'pluto' || piece.pctype === 'servant') {
      deckScore += 5;
    }

    // For angel decks - preserve pieces
    if (piece.pctype === 'angel' || piece.pctype === 'risen') {
      deckScore += 4;
    }

    // For valk/aggression decks - push forward
    if (piece.mvtype === 'queen' && move.region === 'center') {
      const row = Math.floor(move.toIndex / 5);
      if (botColor === 'black' && row < 3) deckScore += 5; // Forward
      if (botColor === 'white' && row > 1) deckScore += 5; // Forward
    }

    // For control decks - central positioning
    if (move.region === 'center') {
      const row = Math.floor(move.toIndex / 5);
      const col = move.toIndex % 5;
      if (row === 2 && col === 2) deckScore += 7;
    }

    return deckScore;
  }

  identifyDeckType(centerPieces, sidePieces, botColor) {
    // Simple heuristic to identify deck archetype
    const pieces = [...centerPieces.filter(p => p && p.color === botColor), 
                     ...sidePieces.filter(p => p && p.color === botColor)];

    let type = 'mixed';
    
    if (pieces.some(p => p.pctype === 'gunslinger')) type = 'gunslinger';
    if (pieces.some(p => p.pctype === 'pluto')) type = 'demon';
    if (pieces.some(p => p.pctype === 'angel')) type = 'angel';
    if (pieces.some(p => p.pctype === 'valkyrie')) type = 'valk';
    if (pieces.some(p => p.pctype === 'dragon')) type = 'dragon';

    return type;
  }

  evaluatePositionalAdvantage(move, botColor) {
    let posScore = 0;
    const piece = move.piece;

    // Pawn advancement is valuable
    if (piece.mvtype === 'pawn' && move.region === 'center') {
      const row = Math.floor(move.toIndex / 5);
      
      // Encourage pawn advancement toward promotion
      if (botColor === 'black' && row < 2) {
        posScore += (2 - row) * 3; // More points as we move to row 0
      }
      if (botColor === 'white' && row > 2) {
        posScore += (row - 2) * 3; // More points as we move to row 4
      }
    }

    // Rook/bishop positioning on open files/diagonals
    if ((piece.pctype === 'rook' || piece.pctype === 'bishop') && move.region === 'center') {
      posScore += 3;
    }

    return posScore;
  }

  evaluateTempo(move, centerPieces, botColor) {
    let tempoScore = 0;

    // Tempo bonus for moves that attack or threaten
    if (move.region === 'center') {
      const targetPiece = centerPieces[move.toIndex];
      if (targetPiece) tempoScore += 5;
    }

    // Developing pieces from side is good tempo
    if (move.region === 'side') tempoScore += 2;

    return tempoScore;
  }

  evaluateDefensiveValue(move, centerPieces, botColor) {
    let defScore = 0;
    const piece = move.piece;
    const opponentColor = botColor === 'white' ? 'black' : 'white';

    // Protect important pieces
    if (move.region === 'center') {
      const row = Math.floor(move.toIndex / 5);
      const col = move.toIndex % 5;

      for (let i = 0; i < centerPieces.length; i++) {
        const other = centerPieces[i];
        if (!other || other.color !== botColor || i === move.fromIndex) continue;

        const otherRow = Math.floor(i / 5);
        const otherCol = i % 5;
        const distance = Math.abs(row - otherRow) + Math.abs(col - otherCol);

        if (distance === 1) {
          const otherValue = this.pieceValues[other.pctype] || 1;
          if (otherValue >= 5) defScore += 2; // Protect valuable pieces
        }
      }
    }

    return defScore;
  }

  evaluateSpecialPieceNormal(piece, move, centerPieces, botColor) {
    let score = 0;

    // Basic special piece understanding for Normal difficulty
    if (piece.pctype === 'pluto') score += 5;
    if (piece.pctype === 'bomber') score += 4;
    if (piece.pctype === 'cupid') score += 4;
    if (piece.pctype === 'dragon') score += 6;
    if (piece.pctype === 'berserker') score += 5;
    if (piece.pctype === 'angel') score += 5;
    if (piece.pctype === 'gunslinger') score += 4;

    return score;
  }

  evaluateBoardControl(move, centerPieces, botColor) {
    let score = 0;

    if (move.region === 'center') {
      const row = Math.floor(move.toIndex / 5);
      const col = move.toIndex % 5;

      // Center control
      if (row === 2 || col === 2) score += 3;
      if (row === 2 && col === 2) score += 4;

      // Avoid extremes
      if (row === 0 || row === 4) score -= 1;
      if (col === 0 || col === 4) score -= 1;

      // Count nearby pieces for density
      let nearbyAllies = 0;
      for (let i = 0; i < centerPieces.length; i++) {
        const other = centerPieces[i];
        if (!other || other.color !== botColor) continue;

        const otherRow = Math.floor(i / 5);
        const otherCol = i % 5;
        if (Math.abs(row - otherRow) <= 1 && Math.abs(col - otherCol) <= 1) {
          nearbyAllies++;
        }
      }

      score += nearbyAllies * 0.5;
    }

    return score;
  }

  evaluateDanger(move, centerPieces, botColor, opponentColor) {
    let dangerScore = 0;

    if (move.region === 'center') {
      const row = Math.floor(move.toIndex / 5);
      const col = move.toIndex % 5;

      // Check for opponent pieces that could attack
      for (let i = 0; i < centerPieces.length; i++) {
        const other = centerPieces[i];
        if (!other || other.color !== opponentColor) continue;

        const otherRow = Math.floor(i / 5);
        const otherCol = i % 5;
        const distance = Math.abs(row - otherRow) + Math.abs(col - otherCol);

        if (distance === 1) dangerScore += 3; // Adjacent enemy
        if (distance === 0) dangerScore += 100; // Captured (shouldn't happen)
      }
    }

    return dangerScore;
  }

  evaluatePieceDevelopment(piece, move, centerPieces, botColor) {
    let devScore = 0;

    if (move.region === 'side') {
      // Incentivize deploying pieces
      devScore += 3;

      // Deploy stronger pieces first (for hard difficulty)
      const value = this.pieceValues[piece.pctype] || 1;
      devScore += (value - 1) * 2;

      // Deploy special pieces earlier
      if (this.specialPieces.includes(piece.pctype)) {
        devScore += this.difficulty === BOT_DIFFICULTY.HARD ? 8 : 4;
      }
    }

    return devScore;
  }
}
