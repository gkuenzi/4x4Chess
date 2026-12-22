# Bot Difficulty Levels Guide

## Overview
The 4x4Chess bot system now features two distinct difficulty levels, each with their own strategic approach and decision-making process.

## Bot Difficulty Levels

### NORMAL BOT
**Philosophy**: Solid, competent player with good game understanding

**Characteristics**:
- Strong understanding of piece values and material advantage
- Good comprehension of special piece abilities and their strategic value
- Prioritizes capturing opponent's pieces
- Maintains board control in center positions
- Develops pieces from the sideboard strategically
- Makes moves with tactical awareness

**Move Selection**:
- Evaluates all possible moves
- Scores top candidates and picks from top 25-30%
- Includes randomness to prevent predictable play
- Avoids unnecessary risks

**Tactical Understanding**:
- ✓ Captures high-value pieces greedily
- ✓ Understands special piece positioning (pluto, bomber, cupid, dragon, etc.)
- ✓ Values piece development (bringing units from side to center)
- ✓ Maintains board control, prefers central positions
- ✓ Evaluates nearby threats from opponent pieces
- ✓ Knows basic piece synergies

**Difficulty**: Good for players learning the game or casual gameplay

---

### HARD BOT
**Philosophy**: Sophisticated strategic player who exploits every advantage

**Characteristics**:
- Advanced chess principle understanding (center control, piece development)
- Deep understanding of piece synergies and combinations
- Evaluates forcing moves that constrain opponent options
- Exploits deck-specific strategic patterns
- Plans positional advantages (pawn promotion paths, etc.)
- Maintains initiative and tempo
- Makes defensive decisions to protect key pieces

**Move Selection**:
- Evaluates all possible moves using enhanced scoring
- Scores and ranks every candidate
- Picks from top 10-15% of moves
- 80% chance of best move, 20% chance of second-best (maintaining challenge)
- Never makes obviously bad moves

**Strategic Understanding**:

#### 1. **Standard Chess Principles**
- Controls center squares (especially the 5x5 board center)
- Prioritizes development of pieces over aggressive play
- Avoids edge positioning without tactical reason
- Understands tempo and initiative

#### 2. **Piece Synergy Detection**
- Recognizes when pieces work together effectively
- Cupid positioning: places near strong allies
- Berserker tactics: positions to clear paths for allies
- Pluto strategy: maximizes servant positioning
- Dragon shapeshifting: understands power of transformation
- Bomber disruption: uses tactical bombardment
- Angel protection: values revival capability

#### 3. **Forcing Moves Evaluation**
- Prioritizes moves that force opponent response
- Values piece captures (opponent must respond)
- Creates multiple threats to limit opponent options
- Uses attacking moves to maintain initiative

#### 4. **Deck-Specific Strategy Exploitation**
Understands strategic patterns of different deck archetypes:

**Gunslinger Decks**: Precision and timing
- Positions gunslingers for strategic strikes
- Values accuracy over quantity
- Maintains positioning for damage output

**Demon/Pluto Decks**: Summon and control
- Positions pluto for servant deployment
- Uses servants strategically to control board
- Understands sacrifice patterns

**Angel Decks**: Preservation and revival
- Protects valuable pieces
- Positions angel for maximum revival benefit
- Plans recovery strategies

**Valk/Aggression Decks**: Forward momentum
- Pushes pieces toward promotion
- Seeks immediate advantage
- Maintains attacking tempo

**Control Decks**: Positional mastery
- Controls key board squares
- Restricts opponent movement
- Uses position over material

#### 5. **Positional Advantages**
- Advances pawns toward promotion carefully
- Positions rooks on open files
- Places bishops on long diagonals
- Considers long-term tactical advantages

#### 6. **Tempo and Initiative**
- Attacking moves score higher (maintain initiative)
- Developing moves from sideboard score well
- Considers initiative as important as material

#### 7. **Defensive Positioning**
- Protects valuable pieces (queen, rooks, angels)
- Maintains defensive support structure
- Knows when to consolidate vs. attack

**Difficulty**: Challenging for most players, requires careful planning to defeat

---

## Comparison Chart

| Aspect | NORMAL | HARD |
|--------|--------|------|
| **Move Pool** | Top 25-30% | Top 10-15% |
| **Randomness** | High | Low |
| **Chess Principles** | Basic | Advanced |
| **Synergy Detection** | Simple | Sophisticated |
| **Strategic Depth** | Tactical | Long-term planning |
| **Forcing Moves** | Recognized | Prioritized |
| **Deck Strategies** | Partial | Comprehensive |
| **Learning Curve** | Easy | Hard |
| **Best For** | Learning, Casual | Challenge, Skilled |

---

## Bot Deck Selection

### How It Works
Before starting a game against the bot, you can:
1. **Choose a specific deck** - Manually select which deck the bot will play
2. **Random deck** - Let the bot randomly pick a deck for variety

### Why This Matters
Different decks pair differently with the bot's strategy:
- **Gunslinger decks** with hard bot are very precise
- **Demon decks** with hard bot are very controlling
- **Angel decks** with hard bot are very defensive
- **Valk decks** with hard bot are very aggressive

This variety ensures different games feel different!

---

## Strategy Tips When Playing

### Against NORMAL Bot
- The bot plays solidly but isn't perfect
- Look for opportunities to exploit piece synergies better
- Use special abilities strategically - the normal bot understands them but doesn't exploit them maximally
- Patiently build up advantages

### Against HARD Bot
- The bot plays very strong chess principles
- Control the center early or you'll be in a reactive position
- Develop your pieces quickly - the hard bot will
- Look for forcing moves that give you initiative
- Exploit the bot's pieces to create your own advantages
- Remember: the hard bot plays winning moves but not perfect moves - mistakes happen!

---

## Technical Details

### Evaluation Factors

**All Difficulties**:
1. Capture evaluation (material gain)
2. Special piece positioning bonus
3. Board control scoring
4. Danger evaluation (threats to self)
5. Piece development incentives

**Hard Difficulty Only**:
6. Standard chess principle scoring
7. Piece synergy detection
8. Forcing move evaluation
9. Deck-specific strategy bonus
10. Positional advantage assessment
11. Tempo and initiative scoring
12. Defensive positioning value

### Move Scoring
Each possible move receives a composite score:
```
Score = Captures + Specials + Control - Danger + Development 
       + (Hard: Synergy + Forcing + DeckStrategy + Position + Tempo + Defense)
```

The bot then selects from the top-scoring moves based on difficulty.

---

## Future Enhancement Possibilities
- Opening book knowledge (famous 4x4 openings)
- Endgame specific strategies
- Blunder avoidance for hard bot
- Adaptation to player style
- Learning from previous games
