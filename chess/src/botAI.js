/**
 * Advanced Bot AI for 4x4Chess with Deep Chess Strategy
 * Two distinct difficulty levels with sophisticated strategic understanding
 * 
 * NORMAL: Good chess understanding, solid special piece knowledge, makes solid moves
 * HARD: Excellent strategic depth with real chess principles, tactical mastery, forces opponent into losing positions
 */

export const BOT_DIFFICULTY = {
  NORMAL: 'normal',
  HARD: 'hard',
};

export class BotAI {
  constructor(difficulty = BOT_DIFFICULTY.NORMAL) {
    this.difficulty = difficulty;
    
    // Enhanced piece values for material evaluation with better stratification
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
      gunslinger: 4,
      sheriff: 5,
      cupid: 5,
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
      bomber: 5,
      wizard: 5,
      dragon: 8,
      wendigo: 6,
      ninja: 4,
      samurai: 5,
      biblical: 7,
    };

    // Significantly enhance special piece value recognition
    this.specialPieces = [
      'pluto', 'bomber', 'cupid', 'angel', 'gunslinger', 'sheriff', 'dragon',
      'berserker', 'beastrider', 'novaQueen', 'scientist', 'valkyrie',
      'detonator', 'oni', 'miner', 'wendigo', 'wizard', 'ninja', 'samurai',
      'biblical'
    ];

    // Position strength map for piece placement (0-5 scale where center=5)
    this.positionStrength = this.initPositionStrengthMap();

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

  initPositionStrengthMap() {
    // Returns position strength (0-25 for all positions on 5x5 board)
    // Center positions are strongest, edge positions are weakest
    return [
      [0, 1, 2, 1, 0],  // Row 0
      [1, 3, 4, 3, 1],  // Row 1
      [2, 4, 5, 4, 2],  // Row 2 (center row)
      [1, 3, 4, 3, 1],  // Row 3
      [0, 1, 2, 1, 0],  // Row 4
    ];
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

    // 4. SAFETY - Improved threat assessment using actual attack ranges
    score += this.evaluateThreatAssessment(move, centerPieces, botColor, opponentColor);
    score -= this.evaluateDanger(move, centerPieces, botColor, opponentColor) * 1.5;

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

    // ==================== IMMEDIATE TACTICAL THREATS ====================
    // 1. WINNING CAPTURES (Highest Priority)
    const captureEval = this.evaluateCaptureTactics(move, centerPieces, botColor, opponentColor);
    score += captureEval;

    // ==================== FORCING MOVES ====================
    // 2. FORCING MOVES that limit opponent's options
    score += this.evaluateForcingMoves(move, centerPieces, botColor, gameState) * 1.3;

    // ==================== POSITIONAL STRATEGY ====================
    // 3. PIECE SAFETY & THREAT ASSESSMENT (Critical - increased weight!)
    score += this.evaluateThreatAssessment(move, centerPieces, botColor, opponentColor) * 2.0;

    // 4. BOARD CONTROL & CENTRALIZATION (Chess Fundamental)
    score += this.evaluateBoardControlHard(move, centerPieces, botColor) * 1.2;

    // 5. PIECE COORDINATION & SYNERGY
    score += this.evaluatePieceSynergy(move, centerPieces, sidePieces, botColor) * 1.15;

    // ==================== PIECE MANAGEMENT ====================
    // 6. SPECIAL PIECE POSITIONING
    const piece = move.piece;
    if (this.specialPieces.includes(piece.pctype)) {
      score += this.evaluateSpecialPieceHard(piece, move, centerPieces, botColor, opponentColor) * 1.25;
    }

    // 7. PIECE DEVELOPMENT (Getting pieces into the game)
    if (move.region === 'side' && piece) {
      score += this.evaluatePieceDevelopmentHard(piece, move, centerPieces, botColor) * 1.2;
    }

    // ==================== DECK-SPECIFIC STRATEGY ====================
    // 8. DECK SYNERGY & TACTICAL PATTERNS
    score += this.evaluateDeckStrategy(move, centerPieces, sidePieces, botColor, gameState) * 1.15;

    // ==================== ADVANCED STRATEGY ====================
    // 9. TEMPO & INITIATIVE (Move sequences that keep pressure)
    score += this.evaluateTempo(move, centerPieces, botColor) * 1.1;

    // 10. DEFENSIVE POSITIONING (Protect key pieces)
    score += this.evaluateDefensiveValue(move, centerPieces, botColor) * 1.0;

    // 11. PAWN STRUCTURE & ADVANCEMENT (Long-term planning)
    score += this.evaluatePawnStructure(move, centerPieces, botColor) * 0.8;

    // 12. KING SAFETY (Avoid walking into danger) - Increased weight!
    score -= this.evaluateDanger(move, centerPieces, botColor, opponentColor) * 2.0;

    return score;
  }

