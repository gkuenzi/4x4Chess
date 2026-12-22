# Bot Mode Implementation

This document describes the technical implementation of the bot AI system in 4x4Chess.

## File Structure

### New Files
- `chess/src/botAI.js` - Core bot AI class with move evaluation logic

### Modified Files
- `chess/src/App.jsx` - Added bot mode navigation and difficulty selection
- `chess/src/DeckSelect.jsx` - Updated to handle bot mode deck selection
- `chess/src/GamePlay.jsx` - Integrated bot move execution
- `chess/src/BlitzGamePlay.jsx` - Integrated bot move execution for blitz mode

## Bot AI Class

### BotAI Constructor
```javascript
new BotAI(difficulty)
```
- `difficulty`: `BOT_DIFFICULTY.NORMAL` or `BOT_DIFFICULTY.HARD`

### Key Methods

#### `selectMove(gameState, botColor, getValidMovesFunc, centerPieces, sidePieces)`
Main method that returns the best move for the bot.

**Returns**: `{region, fromIndex, toIndex, piece}`

#### `evaluateMove(move, gameState, botColor, centerPieces)`
Scores a single move based on multiple criteria.

**Scoring System**:
1. Capture value: `captureValue * 10` (bonus for high-value pieces)
2. Special piece positioning: +3 to +12 points
3. Board control: +0 to +8 points  
4. Danger penalty: -0 to various (based on threats)
5. Piece development: +3 to +10 points
6. Random noise: +0 to 5 (Normal difficulty only)

#### `getPossibleMoves(gameState, botColor, getValidMovesFunc, centerPieces, sidePieces)`
Generates all legal moves available to the bot.

Returns array of move objects with piece reference.

#### `evaluateSpecialPieceMove(piece, move, centerPieces, botColor)`
Specialized evaluation for 19 different special piece types.

#### `evaluateBoardControl(move, centerPieces, botColor)`
Evaluates positional control and piece proximity.

#### `evaluateDanger(move, centerPieces, botColor, opponentColor)`
Assesses risk of moving into attacked squares.

#### `countNearbyPieces(centerIndex, centerPieces, color, range)`
Counts pieces of specified color within range (Manhattan distance).

#### `getManhattanDistance(fromIndex, toIndex)`
Calculates distance between two board positions.

## Integration Points

### GamePlay.jsx Integration

**Bot State Variables**:
```javascript
const isBotGame = botDifficulty !== null
const botColor = 'black'
const bot = useRef(isBotGame ? new BotAI(...) : null).current
```

**Bot Move useEffect**:
```javascript
useEffect(() => {
  if (!isBotGame || gameOver || currentTurn !== botColor) return
  const delay = setTimeout(() => {
    executeBotMove()
  }, 500)
  return () => clearTimeout(delay)
}, [currentTurn, gameOver, isBotGame, centerPieces, topPieces, bottomPieces])
```

**Move Execution**:
1. Bot AI evaluates all possible moves
2. Selects best move based on difficulty
3. Sets `selected` state with piece location
4. Calls `moveSelectedPieceTo()` to execute move
5. Move validation and execution handled by existing game logic

### BlitzGamePlay.jsx Integration

Same as GamePlay.jsx with 300ms delay instead of 500ms (faster for blitz mode).

## Difficulty System

### Normal Difficulty
- Selects from top 30% of moves: `topMoves.slice(0, Math.max(3, 30% of total))`
- Random selection within top moves
- Added noise factor (±5 points)
- Makes occasional suboptimal moves for variety

### Hard Difficulty  
- Selects from top 15% of moves: `topMoves.slice(0, Math.max(2, 15% of total))`
- Minimal randomness
- More aggressive ability usage (`aggressiveness = 0.7`)
- Consistent high-quality play

## Piece Value System

The bot understands piece hierarchy for decision making:

```
Pawn/Droid = 1
Knight/Miner = 3
Bishop/Gunslinger = 3-5
Rook = 5
Berserker/Valkyrie = 6
Angel/Risen = 7
Pluto/Dragon = 8-9
Queen/Titan = 9
```

## Special Piece Strategies

The bot has specific logic for 19 special piece types:

1. **Cupid**: Links strong pieces, values nearby allies
2. **Gunslinger**: Positions for shots, tracks ammo
3. **Sheriff**: Locks dangerous enemy pieces
4. **Bishop (Demons)**: Controls soul tiles
5. **Berserker**: Excels when surrounded
6. **Dragon**: Transformation tactics
7. **Valkyrie**: Revival mechanics
8. **Scientist**: Ability scrambling
9. **Pluto**: Servant deployment
10. **Bomber**: Area denial
11. **Oni**: Teleport positioning
12. And 8 more with specialized logic...

## Performance Considerations

- **Move Generation**: O(n*m) where n is pieces, m is average valid moves
- **Move Evaluation**: O(k) where k is number of pieces on board
- **Total per turn**: ~50-200ms depending on board state

## State Consistency

The bot uses existing game state without modification:
- Reads from `centerPieces`, `topPieces`, `bottomPieces`
- Never directly modifies game state
- Executes moves through standard game move system
- Respects all game rules and piece interactions

## Testing

To test the bot:

1. **UI Flow**: 
   - Start game
   - Click "Play vs Bot"
   - Select difficulty
   - Choose deck
   - Game starts with player as White

2. **Game Rules**:
   - Bot respects all move validity checks
   - Special abilities work correctly
   - Piece interactions honored
   - Turn order maintained

3. **Edge Cases**:
   - No legal moves available (bot passes)
   - Piece-specific limitations enforced
   - Special mode transitions handled

## Limitations & Future Work

**Current Limitations**:
- No move look-ahead (doesn't predict opponent responses)
- No opening theory
- Limited endgame optimization
- Ability combinations evaluated individually, not as chains

**Future Enhancements**:
- Minimax with alpha-beta pruning
- Opening books for each deck
- Position evaluation tables
- Ability synergy chains (n-piece combinations)
- Dynamic difficulty adjustment
- Performance optimizations for faster move selection

## Debugging

Enable debug logging by modifying `BotAI.js`:

```javascript
// Add to selectMove method:
const topMoves = scoredMoves.slice(0, Math.max(3, Math.floor(scoredMoves.length * 0.3)));
console.log('Top moves:', topMoves.map(m => ({ ...m, piece: m.piece?.pctype })));

// Add to evaluateMove:
console.log('Move score breakdown:', {
  fromIndex: move.fromIndex,
  toIndex: move.toIndex,
  piece: move.piece?.pctype,
  score: score
});
```

## Code Style

- JSDoc comments for all public methods
- Consistent naming: `botColor`, `centerIndex`, `nearestDistance`
- Helper methods for calculations: `getManhattanDistance()`, `countNearbyPieces()`
- Clear separation of concerns: evaluation, move selection, execution
