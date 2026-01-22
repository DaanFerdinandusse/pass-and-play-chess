# Pass-and-Play Chess with Clock Specification

> A simple pass-and-play chess application with a configurable chess clock, built using chess.js and react-chessboard.

## Executive Summary

We're building a pass-and-play chess application for two players sharing a single device. The app features a fully interactive chessboard with move validation, legal move highlighting, and a configurable chess clock system supporting both preset and custom time controls.

The core experience centers on a classic wood-themed chessboard with clocks positioned to the right. Players can select from preset time controls (1+0, 3+0, 5+0, 10+0) or configure custom time with increment before each game. The app supports standard competitive features including resign and draw offers.

The implementation leverages chess.js (v1.0.0-beta.8) for game logic and move validation, and react-chessboard (v4.7.2) for the interactive board UI. This keeps the implementation simple while providing robust chess rule enforcement.

### Core Features
1. **Interactive Chessboard** - Drag-and-drop piece movement with legal move highlighting and last move indicator
2. **Configurable Chess Clock** - Preset time controls plus custom time/increment, with auto-loss on timeout
3. **Game Controls** - Pause, resign, draw offer, and manual board flip
4. **Pawn Promotion** - Popup selection for Q/R/B/N when pawn reaches the 8th rank
5. **Game End Handling** - Clear result display with checkmate, timeout, resignation, and draw detection

---

## Key Design Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Clock behavior on timeout | Auto-lose | Standard chess rules; provides clear game conclusion without negotiation |
| Board orientation | Manual flip button | Allows flexibility for pass-and-play without jarring auto-rotation |
| Promotion UI | Popup selection | Covers under-promotion cases (important for checkmate puzzles) |
| Game persistence | None | Keeps implementation simple; acceptable for casual pass-and-play |
| Time display under 1 min | Deciseconds (0:45.3) | Provides precision needed for time-scramble situations |

---

## All Design Decisions

### Time Control

**Decision**: Support both presets (1+0, 3+0, 5+0, 10+0) and fully custom time controls
**Rationale**: Presets cover common use cases quickly; custom allows advanced users full flexibility

**Decision**: Custom time allows up to 999 minutes, increment up to 99:59
**Rationale**: User requested flexible ranges to support any practical game format

**Decision**: Time selection happens before each game starts
**Rationale**: Allows changing time control between games without navigating to settings

**Decision**: Use numeric input fields for custom time configuration
**Rationale**: Direct, precise input without the limitations of sliders or dropdowns

### Clock Behavior

**Decision**: Clock switches immediately on piece drop
**Rationale**: Standard chess clock behavior; no artificial delays

**Decision**: Player auto-loses when clock hits 0:00
**Rationale**: Standard competitive chess rules; clear and unambiguous

**Decision**: Display deciseconds (0:45.3) when under 1 minute remaining
**Rationale**: Critical precision for time pressure situations

**Decision**: Clock turns red/orange when time is low (under 30 seconds)
**Rationale**: Visual warning without audio or distracting animations

**Decision**: Pause button available during game
**Rationale**: Essential for pass-and-play when interruptions occur


### Board & UI

**Decision**: Classic wood visual theme
**Rationale**: User preference; traditional chess aesthetic

**Decision**: Clocks positioned on right side of board
**Rationale**: User preference; keeps board prominent and centered

**Decision**: Show captured pieces near each player's clock
**Rationale**: Useful game information without cluttering the main board

**Decision**: Highlight legal move squares when piece is picked up
**Rationale**: Improves usability, especially for casual players

**Decision**: Highlight last move (from/to squares)
**Rationale**: Helps track what opponent just played; standard in chess apps

**Decision**: Manual flip button instead of auto-flip
**Rationale**: Less jarring than auto-rotation; players control when to flip

**Decision**: Semi-transparent "PAUSED" overlay on board when paused
**Rationale**: Clear visual indication that game is paused; prevents confusion

### Game Actions

**Decision**: Support resign, draw offer, and new game actions
**Rationale**: Standard competitive options for proper game conclusions

**Decision**: Draw offer shows modal dialog to opponent
**Rationale**: Requires explicit response; pauses game until answered


**Decision**: Show simple winner announcement at game end
**Rationale**: Clear result without overwhelming information