  evaluateCaptureTactics(move, centerPieces, botColor, opponentColor) {
    let captureScore = 0;
    const targetPiece = centerPieces[move.toIndex];

    if (!targetPiece || targetPiece.color !== opponentColor) {
      return 0; // Not a capture
    }

    const captureValue = this.pieceValues[targetPiece.pctype] || 2;

    // BASE CAPTURE VALUE - Heavily weighted
    captureScore += captureValue * 20; // Very high multiplier

    // MATERIAL ADVANTAGE BONUS - Bigger bonus for capturing high-value pieces
    if (captureValue >= 8) {
      captureScore += 50; // Queen/Titan capture
    } else if (captureValue >= 7) {
      captureScore += 35; // Angel/Dragon/Biblical capture
    } else if (captureValue >= 5) {
      captureScore += 25; // Rook-level pieces
    } else if (captureValue >= 3) {
      captureScore += 15; // Knight/Bishop-level pieces
    }

    // SPECIAL PIECE CAPTURE BONUS - Eliminate threats
    if (this.specialPieces.includes(targetPiece.pctype)) {
      captureScore += 30; // High bonus for eliminating special pieces
      
      // Extra bonus for eliminating particularly dangerous pieces
      if (targetPiece.pctype === 'dragon' || targetPiece.pctype === 'pluto') {
        captureScore += 25;
      }
      if (targetPiece.pctype === 'gunslinger' || targetPiece.pctype === 'bomber') {
        captureScore += 15;
      }
    }

    // PUNISH BAD TRADES - Don't capture if our piece is hanging
    const ourPiece = move.piece;
    const ourValue = this.pieceValues[ourPiece.pctype] || 1;
    if (ourValue > captureValue * 1.5) {
      captureScore -= (ourValue - captureValue) * 15; // Penalty for bad trades
    }

    return captureScore;
  }

  evaluateThreatAssessment(move, centerPieces, botColor, opponentColor) {
    let threatScore = 0;

    if (move.region !== 'center') {
      return 0;
    }

    const row = Math.floor(move.toIndex / 5);
    const col = move.toIndex % 5;
    const ourPiece = move.piece;
    const ourValue = this.pieceValues[ourPiece.pctype] || 1;

    // Find ALL enemy pieces that can actually attack this square
    const attackingEnemies = this.findEnemiesAttackingSquare(row, col, centerPieces, opponentColor);
    
    if (attackingEnemies.length === 0) {
      // No threats - safe move
      threatScore += 15; // Increased safe move bonus
      return threatScore;
    }

    // Calculate total attack value
    let totalEnemyAttackValue = 0;
    for (const enemy of attackingEnemies) {
      totalEnemyAttackValue += this.pieceValues[enemy.pctype] || 1;
    }

    // Evaluate the trade
    if (totalEnemyAttackValue > ourValue) {
      // We're walking into a bad trade (losing material)
      const deficit = totalEnemyAttackValue - ourValue;
      threatScore -= deficit * 50; // MAJOR penalty for losing material
      
      // Extra penalty for hanging high-value pieces
      if (ourValue >= 5) {
        threatScore -= 100; // Don't hang valuable pieces!
      }
    } else if (totalEnemyAttackValue === ourValue) {
      // Even trade - mildly positive if we can recapture
      threatScore += 5; // Slight bonus, but we could do better
    } else {
      // Winning trade
      threatScore += (ourValue - totalEnemyAttackValue) * 20;
    }

    return threatScore;
  }

  findEnemiesAttackingSquare(targetRow, targetCol, centerPieces, opponentColor) {
    const attackers = [];

    for (let i = 0; i < centerPieces.length; i++) {
      const piece = centerPieces[i];
      if (!piece || piece.color !== opponentColor) continue;

      const pieceRow = Math.floor(i / 5);
      const pieceCol = i % 5;
      
      if (this.canPieceAttackSquare(piece, pieceRow, pieceCol, targetRow, targetCol, centerPieces)) {
        attackers.push(piece);
      }
    }

    return attackers;
  }

