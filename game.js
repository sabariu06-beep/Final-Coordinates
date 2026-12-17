/**
 * G0650: Final Coordinates
 * Complete 5-Level 2D HTML5 Canvas Adventure Puzzle Game
 * Architecture: Modular Vanilla JS components running at 60 FPS via requestAnimationFrame.
 */
(() => {
  'use strict';

  // ============================================================================
  // 1. CONSTANTS & LEVEL DEFINITIONS
  // ============================================================================

  const CANVAS_WIDTH = 740;
  const CANVAS_HEIGHT = 540;
  const STORAGE_KEY = 'g0650_final_coordinates_v1';

  const GAME_STATES = Object.freeze({
    MENU: 'MENU',
    LEVEL_SELECT: 'LEVEL_SELECT',
    LEVEL_INTRO: 'LEVEL_INTRO',
    PLAYING: 'PLAYING',
    PAUSED: 'PAUSED',
    PUZZLE_SOLVING: 'PUZZLE_SOLVING',
    LEVEL_COMPLETE: 'LEVEL_COMPLETE',
    GAME_OVER: 'GAME_OVER',
    VICTORY: 'VICTORY',
  });

  const SCORE_RULES = Object.freeze({
    CLUE: 100,
    SOLVE: 500,
    LEVEL_CLEAR: 300,
    TIME_BONUS_PER_SEC: 5,
    HAZARD_PENALTY: 50,
    WRONG_ATTEMPT_PENALTY: 100,
  });

  /**
   * 5 Deterministic Coordinate Puzzle Levels.
   * Grid coordinates are 1-indexed: X in [1..cols], Y in [1..rows].
   */
  const LEVEL_DATA = [
    {
      id: 1,
      title: 'The First Clue',
      difficulty: 'Very Easy',
      theme: 'grassland',
      cols: 12,
      rows: 8,
      timeLimit: 150,
      maxHealth: 3,
      maxAttempts: null,
      description:
        'Welcome, Explorer! Navigate the tranquil meadow, inspect the Origin Marker, and collect three basic clues to compute your first final coordinate.',
      objectiveSummary:
        'Collect 3 clues, combine the origin and directional shifts to calculate (X, Y), verify your answer, and step onto the unlocked portal.',
      map: [
        '############',
        '#....#.....#',
        '#..#.#..#..#',
        '#.......#..#',
        '#..###.....#',
        '#S....#...##',
        '#..........#',
        '############',
      ],
      spawn: { x: 2, y: 6 },
      solution: { x: 8, y: 6 },
      gates: [],
      candidateDestinations: [],
      markers: [
        {
          x: 2,
          y: 2,
          title: 'Origin Stone',
          text: 'Grid Reference: This stone stands at X = 2, Y = 2.',
          isDecoy: false,
        },
        {
          x: 8,
          y: 2,
          title: 'Surveyor Post',
          text: 'Tip: X increases toward the right (East); Y increases downward (South).',
          isDecoy: false,
        },
      ],
      clues: [
        {
          id: 'c1_1',
          x: 3,
          y: 2,
          name: 'Emerald Tablet',
          text: 'Base Origin: Start from coordinate (X: 2, Y: 2).',
        },
        {
          id: 'c1_2',
          x: 10,
          y: 3,
          name: 'Compass Shard',
          text: 'Eastward Shift: Add +6 to your starting X coordinate.',
        },
        {
          id: 'c1_3',
          x: 11,
          y: 7,
          name: 'Sun Dial',
          text: 'Southward Shift: Add +4 to your starting Y coordinate.',
        },
      ],
      hazards: [],
    },
