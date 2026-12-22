# Bot Mode Guide

## Overview

4x4Chess now includes a **Bot Mode** where you can play against an AI opponent. Two difficulty levels are available:

- **Normal**: A competent AI that understands chess principles, piece values, and ability mechanics. Plays solidly but not optimally, making it suitable for learning players.
- **Hard**: An advanced AI with strong strategic understanding, particularly excelling at utilizing piece abilities in synergistic combinations. Challenging for experienced players.

## How to Play vs Bot

1. From the main menu, click **"Play vs Bot"**
2. Select your preferred difficulty level (**Normal** or **Hard**)
3. Choose your deck (you play as White)
4. The game will start with you as White and the bot as Black

## Bot AI Architecture

The bot AI (`botAI.js`) evaluates board positions using the following criteria:

### Core Evaluation System

The bot analyzes each possible move and assigns a score based on:

1. **Capture Evaluation (Priority: Highest)**
   - Values capturing enemy pieces
   - Prioritizes capturing high-value pieces (Queen, Titan, etc.)
   - Bonus for capturing special pieces with abilities

2. **Special Piece Positioning**
   - **Cupid**: Seeks to link powerful pieces together
   - **Gunslinger**: Positions to maximize shooting opportunities
   - **Sheriff**: Strategically locks dangerous enemy pieces
   - **Bishop (Demons)**: Controls soul tiles for strategic deployment
   - **Berserker**: Gains value when surrounded by enemies
   - **Dragon**: Values transformation capabilities for defense/offense
   - **Valkyrie**: Leverages revival mechanics
   - **Pluto**: Strategically deploys servants for board control
   - **Bomber**: Threatens area denial
   - **Scientist**: Uses ability scrambling tactically
   - **Oni**: Values teleportation versatility

3. **Board Control**
   - Center squares are highly valued
   - Proximity to enemies adds positional value
   - Avoids excessive clustering with own pieces

4. **Safety Assessment**
   - Evaluates risk of moving into enemy attack ranges
   - Higher penalties for moving valuable pieces into danger
   - Considers piece threats within range

5. **Piece Development**
   - Encourages deploying pieces from sideboard to center
   - Prioritizes deploying high-value and special pieces
   - Favors advancing toward opponent

### Difficulty Differences

**Normal Bot:**
- Randomly selects from top 30% of moves
- More exploratory strategy
- Makes some suboptimal moves for challenge variation

**Hard Bot:**
- Selects from top 15% of moves with less randomness
- More aggressive ability usage
- Stronger piece synergy understanding
- More consistent play quality

## Piece Values

The bot assigns material values to pieces:
- **Pawn/Pawnette/Droid**: 1
- **Knight/Miner/Ninja**: 3
- **Bishop/Gunslinger/Scientist**: 3-5
- **Rook**: 5
- **Servant**: 0.5
- **Berserker/Valkyrie**: 6
- **Angel**: 7
- **Pluto/Dragon**: 8-9
- **Queen/Titan**: 9

## Strategy Against the Bot

### Against Normal Bot:
- Exploit predictable patterns
- Control center for board domination
- Develop pieces early to maintain initiative
- Use special abilities when the bot leaves gaps

### Against Hard Bot:
- Protect your special pieces early
- Avoid clustering vulnerable pieces
- Use ability combinations defensively
- Plan ahead as the bot looks multiple moves ahead
- Control piece positioning carefully

## Technical Notes

- Bot moves are executed with a 500ms delay (Normal) or 300ms delay (Blitz) for better UX
- The bot has full knowledge of the board state (not hidden information)
- Special abilities are considered in move evaluation
- The bot understands piece-specific mechanics and interactions

## Future Enhancements

Potential improvements for the bot:
- Look-ahead evaluation (considering opponent responses)
- Opening book patterns for early game
- Endgame-specific strategies
- Dynamic difficulty adjustment based on game state
- Ability combination trees for synergy detection