**Decision**: "New Game" button appears when game ends
**Rationale**: Simple path to starting fresh; returns to time selection

### Responsiveness

**Decision**: Desktop-first with basic mobile support
**Rationale**: Pass-and-play often uses larger screens; mobile works but isn't priority

---

## Architecture

### System Overview

The application is a single-page React app with three main areas: the time control selection screen, the main game screen with board and clocks, and modal overlays for promotions, draw offers, and game results.

State management uses React's useState and useEffect hooks. The chess.js library handles all game logic (move validation, game state, check/checkmate detection). The react-chessboard library renders the interactive board and handles drag-and-drop.

### UI Components

#### Time Selection Screen (Pre-game)

**Layout**:
```
┌─────────────────────────────────────────────────────────┐
│                    Select Time Control                  │
├─────────────────────────────────────────────────────────┤
│                                                         │
│    ┌─────────┐  ┌─────────┐  ┌─────────┐  ┌─────────┐  │
│    │  1+0    │  │  3+0    │  │  5+0    │  │  10+0   │  │
│    │ Bullet  │  │  Blitz  │  │  Blitz  │  │  Rapid  │  │
│    └─────────┘  └─────────┘  └─────────┘  └─────────┘  │
│                                                         │
│    ─────────────── Custom ───────────────               │
│                                                         │
│    Time (min): [____]     Increment (sec): [____]      │
│                                                         │
│                    [ Start Game ]                       │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

**Interactions**:
- Click preset → Highlights selection, populates custom fields
- Edit custom fields → Deselects preset
- Click "Start Game" → Validates input, transitions to game screen

**States**:
- Default: No preset selected, custom fields empty
- Preset selected: Preset highlighted, custom fields show preset values
- Custom entered: No preset highlighted, custom fields have user values
- Invalid: Error message shown if time is 0 or negative

#### Main Game Screen

**Layout**:
```
┌────────────────────────────────────────────────────────────────────┐
│                                                                    │
│   ┌────────────────────────────────┐   ┌────────────────────────┐ │
│   │                                │   │  ● Black               │ │
│   │                                │   │  ┌──────────────────┐  │ │
│   │                                │   │  │     05:00.0      │  │ │
│   │                                │   │  └──────────────────┘  │ │
│   │                                │   │  Captured: ♙♙♘        │ │
│   │         CHESS BOARD            │   ├────────────────────────┤ │
│   │          (560x560)             │   │                        │ │
│   │                                │   │  [Pause]  [Flip Board] │ │
│   │                                │   │  [Resign] [Offer Draw] │ │
│   │                                │   │                        │ │
│   │                                │   │                        │ │
│   │                                │   ├────────────────────────┤ │
│   │                                │   │  Captured: ♟♟♝        │ │
│   │                                │   │  ┌──────────────────┐  │ │
│   │                                │   │  │     04:32.7      │  │ │
│   │                                │   │  └──────────────────┘  │ │
│   │                                │   │  ○ White     ← TURN    │ │
│   └────────────────────────────────┘   └────────────────────────┘ │
│                                                                    │
└────────────────────────────────────────────────────────────────────┘
```

**Interactions**:
- Drag piece → Shows legal move highlights on valid squares
- Drop piece on valid square → Executes move, switches clock
- Drop piece on invalid square → Piece returns to origin
- Pawn reaches 8th rank → Promotion popup appears
- Click Pause → Pauses both clocks, shows overlay
- Click Flip Board → Rotates board 180°
- Click Resign → Current player loses, shows result
- Click Offer Draw → Shows draw offer modal to opponent

**States**:
- Playing (White's turn): White clock running, board interactive for white pieces
- Playing (Black's turn): Black clock running, board interactive for black pieces
- Paused: Both clocks stopped, "PAUSED" overlay on board, Resume button shown
- Check: "Check!" indicator shown near board
- Game Over: Board frozen, result modal displayed

#### Promotion Popup

**Layout**:
```
┌─────────────────────────────┐
│     Choose Promotion        │
│  ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐  │
│  │  ♕  │ │  ♖  │ │  ♗  │ │  ♘  │  │
│  │Queen│ │Rook │ │Bishop│ │Knight│ │
│  └─────┘ └─────┘ └─────┘ └─────┘  │
└─────────────────────────────┘
```

**Interactions**:
- Click piece → Completes promotion, closes popup, switches clock

**States**:
- Open: Clock paused for promoting player until selection made

#### Draw Offer Modal

**Layout**:
```
┌─────────────────────────────┐
│     Draw Offered            │
│                             │
│  {Player} offers a draw.    │
│                             │
│  [Accept]      [Decline]    │
└─────────────────────────────┘
```

**Interactions**:
- Click Accept → Game ends in draw, shows result
- Click Decline → Modal closes, game resumes

**States**:
- Game is paused while modal is open

#### Game Result Modal

**Layout**:
```
┌─────────────────────────────┐
│                             │
│     {Result Message}        │
│                             │
│   "White wins by checkmate" │
│   "Black wins on time"      │
│   "Draw by agreement"       │
│                             │
│       [New Game]            │
└─────────────────────────────┘
```

**Interactions**:
- Click New Game → Returns to time selection screen

#### Pause Overlay

**Layout**:
```
┌────────────────────────────────┐
│                                │
│                                │
│            PAUSED              │
│                                │
│          [Resume]              │
│                                │
└────────────────────────────────┘
```
(Semi-transparent overlay covering the board)

**Interactions**:
- Click Resume → Removes overlay, resumes active player's clock

### Data Flow

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│  User Input     │────▶│   React State   │────▶│   UI Render     │
│  (drag/drop)    │     │                 │     │                 │
└─────────────────┘     └────────┬────────┘     └─────────────────┘
                                 │
                    ┌────────────┴────────────┐
                    ▼                         ▼
            ┌───────────────┐         ┌───────────────┐
            │   chess.js    │         │  Clock Timer  │
            │  Game Logic   │         │   (setInterval)│
            └───────────────┘         └───────────────┘
                    │                         │
                    ▼                         ▼
            - Move validation         - Time decrement
            - Game state              - Timeout detection
            - Check/mate detection    - Turn tracking
```

