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

    {
      id: 2,
      title: 'The Hidden Path',
      difficulty: 'Easy',
      theme: 'forest',
      cols: 12,
      rows: 8,
      timeLimit: 160,
      maxHealth: 3,
      maxAttempts: null,
      description:
        'Deep within Whispering Woods, patrolling wisps and thorny traps guard hidden relics. Watch out for misleading weathered signs!',
      objectiveSummary:
        'Gather all 3 genuine clues while avoiding moving wisps and timed thorns. Ignore misleading markers and solve the true destination.',
      map: [
        '############',
        '#S..#......#',
        '#...#..#...#',
        '#......#...#',
        '###..###...#',
        '#..........#',
        '#....#.....#',
        '############',
      ],
      spawn: { x: 2, y: 2 },
      solution: { x: 10, y: 5 },
      gates: [],
      candidateDestinations: [],
      markers: [
        {
          x: 4,
          y: 3,
          title: 'Mossy Totem A',
          text: 'Verified Totem Seal: Anchor X = 4, Anchor Y = 3.',
          isDecoy: false,
        },
        {
          x: 9,
          y: 2,
          title: 'Faded Signpost',
          text: 'Faded Scrawl (Unverified): Maybe (11, 7)? Moss covers the seal.',
          isDecoy: true,
        },
        {
          x: 5,
          y: 7,
          title: 'Cracked Pillar',
          text: 'Broken Carving: Points to (1, 1) â€” Warning: false trail!',
          isDecoy: true,
        },
      ],
      clues: [
        {
          id: 'c2_1',
          x: 3,
          y: 7,
          name: 'Silver Leaf',
          text: 'True Anchor: Use Mossy Totem A at (4, 3). Ignore faded or cracked markers.',
        },
        {
          id: 'c2_2',
          x: 11,
          y: 2,
          name: 'Owl Feather',
          text: "Forest X Rule: Multiply the Totem's X by 2, then add 2.",
        },
        {
          id: 'c2_3',
          x: 11,
          y: 7,
          name: 'Amber Rune',
          text: "Forest Y Rule: Double the Totem's Y, then subtract 1.",
        },
      ],
      hazards: [
        {
          type: 'patrol',
          name: 'Forest Wisp',
          waypoints: [
            { x: 2.5, y: 4 },
            { x: 6.5, y: 4 },
          ],
          speed: 2.0,
          radius: 0.34,
        },
        {
          type: 'patrol',
          name: 'Shadow Wisp',
          waypoints: [
            { x: 9, y: 2.5 },
            { x: 9, y: 6.5 },
          ],
          speed: 2.1,
          radius: 0.34,
        },
        {
          type: 'trap',
          name: 'Thorn Snare',
          x: 5,
          y: 6,
          safeDur: 2.2,
          warnDur: 0.8,
          activeDur: 1.4,
          phaseOffset: 0.0,
        },
        {
          type: 'trap',
          name: 'Thorn Snare',
          x: 7,
          y: 3,
          safeDur: 2.2,
          warnDur: 0.8,
          activeDur: 1.4,
          phaseOffset: 1.5,
        },
      ],
    },

    {
      id: 3,
      title: 'The Split Signal',
      difficulty: 'Easyâ€“Medium',
      theme: 'desert',
      cols: 12,
      rows: 8,
      timeLimit: 180,
      maxHealth: 3,
      maxAttempts: null,
      description:
        'Ancient desert ruins are divided by sealed Coordinate Gates. Pair partial signal relics across chambers to unlock passages and reveal the South Vault.',
      objectiveSummary:
        'Collect Signal Alpha (West) and Signal Beta (Central) to open the East Gate, retrieve Signal Gamma, then solve (X, Y) to open the South Vault.',
      map: [
        '############',
        '#S.#...#...#',
        '#......G...#',
        '#..#...#...#',
        '#..######G##',
        '#..#.......#',
        '#..#.......#',
        '############',
      ],
      spawn: { x: 2, y: 2 },
      solution: { x: 6, y: 7 },
      gates: [
        {
          id: 'g3_east',
          x: 8,
          y: 3,
          condition: 'pair_1_2',
          label: 'East Ruin Gate (Needs Signal Alpha + Beta)',
        },
        {
          id: 'g3_vault',
          x: 10,
          y: 5,
          condition: 'solved',
          label: 'South Vault Gate (Needs Final Coordinates)',
        },
      ],
      candidateDestinations: [],
      markers: [
        {
          x: 2,
          y: 4,
          title: 'West Obelisk',
          text: 'Wing I â€” West Courtyard. Signal Alpha is hidden to the south.',
          isDecoy: false,
        },
        {
          x: 6,
          y: 4,
          title: 'Gate Relay',
          text: 'East Ruin Gate unlocks automatically once Signal Alpha & Beta are collected.',
          isDecoy: false,
        },
        {
          x: 10,
          y: 4,
          title: 'Vault Seal Tablet',
          text: 'South Vault opens only after verifying the combined Final Coordinates.',
          isDecoy: false,
        },
      ],
      clues: [
        {
          id: 'c3_1',
          x: 2,
          y: 7,
          name: 'Signal Alpha',
          text: 'Partial Signal (West): X-Seed = 2. Pair with Signal Beta to unlock East Gate.',
        },
        {
          id: 'c3_2',
          x: 6,
          y: 2,
          name: 'Signal Beta',
          text: 'Partial Signal (Central): Y-Seed = 9. East Gate syncs when paired with Alpha!',
        },
        {
          id: 'c3_3',
          x: 11,
          y: 2,
          name: 'Signal Gamma',
          text: 'Calibration (East): Final X = (X-Seed Ã— 3). Final Y = (Y-Seed âˆ’ 2).',
        },
      ],
      hazards: [
        {
          type: 'vortex',
          name: 'Sandstorm Vortex',
          waypoints: [
            { x: 2.5, y: 4.5 },
            { x: 2.5, y: 6.2 },
          ],
          speed: 1.6,
          radius: 0.4,
        },
        {
          type: 'vortex',
          name: 'Dust Devil',
          waypoints: [
            { x: 5.5, y: 3 },
            { x: 7, y: 4 },
            { x: 7, y: 2.2 },
          ],
          speed: 1.85,
          radius: 0.36,
        },
        {
          type: 'patrol',
          name: 'Sandstone Sentinel',
          waypoints: [
            { x: 5.5, y: 6.2 },
            { x: 10.5, y: 6.2 },
          ],
          speed: 2.35,
          radius: 0.35,
        },
      ],
    },

    {
      id: 4,
      title: 'The False Destination',
      difficulty: 'Medium',
      theme: 'temple',
      cols: 12,
      rows: 8,
      timeLimit: 180,
      maxHealth: 4,
      maxAttempts: 3,
      description:
        'Four destination pedestals gleam inside the Obsidian Templeâ€”three are decoys. Dodge rotating laser beams and compare all four logic clues before submitting. You only have 3 attempts!',
      objectiveSummary:
        'Collect all 4 clues, eliminate the 3 false destination pedestals via deduction, and verify the sole true coordinate within 3 attempts.',
      map: [
        '############',
        '#..........#',
        '#..#....#..#',
        '#....##....#',
        '#....##....#',
        '#..#....#..#',
        '#....S.....#',
        '############',
      ],
      spawn: { x: 6, y: 7 },
      solution: { x: 9, y: 7 },
      gates: [],
      candidateDestinations: [
        { x: 3, y: 2, label: 'Alpha (3, 2)' },
        { x: 9, y: 2, label: 'Beta (9, 2)' },
        { x: 3, y: 7, label: 'Gamma (3, 7)' },
        { x: 9, y: 7, label: 'Delta (9, 7)' },
      ],
      markers: [
        {
          x: 6,
          y: 2,
          title: 'Oracle Plaque',
          text: 'Four candidate pedestals stand at (3,2), (9,2), (3,7), and (9,7). Only ONE is real.',
          isDecoy: false,
        },
      ],
      clues: [
        {
          id: 'c4_1',
          x: 2,
          y: 2,
          name: 'Temple Scroll I',
          text: 'Parity Rule: Both Final X and Final Y must be ODD numbers.',
        },
        {
          id: 'c4_2',
          x: 11,
          y: 2,
          name: 'Temple Scroll II',
          text: 'Sum Rule: Final X + Final Y equals 16.',
        },
        {
          id: 'c4_3',
          x: 2,
          y: 7,
          name: 'Temple Scroll III',
          text: 'Eastward Bias: Final X is strictly greater than 6.',
        },
        {
          id: 'c4_4',
          x: 11,
          y: 4,
          name: 'Temple Scroll IV',
          text: 'Balance Rule: Final Y equals Final X minus 2.',
        },
      ],
      hazards: [
        {
          type: 'rotator',
          name: 'Temple Sun-Beam',
          cx: 6.5,
          cy: 4.5,
          length: 2.05,
          arms: 2,
          omega: 1.05,
          initialAngle: 0,
        },
        {
          type: 'patrol',
          name: 'Obsidian Orb',
          waypoints: [
            { x: 2.5, y: 3 },
            { x: 2.5, y: 6 },
          ],
          speed: 2.1,
          radius: 0.34,
        },
        {
          type: 'patrol',
          name: 'Obsidian Orb',
          waypoints: [
            { x: 10.5, y: 6 },
            { x: 10.5, y: 3 },
          ],
          speed: 2.1,
          radius: 0.34,
        },
      ],
    },