  canPieceAttackSquare(piece, fromRow, fromCol, targetRow, targetCol, centerPieces) {
    const rowDiff = Math.abs(targetRow - fromRow);
    const colDiff = Math.abs(targetCol - fromCol);
    const type = piece.pctype;

    // Pawn attacks diagonally (but direction depends on color)
    if (type === 'pawn' || type === 'pawnette') {
      // For 4x4 chess, check if target is in diagonal capture range
      if (rowDiff === 1 && colDiff === 1) return true;
      return false;
    }

    // Knight moves in L-shape
    if (type === 'knight') {
      return (rowDiff === 2 && colDiff === 1) || (rowDiff === 1 && colDiff === 2);
    }

    // Bishop moves diagonally
    if (type === 'bishop') {
      if (rowDiff !== colDiff) return false; // Not diagonal
      return this.isPathClear(fromRow, fromCol, targetRow, targetCol, centerPieces);
    }

    // Rook moves horizontally/vertically
    if (type === 'rook') {
      if (fromRow !== targetRow && fromCol !== targetCol) return false; // Not straight
      return this.isPathClear(fromRow, fromCol, targetRow, targetCol, centerPieces);
    }

    // Queen moves like rook or bishop
    if (type === 'queen' || type === 'novaQueen') {
      const isStraight = fromRow === targetRow || fromCol === targetCol;
      const isDiagonal = rowDiff === colDiff;
      if (!isStraight && !isDiagonal) return false;
      return this.isPathClear(fromRow, fromCol, targetRow, targetCol, centerPieces);
    }

    // Most special pieces attack 1 square (adjacent or in special patterns)
    if (rowDiff <= 1 && colDiff <= 1 && !(rowDiff === 0 && colDiff === 0)) {
      return true; // Adjacent square
    }

    // Check for special extended range pieces
    if (type === 'samurai') {
      // Samurai: 1 square diagonal, 2 squares straight
      if ((fromRow === targetRow || fromCol === targetCol) && (rowDiff <= 2 && colDiff <= 2)) {
        return this.isPathClear(fromRow, fromCol, targetRow, targetCol, centerPieces);
      }
      if (rowDiff === 1 && colDiff === 1) return true;
      return false;
    }

    if (type === 'biblical') {
      // Biblical: 1 square diagonal, 2 squares diagonal
      if (rowDiff === colDiff && rowDiff <= 2) {
        return this.isPathClear(fromRow, fromCol, targetRow, targetCol, centerPieces);
      }
      return false;
    }

    if (type === 'gunslinger' || type === 'sheriff') {
      // These can shoot across the board in straight lines
      const isStraight = fromRow === targetRow || fromCol === targetCol;
      if (!isStraight) return false;
      return this.isPathClear(fromRow, fromCol, targetRow, targetCol, centerPieces);
    }

    // Dragon has extended range
    if (type === 'dragon') {
      if (rowDiff <= 2 && colDiff <= 2 && !(rowDiff === 0 && colDiff === 0)) {
        return true; // Dragon can attack 2 squares in any direction
      }
      return false;
    }

    // Default: most pieces attack 1 square (adjacent)
    return rowDiff <= 1 && colDiff <= 1 && !(rowDiff === 0 && colDiff === 0);
  }

  isPathClear(fromRow, fromCol, toRow, toCol, centerPieces) {
    const rowStep = toRow > fromRow ? 1 : toRow < fromRow ? -1 : 0;
    const colStep = toCol > fromCol ? 1 : toCol < fromCol ? -1 : 0;

    let currentRow = fromRow + rowStep;
    let currentCol = fromCol + colStep;

    while (currentRow !== toRow || currentCol !== toCol) {
      const index = currentRow * 5 + currentCol;
      if (centerPieces[index]) {
        return false; // Path blocked
      }
      currentRow += rowStep;
      currentCol += colStep;
    }

    return true;
  }