### Component Architecture

```
src/
├── main.tsx                      # App entry point
├── App.tsx                       # Root component, screen routing
├── index.css                     # Global styles, Tailwind directives
├── components/
│   ├── TimeSelection.tsx         # Pre-game time control picker
│   ├── GameScreen.tsx            # Main game layout container
│   ├── ChessBoard.tsx            # Wrapper around react-chessboard
│   ├── Clock.tsx                 # Individual clock display
│   ├── ClockPanel.tsx            # Clock + captured pieces + turn indicator
│   ├── GameControls.tsx          # Pause, flip, resign, draw buttons
│   ├── PromotionModal.tsx        # Piece selection for pawn promotion
│   ├── DrawOfferModal.tsx        # Accept/decline draw offer
│   ├── GameResultModal.tsx       # Game over display with result
│   └── PauseOverlay.tsx          # Semi-transparent pause screen
├── hooks/
│   ├── useChessGame.ts           # Chess.js wrapper, game state management
│   └── useChessClock.ts          # Clock logic, timing, timeout detection
├── types/
│   └── index.ts                  # TypeScript interfaces and types
└── utils/
    └── formatTime.ts             # Time display formatting (mm:ss.d)
```

---

## External Dependencies

### chess.js (v1.0.0-beta.8)

**Purpose**: Chess move generation, validation, and game state management

**Key APIs**:
```typescript
import { Chess } from 'chess.js'

// Constructor
const game = new Chess()  // Standard starting position
const game = new Chess(fen)  // From FEN string

// Making moves
game.move({ from: 'e2', to: 'e4' })  // Returns Move object or null
game.move({ from: 'e7', to: 'e8', promotion: 'q' })  // With promotion

// Game state
game.turn()        // 'w' | 'b'
game.fen()         // Current position as FEN string
game.isCheck()     // boolean
game.isCheckmate() // boolean
game.isStalemate() // boolean
game.isDraw()      // boolean (stalemate, insufficient, threefold, 50-move)
game.isGameOver()  // boolean

// Legal moves
game.moves({ square: 'e2' })  // Legal moves for square
game.moves({ square: 'e2', verbose: true })  // Detailed move objects


// Reset
game.reset()  // Back to starting position
```

