/**
 * Bot AI for 4x4Chess
 * Provides two difficulty levels: Normal and Hard
 * 
 * The bot understands:
 * - Piece movement patterns and values
 * - Ability mechanics and strategic usage
 * - Board positioning and control
 * - Piece synergies and combinations
 */

export const BOT_DIFFICULTY = {
  NORMAL: 'normal',
  HARD: 'hard',
};

/**
 * Core Bot AI class
 * Evaluates board states and selects moves based on difficulty level
 */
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

    // Strategic piece type mappings
    this.specialPieces = [
      'pluto', 'bomber', 'cupid', 'angel', 'gunslinger', 'sheriff', 'dragon',
      'berserker', 'beastrider', 'novaQueen', 'scientist', 'valkyrie',
      'detonator', 'oni', 'miner', 'wendigo', 'wizard', 'ninja', 'samurai',
      'biblical'
    ];
  }

  /**
   * Selects the best move for the bot
   * @param {Object} gameState - Current board state
   * @param {string} botColor - 'white' or 'black'
   * @param {Function} getValidMovesFunc - Function to get valid moves
   * @param {Array} centerPieces - Center board pieces
   * @param {Array} sidePieces - Side pieces for bot's color
   * @returns {Object} Move object {region, fromIndex, toIndex}
   */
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

    // Score each move
    const scoredMoves = possibleMoves.map((move) => ({
      ...move,
      score: this.evaluateMove(move, gameState, botColor, centerPieces),
    }));

    // Sort by score
    scoredMoves.sort((a, b) => b.score - a.score);

    // Apply difficulty-based selection
    if (this.difficulty === BOT_DIFFICULTY.NORMAL) {
      // Normal bot: pick from top moves with some randomness
      const topMoves = scoredMoves.slice(0, Math.max(3, Math.floor(scoredMoves.length * 0.3)));
      return topMoves[Math.floor(Math.random() * topMoves.length)];
    } else {
      // Hard bot: pick from top moves with less randomness
      const topMoves = scoredMoves.slice(0, Math.max(2, Math.floor(scoredMoves.length * 0.15)));
      return topMoves[Math.floor(Math.random() * topMoves.length)];
    }
  }

  /**
   * Gets all possible moves for the bot
   * @returns {Array} Array of possible moves
   */
  getPossibleMoves(gameState, botColor, getValidMovesFunc, centerPieces, sidePieces) {
    const moves = [];
    const opponentColor = botColor === 'white' ? 'black' : 'white';

    // Determine board size from centerPieces
    const boardSize = Math.sqrt(centerPieces.length);

    // Get pieces from side board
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

    // Get pieces from center board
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

  /**
   * Evaluates a single move and returns a score
   * Higher score = better move
   * @returns {number} Score for this move
   */
  evaluateMove(move, gameState, botColor, centerPieces) {
    let score = 0;
    const opponentColor = botColor === 'white' ? 'black' : 'white';

    // 1. CAPTURE EVALUATION - prioritize taking enemy pieces
    if (move.region === 'center') {
      const targetPiece = centerPieces[move.toIndex];
      if (targetPiece && targetPiece.color === opponentColor) {
        const captureValue = this.pieceValues[targetPiece.pctype] || 2;
        score += captureValue * 10;

        // Bonus for capturing high-value pieces
        if (captureValue >= 7) score += 15;
        if (targetPiece.pctype === 'queen' || targetPiece.pctype === 'titan') score += 20;

        // Bonus for capturing special pieces with abilities
        if (this.specialPieces.includes(targetPiece.pctype)) score += 8;
      }
    }

    // 2. SPECIAL PIECE POSITIONING
    const piece = move.piece;
    if (this.specialPieces.includes(piece.pctype)) {
      score += this.evaluateSpecialPieceMove(piece, move, centerPieces, botColor);
    }

    // 3. BOARD CONTROL - control center and important squares
    score += this.evaluateBoardControl(move, centerPieces, botColor);

    // 4. SAFETY - avoid moving into danger
    score -= this.evaluateDanger(move, centerPieces, botColor, opponentColor);

    // 5. PIECE DEVELOPMENT - deploy pieces from side
    if (move.region === 'side' && piece) {
      score += this.evaluatePieceDevelopment(piece, move, centerPieces, botColor);
    }

    // Add small randomness for Normal difficulty
    if (this.difficulty === BOT_DIFFICULTY.NORMAL) {
      score += Math.random() * 5;
    }

    return score;
  }

  /**
   * Evaluates strategic value of special piece moves
   */
  evaluateSpecialPieceMove(piece, move, centerPieces, botColor) {
    let score = 0;
    const opponentColor = botColor === 'white' ? 'black' : 'white';

    // CUPID: Linking pieces is extremely valuable
    if (piece.pctype === 'cupid') {
      score += 12; // Linking pieces is valuable
      if (move.region === 'center') {
        // Cupids near strong pieces are better
        const nearbyAllies = this.countNearbyPieces(move.toIndex, centerPieces, botColor, 2);
        score += nearbyAllies * 3;
      }
    }

    // GUNSLINGER: Positioning for shots
    if (piece.pctype === 'gunslinger') {
      if (move.region === 'center') {
        const nearbyEnemies = this.countNearbyPieces(move.toIndex, centerPieces, opponentColor, 3);
        score += nearbyEnemies * 4;
      }
    }

    // SHERIFF: Position to lock dangerous pieces
    if (piece.pctype === 'sheriff') {
      if (move.region === 'center') {
        const nearbyEnemies = this.countNearbyPieces(move.toIndex, centerPieces, opponentColor, 1);
        score += nearbyEnemies * 5;
      }
    }

    // BISHOP (Demons): Soul tiles unlock alternate deployment
    if (piece.pctype === 'bishop') {
      if (move.region === 'center') {
        score += 3; // Bishops are important
      }
    }

    // BERSERKER: Area control and protection
    if (piece.pctype === 'berserker') {
      if (move.region === 'center') {
        const nearbyAllies = this.countNearbyPieces(move.toIndex, centerPieces, botColor, 2);
        score += nearbyAllies * 2;
      }
    }

    // DRAGON: Transform threat management
    if (piece.pctype === 'dragon') {
      score += 8; // Dragons are valuable for defense and offense
    }

    // VALKYRIE: Revive capability is strategic
    if (piece.pctype === 'valkyrie') {
      score += 6;
    }

    // SCIENTIST: Ability scrambling is tactical
    if (piece.pctype === 'scientist') {
      score += 7;
    }

    // PLUTO: Servant deployment
    if (piece.pctype === 'pluto') {
      score += 10; // Strategic servant control
    }

    // BOMBER: Area denial
    if (piece.pctype === 'bomber') {
      if (move.region === 'center') {
        const nearbyEnemies = this.countNearbyPieces(move.toIndex, centerPieces, opponentColor, 1);
        score += nearbyEnemies * 6;
      }
    }

    // ONI: Teleportation versatility
    if (piece.pctype === 'oni') {
      if (move.region === 'center') {
        const nearbyAllies = this.countNearbyPieces(move.toIndex, centerPieces, botColor, 2);
        score += nearbyAllies * 2;
      }
    }

    return score;
  }

  /**
   * Evaluates board control and positioning
   */
  evaluateBoardControl(move, centerPieces, botColor) {
    let score = 0;

    if (move.region === 'center') {
      const boardSize = Math.sqrt(centerPieces.length);
      const centerIndex = boardSize * boardSize / 2 - (boardSize % 2 === 0 ? 0.5 : 0);
      
      const row = Math.floor(move.toIndex / boardSize);
      const col = move.toIndex % boardSize;

      // Center squares are valuable
      const boardCenter = Math.floor(boardSize / 2);
      if (row === boardCenter && col === boardCenter) score += 8;
      if (row >= boardCenter - 1 && row <= boardCenter + 1 && col >= boardCenter - 1 && col <= boardCenter + 1) score += 4;

      // Proximity to enemy pieces adds value
      const nearbyEnemies = this.countNearbyPieces(
        move.toIndex,
        centerPieces,
        botColor === 'white' ? 'black' : 'white',
        2
      );
      score += nearbyEnemies * 2;

      // Avoid clustering with own pieces (except for synergies)
      const nearbyAllies = this.countNearbyPieces(move.toIndex, centerPieces, botColor, 1);
      if (nearbyAllies > 2) score -= 2;
    }

    return score;
  }

  /**
   * Evaluates danger/risk of a move
   */
  evaluateDanger(move, centerPieces, botColor, opponentColor) {
    let dangerScore = 0;

    if (move.region === 'center') {
      const targetIndex = move.toIndex;
      
      // Check if position is attacked by enemy pieces
      for (let i = 0; i < centerPieces.length; i++) {
        const piece = centerPieces[i];
        if (!piece || piece.color !== opponentColor) continue;

        // Simple distance-based threat evaluation
        const distance = this.getManhattanDistance(i, targetIndex, centerPieces);
        if (distance <= 2) {
          const threatValue = this.pieceValues[piece.pctype] || 2;
          dangerScore += threatValue;
        }
      }

      // High-value pieces moving into danger get extra penalty
      const movingPiece = move.piece;
      if (this.pieceValues[movingPiece.pctype] >= 5) {
        dangerScore *= 1.5;
      }
    }

    return dangerScore;
  }

  /**
   * Evaluates piece development (bringing pieces from side to center)
   */
  evaluatePieceDevelopment(piece, move, centerPieces, botColor) {
    let score = 0;

    // Deploying is always good
    score += 3;

    // High-value pieces are priority to deploy
    if (this.pieceValues[piece.pctype] >= 5) {
      score += 5;
    }

    // Special pieces are good to deploy
    if (this.specialPieces.includes(piece.pctype)) {
      score += 4;
    }

    // Position matters: closer to enemy is usually better
    if (move.region === 'center') {
      const boardSize = Math.sqrt(centerPieces.length);
      const row = Math.floor(move.toIndex / boardSize);
      const centerRow = Math.floor(boardSize / 2);
      
      if (piece.color === 'white' && row >= centerRow) score += 2;
      if (piece.color === 'black' && row <= centerRow) score += 2;
    }

    return score;
  }

  /**
   * Counts nearby pieces of a specific color
   */
  countNearbyPieces(centerIndex, centerPieces, color, range = 2) {
    let count = 0;
    const boardSize = Math.sqrt(centerPieces.length);
    const row = Math.floor(centerIndex / boardSize);
    const col = centerIndex % boardSize;

    for (let i = 0; i < centerPieces.length; i++) {
      const piece = centerPieces[i];
      if (!piece || piece.color !== color) continue;

      const pieceRow = Math.floor(i / boardSize);
      const pieceCol = i % boardSize;
      const distance = Math.abs(row - pieceRow) + Math.abs(col - pieceCol);

      if (distance > 0 && distance <= range) {
        count++;
      }
    }

    return count;
  }

  /**
   * Calculates Manhattan distance between two board positions
   */
  getManhattanDistance(fromIndex, toIndex, centerPieces = null) {
    // If centerPieces provided, calculate board size; otherwise assume 5x5
    const boardSize = centerPieces ? Math.sqrt(centerPieces.length) : 5;
    const fromRow = Math.floor(fromIndex / boardSize);
    const fromCol = fromIndex % boardSize;
    const toRow = Math.floor(toIndex / boardSize);
    const toCol = toIndex % boardSize;
    return Math.abs(fromRow - toRow) + Math.abs(fromCol - toCol);
  }

  /**
   * Evaluates if a special ability should be used
   * Returns true if the bot should activate special mode for this piece
   */
  shouldUseSpecialAbility(piece, centerPieces, botColor, gameState) {
    if (!this.specialPieces.includes(piece.pctype)) {
      return false;
    }

    const opponentColor = botColor === 'white' ? 'black' : 'white';

    // For Hard difficulty, more aggressive ability usage
    const aggressiveness = this.difficulty === BOT_DIFFICULTY.HARD ? 0.7 : 0.5;

    switch (piece.pctype) {
      case 'cupid':
        // Use cupid to link strong pieces together
        const nearbyAllies = this.countNearbyPieces(
          centerPieces.indexOf(piece),
          centerPieces,
          botColor,
          3
        );
        return nearbyAllies >= 2;

      case 'gunslinger':
        // Use gunslinger to shoot if enemies are nearby
        const nearbyEnemies = this.countNearbyPieces(
          centerPieces.indexOf(piece),
          centerPieces,
          opponentColor,
          3
        );
        return nearbyEnemies >= 1;

      case 'sheriff':
        // Lock strong enemy pieces
        return Math.random() < aggressiveness;

      case 'bishop':
        // Demons use bishop strategically
        return true;

      case 'berserker':
        // Use berserker when surrounded by enemies
        const berserkerEnemies = this.countNearbyPieces(
          centerPieces.indexOf(piece),
          centerPieces,
          opponentColor,
          2
        );
        return berserkerEnemies >= 1;

      case 'dragon':
      case 'wizard':
      case 'bomber':
      case 'valkyrie':
      case 'scientist':
        // Use special abilities when strategically advantageous
        return Math.random() < aggressiveness;

      default:
        return false;
    }
  }

  /**
   * Selects target for special ability
   * This is a helper for when special mode is activated
   */
  selectSpecialAbilityTarget(piece, centerPieces, botColor) {
    const opponentColor = botColor === 'white' ? 'black' : 'white';
    const pieceIndex = centerPieces.indexOf(piece);

    if (!pieceIndex) return null;

    // Find best target based on piece type
    switch (piece.pctype) {
      case 'cupid':
        // Find nearby allies to link
        return this.findNearestAlly(pieceIndex, centerPieces, botColor, 3);

      case 'gunslinger':
        // Find nearest enemy
        return this.findNearestEnemy(pieceIndex, centerPieces, opponentColor);

      case 'sheriff':
        // Find strongest nearby enemy
        return this.findStrongestNearbyEnemy(pieceIndex, centerPieces, opponentColor);

      case 'scientist':
        // Target enemy abilities
        return this.findEnemyWithAbility(pieceIndex, centerPieces, opponentColor);

      default:
        return this.findNearestEnemy(pieceIndex, centerPieces, opponentColor);
    }
  }

  /**
   * Finds nearest ally piece
   */
  findNearestAlly(centerIndex, centerPieces, color, maxRange = 3) {
    let nearest = null;
    let nearestDistance = maxRange + 1;

    for (let i = 0; i < centerPieces.length; i++) {
      const piece = centerPieces[i];
      if (!piece || piece.color !== color || i === centerIndex) continue;

      const distance = this.getManhattanDistance(centerIndex, i, centerPieces);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = i;
      }
    }

    return nearest;
  }

  /**
   * Finds nearest enemy piece
   */
  findNearestEnemy(centerIndex, centerPieces, opponentColor) {
    let nearest = null;
    let nearestDistance = Infinity;

    for (let i = 0; i < centerPieces.length; i++) {
      const piece = centerPieces[i];
      if (!piece || piece.color !== opponentColor) continue;

      const distance = this.getManhattanDistance(centerIndex, i, centerPieces);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = i;
      }
    }

    return nearest;
  }

  /**
   * Finds strongest nearby enemy
   */
  findStrongestNearbyEnemy(centerIndex, centerPieces, opponentColor) {
    let strongest = null;
    let strongestValue = -1;

    for (let i = 0; i < centerPieces.length; i++) {
      const piece = centerPieces[i];
      if (!piece || piece.color !== opponentColor) continue;

      const distance = this.getManhattanDistance(centerIndex, i, centerPieces);
      if (distance > 2) continue;

      const value = this.pieceValues[piece.pctype] || 2;
      if (value > strongestValue) {
        strongestValue = value;
        strongest = i;
      }
    }

    return strongest;
  }

  /**
   * Finds enemy piece with special ability
   */
  findEnemyWithAbility(centerIndex, centerPieces, opponentColor) {
    for (let i = 0; i < centerPieces.length; i++) {
      const piece = centerPieces[i];
      if (!piece || piece.color !== opponentColor) continue;

      const distance = this.getManhattanDistance(centerIndex, i, centerPieces);
      if (distance > 2) continue;

      if (this.specialPieces.includes(piece.pctype)) {
        return i;
      }
    }

    return this.findNearestEnemy(centerIndex, centerPieces, opponentColor);
  }
}

export default BotAI;
