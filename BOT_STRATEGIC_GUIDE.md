# Bot Strategic Intelligence Guide

## Piece Ability Understanding

The bot's AI has sophisticated understanding of all special piece abilities and uses this to make strategic decisions.

### Special Piece Strategies

#### **Pluto (Demon Summons)**
- **Bot Strategy**: Values pluto highly (8 points) and positions it to maximize servant deployment
- **Deployment**: Seeks safe central positions where servants can be deployed effectively
- **Servant Usage**: Understands servants move automatically and positions them for board control
- **Hard Bot**: Exploits servant positioning to control multiple board zones simultaneously

#### **Bomber (Area Denial)**
- **Bot Strategy**: Uses for tactical disruption and clearing multiple threats
- **Positioning**: Values position that can hit multiple enemy pieces
- **Hard Bot**: Creates situations where bomber detonation forces opponent into poor positions

#### **Cupid (Link Creation)**
- **Bot Strategy**: Understands linking creates temporary team bonds
- **Synergy**: Links pieces to amplify their combined power
- **Hard Bot**: Creates link combinations that maximize damage or control output

#### **Angel (Resurrection)**
- **Bot Strategy**: Values angel positioning for defensive plays
- **Preservation**: Protects angel carefully as it enables piece recovery
- **Hard Bot**: Plans recovery sequences, positions key pieces to be revived

#### **Gunslinger (Precision Strikes)**
- **Bot Strategy**: Values precision positioning (3 points as gunslinger, 5 as sheriff)
- **Ammo Management**: Understands ammo mechanics and positions for maximum effect
- **Hard Bot**: Creates situations where gunslinger shots eliminate multiple threats or key pieces

#### **Dragon (Shapeshifting)**
- **Bot Strategy**: High value (7 points) due to transformation potential
- **Transformation**: Understands shapeshift mechanics and their power
- **Hard Bot**: Sets up transformations that gain significant advantage

#### **Berserker (Clearing Charge)**
- **Bot Strategy**: Values berserker (6 points) for path clearing
- **Positioning**: Places nearby allies to follow berserker's clearing path
- **Hard Bot**: Creates situations where berserker clears optimal paths for ally advancement

#### **Sheriff (Locking)**
- **Bot Strategy**: Uses for tactical denial and control
- **Deputy Badge**: Understands unlocking mechanics
- **Hard Bot**: Locks opponent's most dangerous pieces

#### **Scientist (Scrambling)**
- **Bot Strategy**: Values disruption of opponent's piece control
- **Cooldown Aware**: Understands cooldown mechanics
- **Hard Bot**: Times scramble for maximum disruption

#### **Valkyrie (Multi-Strike)**
- **Bot Strategy**: Values multiple attack capability
- **Positioning**: Seeks positions with maximum adjacent targets
- **Hard Bot**: Creates concentrations of pieces that valkyrie can maximize

#### **Oni (Teleportation)**
- **Bot Strategy**: Uses for tactical repositioning
- **Tactical Use**: Understands teleportation for escape or repositioning
- **Hard Bot**: Creates scenarios where oni teleportation gains significant advantage

#### **Miner (Gold Generation)**
- **Bot Strategy**: Values miner for resource generation
- **Pawn Promotion**: Understands western deck pawn promotion to miner
- **Hard Bot**: Prioritizes pawn advancement toward promotion in western decks

---

## Chess Principles the Hard Bot Understands

### 1. **Center Control**
```
Priority Zone (Hard Bot):
5x5 Board with 2-move scoring advantage for central position:

  0 1 2 3 4
0 . . . . .
1 . + + + .
2 . + ★ + .
3 . + + + .
4 . . . . .

Center (★): +21 bonus
Inner ring (+): +8 bonus
Edges (.): -1 penalty
```

**Bot Implementation**: 
- Awards +8 points for central row/column
- Awards +10 bonus for exact center (position 12)
- Penalizes edge positions (-3 to -5)
- Always prefers development toward center

### 2. **Piece Development**
- **Early Game Priority**: Deploying strong pieces from sideboard scores high (3+ points)
- **Special Pieces First**: Special pieces score 4-8 bonus points when developed
- **Phase Awareness**: Normal bot develops steadily, hard bot develops aggressively

### 3. **Material Advantage**
```
Piece Values:
Pawn/Droid: 1
Knight/Bishop/Ninja: 3
Rook: 5
Angel/Valkyrie: 6-7
Queen/Titan: 9

Capture Scoring:
Normal capture: value × 10 points
High-value capture (≥7): value × 10 + 15 bonus
Royal capture: +25 bonus points
Special piece capture: +10 bonus
```

### 4. **Forcing Moves**
- **Captures Force Response**: +8 points base
- **Multiple Threats**: +2 points per threatened piece
- **Tempo Advantage**: Initiative from forcing moves valued highly on hard difficulty

### 5. **Safety and Defense**
- **Adjacent Enemies**: -3 points per adjacent opponent piece
- **Protecting Allies**: +2 points per valuable ally protected
- **Never Walks Into Obvious Traps**: Hard bot evaluates danger before committing

---

## Deck Synergy Understanding

### Gunslinger/Frontier Decks
**Hard Bot Strategy**:
1. Positions gunslingers centrally for targeting flexibility
2. Plans shot sequences that eliminate key pieces
3. Uses ammo management strategically
4. Creates positions where precision strikes are devastating

