# Quick Start: Bot Mode for 4x4Chess

## For Players

### How to Play vs Bot

1. **Start the Game**
   - Open the application
   - Click **"Play vs Bot"** (instead of "Pass & Play")

2. **Choose Difficulty**
   - **Normal**: Good for learning, decent AI, some moves aren't optimal
   - **Hard**: Challenging for experienced players, strong strategic play

3. **Select Your Deck**
   - Choose from 7 available deck themes
   - You'll play as White
   - Bot plays as Black

4. **Play the Game**
   - Make your move as White
   - Bot automatically moves as Black
   - Game plays like normal until someone wins

### Tips for Playing Against the Bot

**Against Normal Bot:**
- It plays solid chess but won't always find the best move
- Exploit positioning weaknesses
- Use your special pieces strategically

**Against Hard Bot:**
- Requires careful planning
- Protect your valuable pieces
- Use your abilities to create synergies
- Control the board center

## For Developers

### Build & Run

```bash
# Navigate to chess folder
cd chess

# Install dependencies (if needed)
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

### Add Bot to Your Game

**In your game component:**
```javascript
// Import bot AI
import { BotAI, BOT_DIFFICULTY } from './botAI'

// Create bot instance
const bot = new BotAI(BOT_DIFFICULTY.HARD)

// Get bot move
const move = bot.selectMove(
  gameState,
  'black', // bot color
  getValidMoves, // function to get valid moves
  centerPieces, // current board state
  sidePieces // bot's pieces
)

// Execute move
// moveSelectedPieceTo(move.region, move.toIndex)
```

### Customize Bot Difficulty

**Modify in `botAI.js`:**

```javascript
// In selectMove method - change percentile threshold:

// Normal: 30% of moves
const topMoves = scoredMoves.slice(0, Math.max(3, Math.floor(scoredMoves.length * 0.3)));

// Hard: 15% of moves  
const topMoves = scoredMoves.slice(0, Math.max(2, Math.floor(scoredMoves.length * 0.15)));

// Your custom: 50% (looser)
const topMoves = scoredMoves.slice(0, Math.max(5, Math.floor(scoredMoves.length * 0.5)));
```

### Adjust Move Scoring

**Modify in `evaluateMove` method:**

```javascript
// Change capture weight (default: 10x)
score += captureValue * 15; // More aggressive capture

// Change board control bonus (default: +8)
if (row === boardCenter && col === boardCenter) score += 15; // More positional play

// Change safety penalty (default: variable)
dangerScore *= 2; // Bot more cautious
```

### Add Piece Value

**Modify in constructor:**

```javascript
this.pieceValues = {
  // ... existing values
  'yourNewPiece': 7, // Add custom piece value
};
```

## Troubleshooting

### Bot not moving?
- Check browser console for errors
- Verify `isBotGame` and `botColor` are set
- Ensure `currentTurn === botColor` before bot should move

### Bot moving too fast/slow?
- Classic mode: adjust delay in GamePlay.jsx (default: 500ms)
- Blitz mode: adjust delay in BlitzGamePlay.jsx (default: 300ms)

```javascript
// In useEffect for bot
const delay = setTimeout(() => {
  executeBotMove()
}, 500) // Change this value (milliseconds)
```

### Wrong piece type recognized?
- Verify piece `pctype` matches bot's `pieceValues` keys
- Check DeckType mapping in GamePlay.jsx

## Documentation Files

- **BOT_MODE.md** - User guide with detailed features
- **BOT_IMPLEMENTATION.md** - Technical architecture
- **BOT_TESTING.md** - Test scenarios and checklist
- **BOT_SUMMARY.md** - Implementation overview
- **BOT_RELEASE_SUMMARY.md** - Final status report

## Key Files

- `chess/src/botAI.js` - Core AI engine
- `chess/src/GamePlay.jsx` - Classic mode integration
- `chess/src/BlitzGamePlay.jsx` - Blitz mode integration
- `chess/src/App.jsx` - Navigation and difficulty selection
- `chess/src/DeckSelect.jsx` - Deck selection for bot mode

## Performance Notes

- Move selection: ~50-200ms
- Initial delay: 500ms (Classic) / 300ms (Blitz)
- No noticeable frame rate impact
- Efficient board evaluation

## Next Steps

1. ✅ Test with different decks
2. ✅ Verify difficulty difference
3. ✅ Check performance on your target devices
4. 📋 Gather player feedback
5. 🔄 Consider enhancement ideas (see BOT_SUMMARY.md)

## Support

For issues:
1. Check error message in browser console
2. Verify game state (pieces, turns)
3. Review BOT_TESTING.md for expected behavior
4. Check source code comments in botAI.js

---

**Bot Mode is ready to use!** 🚀
