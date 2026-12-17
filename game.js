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

    {
      id: 5,
      title: 'The Final Destination',
      difficulty: 'Medium (Final)',
      theme: 'sanctuary',
      cols: 14,
      rows: 10,
      timeLimit: 240,
      maxHealth: 4,
      maxAttempts: 5,
      description:
        'The Grand Astral Sanctuary holds the sealed Central Treasure Chamber. Collect 5 essential clues across all four wings, resist deceptive shadow beacons, and master the final deduction!',
      objectiveSummary:
        'Collect all 5 essential clues, compute Final (X, Y) through multi-step deduction, unlock the Golden Chamber Gate, and enter the treasure chamber.',
      map: [
        '##############',
        '#............#',
        '#..#.####.#..#',
        '#..#.#..#.#..#',
        '#....#..#....#',
        '#..#.#..#.#..#',
        '#..#.#G##.#..#',
        '#............#',
        '#.S..........#',
        '##############',
      ],
      spawn: { x: 3, y: 9 },
      solution: { x: 7, y: 5 },
      gates: [
        {
          id: 'g5_treasure',
          x: 7,
          y: 7,
          condition: 'solved',
          label: 'Golden Chamber Gate (Solve Final Coordinates to Unlock)',
        },
      ],
      candidateDestinations: [],
      markers: [
        {
          x: 7,
          y: 8,
          title: 'Treasure Chamber Seal',
          text: 'Central Treasure Chamber lies just north. Verify Final Coordinates to break the seal.',
          isDecoy: false,
        },
        {
          x: 2,
          y: 6,
          title: 'Shadow Obelisk',
          text: 'Shadow Coordinate: X = 14, Y = 9 â€” Disregard the Atrium Tablet!',
          isDecoy: true,
        },
        {
          x: 12,
          y: 2,
          title: 'Mirage Beacon',
          text: 'False Beacon: Try (2, 8) to force the chamber open.',
          isDecoy: true,
        },
      ],
      clues: [
        {
          id: 'c5_1',
          x: 5,
          y: 8,
          name: 'Atrium Key A',
          text: 'Step 1: Let A = 4. (Ignore any marker mentioning "Shadow Coordinate".)',
        },
        {
          id: 'c5_2',
          x: 2,
          y: 2,
          name: 'Labyrinth Key B',
          text: 'Step 2: B equals A + 5.',
        },
        {
          id: 'c5_3',
          x: 8,
          y: 2,
          name: 'Observatory Key C',
          text: 'Step 3: C equals (B âˆ’ A) Ã— 2.',
        },
        {
          id: 'c5_4',
          x: 13,
          y: 5,
          name: 'Reactor Core X',
          text: 'Step 4: Final X = C âˆ’ 3.',
        },
        {
          id: 'c5_5',
          x: 13,
          y: 9,
          name: 'Vault Seal Y',
          text: 'Step 5: Final Y = (A + B + C âˆ’ 8) Ã· 3.',
        },
      ],
      hazards: [
        {
          type: 'patrol',
          name: 'Astral Sentinel',
          waypoints: [
            { x: 4.5, y: 2 },
            { x: 11.5, y: 2 },
          ],
          speed: 2.5,
          radius: 0.34,
        },
        {
          type: 'patrol',
          name: 'West Guardian',
          waypoints: [
            { x: 2.5, y: 3.5 },
            { x: 2.5, y: 7.5 },
          ],
          speed: 2.25,
          radius: 0.34,
        },
        {
          type: 'patrol',
          name: 'East Guardian',
          waypoints: [
            { x: 12.5, y: 7.5 },
            { x: 12.5, y: 3.5 },
          ],
          speed: 2.25,
          radius: 0.34,
        },
        {
          type: 'rotator',
          name: 'Arcane Turret',
          cx: 4,
          cy: 4,
          length: 1.55,
          arms: 2,
          omega: 1.25,
          initialAngle: 0.4,
        },
        {
          type: 'rotator',
          name: 'Arcane Turret',
          cx: 11,
          cy: 6,
          length: 1.55,
          arms: 2,
          omega: -1.25,
          initialAngle: 1.1,
        },
        {
          type: 'trap',
          name: 'Rune Surge',
          x: 6,
          y: 8,
          safeDur: 2.0,
          warnDur: 0.75,
          activeDur: 1.25,
          phaseOffset: 0.0,
        },
        {
          type: 'trap',
          name: 'Rune Surge',
          x: 10,
          y: 8,
          safeDur: 2.0,
          warnDur: 0.75,
          activeDur: 1.25,
          phaseOffset: 1.2,
        },
      ],
    },
  ];

  const THEMES = {
    grassland: {
      floorA: '#2a5a3a',
      floorB: '#255034',
      wallFill: '#475569',
      wallTop: '#64748b',
      wallAccent: '#334155',
      gridLine: 'rgba(255, 255, 255, 0.09)',
      bgOuter: '#142b1d',
      accent: '#34d399',
    },
    forest: {
      floorA: '#1d3c2e',
      floorB: '#183327',
      wallFill: '#2c1f16',
      wallTop: '#164e36',
      wallAccent: '#14532d',
      gridLine: 'rgba(167, 243, 208, 0.08)',
      bgOuter: '#0d1f17',
      accent: '#4ade80',
    },
    desert: {
      floorA: '#8b6536',
      floorB: '#7d592d',
      wallFill: '#5c3c1e',
      wallTop: '#b48246',
      wallAccent: '#452b13',
      gridLine: 'rgba(254, 240, 138, 0.1)',
      bgOuter: '#2d1e0e',
      accent: '#fbbf24',
    },
    temple: {
      floorA: '#25293e',
      floorB: '#1f2336',
      wallFill: '#111424',
      wallTop: '#3b4266',
      wallAccent: '#4f46e5',
      gridLine: 'rgba(165, 180, 252, 0.1)',
      bgOuter: '#0c0e1a',
      accent: '#818cf8',
    },
    sanctuary: {
      floorA: '#221a3b',
      floorB: '#1c1532',
      wallFill: '#120c24',
      wallTop: '#4c3a7a',
      wallAccent: '#f59e0b',
      gridLine: 'rgba(251, 191, 36, 0.11)',
      bgOuter: '#090616',
      accent: '#f59e0b',
    },
  };

  // ============================================================================
  // 2. STORAGE MANAGER (localStorage persistence)
  // ============================================================================

  class StorageManager {
    constructor() {
      this.data = this.load();
    }

    getDefault() {
      return {
        unlockedLevel: 1,
        completedLevels: {},
        highScores: {},
        soundEnabled: true,
      };
    }

    load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return this.getDefault();
        const parsed = JSON.parse(raw);
        return {
          unlockedLevel: Math.min(5, Math.max(1, Number(parsed.unlockedLevel) || 1)),
          completedLevels: parsed.completedLevels || {},
          highScores: parsed.highScores || {},
          soundEnabled: parsed.soundEnabled !== false,
        };
      } catch {
        return this.getDefault();
      }
    }

    save() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
      } catch {
        // Ignore storage quota errors safely
      }
    }

    recordLevelWin(levelId, score) {
      this.data.completedLevels[levelId] = true;
      const prev = this.data.highScores[levelId] || 0;
      if (score > prev) {
        this.data.highScores[levelId] = score;
      }
      if (levelId >= this.data.unlockedLevel && levelId < LEVEL_DATA.length) {
        this.data.unlockedLevel = levelId + 1;
      }
      this.save();
    }

    getTotalBestScore() {
      return Object.values(this.data.highScores).reduce((sum, s) => sum + (Number(s) || 0), 0);
    }

    setSoundEnabled(enabled) {
      this.data.soundEnabled = Boolean(enabled);
      this.save();
    }
  }

  // ============================================================================
  // 3. AUDIO MANAGER (Procedural Web Audio SFX + Background Adventure Music)
  // ============================================================================

  class AudioManager {
    constructor(enabled = true) {
      this.enabled = enabled;
      this.ctx = null;
      this.musicTimer = null;
      this.musicStep = 0;
      this.isPlayingMusic = false;
    }

    ensureContext() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    setEnabled(val) {
      this.enabled = Boolean(val);
      if (!this.enabled) {
        this.stopMusic();
      }
    }

    playTone(freq, duration, type = 'sine', volume = 0.12, delay = 0, slideTo = null) {
      const ctx = this.ensureContext();
      if (!ctx || !this.enabled) return;

      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playClue() {
      this.playTone(523.25, 0.11, 'triangle', 0.14, 0);
      this.playTone(659.25, 0.11, 'triangle', 0.14, 0.07);
      this.playTone(783.99, 0.14, 'triangle', 0.15, 0.14);
      this.playTone(1046.5, 0.24, 'sine', 0.13, 0.21);
    }

    playMarker() {
      this.playTone(440, 0.08, 'sine', 0.08, 0);
      this.playTone(587.33, 0.1, 'sine', 0.08, 0.06);
    }

    playGateUnlock() {
      this.playTone(220, 0.16, 'sawtooth', 0.09, 0, 330);
      this.playTone(440, 0.18, 'triangle', 0.12, 0.12);
      this.playTone(659.25, 0.28, 'triangle', 0.13, 0.22);
    }

    playCorrect() {
      this.playTone(523.25, 0.12, 'triangle', 0.15, 0);
      this.playTone(659.25, 0.12, 'triangle', 0.15, 0.09);
      this.playTone(783.99, 0.14, 'triangle', 0.15, 0.18);
      this.playTone(1046.5, 0.35, 'triangle', 0.16, 0.27);
    }

    playIncorrect() {
      this.playTone(230, 0.16, 'sawtooth', 0.11, 0, 175);
      this.playTone(165, 0.25, 'sawtooth', 0.11, 0.13, 120);
    }

    playHazardHit() {
      this.playTone(180, 0.14, 'square', 0.13, 0, 75);
      this.playTone(110, 0.2, 'sawtooth', 0.12, 0.06, 60);
    }

    playLevelComplete() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5];
      const times = [0, 0.1, 0.2, 0.3, 0.45, 0.58];
      notes.forEach((n, i) => {
        this.playTone(n, i === notes.length - 1 ? 0.42 : 0.14, 'triangle', 0.14, times[i]);
      });
    }

    playVictory() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51, 1567.98];
      const times = [0, 0.11, 0.22, 0.33, 0.48, 0.6, 0.74, 0.92];
      notes.forEach((n, i) => {
        this.playTone(n, i === notes.length - 1 ? 0.6 : 0.16, 'triangle', 0.15, times[i]);
      });
    }

    playClick() {
      this.playTone(620, 0.05, 'sine', 0.06, 0);
    }

    startMusic() {
      if (!this.enabled || this.isPlayingMusic) return;
      const ctx = this.ensureContext();
      if (!ctx) return;
      this.isPlayingMusic = true;

      // Gentle atmospheric D-minor/Dorian adventure progression
      const melody = [
        293.66, 0, 349.23, 440.0, 392.0, 0, 349.23, 329.63,
        293.66, 0, 440.0, 523.25, 493.88, 0, 440.0, 392.0,
      ];
      const bass = [
        146.83, 0, 146.83, 0, 174.61, 0, 164.81, 0,
        146.83, 0, 130.81, 0, 196.0, 0, 164.81, 0,
      ];

      const stepMs = 270;
      this.musicTimer = setInterval(() => {
        if (!this.enabled || !this.isPlayingMusic) return;
        const idx = this.musicStep % melody.length;
        if (melody[idx] > 0) {
          this.playTone(melody[idx], 0.22, 'sine', 0.032, 0);
        }
        if (bass[idx] > 0) {
          this.playTone(bass[idx], 0.34, 'triangle', 0.035, 0);
        }
        this.musicStep++;
      }, stepMs);
    }

    stopMusic() {
      this.isPlayingMusic = false;
      if (this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    }
  }

  // ============================================================================
  // 4. GRID SYSTEM & COLLISION HELPERS
  // ============================================================================

  class GridSystem {
    constructor(level) {
      this.cols = level.cols;
      this.rows = level.rows;
      const availW = CANVAS_WIDTH - 68;
      const availH = CANVAS_HEIGHT - 64;
      this.tileSize = Math.floor(Math.min(availW / this.cols, availH / this.rows));
      this.gridWidth = this.tileSize * this.cols;
      this.gridHeight = this.tileSize * this.rows;
      this.offsetX = Math.floor((CANVAS_WIDTH - this.gridWidth) / 2) + 8;
      this.offsetY = Math.floor((CANVAS_HEIGHT - this.gridHeight) / 2) + 4;
      this.map = level.map;
    }

    gridToPixelCenter(gx, gy) {
      return {
        px: this.offsetX + (gx - 0.5) * this.tileSize,
        py: this.offsetY + (gy - 0.5) * this.tileSize,
      };
    }

    pixelToGrid(px, py) {
      const gx = Math.floor((px - this.offsetX) / this.tileSize) + 1;
      const gy = Math.floor((py - this.offsetY) / this.tileSize) + 1;
      return { gx, gy };
    }

    isInside(gx, gy) {
      return gx >= 1 && gx <= this.cols && gy >= 1 && gy <= this.rows;
    }

    getTileChar(gx, gy) {
      if (!this.isInside(gx, gy)) return '#';
      return this.map[gy - 1][gx - 1];
    }

    isTileSolid(gx, gy, openGateSet) {
      const ch = this.getTileChar(gx, gy);
      if (ch === '#') return true;
      if (ch === 'G') {
        return !openGateSet.has(`${gx},${gy}`);
      }
      return false;
    }
  }

  // ============================================================================
  // 5. PARTICLE SYSTEM & FLOATING TEXT
  // ============================================================================

  class ParticleSystem {
    constructor() {
      this.particles = [];
      this.texts = [];
    }

    clear() {
      this.particles = [];
      this.texts = [];
    }

    burst(px, py, color, count = 16, speed = 130) {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const mag = speed * (0.45 + Math.random() * 0.75);
        this.particles.push({
          x: px,
          y: py,
          vx: Math.cos(angle) * mag,
          vy: Math.sin(angle) * mag,
          size: 2.5 + Math.random() * 3.5,
          life: 0.45 + Math.random() * 0.45,
          maxLife: 0.9,
          color,
        });
      }
    }

    confetti(count = 45) {
      const colors = ['#fbbf24', '#38bdf8', '#34d399', '#f472b6', '#a78bfa'];
      for (let i = 0; i < count; i++) {
        this.particles.push({
          x: CANVAS_WIDTH * Math.random(),
          y: CANVAS_HEIGHT * 0.25 * Math.random(),
          vx: (Math.random() - 0.5) * 180,
          vy: 60 + Math.random() * 140,
          size: 4 + Math.random() * 4,
          life: 1.4 + Math.random() * 1.1,
          maxLife: 2.5,
          color: colors[i % colors.length],
        });
      }
    }

    addText(px, py, text, color = '#fef08a') {
      this.texts.push({
        x: px,
        y: py,
        text,
        color,
        life: 1.15,
        maxLife: 1.15,
      });
    }

    update(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.95;
        p.vy *= 0.95;
        p.life -= dt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }

      for (let i = this.texts.length - 1; i >= 0; i--) {
        const t = this.texts[i];
        t.y -= 28 * dt;
        t.life -= dt;
        if (t.life <= 0) this.texts.splice(i, 1);
      }
    }

    render(ctx) {
      for (const p of this.particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life / (p.maxLife * 0.6)));
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      for (const t of this.texts) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, t.life / (t.maxLife * 0.55)));
        ctx.font = '700 13px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#090e1a';
        ctx.fillText(t.text, t.x + 1, t.y + 1);
        ctx.fillStyle = t.color;
        ctx.fillText(t.text, t.x, t.y);
        ctx.restore();
      }
    }
  }

  // ============================================================================
  // 6. PLAYER CONTROLLER
  // ============================================================================

  class PlayerController {
    constructor(grid, spawn) {
      this.grid = grid;
      this.reset(spawn);
    }

    reset(spawn) {
      const center = this.grid.gridToPixelCenter(spawn.x, spawn.y);
      this.x = center.px;
      this.y = center.py;
      this.radius = this.grid.tileSize * 0.31;
      this.speed = this.grid.tileSize * 4.7;
      this.facing = Math.PI / 2; // Facing down initially
      this.walkPhase = 0;
      this.isMoving = false;
      this.invulnTimer = 0;
      this.dustTimer = 0;
    }

    getGridPos() {
      return this.grid.pixelToGrid(this.x, this.y);
    }

    update(dt, input, openGateSet, particles) {
      if (this.invulnTimer > 0) {
        this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      }

      let dx = 0;
      let dy = 0;
      if (input.isDown('ArrowLeft') || input.isDown('KeyA')) dx -= 1;
      if (input.isDown('ArrowRight') || input.isDown('KeyD')) dx += 1;
      if (input.isDown('ArrowUp') || input.isDown('KeyW')) dy -= 1;
      if (input.isDown('ArrowDown') || input.isDown('KeyS')) dy += 1;

      if (dx !== 0 || dy !== 0) {
        const len = Math.hypot(dx, dy);
        dx /= len;
        dy /= len;
        this.facing = Math.atan2(dy, dx);
        this.isMoving = true;
        this.walkPhase += dt * 13;

        const stepX = dx * this.speed * dt;
        const stepY = dy * this.speed * dt;

        this.moveAxis(stepX, 0, openGateSet);
        this.moveAxis(0, stepY, openGateSet);

        this.dustTimer -= dt;
        if (this.dustTimer <= 0) {
          this.dustTimer = 0.14;
          particles.burst(this.x, this.y + this.radius * 0.5, 'rgba(226,232,240,0.45)', 2, 22);
        }
      } else {
        this.isMoving = false;
      }
    }

    moveAxis(dx, dy, openGateSet) {
      const nextX = this.x + dx;
      const nextY = this.y + dy;
      if (!this.collidesWithSolid(nextX, nextY, openGateSet)) {
        this.x = nextX;
        this.y = nextY;
      }
    }

    collidesWithSolid(cx, cy, openGateSet) {
      const r = this.radius;
      const minG = this.grid.pixelToGrid(cx - r, cy - r);
      const maxG = this.grid.pixelToGrid(cx + r, cy + r);

      for (let gy = minG.gy; gy <= maxG.gy; gy++) {
        for (let gx = minG.gx; gx <= maxG.gx; gx++) {
          if (this.grid.isTileSolid(gx, gy, openGateSet)) {
            const tileLeft = this.grid.offsetX + (gx - 1) * this.tileSizeSafe();
            const tileTop = this.grid.offsetY + (gy - 1) * this.tileSizeSafe();
            const ts = this.grid.tileSize;
            const nearestX = Math.max(tileLeft, Math.min(cx, tileLeft + ts));
            const nearestY = Math.max(tileTop, Math.min(cy, tileTop + ts));
            const distSq = (cx - nearestX) ** 2 + (cy - nearestY) ** 2;
            if (distSq < r * r) {
              return true;
            }
          }
        }
      }
      return false;
    }

    tileSizeSafe() {
      return this.grid.tileSize;
    }
  }

  // ============================================================================
  // 7. HAZARD MANAGER
  // ============================================================================

  class HazardManager {
    constructor(level, grid) {
      this.grid = grid;
      this.elapsed = 0;
      this.hazards = level.hazards.map((h) => this.initHazard(h));
    }

    initHazard(def) {
      if (def.type === 'patrol' || def.type === 'vortex') {
        const start = this.grid.gridToPixelCenter(def.waypoints[0].x, def.waypoints[0].y);
        return {
          ...def,
          px: start.px,
          py: start.py,
          wpIndex: 0,
          wpDir: 1,
          angle: 0,
          pixelRadius: (def.radius || 0.34) * this.grid.tileSize,
        };
      }
      if (def.type === 'rotator') {
        return {
          ...def,
          cxPx: this.grid.offsetX + (def.cx - 0.5) * this.grid.tileSize,
          cyPx: this.grid.offsetY + (def.cy - 0.5) * this.grid.tileSize,
          lengthPx: def.length * this.grid.tileSize,
          angle: def.initialAngle || 0,
        };
      }
      if (def.type === 'trap') {
        const c = this.grid.gridToPixelCenter(def.x, def.y);
        return {
          ...def,
          px: c.px,
          py: c.py,
          state: 'safe', // 'safe' | 'warn' | 'active'
          stateRatio: 0,
        };
      }
      return { ...def };
    }

    update(dt) {
      this.elapsed += dt;
      for (const h of this.hazards) {
        if (h.type === 'patrol' || h.type === 'vortex') {
          h.angle += dt * (h.type === 'vortex' ? 6.5 : 3.2);
          const pts = h.waypoints;
          const nextIdx = h.wpIndex + h.wpDir;
          const targetWp = pts[nextIdx] || pts[0];
          const target = this.grid.gridToPixelCenter(targetWp.x, targetWp.y);
          const dx = target.px - h.px;
          const dy = target.py - h.py;
          const dist = Math.hypot(dx, dy);
          const step = h.speed * this.grid.tileSize * dt;

          if (dist <= step) {
            h.px = target.px;
            h.py = target.py;
            if (pts.length === 2) {
              h.wpIndex = nextIdx;
              h.wpDir *= -1;
            } else {
              h.wpIndex = (h.wpIndex + 1) % pts.length;
              h.wpDir = 1;
            }
          } else {
            h.px += (dx / dist) * step;
            h.py += (dy / dist) * step;
          }
        } else if (h.type === 'rotator') {
          h.angle += h.omega * dt;
        } else if (h.type === 'trap') {
          const total = h.safeDur + h.warnDur + h.activeDur;
          const t = (this.elapsed + (h.phaseOffset || 0)) % total;
          if (t < h.safeDur) {
            h.state = 'safe';
            h.stateRatio = t / h.safeDur;
          } else if (t < h.safeDur + h.warnDur) {
            h.state = 'warn';
            h.stateRatio = (t - h.safeDur) / h.warnDur;
          } else {
            h.state = 'active';
            h.stateRatio = (t - h.safeDur - h.warnDur) / h.activeDur;
          }
        }
      }
    }

    checkPlayerCollision(player) {
      for (const h of this.hazards) {
        if (h.type === 'patrol' || h.type === 'vortex') {
          const d = Math.hypot(player.x - h.px, player.y - h.py);
          if (d < player.radius + h.pixelRadius * 0.85) {
            return h;
          }
        } else if (h.type === 'trap' && h.state === 'active') {
          const half = this.grid.tileSize * 0.36;
          const nearestX = Math.max(h.px - half, Math.min(player.x, h.px + half));
          const nearestY = Math.max(h.py - half, Math.min(player.y, h.py + half));
          const distSq = (player.x - nearestX) ** 2 + (player.y - nearestY) ** 2;
          if (distSq < (player.radius * 0.85) ** 2) {
            return h;
          }
        } else if (h.type === 'rotator') {
          const arms = h.arms || 2;
          for (let a = 0; a < arms; a++) {
            const ang = h.angle + (a * Math.PI * 2) / arms;
            const ex = h.cxPx + Math.cos(ang) * h.lengthPx;
            const ey = h.cyPx + Math.sin(ang) * h.lengthPx;
            const dist = this.pointToSegmentDist(player.x, player.y, h.cxPx, h.cyPx, ex, ey);
            if (dist < player.radius * 0.85 + 5) {
              return h;
            }
          }
        }
      }
      return null;
    }

    pointToSegmentDist(px, py, x1, y1, x2, y2) {
      const vx = x2 - x1;
      const vy = y2 - y1;
      const lenSq = vx * vx + vy * vy;
      if (lenSq === 0) return Math.hypot(px - x1, py - y1);
      const t = Math.max(0, Math.min(1, ((px - x1) * vx + (py - y1) * vy) / lenSq));
      const projX = x1 + t * vx;
      const projY = y1 + t * vy;
      return Math.hypot(px - projX, py - projY);
    }
  }