  evaluateSpecialPieceHard(piece, move, centerPieces, botColor, opponentColor) {
    let score = 0;
    
    // DRAGON - Extremely powerful, should be in center controlling threats
    if (piece.pctype === 'dragon') {
      score += 25;
      if (move.region === 'center') {
        const row = Math.floor(move.toIndex / 5);
        const col = move.toIndex % 5;
        // Central positioning is KEY for dragon
        if (row === 2 && col === 2) score += 20;
        if (row >= 1 && row <= 3 && col >= 1 && col <= 3) score += 12;
      }
    }

    // PLUTO - Summons servants, should control central areas
    if (piece.pctype === 'pluto') {
      score += 20;
      if (move.region === 'center') {
        const row = Math.floor(move.toIndex / 5);
        const col = move.toIndex % 5;
        if (row >= 1 && row <= 3 && col >= 1 && col <= 3) score += 15;
      }
    }

    // CUPID - Pairs with other pieces for synergy
    if (piece.pctype === 'cupid') {
      score += 18;
      if (move.region === 'center') {
        // Bonus for proximity to other strong pieces
        const row = Math.floor(move.toIndex / 5);
        const col = move.toIndex % 5;
        for (let i = 0; i < centerPieces.length; i++) {
          const other = centerPieces[i];
          if (!other || other.color !== botColor || i === move.fromIndex) continue;
          const otherRow = Math.floor(i / 5);
          const otherCol = i % 5;
          const distance = Math.abs(row - otherRow) + Math.abs(col - otherCol);
          if (distance <= 2 && distance > 0) {
            const val = this.pieceValues[other.pctype] || 1;
            if (val >= 5) score += 8;
          }
        }
      }
    }

    // BERSERKER - Aggressive piece that clears zones
    if (piece.pctype === 'berserker') {
      score += 18;
      if (move.region === 'center') {
        const row = Math.floor(move.toIndex / 5);
        const col = move.toIndex % 5;
        // Count enemies nearby
        let enemyCount = 0;
        for (let i = 0; i < centerPieces.length; i++) {
          const other = centerPieces[i];
          if (!other || other.color !== opponentColor) continue;
          const otherRow = Math.floor(i / 5);
          const otherCol = i % 5;
          if (Math.abs(row - otherRow) <= 2 && Math.abs(col - otherCol) <= 2) enemyCount++;
        }
        score += enemyCount * 6; // High bonus for threatening enemies
      }
    }

    // ANGEL - Revival ability, preserve it for key moments
    if (piece.pctype === 'angel') {
      score += 16;
      if (move.region === 'center') {
        const row = Math.floor(move.toIndex / 5);
        const col = move.toIndex % 5;
        // Count allies to revive
        let allyCount = 0;
        for (let i = 0; i < centerPieces.length; i++) {
          if (centerPieces[i] && centerPieces[i].color === botColor) allyCount++;
        }
        score += allyCount * 2;
      }
    }

    // BOMBER - Disruption piece
    if (piece.pctype === 'bomber') {
      score += 15;
      if (move.region === 'center') {
        const row = Math.floor(move.toIndex / 5);
        const col = move.toIndex % 5;
        // Count threats created
        let threatsCreated = 0;
        for (let i = 0; i < centerPieces.length; i++) {
          const other = centerPieces[i];
          if (!other || other.color !== opponentColor) continue;
          const otherRow = Math.floor(i / 5);
          const otherCol = i % 5;
          if (Math.abs(row - otherRow) <= 3 && Math.abs(col - otherCol) <= 3) {
            threatsCreated++;
          }
        }
        score += threatsCreated * 5;
      }
    }

    // GUNSLINGER/SHERIFF - Precision attackers
    if (piece.pctype === 'gunslinger' || piece.pctype === 'sheriff') {
      score += 14;
      if (move.region === 'center') {
        const row = Math.floor(move.toIndex / 5);
        const col = move.toIndex % 5;
        // Count enemies they can threaten
        let enemyThreats = 0;
        for (let i = 0; i < centerPieces.length; i++) {
          const other = centerPieces[i];
          if (!other || other.color !== opponentColor) continue;
          const otherRow = Math.floor(i / 5);
          const otherCol = i % 5;
          const dist = Math.abs(row - otherRow) + Math.abs(col - otherCol);
          if (dist <= 2) enemyThreats++;
        }
        score += enemyThreats * 5;
      }
    }

    // WIZARD - Control and manipulation
    if (piece.pctype === 'wizard') {
      score += 12;
      if (move.region === 'center') score += 8;
    }

    // VALKYRIE - Direct aggression
    if (piece.pctype === 'valkyrie') {
      score += 15;
      if (move.region === 'center') score += 10;
    }

    // DETONATOR - Self-destructive but area control
    if (piece.pctype === 'detonator') {
      score += 11;
      if (move.region === 'center') {
        const row = Math.floor(move.toIndex / 5);
        const col = move.toIndex % 5;
        // Count how many enemies it can hit
        let areaThreat = 0;
        for (let i = 0; i < centerPieces.length; i++) {
          const other = centerPieces[i];
          if (!other || other.color !== opponentColor) continue;
          const otherRow = Math.floor(i / 5);
          const otherCol = i % 5;
          if (Math.abs(row - otherRow) <= 2 && Math.abs(col - otherCol) <= 2) areaThreat++;
        }
        score += areaThreat * 4;
      }
    }

    // ONI - Teleportation and control
    if (piece.pctype === 'oni') {
      score += 12;
      if (move.region === 'center') score += 8;
    }

    // SCIENTIST - Manipulation piece
    if (piece.pctype === 'scientist') {
      score += 11;
      if (move.region === 'center') score += 7;
    }

    // BEASTRIDER - Support piece
    if (piece.pctype === 'beastrider') {
      score += 10;
      if (move.region === 'center') score += 6;
    }

    // NINJA - Stealth/evasion
    if (piece.pctype === 'ninja') {
      score += 11;
      if (move.region === 'center') score += 8;
    }

    // SAMURAI - Warrior spirit
    if (piece.pctype === 'samurai') {
      score += 12;
      if (move.region === 'center') score += 9;
    }

    // BIBLICAL - Healer/support
    if (piece.pctype === 'biblical') {
      score += 13;
      if (move.region === 'center') score += 9;
    }

    // WENDIGO - Aggressive control
    if (piece.pctype === 'wendigo') {
      score += 14;
      if (move.region === 'center') score += 10;
    }

    // MINER - Resource gatherer
    if (piece.pctype === 'miner') {
      score += 9;
      if (move.region === 'center') score += 6;
    }

    // NOVAQUEEN - Ultimate powerhouse
    if (piece.pctype === 'novaQueen') {
      score += 28;
      if (move.region === 'center') {
        const row = Math.floor(move.toIndex / 5);
        const col = move.toIndex % 5;
        if (row === 2 && col === 2) score += 25;
        if (row >= 1 && row <= 3 && col >= 1 && col <= 3) score += 15;
      }
    }

    return score;
  }