**Scoring**:
- Gunslinger/Sheriff: +6 points when positioned
- Central positioning: +3 additional points

### Demon/Pluto Decks
**Hard Bot Strategy**:
1. Prioritizes pluto deployment early
2. Creates servant deployment chains
3. Uses servants for board control
4. Positions servants to block opponent advancement

**Scoring**:
- Pluto positioning: +5 points
- Servant deployment: +4 points per effective servant
- Servant control zones: strategic value

### Angel Decks
**Hard Bot Strategy**:
1. Protects angel zealously
2. Positions revival targets strategically
3. Plans piece sacrifice + revive sequences
4. Maintains defensive structure

**Scoring**:
- Angel safety: +4 points when protected
- Revival potential: +2 points per key piece positioned for revival

### Valk/Aggression Decks
**Hard Bot Strategy**:
1. Aggressive piece advancement
2. Forward momentum prioritized
3. Seeks attacking positions
4. Maintains offensive initiative

**Scoring**:
- Forward advancement: +5 points (depending on direction)
- Aggressive positioning: +3 points
- Multiple-strike setups: +4 points

---

## Strategic Pattern Recognition

### The Hard Bot Recognizes These Patterns

**1. Weak King Position**
- Identifies when royal piece is exposed
- Creates threats around it
- Exploits vulnerable positioning

**2. Undefended Pieces**
- Scans for pieces without protection
- Prioritizes capture of vulnerable pieces
- Avoids leaving own pieces undefended

**3. Piece Coordination Gaps**
- Finds spaces between opponent pieces
- Exploits lack of defensive coverage
- Creates pockets of weakness

**4. Forcing Sequences**
- Checks for move sequences that force opponent response
- Plans 2-3 move ahead strategically
- Maintains initiative throughout sequences

**5. Promotion Opportunities**
- Identifies pawn advancement paths
- Protects pawn promotion candidates
- Values promotion heavily

**6. Synergy Opportunities**
- Recognizes when pieces work together
- Creates defensive networks
- Exploits combined piece strengths

---

## Decision-Making Process

### Normal Bot Decision Tree
```
1. Find all legal moves
2. Score each move:
   - Captures? Add material value
   - Threatens? Add threat value
   - Develops? Add development bonus
   - Dangerous? Subtract threat value
3. Take top 25-30% of moves
4. Randomly select from that pool
5. Execute move
```

### Hard Bot Decision Tree
```
1. Find all legal moves
2. Score each move (all Normal scoring plus):
   - Chess principles (center, development)?
   - Piece synergies detected?
   - Forcing moves?
   - Deck-specific advantages?
   - Positional improvements?
   - Tempo considerations?
   - Defensive needs?
3. Take top 10-15% of moves
4. 80% choose best, 20% choose 2nd best
5. Execute move
```

---

## Difficulty Balance

### Why Normal Bot Is Strong
- Understands material advantage well
- Knows special pieces are valuable
- Makes safe, tactical moves
- Develops pieces appropriately
- Avoids immediate dangers

### Why Hard Bot Is Much Stronger
- Has all Normal advantages PLUS
- Applies chess principles systematically
- Exploits synergies ruthlessly
- Creates forcing move sequences
- Maintains strategic initiative
- Understands long-term advantages
- Never makes unforced mistakes

### Balance Philosophy
- **Normal**: Skill cap is good chess understanding (like intermediate player)
- **Hard**: Skill cap is excellent chess + special mechanics (like advanced player)
- **Both**: Can be beaten by skilled human players with good strategies
- **Neither**: Plays perfectly (would make game unwinnable)

---

## Example Strategic Scenarios

### Scenario 1: Center Control (Hard Bot)
```
Hard bot with royal piece (queen/titan) considers:
- Central position control: +21 points
- Threatening opponent's advance: +5 points
- Forcing opponent to respond: +8 points
- Maintaining piece safety: -0 points

Result: Central advance scores ~34 points
Alternative edge move: ~8 points
Decision: Push to center for control advantage
```

### Scenario 2: Piece Synergy (Hard Bot with Cupid)
```
Hard bot with cupid considers:
- Linking nearby pieces together: +5 points
- Creating dual-threat scenario: +6 points
- Supporting vulnerable piece: +2 points
- Synergy bonus: +4 points

Result: Link move scores ~17 points
Alternative move: ~6 points
Decision: Create link for synergistic advantage
```

### Scenario 3: Forcing Sequence (Hard Bot)
```
Hard bot identifies opponent bishop is undefended:
- Capture bishop: 3 × 10 = 30 points
- Threatens queen position: +3 points
- Forces opponent to respond: +8 points
- Maintains initiative: +4 points

Result: Capture scores 45 points
Alternative development: ~8 points
Decision: Capture for material + initiative advantage
```

---

## Tips to Challenge the Hard Bot

1. **Control Center First**: Don't let hard bot establish central control
2. **Create Threats**: Force the bot to respond, limiting its planning
3. **Exploit Synergies Better**: Use piece combinations before bot does
4. **Defend Thoroughly**: Eliminate undefended piece opportunities
5. **Play Forcing Moves**: Maintain initiative against the bot
6. **Understand Deck Matchups**: Use your deck's strengths against bot's approach
7. **Plan Ahead**: Try to stay one move ahead of bot's evaluations
8. **Accept Losses**: Even skilled players should lose to hard bot regularly