**Important Patterns**:
- Create new instance `new Chess(game.fen())` when updating React state to avoid mutation
- `move()` returns `null` for illegal moves - use this for validation
- Beta version - API stable for our use cases

### react-chessboard (v4.7.2)

**Purpose**: Interactive chessboard rendering with drag-and-drop

**Key APIs**:
```typescript
import { Chessboard } from 'react-chessboard'

<Chessboard
  position={game.fen()}                    // FEN string for position
  onPieceDrop={handleDrop}                 // (source, target, piece) => boolean
  boardOrientation={orientation}           // 'white' | 'black'
  boardWidth={560}                         // Width in pixels
  arePiecesDraggable={!gameOver}          // Enable/disable interaction
  customBoardStyle={boardStyle}            // CSS for board container
  customDarkSquareStyle={darkSquareStyle}  // CSS for dark squares
  customLightSquareStyle={lightSquareStyle} // CSS for light squares
  customSquareStyles={highlightStyles}     // Per-square styling (for highlights)
  onPieceDragBegin={handleDragBegin}       // (piece, square) => void
  onPieceDragEnd={handleDragEnd}           // (piece, square) => void
/>
```

**Important Patterns**:
- `onPieceDrop` must return `true` to accept move, `false` to reject
- Use `customSquareStyles` for legal move highlights and last move indicator
- `boardOrientation` controls which side is at bottom

---

## TypeScript Types

```typescript
// Time control configuration
interface TimeControl {
  initialTime: number    // Starting time in milliseconds
  increment: number      // Increment per move in milliseconds
}

// Preset time controls
interface TimePreset {
  label: string          // Display label (e.g., "5+0")
  name: string           // Category name (e.g., "Blitz")
  time: number           // Minutes
  increment: number      // Seconds
}

// Player clock state
interface ClockState {
  white: number          // Remaining time in milliseconds
  black: number          // Remaining time in milliseconds
}

// Game state
interface GameState {
  position: string       // FEN string
  turn: 'w' | 'b'
  isCheck: boolean
  isGameOver: boolean
  result: GameResult | null
  moveHistory: Move[]    // For game history tracking
}

// Game result
interface GameResult {
  winner: 'white' | 'black' | 'draw'
  reason: 'checkmate' | 'timeout' | 'resignation' | 'stalemate' |
          'insufficient' | 'threefold' | 'fifty-move' | 'agreement'
}

// Square highlighting
type SquareStyles = Record<string, React.CSSProperties>

// Screen routing
type Screen = 'time-selection' | 'game'
```

---

## Implementation Phases

### Phase 1: Core Board and Game Logic

**Goal**: Render interactive chessboard with valid move enforcement

**Components**:
1. Set up project dependencies (chess.js, react-chessboard)
2. Create `useChessGame` hook wrapping chess.js
3. Create `ChessBoard` component with drag-and-drop
4. Implement legal move highlighting on piece pickup
5. Implement last move highlighting
6. Add check indicator

**Verification**:
- [ ] Can drag and drop pieces to make legal moves
- [ ] Illegal moves are rejected (piece returns to origin)
- [ ] Legal move squares highlight when piece is picked up
- [ ] Last move is highlighted after each move
- [ ] Check is detected and indicated

---

### Phase 2: Pawn Promotion

**Goal**: Handle pawn promotion with piece selection UI

**Components**:
1. Create `PromotionModal` component with Q/R/B/N options
2. Detect promotion moves in `onPieceDrop`
3. Pause move completion until promotion piece selected
4. Complete move with selected promotion piece

**Verification**:
- [ ] Promotion popup appears when pawn reaches 8th rank
- [ ] Can select any of Q/R/B/N
- [ ] Move completes with correct promoted piece
- [ ] Board shows promoted piece correctly

---

### Phase 3: Chess Clock

**Goal**: Implement configurable chess clock with timeout

**Components**:
1. Create `useChessClock` hook with timer logic
2. Create `Clock` component with time display
3. Implement decisecond display under 1 minute
4. Add low-time color warning (red under 30 seconds)
5. Implement timeout detection and auto-loss
6. Switch clock on valid move