  evaluateBoardControlHard(move, centerPieces, botColor) {
    let score = 0;

    if (move.region === 'center') {
      const row = Math.floor(move.toIndex / 5);
      const col = move.toIndex % 5;

      // ===== POSITIONAL STRENGTH =====
      // Center is strongest, edges are weakest
      const posStrength = this.positionStrength[row][col];
      score += posStrength * 4; // Multiply by 4 for hard difficulty

      // ===== ABSOLUTE CENTER CONTROL =====
      if (row === 2 && col === 2) {
        score += 25; // Highest priority for absolute center
      }

      // ===== NEAR-CENTER CONTROL =====
      if ((row === 1 || row === 3) && (col === 1 || col === 3)) {
        score += 16; // Strong bonus for near-center corners
      }
      if ((row === 2 && (col === 1 || col === 3)) || (col === 2 && (row === 1 || row === 3))) {
        score += 14; // Bonus for center-adjacent squares
      }

      // ===== SAFETY FROM EDGES =====
      // Penalty for edge positions (but not too harsh)
      if (row === 0 || row === 4) score -= 3;
      if (col === 0 || col === 4) score -= 3;

      // ===== PIECE COORDINATION BONUS =====
      let nearbyAllies = 0;
      let adjacentAllies = 0;
      
      for (let i = 0; i < centerPieces.length; i++) {
        const other = centerPieces[i];
        if (!other || other.color !== botColor) continue;

        const otherRow = Math.floor(i / 5);
        const otherCol = i % 5;
        const distance = Math.abs(row - otherRow) + Math.abs(col - otherCol);

        if (distance === 1) adjacentAllies++;
        if (distance <= 2) nearbyAllies++;
      }

      // Bonus for piece density (supports each other)
      score += adjacentAllies * 3; // High multiplier
      score += (nearbyAllies - adjacentAllies) * 1.5;

      // ===== CENTRALIZATION BONUS =====
      // Distance from absolute center
      const centerDistance = Math.abs(row - 2) + Math.abs(col - 2);
      score += (4 - centerDistance) * 2; // 4-distance = how close to center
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

  evaluatePieceSynergy(move, centerPieces, sidePieces, botColor) {
    let synergScore = 0;
    const piece = move.piece;
    const opponentColor = botColor === 'white' ? 'black' : 'white';

    if (move.region !== 'center') {
      return 0; // Synergy only matters on center pieces
    }

    const row = Math.floor(move.toIndex / 5);
    const col = move.toIndex % 5;

    // ===== CUPID SYNERGY =====
    if (piece.pctype === 'cupid') {
      synergScore += 20; // High base for synergy piece
      
      // Bonus for being near strong pieces (can link with them)
      for (let i = 0; i < centerPieces.length; i++) {
        const other = centerPieces[i];
        if (!other || other.color !== botColor) continue;
        
        const otherRow = Math.floor(i / 5);
        const otherCol = i % 5;
        const distance = Math.abs(row - otherRow) + Math.abs(col - otherCol);
        
        if (distance <= 3 && distance > 0) {
          const val = this.pieceValues[other.pctype] || 1;
          if (val >= 5) synergScore += 10;
          if (val >= 7) synergScore += 8;
        }
      }
    }

    // ===== BERSERKER SYNERGY =====
    if (piece.pctype === 'berserker') {
      synergScore += 18;
      
      // Bonus for being surrounded by allies who can support
      for (let i = 0; i < centerPieces.length; i++) {
        const other = centerPieces[i];
        if (!other || other.color !== botColor) continue;
        
        const otherRow = Math.floor(i / 5);
        const otherCol = i % 5;
        const distance = Math.abs(otherRow - row) + Math.abs(otherCol - col);
        
        if (distance <= 2 && distance > 0) {
          synergScore += 5;
          if (this.specialPieces.includes(other.pctype)) synergScore += 5;
        }
      }
    }

    // ===== PLUTO SYNERGY (Summon Control) =====
    if (piece.pctype === 'pluto') {
      synergScore += 20;
      
      // Central positioning is KEY for pluto
      if (row >= 1 && row <= 3 && col >= 1 && col <= 3) {
        synergScore += 12;
      }
      
      // Count space for summoning servants
      let emptySpaces = 0;
      for (let i = 0; i < 25; i++) {
        if (!centerPieces[i] && i !== move.toIndex) emptySpaces++;
      }
      synergScore += Math.min(emptySpaces / 2, 5);
    }

    // ===== DRAGON SYNERGY (Shapeshifting Power) =====
    if (piece.pctype === 'dragon') {
      synergScore += 24;
      
      // Dragon in center is extremely powerful
      if (row === 2 && col === 2) synergScore += 15;
      if (row >= 1 && row <= 3 && col >= 1 && col <= 3) synergScore += 10;
      
      // Bonus for threats it can support
      let supportedThreats = 0;
      for (let i = 0; i < centerPieces.length; i++) {
        const other = centerPieces[i];
        if (!other || other.color !== botColor) continue;
        
        const otherRow = Math.floor(i / 5);
        const otherCol = i % 5;
        const distance = Math.abs(row - otherRow) + Math.abs(col - otherCol);
        
        if (distance <= 2 && distance > 0) supportedThreats++;
      }
      synergScore += supportedThreats * 2;
    }

    // ===== BOMBER SYNERGY (Area Control) =====
    if (piece.pctype === 'bomber') {
      synergScore += 16;
      
      // Count how many enemies it can threaten
      let areaThreat = 0;
      for (let i = 0; i < centerPieces.length; i++) {
        const other = centerPieces[i];
        if (!other || other.color !== opponentColor) continue;
        
        const otherRow = Math.floor(i / 5);
        const otherCol = i % 5;
        const distance = Math.abs(row - otherRow) + Math.abs(col - otherCol);
        
        if (distance <= 2) areaThreat++;
      }
      synergScore += areaThreat * 5;
    }

    // ===== ANGEL SYNERGY (Preservation) =====
    if (piece.pctype === 'angel') {
      synergScore += 18;
      
      // Bonus based on number of allies on board
      let allyCount = 0;
      for (let i = 0; i < centerPieces.length; i++) {
        const other = centerPieces[i];
        if (other && other.color === botColor) allyCount++;
      }
      synergScore += allyCount * 1.5;
      
      // Position near valuable pieces for protection
      for (let i = 0; i < centerPieces.length; i++) {
        const other = centerPieces[i];
        if (!other || other.color !== botColor) continue;
        
        const otherRow = Math.floor(i / 5);
        const otherCol = i % 5;
        const distance = Math.abs(row - otherRow) + Math.abs(col - otherCol);
        
        if (distance === 1) {
          const val = this.pieceValues[other.pctype] || 1;
          if (val >= 7) synergScore += 10;
        }
      }
    }

    // ===== GUNSLINGER/SHERIFF SYNERGY (Precision Attacks) =====
    if (piece.pctype === 'gunslinger' || piece.pctype === 'sheriff') {
      synergScore += 15;
      
      // Bonus for attacking position with good targets
      let targetCount = 0;
      for (let i = 0; i < centerPieces.length; i++) {
        const other = centerPieces[i];
        if (!other || other.color !== opponentColor) continue;
        
        const otherRow = Math.floor(i / 5);
        const otherCol = i % 5;
        const distance = Math.abs(row - otherRow) + Math.abs(col - otherCol);
        
        if (distance <= 3) targetCount++;
      }
      synergScore += targetCount * 4;
    }

    // ===== WIZARD SYNERGY (Control Piece) =====
    if (piece.pctype === 'wizard') {
      synergScore += 12;
      if (row >= 1 && row <= 3 && col >= 1 && col <= 3) synergScore += 8;
    }

    // ===== VALKYRIE SYNERGY (Aggressive) =====
    if (piece.pctype === 'valkyrie') {
      synergScore += 16;
      
      // Bonus for aggressive positions
      if (row === 2 && col === 2) synergScore += 10;
      
      // Count enemies to attack
      let enemyCount = 0;
      for (let i = 0; i < centerPieces.length; i++) {
        const other = centerPieces[i];
        if (!other || other.color !== opponentColor) continue;
        
        const otherRow = Math.floor(i / 5);
        const otherCol = i % 5;
        if (Math.abs(row - otherRow) <= 2 && Math.abs(col - otherCol) <= 2) {
          enemyCount++;
        }
      }
      synergScore += enemyCount * 3;
    }

    return synergScore;
  }

  evaluateForcingMoves(move, centerPieces, botColor, gameState) {
    let forcingScore = 0;
    const opponentColor = botColor === 'white' ? 'black' : 'white';
    const targetPiece = centerPieces[move.toIndex];
    const piece = move.piece;

    // ===== CHECKS & DIRECT THREATS =====
    // Captures are the most forcing moves
    if (targetPiece && targetPiece.color === opponentColor) {
      forcingScore += 25; // Forcing opponent to respond
      
      // Extra points for capturing pieces they just moved
      const captureValue = this.pieceValues[targetPiece.pctype] || 2;
      if (captureValue >= 7) forcingScore += 30;
      if (captureValue >= 5) forcingScore += 20;
    }

    // ===== MULTIPLE THREATS =====
    // Moves that threaten multiple opponent pieces
    if (move.region === 'center') {
      const row = Math.floor(move.toIndex / 5);
      const col = move.toIndex % 5;
      let threatsCreated = 0;
      let highValueThreats = 0;

      for (let i = 0; i < centerPieces.length; i++) {
        const other = centerPieces[i];
        if (!other || other.color !== opponentColor) continue;

        const otherRow = Math.floor(i / 5);
        const otherCol = i % 5;
        const distance = Math.abs(row - otherRow) + Math.abs(col - otherCol);

        if (distance <= 1) {
          threatsCreated++;
          const val = this.pieceValues[other.pctype] || 1;
          if (val >= 5) highValueThreats++;
        }
      }

      forcingScore += threatsCreated * 8; // High multiplier for threats
      forcingScore += highValueThreats * 12; // Even higher for high-value threats
    }

    // ===== DISCOVER ATTACKS =====
    // Moving to uncover an attack from another piece
    if (move.region === 'center') {
      const row = Math.floor(move.toIndex / 5);
      const col = move.toIndex % 5;

      // Check if moving this piece exposes an attack from behind
      for (let i = 0; i < centerPieces.length; i++) {
        const other = centerPieces[i];
        if (!other || other.color !== botColor || i === move.fromIndex) continue;

        const otherRow = Math.floor(i / 5);
        const otherCol = i % 5;

        // If this piece is behind our moving piece, check for discovery
        if ((botColor === 'black' && otherRow > row) || (botColor === 'white' && otherRow < row)) {
          // Check if there's an enemy in the direction
          const rowDiff = row - otherRow;
          const colDiff = col - otherCol;
          
          // Look further in that direction for an enemy
          for (let j = 0; j < centerPieces.length; j++) {
            const enemy = centerPieces[j];
            if (!enemy || enemy.color !== opponentColor) continue;
            
            const enemyRow = Math.floor(j / 5);
            const enemyCol = j % 5;
            
            if (colDiff === 0 && enemyCol === col && 
                ((botColor === 'black' && enemyRow < row) || (botColor === 'white' && enemyRow > row))) {
              forcingScore += 10; // Bonus for discovered attack
            }
          }
        }
      }
    }

    // ===== REDUCING OPPONENT'S OPTIONS =====
    // Moves that limit what opponent can do next turn
    if (move.region === 'center' && targetPiece && targetPiece.color === opponentColor) {
      // Capturing pieces reduces opponent's options significantly
      if (this.specialPieces.includes(targetPiece.pctype)) {
        forcingScore += 15; // Extra for eliminating special abilities
      }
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

  evaluatePawnStructure(move, centerPieces, botColor) {
    let pawnScore = 0;
    const piece = move.piece;
    const opponentColor = botColor === 'white' ? 'black' : 'white';

    // Pawn advancement is valuable for promotion potential
    if ((piece.mvtype === 'pawn' || piece.pctype === 'pawnette') && move.region === 'center') {
      const row = Math.floor(move.toIndex / 5);
      
      // Encourage pawn advancement toward promotion (back row)
      if (botColor === 'black' && row < 2) {
        pawnScore += (2 - row) * 4; // More points as we move toward row 0
      }
      if (botColor === 'white' && row > 2) {
        pawnScore += (row - 2) * 4; // More points as we move toward row 4
      }

      // Check for protected pawns
      let protectors = 0;
      for (let i = 0; i < centerPieces.length; i++) {
        const other = centerPieces[i];
        if (!other || other.color !== botColor) continue;

        const otherRow = Math.floor(i / 5);
        const otherCol = i % 5;
        const distance = Math.abs(row - otherRow) + Math.abs(move.toIndex % 5 - otherCol);
        if (distance === 1) protectors++;
      }

      pawnScore += protectors * 2; // Bonus for protected pawns
    }

    return pawnScore;
  }

  evaluateForwardProgress(move, centerPieces, botColor) {
    let progressScore = 0;
    
    if (move.region === 'center') {
      const row = Math.floor(move.toIndex / 5);
      
      // Encourage moving toward opponent's side
      if (botColor === 'black') {
        progressScore += (4 - row) * 1; // Smaller bonus than pawn, but still valuable
      } else if (botColor === 'white') {
        progressScore += (row) * 1; // Move down toward black side
      }
    }

    return progressScore;
  }

  evaluateTempo(move, centerPieces, botColor) {
    let tempoScore = 0;
    const piece = move.piece;

    // ===== AGGRESSIVE TEMPO =====
    // Tempo bonus for moves that attack or threaten
    if (move.region === 'center') {
      const targetPiece = centerPieces[move.toIndex];
      if (targetPiece) {
        // Attacking enemy pieces is excellent tempo
        const targetValue = this.pieceValues[targetPiece.pctype] || 1;
        tempoScore += 15 + (targetValue * 2); // Stronger tempo for capturing
      }
    }

    // ===== DEVELOPMENT TEMPO =====
    // Developing pieces from side is good tempo
    if (move.region === 'side') {
      const value = this.pieceValues[piece.pctype] || 1;
      tempoScore += 10 + value; // Bonus for bringing pieces in
      
      // Extra tempo for special pieces
      if (this.specialPieces.includes(piece.pctype)) {
        tempoScore += 8;
      }
    }

    // ===== INITIATIVE TEMPO =====
    // Moves that limit opponent's choices create tempo
    if (move.region === 'center') {
      const row = Math.floor(move.toIndex / 5);
      const col = move.toIndex % 5;
      const opponentColor = botColor === 'white' ? 'black' : 'white';
      
      // Count how many enemy pieces are threatened
      let threatsCreated = 0;
      for (let i = 0; i < centerPieces.length; i++) {
        const other = centerPieces[i];
        if (!other || other.color !== opponentColor) continue;
        
        const otherRow = Math.floor(i / 5);
        const otherCol = i % 5;
        const distance = Math.abs(row - otherRow) + Math.abs(col - otherCol);
        
        if (distance <= 1) threatsCreated++;
      }
      
      tempoScore += threatsCreated * 5;
    }

    return tempoScore;
  }

  evaluateDefensiveValue(move, centerPieces, botColor) {
    let defScore = 0;
    const piece = move.piece;
    const opponentColor = botColor === 'white' ? 'black' : 'white';

    if (move.region !== 'center') {
      return defScore;
    }

    const row = Math.floor(move.toIndex / 5);
    const col = move.toIndex % 5;

    // ===== PROTECT VALUABLE PIECES =====
    for (let i = 0; i < centerPieces.length; i++) {
      const other = centerPieces[i];
      if (!other || other.color !== botColor || i === move.fromIndex) continue;

      const otherRow = Math.floor(i / 5);
      const otherCol = i % 5;
      const distance = Math.abs(row - otherRow) + Math.abs(col - otherCol);

      if (distance === 1) {
        const otherValue = this.pieceValues[other.pctype] || 1;
        
        // High-value pieces get higher protection bonus
        if (otherValue >= 8) defScore += 15;
        else if (otherValue >= 7) defScore += 12;
        else if (otherValue >= 5) defScore += 8;
        else if (otherValue >= 3) defScore += 4;
        
        // Extra bonus for special pieces
        if (this.specialPieces.includes(other.pctype)) defScore += 6;
      }
    }

    // ===== BLOCK ENEMY ADVANCES =====
    // Position between enemy and our weak pieces
    for (let i = 0; i < centerPieces.length; i++) {
      const enemy = centerPieces[i];
      if (!enemy || enemy.color !== opponentColor) continue;

      const enemyRow = Math.floor(i / 5);
      const enemyCol = i % 5;
      const distance = Math.abs(row - enemyRow) + Math.abs(col - enemyCol);

      // If we're between enemy and our lines, that's defensive
      if (distance <= 2) {
        defScore += 2;
      }
    }

    // ===== SAFE POSITIONING =====
    // Don't move into attacked squares
    for (let i = 0; i < centerPieces.length; i++) {
      const enemy = centerPieces[i];
      if (!enemy || enemy.color !== opponentColor) continue;

      const enemyRow = Math.floor(i / 5);
      const enemyCol = i % 5;
      const distance = Math.abs(row - enemyRow) + Math.abs(col - enemyCol);

      if (distance === 1) {
        // Adjacent to enemy - check if our piece can be captured
        const ourValue = this.pieceValues[piece.pctype] || 1;
        const enemyValue = this.pieceValues[enemy.pctype] || 1;
        
        if (ourValue < enemyValue * 1.2) {
          defScore -= 10; // Penalty for moving into danger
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

      // Check for opponent pieces that could attack - use the same detection as threat assessment
      const attackingEnemies = this.findEnemiesAttackingSquare(row, col, centerPieces, opponentColor);
      
      // High penalty for each attacking enemy
      dangerScore += attackingEnemies.length * 25; // Increased from 3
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
