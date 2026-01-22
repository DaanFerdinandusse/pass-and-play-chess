# Pass-and-Play Chess - Implementation Notes

## Phase 1: Core Board and Game Logic - COMPLETE

### Summary
Implemented the foundational chess board with move validation, legal move highlighting, last move highlighting, and check detection.

### Components Created

**1. `src/types/index.ts`**
- TypeScript interfaces for the entire chess app (TimeControl, GameResult, GameState, etc.)
- Types are designed to support future phases (clock, time selection, etc.)

**2. `src/hooks/useChessGame.ts`**
- Wraps chess.js in a React hook for state management
- Provides: position (FEN), turn, isCheck, isGameOver, result, moveHistory, lastMove
- Actions: makeMove, reset, getLegalMoves
- Handles promotion setup (pendingPromotion state) - UI will be added in Phase 2
- External result setter for timeout/resignation - will be used in later phases
- Creates new Chess instance on each move to ensure React detects state changes

**3. `src/components/ChessBoard.tsx`**
- Wraps react-chessboard with our game logic
- Classic wood theme styling (#f0d9b5 light, #b58863 dark)
- Square highlighting system:
  - **Legal moves**: Small gray dots on empty squares, ring on capture squares
  - **Last move**: Yellow highlight on from/to squares
  - **Check**: Red highlight on king square
  - **Selected piece**: Yellow highlight on dragged piece's origin
- Supports both drag-and-drop and click-to-move:
  - Click piece to select, click destination to move
  - Click same piece to deselect
  - Click another friendly piece to switch selection
  - Click invalid square to deselect
- Detects promotion moves via `isPromotionMove` helper (checks if pawn reaches 8th rank)

**4. `src/App.tsx`**
- Basic layout with centered board on stone-800 background
- Turn indicator showing current player
- Check indicator (red "Check!" text when in check)
- Temporary flip board button for testing orientation

### Key Decisions

1. **Chess.js state management**: Create new Chess instance from FEN on each mutation rather than mutating in place. This ensures React detects changes properly.

2. **Legal move highlighting style**: Used radial gradients - small centered dot for empty squares, hollow ring for captures. Matches popular chess apps like lichess.

3. **Type safety for react-chessboard**: Used `Record<string, Record<string, string | number>>` for customSquareStyles to match the library's expectations rather than React.CSSProperties.

4. **Promotion detection**: Added `isPromotionMove` helper that checks piece type and target rank. Sets pendingPromotion state but doesn't make the move yet - Phase 2 will add the UI.

### Dependencies Installed
- `chess.js@1.0.0-beta.8` - Game logic and move validation
- `react-chessboard@4.7.2` - Interactive board UI

### Files Modified
- `package.json` - Added dependencies
- `src/App.tsx` - Replaced Hello World with chess board
- `tailwind.config.js` - Content array already had correct paths

### Verification Status
All build and lint checks pass. Manual testing needed:
- [ ] Can drag and drop pieces to make legal moves
- [ ] Illegal moves are rejected (piece returns to origin)
- [ ] Legal move squares highlight when piece is picked up
- [ ] Last move is highlighted after each move
- [ ] Check is detected and indicated

---

## Phase 2: Pawn Promotion - COMPLETE

### Summary
Added pawn promotion UI that displays a modal when a pawn reaches the 8th rank, allowing selection of Q/R/B/N.

### Components Created

**1. `src/components/PromotionModal.tsx`**
- Modal overlay that appears centered on screen with semi-transparent backdrop
- Shows 4 piece options: Queen, Rook, Bishop, Knight
- Uses Unicode chess piece symbols that match the player's color (white/black)
- Each button shows the piece symbol and label
- Styled with wood theme consistency (stone colors, amber hover states)
- Calls `onSelect` callback with the selected piece key ('q', 'r', 'b', 'n')

### Integration Points

**`src/App.tsx`**
- Added `pendingPromotion` and `completePromotion` from `useChessGame` hook
- Renders `PromotionModal` conditionally when `pendingPromotion` is set
- Passes the promotion color and `completePromotion` as the selection handler

### How It Works

1. **Detection**: When a pawn move targets rank 8 (white) or rank 1 (black), `ChessBoard` calls `setPendingPromotion` with the move details instead of immediately executing
2. **Display**: App.tsx renders the `PromotionModal` when `pendingPromotion` is truthy
3. **Selection**: User clicks a piece option, triggering `completePromotion(piece)`
4. **Completion**: `completePromotion` in `useChessGame` calls `makeMove` with the promotion parameter and clears `pendingPromotion`

### Key Decisions

1. **Unicode symbols vs images**: Used Unicode chess symbols for simplicity and instant loading. They're universally supported and scale well.

2. **Modal styling**: Centered fixed overlay with dark backdrop. Simple and non-intrusive while blocking board interaction.

3. **Piece order**: Queen first (most common), then Rook, Bishop, Knight - standard ordering in chess apps.

### Verification Status
All build and lint checks pass. Manual testing needed:
- [ ] Promotion popup appears when pawn reaches 8th rank
- [ ] Can select any of Q/R/B/N
- [ ] Move completes with correct promoted piece
- [ ] Board shows promoted piece correctly

---

## Phase 3: Chess Clock - COMPLETE

### Summary
Implemented a configurable chess clock with timer logic, decisecond display under 1 minute, low-time warnings, and automatic game loss on timeout.

### Components Created

**1. `src/utils/formatTime.ts`**
- Utility function to format time for display
- Shows `mm:ss` format for times >= 60 seconds
- Shows `m:ss.d` format with deciseconds when under 60 seconds
- Handles edge cases like negative time

**2. `src/hooks/useChessClock.ts`**
- Complete chess clock implementation with React hooks
- Features:
  - Independent timers for white and black
  - Start, stop, pause, resume functionality
  - Automatic player switching with increment support
  - Timeout detection with callback
  - 100ms update interval for smooth display
- State management:
  - `timeRemaining`: Object with white/black milliseconds
  - `activePlayer`: Current player or null
  - `isPaused`: Pause state
- Uses `useRef` for interval management and accurate time tracking

**3. `src/components/Clock.tsx`**
- Visual clock component with time display
- Dynamic styling based on time and active state:
  - Normal: amber background when active, stone when inactive
  - Low time (< 30s): orange background
  - Critical time (< 10s): red background
- Smooth transitions and scale effect when active
- Accessibility: ARIA labels with player and time

### Integration Points

**`src/App.tsx`**
- Added `useChessClock` hook with 5-minute time control (temporary for testing)
- Clock panel positioned to the right of the board
- Black clock on top, white clock on bottom (matching board orientation)
- Clock automatically starts on first move
- Clock switches after each valid move (including promotions)
- Clock stops when game ends (checkmate, timeout, etc.)
- Added pause/resume button between clocks
- Game result display shows timeout wins

### How It Works

1. **Initialization**: Clock starts with both players at initial time (5 minutes for testing)
2. **First Move**: White's clock starts automatically
3. **Move Completion**: Clock switches to opponent, adds increment to player who moved
4. **Time Tracking**: Uses high-precision timing with Date.now() and 100ms updates
5. **Timeout**: When clock reaches 0:00, triggers callback that sets game result
6. **Pause**: Both clocks stop, can be resumed from same position

### Key Decisions

1. **100ms update interval**: Smooth decisecond display without excessive CPU usage
2. **Date.now() timing**: Accurate time tracking independent of React render cycles
3. **Increment on move completion**: Standard chess clock behavior
4. **Visual warnings**: Progressive color change (amber → orange → red) for intuitive time pressure indication
5. **useRef for interval**: Prevents memory leaks and ensures proper cleanup

### Technical Details

- Fixed ESLint purity warning by initializing lastTickRef to 0 instead of Date.now()
- Used type-only imports for TypeScript types to satisfy verbatimModuleSyntax
- Destructured setExternalResult with alias for cleaner API
- Type assertions for chess.js Square type compatibility

### Verification Status
All build and lint checks pass. Manual testing needed:
- [ ] Clock counts down for active player
- [ ] Clock switches when move is made
- [ ] Displays deciseconds under 1 minute
- [ ] Turns red under 30 seconds
- [ ] Game ends when clock hits 0:00

---

## Phase 4: Time Selection Screen - COMPLETE

### Summary
Implemented the pre-game time control selection screen with preset buttons and custom time/increment inputs, plus screen routing between time selection and game.

### Components Created

**1. `src/components/TimeSelection.tsx`**
- Pre-game screen for selecting time controls
- Features:
  - Four preset buttons: 1+0 (Bullet), 3+0 (Blitz), 5+0 (Blitz), 10+0 (Rapid)
  - Custom time input field (minutes, allows decimals up to 999)
  - Custom increment input field (seconds, 0-5999 which is 99:59)
  - Validation with error messages
  - Start Game button
- Interactions:
  - Clicking a preset highlights it and populates the custom fields
  - Editing custom fields deselects any preset
  - Invalid input shows error message in red

### Integration Points

**`src/App.tsx`**
- Added `screen` state to track current view ('time-selection' | 'game')
- Added `timeControl` state to store selected time control
- `handleStartGame(timeControl)`:
  - Stores the selected time control
  - Resets game and clock
  - Resets board orientation to white
  - Transitions to game screen
- `handleNewGame()`:
  - Clears time control
  - Resets game and clock
  - Returns to time selection screen
- Wrapped `handleTimeout` in `useCallback` to fix React dependency warning
- Added "New Game" button to game result display

### How It Works

1. **Initial State**: App shows TimeSelection screen
2. **Time Selection**: User selects preset or enters custom values
3. **Start Game**: TimeSelection calls `onStart(timeControl)`, triggering `handleStartGame`
4. **Game Plays**: Regular game flow with the selected time control
5. **Game Ends**: Result modal includes "New Game" button
6. **New Game**: Clicking "New Game" calls `handleNewGame`, returning to time selection

### Key Decisions

1. **Preset populates custom fields**: When clicking a preset, the custom fields show the preset values. This provides visual feedback and allows quick modification.

2. **Custom editing deselects preset**: Any edit to custom fields removes the preset highlight, making it clear custom values are in use.

3. **Validation rules**:
   - Time must be > 0 and <= 999 minutes
   - Increment must be >= 0 and <= 5999 seconds (99:59)
   - Clear error messages for invalid input

4. **Decimal time support**: Custom time allows decimal values (e.g., 0.5 for 30 seconds) for flexibility.

5. **Tailwind v3 placeholder syntax**: Used `placeholder:text-stone-400` instead of deprecated `placeholder-stone-400`.

### Files Modified
- `src/App.tsx` - Added screen routing and time control state management
- Created `src/components/TimeSelection.tsx` - New component

### Verification Status
All build and lint checks pass. Manual testing needed:
- [ ] Can select preset time controls
- [ ] Can enter custom time and increment
- [ ] Invalid input shows error
- [ ] Start Game transitions to game screen with selected time

---

## Phase 5: Game Controls - COMPLETE

### Summary
Implemented all game control functionality including pause with overlay, board flip, resign, and draw offer with modal dialog.

### Components Created

**1. `src/components/GameControls.tsx`**
- Centralized control buttons component
- Buttons included:
  - **Pause/Resume**: Toggles clock pause state
  - **Flip Board**: Rotates board 180 degrees
  - **Resign**: Ends game with current player losing
  - **Offer Draw**: Opens draw offer modal for opponent
- Styling:
  - Primary buttons use stone-600 background
  - Resign button uses red-700 for visual warning
  - Disabled states with reduced opacity
- All game action buttons hidden when game is over (except Flip Board)

**2. `src/components/PauseOverlay.tsx`**
- Semi-transparent overlay that covers the board when paused
- Displays large "PAUSED" text
- Includes Resume button to continue game
- Uses absolute positioning over the board container
- z-index ensures it appears above board pieces

**3. `src/components/DrawOfferModal.tsx`**
- Modal dialog for draw offers
- Shows which player is offering the draw
- Two buttons: Accept (green) and Decline (stone gray)
- Fixed positioning with dark backdrop (50% opacity)
- Higher z-index than pause overlay to appear on top

### Integration Points

**`src/App.tsx`**
- Added `drawOfferPending` state to track active draw offers ('white' | 'black' | null)

New handlers:
- `handleFlipBoard()`: Toggles boardOrientation between 'white' and 'black'
- `handleResign()`: Sets game result with resignation reason for current player's opponent
- `handleOfferDraw()`: Pauses game and sets drawOfferPending to current player
- `handleAcceptDraw()`: Clears draw offer and sets game result as draw by agreement
- `handleDeclineDraw()`: Clears draw offer and resumes game

UI integration:
- Board wrapped in relative container for PauseOverlay positioning
- PauseOverlay renders when isPaused and game not over
- GameControls replaces inline button elements
- DrawOfferModal renders when drawOfferPending is set

### How It Works

**Pause/Resume Flow:**
1. Click Pause → `pause()` called from useChessClock
2. isPaused becomes true → PauseOverlay appears over board
3. Click Resume (on overlay or GameControls) → `resume()` called
4. isPaused becomes false → Overlay disappears, clock resumes


**Resign Flow:**
1. Click Resign → `handleResign()` determines winner (opposite of current turn)
2. Sets game result with resignation reason
3. Game ends, result modal appears

**Draw Offer Flow:**
1. Click Offer Draw → `handleOfferDraw()` pauses game, sets drawOfferPending
2. DrawOfferModal appears showing offering player
3a. Accept → `handleAcceptDraw()` sets draw result, game ends
3b. Decline → `handleDeclineDraw()` clears offer, resumes game

### Key Decisions

1. **Clock pauses during draw offer**: The game pauses while the draw offer modal is open, as the opponent needs time to decide without time pressure.

2. **Resign available immediately**: No confirmation dialog - clicking Resign immediately ends the game. This matches most online chess apps where players are expected to know what the button does.

3. **PauseOverlay positioning**: Uses absolute positioning within a relative container around the board, ensuring it covers exactly the board area without affecting other UI elements.

4. **Button visibility**: All game action buttons (except Flip Board) are hidden when the game is over, preventing nonsensical actions like offering a draw after checkmate.

### Files Modified
- `src/App.tsx` - Added state, handlers, and component integration
- Created `src/components/GameControls.tsx` - Control buttons component
- Created `src/components/PauseOverlay.tsx` - Pause state overlay
- Created `src/components/DrawOfferModal.tsx` - Draw offer dialog

### Verification Status
All build and lint checks pass. Manual testing needed:
- [ ] Pause stops clocks and shows overlay
- [ ] Resume continues correct player's clock
- [ ] Flip rotates board 180 degrees
- [ ] Resign ends game with correct winner
- [ ] Draw offer shows modal, both responses work

---

## Phase 6: Sidebar Panel - COMPLETE

(Notes from Phase 6 not captured - Phase 6 created ClockPanel component with captured pieces display)

---

## Phase 7: Game End and Result - COMPLETE

### Summary
Implemented proper game result modal with all game end conditions handled through an overlay modal instead of inline display.

### Components Created

**1. `src/components/GameResultModal.tsx`**
- Modal overlay for game end display
- Centralized result message generation via `getResultMessage()` helper
- Features:
  - Fixed overlay with dark semi-transparent backdrop (60% opacity)
  - Centered modal with stone-700 background
  - Large title showing winner ("White wins", "Black wins", "Draw")
  - Subtitle showing reason (by checkmate, on time, by resignation, etc.)
  - "New Game" button to return to time selection
- Handles all result types:
  - Checkmate, timeout, resignation (win conditions)
  - Stalemate, insufficient material, threefold repetition, fifty-move rule, agreement (draw conditions)

### Integration Points

**`src/App.tsx`**
- Replaced inline game result display with GameResultModal component
- Modal renders conditionally when `isGameOver && result`
- Passes `result` and `handleNewGame` as props

### How It Works

1. **Game Ends**: Any game end condition (checkmate, timeout, resignation, draw) sets `isGameOver` and `result`
2. **Modal Displays**: `GameResultModal` renders as a fixed overlay covering the entire screen
3. **Result Message**: `getResultMessage()` generates appropriate title and subtitle based on winner and reason
4. **User Action**: Clicking "New Game" triggers `handleNewGame()`, returning to time selection

### Game End Detection Sources

The game ends can come from multiple sources, all already implemented in previous phases:

1. **Checkmate/Stalemate/Draws** - Detected by chess.js in `useChessGame`:
   - `game.isCheckmate()` → winner is opponent, reason 'checkmate'
   - `game.isStalemate()` → draw, reason 'stalemate'
   - `game.isDraw()` → checks for insufficient material, threefold repetition, fifty-move rule

2. **Timeout** - Detected by `useChessClock`:
   - When clock reaches 0, calls `handleTimeout` callback
   - Sets result via `setExternalResult({ winner, reason: 'timeout' })`

3. **Resignation** - User action:
   - Click Resign → `handleResign()` sets winner as opponent, reason 'resignation'

4. **Draw by Agreement** - User action:
   - Click Offer Draw → opponent accepts → `handleAcceptDraw()` sets draw, reason 'agreement'

### Board Interaction Disabled on Game Over

Verified that `ChessBoard.tsx` already handles this:
- `arePiecesDraggable = !isGameOver` (line 218) - disables drag-and-drop
- `handleSquareClick` checks `if (isGameOver) return` (line 157) - disables click-to-move

### Key Decisions

1. **Modal vs Inline**: Used modal overlay instead of inline display for clearer visual separation and to prevent accidental board interaction after game end.

2. **Result message structure**: Separated title (winner) from subtitle (reason) for cleaner presentation.

3. **Consistent reason messages**: Used "by" prefix for most reasons (by checkmate, by resignation) but "on time" for timeout to match natural chess language.

### Files Modified
- `src/App.tsx` - Added import for GameResultModal, replaced inline result display
- Created `src/components/GameResultModal.tsx` - New component

### Verification Status
All build and lint checks pass. Manual testing needed:
- [ ] Checkmate detected and displayed correctly
- [ ] Timeout shows correct winner
- [ ] All draw types detected (stalemate, insufficient, etc.)
- [ ] Resignation result displays correctly
- [ ] New Game returns to time selection
- [ ] Board is not interactive after game over

---

## Phase 8: Polish and Styling - COMPLETE

### Summary
Applied the classic wood theme consistently, enhanced styling for all components, added animations, and ensured responsive layout for basic mobile support.

### Configuration Changes

**1. `tailwind.config.js`**
- Extended theme with custom `wood` color palette:
  - `wood.light`: #f0d9b5 (light square color)
  - `wood.dark`: #b58863 (dark square color)
  - `wood.border`: #8b6a47 (border/frame color)
  - `wood.accent`: #d4a54a (accent/gold color)
- Added custom `font-clock` family for monospace clock display
- Added custom animations:
  - `fade-in`: Simple opacity fade (0.2s)
  - `scale-in`: Opacity + scale entrance (0.2s)
  - `pulse-subtle`: Subtle pulsing for critical time warning (1s infinite)

**2. `src/index.css`**
- Added custom scrollbar styling with stone colors
- Added `.font-clock` utility with `font-variant-numeric: tabular-nums` for consistent digit widths
- Added base button transition for all buttons
- Added `.focus-wood` utility for wood-themed focus rings

### Component Updates

**`src/components/ChessBoard.tsx`**
- Enhanced board frame with wood border (`#8b6a47`)
- Added deeper box shadow for 3D effect
- Border radius refined to 6px

**`src/App.tsx`**
- Background changed to gradient (`from-stone-900 via-stone-800 to-stone-900`)
- Header styled with larger title and better spacing
- Check indicator now has subtle pulse animation with red background
- Layout changed to `flex-col lg:flex-row` for mobile responsiveness

**`src/components/ClockPanel.tsx`**
- Added wood border and gradient background
- Player indicators now use colored circles (white/black dots)
- Turn indicator redesigned as pill badge with wood-accent color
- Captured pieces displayed as wrapped flex with individual spans
- Responsive width (`w-64 lg:w-72`)

**`src/components/Clock.tsx`**
- Uses gradient backgrounds for depth
- Active clock uses `wood-accent` to `amber-700` gradient
- Low time: orange gradient
- Critical time: red gradient with pulse animation
- Added `font-clock` class for tabular numbers
- Proper shadow colors matching state

**`src/components/GameControls.tsx`**
- Buttons now full width with icons:
  - Pause: ⏸ / Resume: ▶
  - Flip Board: ↻
  - Offer Draw: ½
  - Resign: ⚑
- Accent button style for pause/resume using wood-dark
- Proper focus rings with offset

**`src/components/TimeSelection.tsx`**
- Added chess king icon (♚) header
- Subtitle text added for clarity
- Responsive preset grid (`grid-cols-2 sm:grid-cols-4`)
- Selected preset uses wood gradient instead of flat amber
- Input fields use `font-clock` for consistent number display
- Error message styled with border and subtle background

**`src/components/GameResultModal.tsx`**
- Score icon added (1-0, 0-1, ½-½)
- Uses `animate-fade-in` and `animate-scale-in` for entrance
- Modal uses wood border with gradient background
- New Game button styled with wood gradient

**`src/components/DrawOfferModal.tsx`**
- Added half symbol (½) icon header
- Uses same animation and styling pattern as GameResultModal
- Buttons reordered: Decline first, Accept second (accept is destructive)
- Accept button uses green gradient

**`src/components/PromotionModal.tsx`**
- Background uses wood gradient (light to dark)
- Responsive piece buttons (`size-20 sm:size-24`)
- Hover state includes scale effect
- Uses wood border and accent colors

**`src/components/PauseOverlay.tsx`**
- Added visual pause icon (two bars)
- Added backdrop blur for depth effect
- Text styled as uppercase with letter spacing
- Resume button uses wood gradient

### Responsive Design

The layout adapts to different screen sizes:
- **Mobile (< 1024px)**: Board and clock panel stack vertically
- **Desktop (>= 1024px)**: Board and clock panel side-by-side
- Time selection presets: 2 columns on mobile, 4 on larger screens
- Promotion modal pieces: smaller on mobile (size-20), larger on desktop (size-24)

### Key Styling Decisions

1. **Wood theme integration**: Used the custom `wood-*` colors throughout for consistency with the board's classic wood aesthetic.

2. **Gradients for depth**: Used subtle gradients on buttons, clocks, and panels to create a sense of depth and visual interest.

3. **Animations kept minimal**: Only entrance animations for modals and subtle pulse for critical time - no distracting movement during gameplay.

4. **Focus states**: All interactive elements have visible focus rings for accessibility.

5. **Monospace for time**: Used tabular-nums and monospace font for clocks and time inputs so digits don't shift during countdown.

### Verification Status
All build and lint checks pass.

Manual testing checklist:
- [ ] Classic wood aesthetic applied consistently
- [ ] All components styled cohesively
- [ ] Basic mobile layout works
- [ ] Animations work smoothly
- [ ] No lint errors
- [ ] Production build succeeds