**Verification**:
- [ ] Clock counts down for active player
- [ ] Clock switches when move is made
- [ ] Displays deciseconds under 1 minute
- [ ] Turns red under 30 seconds
- [ ] Game ends when clock hits 0:00

---

### Phase 4: Time Selection Screen

**Goal**: Pre-game time control configuration

**Components**:
1. Create `TimeSelection` component
2. Add preset buttons (1+0, 3+0, 5+0, 10+0)
3. Add custom time/increment input fields
4. Implement validation (positive numbers)
5. Add screen routing between time selection and game

**Verification**:
- [ ] Can select preset time controls
- [ ] Can enter custom time and increment
- [ ] Invalid input shows error
- [ ] Start Game transitions to game screen with selected time

---

### Phase 5: Game Controls

**Goal**: Add pause, flip, resign, draw offer

**Components**:
1. Create `GameControls` component with buttons
2. Implement pause (stops both clocks, shows overlay)
3. Implement board flip (toggle `boardOrientation`)
4. Implement resign (ends game, shows result)
5. Implement draw offer (modal, opponent accepts/declines)

**Verification**:
- [ ] Pause stops clocks and shows overlay
- [ ] Resume continues correct player's clock
- [ ] Flip rotates board 180 degrees
- [ ] Resign ends game with correct winner
- [ ] Draw offer shows modal, both responses work

---

### Phase 6: Sidebar Panel

**Goal**: Complete right-side panel with clocks, captures, controls

**Components**:
1. Create `ClockPanel` component layout
2. Add captured pieces display for each player
3. Add turn indicator
4. Style for classic wood theme consistency
5. Ensure proper layout with board

**Verification**:
- [ ] Clocks display correctly on right side
- [ ] Captured pieces update after captures
- [ ] Turn indicator shows current player
- [ ] Layout works at different screen sizes

---

### Phase 7: Game End and Result

**Goal**: Handle all game end conditions with result display

**Components**:
1. Create `GameResultModal` component
2. Detect checkmate, stalemate, draws from chess.js
3. Detect timeout from clock hook
4. Generate appropriate result messages
5. Implement New Game button (returns to time selection)
6. Disable board interaction when game over

**Verification**:
- [ ] Checkmate detected and displayed correctly
- [ ] Timeout shows correct winner
- [ ] All draw types detected (stalemate, insufficient, etc.)
- [ ] Resignation result displays correctly
- [ ] New Game returns to time selection
- [ ] Board is not interactive after game over

---

### Phase 8: Polish and Styling

**Goal**: Apply classic wood theme and final polish

**Components**:
1. Style board with wood colors/textures
2. Style clocks, buttons, modals consistently
3. Add subtle transitions/animations
4. Test and fix responsive layout for basic mobile
5. Run lint and build verification

**Verification**:
- [ ] Classic wood aesthetic applied consistently
- [ ] All components styled cohesively
- [ ] Basic mobile layout works
- [ ] No lint errors
- [ ] Production build succeeds

---

## Testing Strategy

### Game Logic

**Manual**:
- [ ] Play through complete game to checkmate
- [ ] Test all special moves: castling (kingside/queenside), en passant, promotion
- [ ] Verify stalemate detection (set up stalemate position)
- [ ] Test threefold repetition and 50-move rule
- [ ] Verify insufficient material detection

### Clock

**Manual**:
- [ ] Verify clock accuracy over several minutes
- [ ] Test timeout triggers game end
- [ ] Verify increment adds after move
- [ ] Test decisecond display under 1 minute
- [ ] Verify low-time color warning

### UI Interactions

**Manual**:
- [ ] Test all game control buttons
- [ ] Verify pause/resume works correctly
- [ ] Verify board flip maintains game state
- [ ] Test promotion popup with all pieces
- [ ] Test draw offer accept and decline flows

### Edge Cases

**Manual**:
- [ ] Resign on first move
- [ ] Draw offer when in check
- [ ] Rapid clicking during low time
- [ ] Promotion with capture

---

## Security Considerations

- No user authentication or data storage - no auth security concerns
- No external API calls - no network security concerns
- No persistent storage - no data security concerns
- Input validation for custom time fields (prevent negative/invalid values)

---

## Future Considerations

*No items explicitly deferred during interview*

---

## Unresolved Questions

*None - all requirements clarified during interview*
