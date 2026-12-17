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
