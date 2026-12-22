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
      // Hard: picks from top 10-15% with strong preference for best move
      // This results in very strong strategic play
      const topCount = Math.max(2, Math.floor(scoredMoves.length * 0.15));
      const topMoves = scoredMoves.slice(0, topCount);
      
      // Weighted selection: 70% chance of best move, 20% second-best, 10% third-best
      const random = Math.random();
      if (random < 0.7) {
        return topMoves[0]; // Best move
      } else if (random < 0.9 && topMoves.length > 1) {
        return topMoves[1]; // Second best
      } else if (topMoves.length > 2) {
        return topMoves[2]; // Third best
      } else {
        return topMoves[0]; // Fallback to best
      }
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
    let score = 0;
    const opponentColor = botColor === 'white' ? 'black' : 'white';

    // 1. CAPTURE EVALUATION - Heavily prioritize taking enemy pieces
    if (move.region === 'center' || (move.region === 'side' && move.toIndex < 25)) {
      const targetPiece = centerPieces[move.toIndex];
      if (targetPiece && targetPiece.color === opponentColor) {
        const captureValue = this.pieceValues[targetPiece.pctype] || 2;
        score += captureValue * 15; // Stronger than normal bot
        
        if (captureValue >= 7) score += 25;
        if (targetPiece.pctype === 'queen' || targetPiece.pctype === 'titan') score += 35;
        if (this.specialPieces.includes(targetPiece.pctype)) score += 20;
      }
    }

    // 2. SPECIAL PIECE POSITIONING
    const piece = move.piece;
    if (this.specialPieces.includes(piece.pctype)) {
      score += this.evaluateSpecialPieceHard(piece, move, centerPieces, botColor);
    }

    // 3. BOARD CONTROL - Control center positions (more aggressive than normal)
    score += this.evaluateBoardControlHard(move, centerPieces, botColor);

    // 4. SAFETY - Avoid danger (but weighted less than captures)
    score -= this.evaluateDanger(move, centerPieces, botColor, opponentColor) * 0.6;

    // 5. PIECE DEVELOPMENT
    if (move.region === 'side' && piece) {
      score += this.evaluatePieceDevelopmentHard(piece, move, centerPieces, botColor);
    }

    // HARD BOT ENHANCED FEATURES

    // 6. STANDARD CHESS PRINCIPLES - Control center and key squares
    score += this.evaluateChessPrinciples(move, centerPieces, botColor);

    // 7. PIECE COORDINATION & SYNERGY DETECTION
    score += this.evaluatePieceSynergy(move, centerPieces, sidePieces, botColor);

    // 8. FORCING MOVES - Look for moves that limit opponent's options
    score += this.evaluateForcingMoves(move, centerPieces, botColor, gameState);

    // 9. DECK-SPECIFIC STRATEGY EXPLOITATION
    score += this.evaluateDeckStrategy(move, centerPieces, sidePieces, botColor, gameState);

    // 10. POSITIONAL ADVANTAGE
    score += this.evaluatePositionalAdvantage(move, botColor);

    // 11. TEMPO AND INITIATIVE
    score += this.evaluateTempo(move, centerPieces, botColor);

    // 12. DEFENSIVE POSITIONING
    score += this.evaluateDefensiveValue(move, centerPieces, botColor);

    return score;
  }

  evaluateSpecialPieceHard(piece, move, centerPieces, botColor) {
    let score = 0;

    // Significantly higher bonuses for special pieces in hard mode
    if (piece.pctype === 'pluto') score += 15;
    if (piece.pctype === 'bomber') score += 12;
    if (piece.pctype === 'cupid') score += 12;
    if (piece.pctype === 'dragon') score += 18;
    if (piece.pctype === 'berserker') score += 14;
    if (piece.pctype === 'angel') score += 14;
    if (piece.pctype === 'gunslinger') score += 11;
    if (piece.pctype === 'wizard') score += 10;
    if (piece.pctype === 'oni') score += 10;
    if (piece.pctype === 'samurai') score += 10;

    return score;
  }

  evaluateBoardControlHard(move, centerPieces, botColor) {
    let score = 0;

    if (move.region === 'center') {
      const row = Math.floor(move.toIndex / 5);
      const col = move.toIndex % 5;

      // Strong center control bonus
      if (row >= 1 && row <= 3 && col >= 1 && col <= 3) {
        score += 12;
      }

      // Very strong bonus for absolute center
      if (row === 2 && col === 2) score += 18;

      // Penalty for edges (but not too harsh)
      if (row === 0 || row === 4) score -= 2;
      if (col === 0 || col === 4) score -= 2;

      // Bonus for near-center (row/col 1-3)
      if ((row === 1 || row === 3 || col === 1 || col === 3) && row >= 1 && row <= 3 && col >= 1 && col <= 3) {
        score += 6;
      }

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

      score += nearbyAllies * 1.5; // Higher multiplier for hard
    }

    return score;
  }

  evaluatePieceDevelopmentHard(piece, move, centerPieces, botColor) {
    let devScore = 0;

    if (move.region === 'side') {
      // Incentivize deploying pieces
      devScore += 6; // Double normal

      // Deploy stronger pieces first
      const value = this.pieceValues[piece.pctype] || 1;
      devScore += (value - 1) * 4; // Double multiplier

      // Deploy special pieces earlier - much more aggressive
      if (this.specialPieces.includes(piece.pctype)) {
        devScore += 16; // Much higher than normal
      }
    }

    return devScore;
  }

  evaluateChessPrinciples(move, centerPieces, botColor) {
    let score = 0;

    if (move.region === 'center') {
      const row = Math.floor(move.toIndex / 5);
      const col = move.toIndex % 5;
      
      // Central control - very important
      if (row === 2 && col === 2) score += 21;
      if ((row === 2 || col === 2) && row >= 1 && row <= 3 && col >= 1 && col <= 3) {
        score += 10;
      }
      
      // Control inner 3x3 zone
      if (row >= 1 && row <= 3 && col >= 1 && col <= 3) {
        score += 8;
      }
      
      // Edge positions are weak
      if (row === 0 || row === 4 || col === 0 || col === 4) {
        score -= 5;
      }
    }

    return score;
  }

  evaluatePieceSynergy(move, centerPieces, sidePieces, botColor) {
    let synergScore = 0;
    const piece = move.piece;
    const opponentColor = botColor === 'white' ? 'black' : 'white';

    // Detect piece combinations that work well together
    if (piece.pctype === 'cupid') {
      // Cupid benefits from having other strong pieces nearby (creates links)
      synergScore += 15;
      
      // Extra bonus if near other high-value pieces
      if (move.region === 'center') {
        const row = Math.floor(move.toIndex / 5);
        const col = move.toIndex % 5;
        for (let i = 0; i < centerPieces.length; i++) {
          const other = centerPieces[i];
          if (!other || other.color !== botColor) continue;
          const otherRow = Math.floor(i / 5);
          const otherCol = i % 5;
          const distance = Math.abs(row - otherRow) + Math.abs(col - otherCol);
          if (distance <= 2 && distance > 0) {
            const val = this.pieceValues[other.pctype] || 1;
            if (val >= 5) synergScore += 8;
          }
        }
      }
    }

    if (piece.pctype === 'berserker') {
      // Berserker clears paths - position near allies for support
      synergScore += 12;
      
      if (move.region === 'center') {
        const targetRow = Math.floor(move.toIndex / 5);
        const targetCol = move.toIndex % 5;
        
        // Check for allies that could follow or support
        for (let i = 0; i < centerPieces.length; i++) {
          const other = centerPieces[i];
          if (!other || other.color !== botColor || i === move.fromIndex) continue;
          
          const otherRow = Math.floor(i / 5);
          const otherCol = i % 5;
          const distance = Math.abs(otherRow - targetRow) + Math.abs(otherCol - targetCol);
          
          if (distance <= 2 && distance > 0) {
            synergScore += 6;
            if (this.specialPieces.includes(other.pctype)) synergScore += 5;
          }
        }
      }
    }

    if (piece.pctype === 'pluto') {
      // Pluto's servants are valuable - position to maximize their effect
      synergScore += 14;
      
      // Central positioning is key for pluto
      if (move.region === 'center') {
        const row = Math.floor(move.toIndex / 5);
        const col = move.toIndex % 5;
        if (row >= 1 && row <= 3 && col >= 1 && col <= 3) {
          synergScore += 10;
        }
      }
    }

    if (piece.pctype === 'dragon') {
      // Dragon shapeshifting is powerful
      synergScore += 18;
      
      // Dragon in center is very strong
      if (move.region === 'center') {
        const row = Math.floor(move.toIndex / 5);
        const col = move.toIndex % 5;
        if (row === 2 && col === 2) synergScore += 12;
      }
    }

    if (piece.pctype === 'bomber') {
      // Bomber disruption is tactical - position to control zones
      synergScore += 11;
      
      // Check if attacking position threatens opponent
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
          if (distance <= 3) threatsCreated++;
        }
        
        synergScore += threatsCreated * 3;
      }
    }

    // Combo with angel (can revive)
    if (piece.pctype === 'angel') {
      synergScore += 13;
      
      // Angel with other valuable pieces
      let allyCount = 0;
      for (let i = 0; i < centerPieces.length; i++) {
        const other = centerPieces[i];
        if (other && other.color === botColor) allyCount++;
      }
      synergScore += allyCount * 2;
    }

    // Gunslinger/Sheriff positioning for precision
    if (piece.pctype === 'gunslinger' || piece.pctype === 'sheriff') {
      synergScore += 10;
      
      // Bonus for attacking position
      if (move.region === 'center') {
        let enemiesThreatenened = 0;
        const row = Math.floor(move.toIndex / 5);
        const col = move.toIndex % 5;
        
        for (let i = 0; i < centerPieces.length; i++) {
          const other = centerPieces[i];
          if (!other || other.color !== opponentColor) continue;
          const otherRow = Math.floor(i / 5);
          const otherCol = i % 5;
          const distance = Math.abs(row - otherRow) + Math.abs(col - otherCol);
          if (distance <= 2) enemiesThreatenened++;
        }
        
        synergScore += enemiesThreatenened * 4;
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
      forcingScore += 20; // Much higher than before
      
      // Extra points for capturing high-value pieces
      const value = this.pieceValues[targetPiece.pctype] || 2;
      if (value >= 7) forcingScore += 25;
      if (value >= 5) forcingScore += 15;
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

      forcingScore += threatsCreated * 5; // Much higher multiplier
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
      deckScore += 15; // Much higher
      if (move.region === 'center') deckScore += 8;
    }

    // For pluto/demon decks - summon servants strategically
    if (piece.pctype === 'pluto' || piece.pctype === 'servant') {
      deckScore += 14; // Much higher
      if (move.region === 'center') deckScore += 6;
    }

    // For angel decks - preserve pieces
    if (piece.pctype === 'angel' || piece.pctype === 'risen') {
      deckScore += 12; // Much higher
      if (move.region === 'center') deckScore += 5;
    }

    // For valk/aggression decks - push forward
    if (piece.mvtype === 'queen' && move.region === 'center') {
      const row = Math.floor(move.toIndex / 5);
      if (botColor === 'black' && row < 2) deckScore += 10;
      if (botColor === 'white' && row > 2) deckScore += 10;
    }

    // For control decks - central positioning
    if (move.region === 'center') {
      const row = Math.floor(move.toIndex / 5);
      const col = move.toIndex % 5;
      if (row === 2 && col === 2) deckScore += 16; // Very high
      if (row >= 1 && row <= 3 && col >= 1 && col <= 3) deckScore += 8;
    }

    // Synergy with deck theme
    if (deckType === 'gunslinger' && (piece.pctype === 'gunslinger' || piece.pctype === 'sheriff')) {
      deckScore += 10;
    }
    if (deckType === 'demon' && (piece.pctype === 'pluto' || piece.pctype === 'servant')) {
      deckScore += 10;
    }
    if (deckType === 'angel' && (piece.pctype === 'angel' || piece.pctype === 'risen')) {
      deckScore += 10;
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
      if (targetPiece) tempoScore += 12; // Much higher
    }

    // Developing pieces from side is good tempo
    if (move.region === 'side') tempoScore += 8; // Higher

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
          if (otherValue >= 7) defScore += 8; // Protect valuable pieces - higher
          if (otherValue >= 5) defScore += 5;
          if (this.specialPieces.includes(other.pctype)) defScore += 4;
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
