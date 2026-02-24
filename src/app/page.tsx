'use client'

import { useEffect, useRef, useState } from 'react'

// ============================================
// GAME TYPES & INTERFACES
// ============================================

interface Vector2D {
  x: number
  y: number
}

interface Player {
  x: number
  y: number
  vx: number
  vy: number
  width: number
  height: number
  hp: number
  maxHp: number
  isGrounded: boolean
  wasGrounded: boolean
  isWallSliding: boolean
  wallSlideDirection: number
  wallSlideSteps: number
  facingRight: boolean
  isChargingJump: boolean
  jumpChargeLevel: number
  isInvincible: boolean
  invincibleTimer: number
  isSpeedBoost: boolean
  speedBoostTimer: number
  isSliding: boolean
  slideTimer: number
  isStomping: boolean
  attachedSnakeId: number | null
  snakeEscapeProgress: number
  animationFrame: number
  animationTimer: number
  // Air Dash
  canAirDash: boolean
  isAirDashing: boolean
  airDashTimer: number
  airDashDirection: number
  lastDashTime: number
  // Eagle Flight
  isFlying: boolean
  flightTimer: number
  flightY: number
  // Poison
  isPoisoned: boolean
  poisonTimer: number
  // Smooth Movement
  targetVx: number
  walkCycle: number
  armSwing: number
  isMoving: boolean
}

interface AfterImage {
  x: number
  y: number
  alpha: number
  facingRight: boolean
}

interface Enemy {
  id: number
  x: number
  y: number
  vx: number
  vy: number
  width: number
  height: number
  type: 'crocodile' | 'snake' | 'bat' | 'scorpion'
  hp: number
  maxHp: number
  patrolLeft: number
  patrolRight: number
  patrolTop?: number
  patrolBottom?: number
  isAttacking: boolean
  attackCooldown: number
  animationFrame: number
  animationTimer: number
  isStomped: boolean
  stompedTimer: number
  wrapDamageTimer?: number
  // Bat specific
  flyingAngle?: number
  // Scorpion specific
  isCharging?: boolean
  chargeTimer?: number
  poisonCooldown?: number
}

interface Platform {
  x: number
  y: number
  width: number
  height: number
  type: 'ground' | 'platform' | 'wall' | 'hidden' | 'lava' | 'quicksand' | 'ice' | 'spring'
  isHidden?: boolean
}

interface EditorState {
  isActive: boolean
  selectedTool: 'platform' | 'enemy' | 'drink' | 'feather' | 'switch' | 'door' | 'treasure' | 'spawn' | 'delete'
  selectedType: string
  isDragging: boolean
  dragStart: { x: number; y: number }
  currentStage: string
  stageName: string
  testMode: boolean
  gridSize: number
  showGrid: boolean
}

interface StageGimmick {
  id: number
  x: number
  y: number
  width: number
  height: number
  type: 'lava' | 'quicksand' | 'ice' | 'spring' | 'geyser' | 'fallingRock'
  active: boolean
  timer?: number
}

interface Drink {
  id: number
  x: number
  y: number
  type: 'invincible' | 'speed' | 'poison'
  collected: boolean
}

interface EagleFeather {
  id: number
  x: number
  y: number
  collected: boolean
}

interface Switch {
  id: number
  x: number
  y: number
  width: number
  height: number
  isPressed: boolean
  linkedDoorId: number
  requiredSwitches?: number[]
}

interface Door {
  id: number
  x: number
  y: number
  width: number
  height: number
  isOpen: boolean
  requiredSwitches: number[]
  isShortcut: boolean
}

interface CollectionItem {
  id: number
  type: 'goldCoin' | 'ancientScroll' | 'gem' | 'artifact'
  name: string
  description: string
  x: number
  y: number
  collected: boolean
  hint: string
}

interface TreasureChest {
  x: number
  y: number
  width: number
  height: number
  reached: boolean
}

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  color: string
  size: number
}

interface Eagle {
  x: number
  y: number
  targetX: number
  targetY: number
  isDescending: boolean
  isCarrying: boolean
  animationFrame: number
}

interface GameState {
  player: Player
  enemies: Enemy[]
  platforms: Platform[]
  drinks: Drink[]
  eagleFeathers: EagleFeather[]
  switches: Switch[]
  doors: Door[]
  collectionItems: CollectionItem[]
  treasureChest: TreasureChest
  particles: Particle[]
  afterImages: AfterImage[]
  eagle: Eagle | null
  boss: Boss | null
  gimmicks: StageGimmick[]
  secrets: SecretArea[]
  hasEagleCall: boolean
  score: number
  time: number
  gameStatus: 'title' | 'stageSelect' | 'playing' | 'paused' | 'cleared' | 'gameover' | 'bossDefeated' | 'editor'
  cameraX: number
  worldWidth: number
  showCollection: boolean
  currentStage: number
  stages: Stage[]
  achievements: Achievement[]
  saveData: SaveData
  damageTaken: number
  enemiesDefeated: number
  showAchievements: boolean
  editor: EditorState
  timeAttackMode: boolean
  timeAttackBest: number | null
  tutorial: TutorialState
  soundEnabled: boolean
  showLeaderboard: boolean
  leaderboard: LeaderboardEntry[]
}

interface Boss {
  id: number
  x: number
  y: number
  vx: number
  vy: number
  width: number
  height: number
  type: 'golem' | 'phoenix' | 'dragon'
  hp: number
  maxHp: number
  phase: number
  attackPattern: number
  attackTimer: number
  isAttacking: boolean
  animationFrame: number
  animationTimer: number
  invincibleTimer: number
  defeated: boolean
}

interface Stage {
  id: number
  name: string
  theme: 'jungle' | 'desert' | 'volcano'
  unlocked: boolean
  cleared: boolean
  bestTime: number | null
  bestScore: number
}

interface SaveData {
  currentStage: number
  unlockedStages: number[]
  clearedStages: number[]
  collectedItems: string[]
  achievements: string[]
  highScores: { [stageId: number]: number }
  bestTimes: { [stageId: number]: number }
  totalPlayTime: number
}

interface Achievement {
  id: string
  name: string
  description: string
  unlocked: boolean
  icon: string
}

interface TouchState {
  leftPressed: boolean
  rightPressed: boolean
  jumpPressed: boolean
  actionPressed: boolean
  slidePressed: boolean
  dashPressed: boolean
  eagleCallPressed: boolean
  jumpPressStart: number
  lastLeftTap: number
  lastRightTap: number
}

interface TutorialState {
  isActive: boolean
  currentStep: number
  steps: TutorialStep[]
  hasSeenTutorial: boolean
}

interface TutorialStep {
  id: string
  text: string
  highlight?: string
  position: { x: number; y: number }
  trigger: string
}

interface SecretArea {
  id: number
  x: number
  y: number
  width: number
  height: number
  discovered: boolean
  reward: 'coin' | 'gem' | 'artifact' | 'powerup'
}

interface LeaderboardEntry {
  name: string
  score: number
  time: number
  stage: number
  date: string
}

// ============================================
// GAME CONSTANTS
// ============================================

const GRAVITY = 0.6
const PLAYER_SPEED = 4
const PLAYER_SPEED_BOOSTED = 8
const JUMP_FORCE = -12
const CHARGED_JUMP_FORCES = [-12, -15, -18]
const WALL_JUMP_FORCE_X = 8
const WALL_JUMP_FORCE_Y = -10
const WALL_SLIDE_SPEED = 2
const MAX_WALL_STEPS = 3
const SLIDE_DURATION = 500
const SLIDE_SPEED = 12
const AIR_DASH_SPEED = 20
const AIR_DASH_DURATION = 150
const EAGLE_FLIGHT_DURATION = 5000
const EAGLE_FLIGHT_SPEED = 6

const CANVAS_WIDTH = 800
const CANVAS_HEIGHT = 480

const COLORS = {
  sky: '#87CEEB',
  ruins: '#8B7355',
  stone: '#696969',
  moss: '#556B2F',
  player: '#4A90D9',
  playerHat: '#8B4513',
  crocodile: '#2E8B57',
  snake: '#9370DB',
  bat: '#4A4A4A',
  scorpion: '#CD853F',
  treasure: '#FFD700',
  invincibleDrink: '#FFD700',
  speedDrink: '#00BFFF',
  poisonDrink: '#8B008B',
  eagleFeather: '#F5F5DC',
  switchColor: '#8B0000',
  doorColor: '#654321',
  goldCoin: '#FFD700',
  ancientScroll: '#DEB887',
  gem: '#FF69B4',
  artifact: '#4169E1',
  minimap: 'rgba(0, 0, 0, 0.5)',
}

// ============================================
// COLLECTION ITEMS DATA
// ============================================

const COLLECTION_DATA = {
  goldCoin: {
    name: 'Ancient Gold Coin',
    description: 'A gold coin from the lost civilization. The markings suggest it was used in ancient rituals.',
    hint: 'Hidden near the waterfall ruins...',
  },
  ancientScroll: {
    name: 'Forgotten Scroll',
    description: 'Contains secrets of the ancient temple. Deciphering may reveal hidden passages.',
    hint: 'High atop the ancient tower...',
  },
  gem: {
    name: 'Mystic Gem',
    description: 'A precious gem that glows with inner light. Said to grant visions of the past.',
    hint: 'Behind the sealed door...',
  },
  artifact: {
    name: 'Sacred Artifact',
    description: 'A mysterious artifact of unknown purpose. The elders spoke of its great power.',
    hint: 'In the depths of the scorpion den...',
  },
}

// ============================================
// TUTORIAL STEPS
// ============================================

const TUTORIAL_STEPS: TutorialStep[] = [
  { id: 'move', text: 'Use ← → Arrow Keys to Move', position: { x: 150, y: 50 }, trigger: 'start' },
  { id: 'jump', text: 'Press ↑ or SPACE to Jump!\nHold for Charged Jump!', position: { x: 300, y: 80 }, trigger: 'move' },
  { id: 'wall', text: 'Jump at walls to Wall Run!\nYou can take 3 steps max!', position: { x: 500, y: 150 }, trigger: 'jump' },
  { id: 'stomp', text: 'Press ↓ in air to Stomp Attack!\nDefeat enemies from above!', position: { x: 700, y: 200 }, trigger: 'wall' },
  { id: 'drink', text: 'Collect Drinks for Power!\n🟡 Invincible 🔵 Speed 🟣 Poison!', position: { x: 900, y: 150 }, trigger: 'stomp' },
  { id: 'goal', text: 'Reach the Treasure Chest!\nGood luck, Explorer!', position: { x: 1500, y: 100 }, trigger: 'drink' },
]

// ============================================
// SOUND SYSTEM
// ============================================

class SoundManager {
  private audioContext: AudioContext | null = null
  private enabled: boolean = true
  private volume: number = 0.3

  init() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
    }
  }

  play(type: 'jump' | 'land' | 'stomp' | 'hit' | 'collect' | 'powerup' | 'clear' | 'gameover') {
    if (!this.enabled || !this.audioContext) return

    const ctx = this.audioContext
    const oscillator = ctx.createOscillator()
    const gainNode = ctx.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(ctx.destination)

    const now = ctx.currentTime
    gainNode.gain.setValueAtTime(this.volume, now)

    switch (type) {
      case 'jump':
        oscillator.type = 'sine'
        oscillator.frequency.setValueAtTime(300, now)
        oscillator.frequency.exponentialRampToValueAtTime(600, now + 0.1)
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1)
        oscillator.start(now)
        oscillator.stop(now + 0.1)
        break

      case 'land':
        oscillator.type = 'square'
        oscillator.frequency.setValueAtTime(100, now)
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.05)
        oscillator.start(now)
        oscillator.stop(now + 0.05)
        break

      case 'stomp':
        oscillator.type = 'sawtooth'
        oscillator.frequency.setValueAtTime(200, now)
        oscillator.frequency.exponentialRampToValueAtTime(50, now + 0.15)
        gainNode.gain.setValueAtTime(this.volume * 1.5, now)
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.15)
        oscillator.start(now)
        oscillator.stop(now + 0.15)
        break

      case 'hit':
        oscillator.type = 'square'
        oscillator.frequency.setValueAtTime(150, now)
        oscillator.frequency.exponentialRampToValueAtTime(50, now + 0.2)
        gainNode.gain.setValueAtTime(this.volume * 2, now)
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.2)
        oscillator.start(now)
        oscillator.stop(now + 0.2)
        break

      case 'collect':
        oscillator.type = 'sine'
        oscillator.frequency.setValueAtTime(523, now)
        oscillator.frequency.setValueAtTime(659, now + 0.1)
        oscillator.frequency.setValueAtTime(784, now + 0.2)
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3)
        oscillator.start(now)
        oscillator.stop(now + 0.3)
        break

      case 'powerup':
        oscillator.type = 'sine'
        for (let i = 0; i < 5; i++) {
          oscillator.frequency.setValueAtTime(400 + i * 100, now + i * 0.08)
        }
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.4)
        oscillator.start(now)
        oscillator.stop(now + 0.4)
        break

      case 'clear':
        oscillator.type = 'sine'
        const clearNotes = [523, 659, 784, 1047]
        clearNotes.forEach((freq, i) => {
          oscillator.frequency.setValueAtTime(freq, now + i * 0.15)
        })
        gainNode.gain.setValueAtTime(this.volume * 1.5, now)
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.6)
        oscillator.start(now)
        oscillator.stop(now + 0.6)
        break

      case 'gameover':
        oscillator.type = 'sawtooth'
        oscillator.frequency.setValueAtTime(400, now)
        oscillator.frequency.exponentialRampToValueAtTime(100, now + 0.5)
        gainNode.gain.setValueAtTime(this.volume * 2, now)
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.5)
        oscillator.start(now)
        oscillator.stop(now + 0.5)
        break
    }
  }

  toggle() {
    this.enabled = !this.enabled
    return this.enabled
  }

  setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol))
  }
}

const soundManager = new SoundManager()

// ============================================
// STAGES DATA
// ============================================

const STAGES_DATA: Stage[] = [
  { id: 1, name: 'Jungle Ruins', theme: 'jungle', unlocked: true, cleared: false, bestTime: null, bestScore: 0 },
  { id: 2, name: 'Desert Temple', theme: 'desert', unlocked: false, cleared: false, bestTime: null, bestScore: 0 },
  { id: 3, name: 'Volcano Sanctuary', theme: 'volcano', unlocked: false, cleared: false, bestTime: null, bestScore: 0 },
]

// ============================================
// ACHIEVEMENTS DATA
// ============================================

const ACHIEVEMENTS_DATA: Achievement[] = [
  { id: 'first_jump', name: 'First Step', description: 'Jump for the first time', unlocked: false, icon: '🦘' },
  { id: 'monster_hunter', name: 'Monster Hunter', description: 'Defeat 10 enemies', unlocked: false, icon: '⚔️' },
  { id: 'boss_slayer', name: 'Boss Slayer', description: 'Defeat a boss', unlocked: false, icon: '🏆' },
  { id: 'collector', name: 'Master Collector', description: 'Collect all items', unlocked: false, icon: '💎' },
  { id: 'untouchable', name: 'Untouchable', description: 'Clear a stage without damage', unlocked: false, icon: '🛡️' },
  { id: 'speedrunner', name: 'Speedrunner', description: 'Clear a stage in under 2 minutes', unlocked: false, icon: '⚡' },
]

// ============================================
// SAVE/LOAD FUNCTIONS
// ============================================

const SAVE_KEY = 'explorers_quest_save'

const createDefaultSaveData = (): SaveData => ({
  currentStage: 1,
  unlockedStages: [1],
  clearedStages: [],
  collectedItems: [],
  achievements: [],
  highScores: {},
  bestTimes: {},
  totalPlayTime: 0,
})

const saveGame = (state: GameState): void => {
  try {
    const saveData: SaveData = {
      currentStage: state.currentStage,
      unlockedStages: state.stages.filter(s => s.unlocked).map(s => s.id),
      clearedStages: state.stages.filter(s => s.cleared).map(s => s.id),
      collectedItems: state.collectionItems.filter(i => i.collected).map(i => `${i.type}_${i.id}`),
      achievements: state.achievements.filter(a => a.unlocked).map(a => a.id),
      highScores: Object.fromEntries(state.stages.map(s => [s.id, s.bestScore])),
      bestTimes: Object.fromEntries(state.stages.filter(s => s.bestTime).map(s => [s.id, s.bestTime!])),
      totalPlayTime: state.saveData.totalPlayTime + state.time,
    }
    localStorage.setItem(SAVE_KEY, JSON.stringify(saveData))
  } catch (e) {
    console.error('Failed to save game:', e)
  }
}

const loadGame = (): SaveData => {
  try {
    const saved = localStorage.getItem(SAVE_KEY)
    if (saved) {
      return JSON.parse(saved)
    }
  } catch (e) {
    console.error('Failed to load game:', e)
  }
  return createDefaultSaveData()
}

// ============================================
// BOSS CREATION
// ============================================

const createBoss = (stageId: number): Boss => {
  const bossTypes: { [key: number]: 'golem' | 'phoenix' | 'dragon' } = {
    1: 'golem',
    2: 'phoenix',
    3: 'dragon',
  }
  return {
    id: 100,
    x: 3600,
    y: 300,
    vx: 0,
    vy: 0,
    width: 100,
    height: 120,
    type: bossTypes[stageId] || 'golem',
    hp: 20,
    maxHp: 20,
    phase: 1,
    attackPattern: 0,
    attackTimer: 0,
    isAttacking: false,
    animationFrame: 0,
    animationTimer: 0,
    invincibleTimer: 0,
    defeated: false,
  }
}

// ============================================
// GAME INITIALIZATION
// ============================================

const createInitialPlayer = (): Player => ({
  x: 100,
  y: 300,
  vx: 0,
  vy: 0,
  width: 32,
  height: 48,
  hp: 5,
  maxHp: 5,
  isGrounded: false,
  wasGrounded: false,
  isWallSliding: false,
  wallSlideDirection: 0,
  wallSlideSteps: 0,
  facingRight: true,
  isChargingJump: false,
  jumpChargeLevel: 0,
  isInvincible: false,
  invincibleTimer: 0,
  isSpeedBoost: false,
  speedBoostTimer: 0,
  isSliding: false,
  slideTimer: 0,
  isStomping: false,
  attachedSnakeId: null,
  snakeEscapeProgress: 0,
  animationFrame: 0,
  animationTimer: 0,
  canAirDash: true,
  isAirDashing: false,
  airDashTimer: 0,
  airDashDirection: 0,
  lastDashTime: 0,
  isFlying: false,
  flightTimer: 0,
  flightY: 0,
  isPoisoned: false,
  poisonTimer: 0,
  // Smooth Movement
  targetVx: 0,
  walkCycle: 0,
  armSwing: 0,
  isMoving: false,
})

const createPlatforms = (): Platform[] => [
  // Ground
  { x: 0, y: 420, width: 4000, height: 60, type: 'ground' },
  // Original Platforms
  { x: 200, y: 340, width: 150, height: 20, type: 'platform' },
  { x: 400, y: 280, width: 120, height: 20, type: 'platform' },
  { x: 580, y: 220, width: 100, height: 20, type: 'platform' },
  { x: 750, y: 300, width: 150, height: 20, type: 'platform' },
  { x: 950, y: 240, width: 120, height: 20, type: 'platform' },
  { x: 1100, y: 180, width: 100, height: 20, type: 'platform' },
  { x: 1300, y: 300, width: 200, height: 20, type: 'platform' },
  { x: 1550, y: 220, width: 150, height: 20, type: 'platform' },
  { x: 1750, y: 150, width: 120, height: 20, type: 'platform' },
  { x: 1950, y: 250, width: 100, height: 20, type: 'platform' },
  // Extended Platforms - New Section
  { x: 2200, y: 350, width: 180, height: 20, type: 'platform' },
  { x: 2450, y: 280, width: 150, height: 20, type: 'platform' },
  { x: 2650, y: 200, width: 120, height: 20, type: 'platform' },
  { x: 2850, y: 150, width: 100, height: 20, type: 'platform' },
  { x: 3000, y: 250, width: 150, height: 20, type: 'platform' },
  { x: 3200, y: 320, width: 200, height: 20, type: 'platform' },
  { x: 3450, y: 180, width: 120, height: 20, type: 'platform' },
  // Hidden area platforms (behind walls)
  { x: 600, y: 150, width: 80, height: 20, type: 'hidden', isHidden: true },
  { x: 1800, y: 80, width: 100, height: 20, type: 'hidden', isHidden: true },
  { x: 2900, y: 80, width: 80, height: 20, type: 'hidden', isHidden: true },
  // High platforms for eagle landing
  { x: 1500, y: 50, width: 200, height: 20, type: 'platform' },
  { x: 2700, y: 50, width: 150, height: 20, type: 'platform' },
  // Walls for wall jumping
  { x: 350, y: 280, width: 20, height: 140, type: 'wall' },
  { x: 700, y: 220, width: 20, height: 200, type: 'wall' },
  { x: 1250, y: 180, width: 20, height: 240, type: 'wall' },
  { x: 1700, y: 150, width: 20, height: 270, type: 'wall' },
  { x: 2150, y: 200, width: 20, height: 220, type: 'wall' },
  { x: 2550, y: 150, width: 20, height: 270, type: 'wall' },
  { x: 3100, y: 100, width: 20, height: 320, type: 'wall' },
  { x: 3500, y: 180, width: 20, height: 240, type: 'wall' },
]

const createEnemies = (): Enemy[] => [
  // Original enemies
  {
    id: 1,
    x: 500,
    y: 390,
    vx: 1,
    vy: 0,
    width: 50,
    height: 30,
    type: 'crocodile',
    hp: 2,
    maxHp: 2,
    patrolLeft: 400,
    patrolRight: 600,
    isAttacking: false,
    attackCooldown: 0,
    animationFrame: 0,
    animationTimer: 0,
    isStomped: false,
    stompedTimer: 0,
  },
  {
    id: 2,
    x: 850,
    y: 270,
    vx: -1,
    vy: 0,
    width: 50,
    height: 30,
    type: 'crocodile',
    hp: 2,
    maxHp: 2,
    patrolLeft: 750,
    patrolRight: 900,
    isAttacking: false,
    attackCooldown: 0,
    animationFrame: 0,
    animationTimer: 0,
    isStomped: false,
    stompedTimer: 0,
  },
  {
    id: 3,
    x: 450,
    y: 260,
    vx: 0.5,
    vy: 0,
    width: 30,
    height: 20,
    type: 'snake',
    hp: 1,
    maxHp: 1,
    patrolLeft: 400,
    patrolRight: 520,
    isAttacking: false,
    attackCooldown: 0,
    animationFrame: 0,
    animationTimer: 0,
    isStomped: false,
    stompedTimer: 0,
    wrapDamageTimer: 0,
  },
  {
    id: 4,
    x: 1150,
    y: 160,
    vx: -0.5,
    vy: 0,
    width: 30,
    height: 20,
    type: 'snake',
    hp: 1,
    maxHp: 1,
    patrolLeft: 1100,
    patrolRight: 1200,
    isAttacking: false,
    attackCooldown: 0,
    animationFrame: 0,
    animationTimer: 0,
    isStomped: false,
    stompedTimer: 0,
    wrapDamageTimer: 0,
  },
  {
    id: 5,
    x: 1400,
    y: 270,
    vx: 1,
    vy: 0,
    width: 50,
    height: 30,
    type: 'crocodile',
    hp: 2,
    maxHp: 2,
    patrolLeft: 1300,
    patrolRight: 1500,
    isAttacking: false,
    attackCooldown: 0,
    animationFrame: 0,
    animationTimer: 0,
    isStomped: false,
    stompedTimer: 0,
  },
  // Bats - flying enemies
  {
    id: 6,
    x: 600,
    y: 100,
    vx: 1,
    vy: 0,
    width: 30,
    height: 20,
    type: 'bat',
    hp: 1,
    maxHp: 1,
    patrolLeft: 500,
    patrolRight: 700,
    patrolTop: 50,
    patrolBottom: 200,
    isAttacking: false,
    attackCooldown: 0,
    animationFrame: 0,
    animationTimer: 0,
    isStomped: false,
    stompedTimer: 0,
    flyingAngle: 0,
  },
  {
    id: 7,
    x: 1800,
    y: 80,
    vx: -1.5,
    vy: 0,
    width: 30,
    height: 20,
    type: 'bat',
    hp: 1,
    maxHp: 1,
    patrolLeft: 1700,
    patrolRight: 1900,
    patrolTop: 30,
    patrolBottom: 150,
    isAttacking: false,
    attackCooldown: 0,
    animationFrame: 0,
    animationTimer: 0,
    isStomped: false,
    stompedTimer: 0,
    flyingAngle: Math.PI,
  },
  {
    id: 8,
    x: 2600,
    y: 100,
    vx: 1,
    vy: 0,
    width: 30,
    height: 20,
    type: 'bat',
    hp: 1,
    maxHp: 1,
    patrolLeft: 2500,
    patrolRight: 2800,
    patrolTop: 50,
    patrolBottom: 200,
    isAttacking: false,
    attackCooldown: 0,
    animationFrame: 0,
    animationTimer: 0,
    isStomped: false,
    stompedTimer: 0,
    flyingAngle: Math.PI / 2,
  },
  // Scorpions - fast ground enemies with poison
  {
    id: 9,
    x: 2300,
    y: 390,
    vx: 2,
    vy: 0,
    width: 40,
    height: 25,
    type: 'scorpion',
    hp: 2,
    maxHp: 2,
    patrolLeft: 2200,
    patrolRight: 2400,
    isAttacking: false,
    attackCooldown: 0,
    animationFrame: 0,
    animationTimer: 0,
    isStomped: false,
    stompedTimer: 0,
    isCharging: false,
    chargeTimer: 0,
    poisonCooldown: 0,
  },
  {
    id: 10,
    x: 3100,
    y: 290,
    vx: -2,
    vy: 0,
    width: 40,
    height: 25,
    type: 'scorpion',
    hp: 2,
    maxHp: 2,
    patrolLeft: 3000,
    patrolRight: 3200,
    isAttacking: false,
    attackCooldown: 0,
    animationFrame: 0,
    animationTimer: 0,
    isStomped: false,
    stompedTimer: 0,
    isCharging: false,
    chargeTimer: 0,
    poisonCooldown: 0,
  },
  {
    id: 11,
    x: 3400,
    y: 390,
    vx: 2.5,
    vy: 0,
    width: 40,
    height: 25,
    type: 'scorpion',
    hp: 2,
    maxHp: 2,
    patrolLeft: 3300,
    patrolRight: 3600,
    isAttacking: false,
    attackCooldown: 0,
    animationFrame: 0,
    animationTimer: 0,
    isStomped: false,
    stompedTimer: 0,
    isCharging: false,
    chargeTimer: 0,
    poisonCooldown: 0,
  },
]

const createDrinks = (): Drink[] => [
  { id: 1, x: 250, y: 310, type: 'speed', collected: false },
  { id: 2, x: 630, y: 190, type: 'invincible', collected: false },
  { id: 3, x: 1000, y: 210, type: 'poison', collected: false },
  { id: 4, x: 1350, y: 270, type: 'speed', collected: false },
  { id: 5, x: 1600, y: 190, type: 'invincible', collected: false },
  { id: 6, x: 2350, y: 310, type: 'speed', collected: false },
  { id: 7, x: 2700, y: 160, type: 'invincible', collected: false },
  { id: 8, x: 3050, y: 210, type: 'speed', collected: false },
]

const createEagleFeathers = (): EagleFeather[] => [
  { id: 1, x: 300, y: 310, collected: false },
  { id: 2, x: 900, y: 150, collected: false },
  { id: 3, x: 1500, y: 170, collected: false },
  { id: 4, x: 2000, y: 220, collected: false },
  { id: 5, x: 2500, y: 250, collected: false },
  { id: 6, x: 3000, y: 130, collected: false },
  { id: 7, x: 3400, y: 150, collected: false },
]

const createSwitches = (): Switch[] => [
  { id: 1, x: 550, y: 400, width: 40, height: 15, isPressed: false, linkedDoorId: 1 },
  { id: 2, x: 1200, y: 160, width: 40, height: 15, isPressed: false, linkedDoorId: 2 },
  { id: 3, x: 1900, y: 230, width: 40, height: 15, isPressed: false, linkedDoorId: 3 },
  { id: 4, x: 2400, y: 330, width: 40, height: 15, isPressed: false, linkedDoorId: 3 },
  { id: 5, x: 2950, y: 130, width: 40, height: 15, isPressed: false, linkedDoorId: 4 },
]

const createDoors = (): Door[] => [
  { id: 1, x: 580, y: 360, width: 20, height: 60, isOpen: false, requiredSwitches: [1], isShortcut: false },
  { id: 2, x: 1100, y: 120, width: 20, height: 60, isOpen: false, requiredSwitches: [2], isShortcut: true },
  { id: 3, x: 2000, y: 390, width: 30, height: 30, isOpen: false, requiredSwitches: [3, 4], isShortcut: false },
  { id: 4, x: 2850, y: 90, width: 20, height: 60, isOpen: false, requiredSwitches: [5], isShortcut: true },
]

const createCollectionItems = (): CollectionItem[] => [
  { id: 1, type: 'goldCoin', name: COLLECTION_DATA.goldCoin.name, description: COLLECTION_DATA.goldCoin.description, x: 650, y: 120, collected: false, hint: COLLECTION_DATA.goldCoin.hint },
  { id: 2, type: 'ancientScroll', name: COLLECTION_DATA.ancientScroll.name, description: COLLECTION_DATA.ancientScroll.description, x: 1800, y: 50, collected: false, hint: COLLECTION_DATA.ancientScroll.hint },
  { id: 3, type: 'gem', name: COLLECTION_DATA.gem.name, description: COLLECTION_DATA.gem.description, x: 2020, y: 350, collected: false, hint: COLLECTION_DATA.gem.hint },
  { id: 4, type: 'artifact', name: COLLECTION_DATA.artifact.name, description: COLLECTION_DATA.artifact.description, x: 3450, y: 150, collected: false, hint: COLLECTION_DATA.artifact.hint },
]

const createTreasureChest = (): TreasureChest => ({
  x: 3600,
  y: 380,
  width: 48,
  height: 40,
  reached: false,
})

const createInitialState = (stageId: number = 1, saveData: SaveData = createDefaultSaveData()): GameState => {
  const stages = STAGES_DATA.map(s => ({
    ...s,
    unlocked: saveData.unlockedStages.includes(s.id),
    cleared: saveData.clearedStages.includes(s.id),
    bestScore: saveData.highScores[s.id] || 0,
    bestTime: saveData.bestTimes[s.id] || null,
  }))
  
  const achievements = ACHIEVEMENTS_DATA.map(a => ({
    ...a,
    unlocked: saveData.achievements.includes(a.id),
  }))

  return {
    player: createInitialPlayer(),
    enemies: createEnemies(),
    platforms: createPlatforms(),
    drinks: createDrinks(),
    eagleFeathers: createEagleFeathers(),
    switches: createSwitches(),
    doors: createDoors(),
    collectionItems: createCollectionItems(),
    treasureChest: createTreasureChest(),
    particles: [],
    afterImages: [],
    eagle: null,
    boss: null,
    gimmicks: createGimmicks(),
    hasEagleCall: false,
    score: 0,
    time: 0,
    gameStatus: 'title',
    cameraX: 0,
    worldWidth: 3800,
    showCollection: false,
    currentStage: stageId,
    stages,
    achievements,
    saveData,
    damageTaken: 0,
    enemiesDefeated: 0,
    showAchievements: false,
    editor: {
      isActive: false,
      selectedTool: 'platform',
      selectedType: 'platform',
      isDragging: false,
      dragStart: { x: 0, y: 0 },
      currentStage: 'custom_1',
      stageName: 'My Custom Stage',
      testMode: false,
      gridSize: 20,
      showGrid: true,
    },
    timeAttackMode: false,
    timeAttackBest: null,
    secrets: createSecrets(),
    tutorial: {
      isActive: !saveData.achievements.includes('first_jump'),
      currentStep: 0,
      steps: TUTORIAL_STEPS,
      hasSeenTutorial: saveData.achievements.includes('first_jump'),
    },
    soundEnabled: true,
    showLeaderboard: false,
    leaderboard: loadLeaderboard(),
  }
}

// ============================================
// GIMMICKS CREATION
// ============================================

const createGimmicks = (): StageGimmick[] => [
  // Lava pools (volcano theme)
  { id: 1, x: 2800, y: 400, width: 100, height: 20, type: 'lava', active: true },
  { id: 2, x: 3200, y: 400, width: 80, height: 20, type: 'lava', active: true },
  // Quicksand (desert theme)
  { id: 3, x: 1500, y: 415, width: 120, height: 30, type: 'quicksand', active: true },
  // Springs (jump pads)
  { id: 4, x: 600, y: 410, width: 40, height: 10, type: 'spring', active: true },
  { id: 5, x: 2000, y: 410, width: 40, height: 10, type: 'spring', active: true },
  // Geysers (updraft)
  { id: 6, x: 2700, y: 380, width: 30, height: 40, type: 'geyser', active: true, timer: 0 },
]

// ============================================
// SECRETS CREATION
// ============================================

const createSecrets = (): SecretArea[] => [
  // Hidden behind waterfall (fake wall)
  { id: 1, x: 620, y: 120, width: 60, height: 60, discovered: false, reward: 'gem' },
  // Hidden in ceiling
  { id: 2, x: 1200, y: 100, width: 50, height: 50, discovered: false, reward: 'artifact' },
  // Hidden behind wall
  { id: 3, x: 1720, y: 80, width: 60, height: 60, discovered: false, reward: 'powerup' },
  // Secret underground passage
  { id: 4, x: 2500, y: 380, width: 80, height: 40, discovered: false, reward: 'coin' },
  // Hidden in vines
  { id: 5, x: 2920, y: 60, width: 60, height: 50, discovered: false, reward: 'artifact' },
]

// ============================================
// LEADERBOARD FUNCTIONS
// ============================================

const LEADERBOARD_KEY = 'explorers_quest_leaderboard'

const loadLeaderboard = (): LeaderboardEntry[] => {
  try {
    const saved = localStorage.getItem(LEADERBOARD_KEY)
    if (saved) {
      return JSON.parse(saved)
    }
  } catch (e) {
    console.error('Failed to load leaderboard:', e)
  }
  return []
}

const saveToLeaderboard = (entry: LeaderboardEntry, leaderboard: LeaderboardEntry[]): LeaderboardEntry[] => {
  const newBoard = [...leaderboard, entry]
    .sort((a, b) => b.score - a.score || a.time - b.time)
    .slice(0, 10) // Top 10
  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(newBoard))
  } catch (e) {
    console.error('Failed to save leaderboard:', e)
  }
  return newBoard
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

const checkCollision = (
  ax: number, ay: number, aw: number, ah: number,
  bx: number, by: number, bw: number, bh: number
): boolean => {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by
}

const addParticles = (particles: Particle[], x: number, y: number, color: string, count: number = 5): Particle[] => {
  const newParticles: Particle[] = []
  for (let i = 0; i < count; i++) {
    newParticles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 6,
      vy: (Math.random() - 0.5) * 6 - 2,
      life: 30 + Math.random() * 20,
      maxLife: 50,
      color,
      size: 3 + Math.random() * 4,
    })
  }
  return [...particles, ...newParticles]
}

// ============================================
// MAIN GAME COMPONENT
// ============================================

export default function ExplorersQuest() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const gameStateRef = useRef<GameState>(createInitialState())
  const touchStateRef = useRef<TouchState>({
    leftPressed: false,
    rightPressed: false,
    jumpPressed: false,
    actionPressed: false,
    slidePressed: false,
    dashPressed: false,
    eagleCallPressed: false,
    jumpPressStart: 0,
    lastLeftTap: 0,
    lastRightTap: 0,
  })
  const keysRef = useRef<Set<string>>(new Set())
  const animationFrameRef = useRef<number>(0)
  const lastTimeRef = useRef<number>(0)
  
  const [, forceUpdate] = useState({})

  // ============================================
  // PHYSICS & MOVEMENT
  // ============================================

  const updatePlayer = (state: GameState, deltaTime: number, touch: TouchState, keys: Set<string>): void => {
    const player = state.player

    // Timers
    if (player.isInvincible) {
      player.invincibleTimer -= deltaTime
      if (player.invincibleTimer <= 0) {
        player.isInvincible = false
      }
    }

    if (player.isSpeedBoost) {
      player.speedBoostTimer -= deltaTime
      if (player.speedBoostTimer <= 0) {
        player.isSpeedBoost = false
      }
    }

    if (player.isSliding) {
      player.slideTimer -= deltaTime
      if (player.slideTimer <= 0) {
        player.isSliding = false
      }
    }

    if (player.isPoisoned) {
      player.poisonTimer -= deltaTime
      if (player.poisonTimer <= 0) {
        player.isPoisoned = false
      }
    }

    // Eagle flight
    if (player.isFlying) {
      player.flightTimer -= deltaTime
      if (player.flightTimer <= 0 || player.y < 20) {
        player.isFlying = false
        state.eagle = null
      } else {
        // Free flight control
        const flySpeed = EAGLE_FLIGHT_SPEED
        if (keys.has('ArrowLeft') || keys.has('a') || keys.has('A') || touch.leftPressed) {
          player.x -= flySpeed
          player.facingRight = false
        }
        if (keys.has('ArrowRight') || keys.has('d') || keys.has('D') || touch.rightPressed) {
          player.x += flySpeed
          player.facingRight = true
        }
        if (keys.has('ArrowUp') || keys.has('w') || keys.has('W') || touch.jumpPressed) {
          player.y -= flySpeed * 0.8
        }
        if (keys.has('ArrowDown') || keys.has('s') || keys.has('S') || touch.slidePressed) {
          player.y += flySpeed * 0.5
        }
        player.x = Math.max(0, Math.min(player.x, state.worldWidth - player.width))
        player.y = Math.max(20, Math.min(player.y, CANVAS_HEIGHT - 100))
        return
      }
    }

    // Air dash
    if (player.isAirDashing) {
      player.airDashTimer -= deltaTime
      if (player.airDashTimer <= 0) {
        player.isAirDashing = false
        player.vx = player.airDashDirection * 5
      } else {
        player.vx = player.airDashDirection * AIR_DASH_SPEED
        player.vy = 0
        // Add afterimage
        state.afterImages.push({
          x: player.x,
          y: player.y,
          alpha: 0.7,
          facingRight: player.facingRight,
        })
      }
    }

    // Snake attached - need to escape
    if (player.attachedSnakeId !== null) {
      if (keys.has('ArrowLeft') || keys.has('ArrowRight') || touch.leftPressed || touch.rightPressed) {
        player.snakeEscapeProgress += deltaTime * 0.003
      }
      if (player.snakeEscapeProgress >= 1) {
        const snakeIndex = state.enemies.findIndex(e => e.id === player.attachedSnakeId)
        if (snakeIndex >= 0) {
          state.enemies[snakeIndex].hp = 0
        }
        state.particles = addParticles(state.particles, player.x, player.y, '#9370DB', 10)
        player.attachedSnakeId = null
        player.snakeEscapeProgress = 0
      }
      const snake = state.enemies.find(e => e.id === player.attachedSnakeId)
      if (snake) {
        snake.wrapDamageTimer = (snake.wrapDamageTimer || 0) + deltaTime
        if (snake.wrapDamageTimer >= 1000) {
          snake.wrapDamageTimer = 0
          if (!player.isInvincible) {
            player.hp -= 1
            state.particles = addParticles(state.particles, player.x + player.width / 2, player.y + player.height / 2, '#FF0000', 3)
          }
        }
      }
      return
    }

    // Horizontal movement with smooth acceleration
    const speed = player.isSpeedBoost ? PLAYER_SPEED_BOOSTED : PLAYER_SPEED
    const acceleration = 0.15  // Smooth acceleration factor
    const deceleration = 0.20 // Smooth deceleration factor
    
    // Calculate target velocity
    let targetVx = 0
    if (keys.has('ArrowLeft') || keys.has('a') || keys.has('A') || touch.leftPressed) {
      targetVx = -speed
      player.facingRight = false
    }
    if (keys.has('ArrowRight') || keys.has('d') || keys.has('D') || touch.rightPressed) {
      targetVx = speed
      player.facingRight = true
    }
    
    // Store target velocity
    player.targetVx = targetVx
    
    // Smooth acceleration/deceleration
    if (targetVx !== 0) {
      // Accelerating
      player.vx += (targetVx - player.vx) * acceleration
      player.isMoving = true
    } else {
      // Decelerating
      player.vx *= (1 - deceleration)
      if (Math.abs(player.vx) < 0.1) {
        player.vx = 0
        player.isMoving = false
      }
    }
    
    // Update walk cycle animation
    if (player.isGrounded && Math.abs(player.vx) > 0.5) {
      // Walking animation - cycle based on speed
      const walkSpeed = Math.abs(player.vx) / speed
      player.walkCycle += deltaTime * 0.015 * walkSpeed
      player.armSwing = Math.sin(player.walkCycle * Math.PI * 2) * 12
      player.animationFrame = player.walkCycle % 4
    } else if (!player.isGrounded) {
      // Jumping/falling - arms up
      player.armSwing = -8
    } else {
      // Standing still - arms relaxed
      player.armSwing *= 0.9
      if (Math.abs(player.armSwing) < 0.5) player.armSwing = 0
    }

    // Air dash activation (Shift key or double tap)
    const now = Date.now()
    const canDash = !player.isGrounded && player.canAirDash && !player.isAirDashing
    
    if (canDash && (keys.has('Shift') || touch.dashPressed)) {
      player.isAirDashing = true
      player.airDashTimer = AIR_DASH_DURATION
      player.airDashDirection = player.facingRight ? 1 : -1
      player.canAirDash = false
      player.lastDashTime = now
      state.particles = addParticles(state.particles, player.x + player.width / 2, player.y + player.height / 2, '#00FFFF', 10)
      touch.dashPressed = false
    }

    // Sliding
    if ((keys.has('s') || keys.has('S') || keys.has('ArrowDown') || touch.slidePressed) && 
        player.isGrounded && !player.isSliding) {
      player.isSliding = true
      player.slideTimer = SLIDE_DURATION
      player.vx = player.facingRight ? SLIDE_SPEED : -SLIDE_SPEED
    }

    // Jump - immediate response + variable height system
    const jumpKey = keys.has(' ') || keys.has('ArrowUp') || keys.has('w') || keys.has('W') || touch.jumpPressed
    
    if (jumpKey) {
      if (player.isGrounded && !player.isChargingJump) {
        // IMMEDIATE JUMP on press - snappy response!
        player.vy = JUMP_FORCE
        player.isChargingJump = true
        player.jumpChargeLevel = 0
        touch.jumpPressStart = Date.now()
        state.particles = addParticles(state.particles, player.x + player.width / 2, player.y + player.height, '#FFFFFF', 5)
        soundManager.play('jump')
      } else if (player.isChargingJump && !player.isGrounded) {
        // Variable height: holding jump extends height (up to max)
        const holdTime = Date.now() - touch.jumpPressStart
        if (holdTime < 300 && player.vy < 0) {
          // Boost upward while holding (up to 300ms)
          player.vy -= 0.3 // Small boost each frame
          player.jumpChargeLevel = Math.floor(holdTime / 100)
        }
      }
    }
    
    // Reset when key released
    if (!jumpKey && player.isChargingJump) {
      player.isChargingJump = false
      player.jumpChargeLevel = 0
    }

    // Landing sound
    if (player.isGrounded && !player.wasGrounded) {
      soundManager.play('land')
    }
    player.wasGrounded = player.isGrounded

    // Wall slide & wall jump
    if (!player.isGrounded && player.isWallSliding && !player.isChargingJump && !player.isAirDashing) {
      player.vy = Math.min(player.vy, WALL_SLIDE_SPEED)
      
      if (player.wallSlideSteps < MAX_WALL_STEPS && (keys.has(' ') || keys.has('ArrowUp') || touch.jumpPressed)) {
        player.vx = -player.wallSlideDirection * WALL_JUMP_FORCE_X
        player.vy = WALL_JUMP_FORCE_Y
        player.isWallSliding = false
        player.wallSlideSteps++
        player.facingRight = player.wallSlideDirection < 0
        state.particles = addParticles(state.particles, player.x + (player.wallSlideDirection > 0 ? player.width : 0), player.y + player.height / 2, '#AAAAAA', 5)
      }
    }

    // Apply gravity (unless air dashing)
    if (!player.isGrounded && !player.isAirDashing) {
      player.vy += GRAVITY
    }

    // Check if stomping
    if (!player.isGrounded && player.vy > 0 && (keys.has('s') || keys.has('S') || keys.has('ArrowDown') || touch.actionPressed)) {
      player.isStomping = true
      player.vy = 15
    } else {
      player.isStomping = false
    }

    // Apply velocity
    player.x += player.vx
    player.y += player.vy

    // Platform collision
    player.isGrounded = false
    player.isWallSliding = false

    for (const platform of state.platforms) {
      // Skip hidden platforms unless revealed
      if (platform.type === 'hidden' && platform.isHidden) continue
      
      if (checkCollision(player.x, player.y, player.width, player.height,
                         platform.x, platform.y, platform.width, platform.height)) {
        const overlapLeft = (player.x + player.width) - platform.x
        const overlapRight = (platform.x + platform.width) - player.x
        const overlapTop = (player.y + player.height) - platform.y
        const overlapBottom = (platform.y + platform.height) - player.y

        const minOverlapX = Math.min(overlapLeft, overlapRight)
        const minOverlapY = Math.min(overlapTop, overlapBottom)

        if (minOverlapY < minOverlapX) {
          if (overlapTop < overlapBottom && player.vy >= 0) {
            player.y = platform.y - player.height
            player.vy = 0
            player.isGrounded = true
            player.wallSlideSteps = 0
            player.canAirDash = true // Recharge air dash on landing
          } else if (overlapBottom < overlapTop && player.vy < 0) {
            player.y = platform.y + platform.height
            player.vy = 0
          }
        } else {
          if (overlapLeft < overlapRight) {
            player.x = platform.x - player.width
            if (platform.type === 'wall' && !player.isGrounded) {
              player.isWallSliding = true
              player.wallSlideDirection = 1
            }
          } else {
            player.x = platform.x + platform.width
            if (platform.type === 'wall' && !player.isGrounded) {
              player.isWallSliding = true
              player.wallSlideDirection = -1
            }
          }
          player.vx = 0
        }
      }
    }

    // Door collision (closed doors block)
    for (const door of state.doors) {
      if (!door.isOpen && checkCollision(player.x, player.y, player.width, player.height,
                                          door.x, door.y, door.width, door.height)) {
        if (player.vx > 0) {
          player.x = door.x - player.width
        } else if (player.vx < 0) {
          player.x = door.x + door.width
        }
        player.vx = 0
      }
    }

    // World bounds
    player.x = Math.max(0, Math.min(player.x, state.worldWidth - player.width))
    
    // Fall off screen
    if (player.y > CANVAS_HEIGHT + 100) {
      player.hp = 0
    }

    // Animation
    player.animationTimer += deltaTime
    if (player.animationTimer > 100) {
      player.animationTimer = 0
      player.animationFrame = (player.animationFrame + 1) % 4
    }

    // Update afterimages
    for (const afterImage of state.afterImages) {
      afterImage.alpha -= 0.05
    }
    state.afterImages = state.afterImages.filter(a => a.alpha > 0)
  }

  const updateEnemies = (state: GameState, deltaTime: number): void => {
    const player = state.player

    for (const enemy of state.enemies) {
      if (enemy.hp <= 0) continue

      // Animation
      enemy.animationTimer += deltaTime
      if (enemy.animationTimer > 200) {
        enemy.animationTimer = 0
        enemy.animationFrame = (enemy.animationFrame + 1) % 2
      }

      // Stomped state
      if (enemy.isStomped) {
        enemy.stompedTimer -= deltaTime
        if (enemy.stompedTimer <= 0) {
          enemy.isStomped = false
        }
        continue
      }

      // Enemy type specific behavior
      if (enemy.type === 'bat') {
        // Bat - flying pattern
        enemy.flyingAngle = (enemy.flyingAngle || 0) + deltaTime * 0.003
        enemy.x += enemy.vx
        enemy.y = (enemy.patrolTop || 100) + Math.sin(enemy.flyingAngle) * 50 + 50
        
        // Horizontal patrol
        if (enemy.x <= enemy.patrolLeft || enemy.x >= enemy.patrolRight) {
          enemy.vx *= -1
        }
      } else if (enemy.type === 'scorpion') {
        // Scorpion - fast ground movement with poison
        enemy.x += enemy.vx
        if (enemy.x <= enemy.patrolLeft || enemy.x >= enemy.patrolRight) {
          enemy.vx *= -1
        }
        
        // Poison cooldown
        if (enemy.poisonCooldown && enemy.poisonCooldown > 0) {
          enemy.poisonCooldown -= deltaTime
        }
      } else {
        // Crocodile and Snake - ground patrol
        enemy.x += enemy.vx
        if (enemy.x <= enemy.patrolLeft || enemy.x >= enemy.patrolRight) {
          enemy.vx *= -1
        }
      }

      // Attack cooldown
      if (enemy.attackCooldown > 0) {
        enemy.attackCooldown -= deltaTime
      }

      // Player collision
      if (checkCollision(player.x, player.y, player.width, player.height,
                         enemy.x, enemy.y, enemy.width, enemy.height)) {
        
        // Stomp attack
        if (player.isStomping || (player.vy > 0 && player.y + player.height - 10 < enemy.y + enemy.height / 2)) {
          enemy.hp -= 1
          enemy.isStomped = true
          enemy.stompedTimer = 500
          player.vy = -10
          state.score += 100
          state.particles = addParticles(state.particles, enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, 
                      enemy.type === 'crocodile' ? COLORS.crocodile : 
                      enemy.type === 'bat' ? COLORS.bat :
                      enemy.type === 'scorpion' ? COLORS.scorpion : COLORS.snake, 10)
          continue
        }

        // Enemy attacks player
        if (!player.isInvincible && enemy.attackCooldown <= 0) {
          if (enemy.type === 'crocodile') {
            player.hp -= 1
            enemy.attackCooldown = 1000
            player.vx = player.x < enemy.x ? -8 : 8
            player.vy = -5
            state.particles = addParticles(state.particles, player.x + player.width / 2, player.y + player.height / 2, '#FF0000', 5)
          } else if (enemy.type === 'snake' && player.attachedSnakeId === null) {
            player.attachedSnakeId = enemy.id
            player.snakeEscapeProgress = 0
            state.particles = addParticles(state.particles, player.x + player.width / 2, player.y + player.height / 2, COLORS.snake, 5)
          } else if (enemy.type === 'bat') {
            player.hp -= 1
            enemy.attackCooldown = 1000
            player.vx = player.x < enemy.x ? -6 : 6
            player.vy = -3
            state.particles = addParticles(state.particles, player.x + player.width / 2, player.y + player.height / 2, '#FF0000', 5)
          } else if (enemy.type === 'scorpion') {
            player.hp -= 1
            player.isPoisoned = true
            player.poisonTimer = 3000
            enemy.attackCooldown = 1500
            enemy.poisonCooldown = 2000
            player.vx = player.x < enemy.x ? -10 : 10
            player.vy = -5
            state.particles = addParticles(state.particles, player.x + player.width / 2, player.y + player.height / 2, '#00FF00', 8)
          }
        }
      }
    }

    // Remove dead enemies
    state.enemies = state.enemies.filter(e => e.hp > 0)
  }

  const updateDrinks = (state: GameState): void => {
    const player = state.player

    for (const drink of state.drinks) {
      if (drink.collected) continue

      if (checkCollision(player.x, player.y, player.width, player.height,
                         drink.x, drink.y, 24, 32)) {
        drink.collected = true
        state.score += 50

        switch (drink.type) {
          case 'invincible':
            player.isInvincible = true
            player.invincibleTimer = 10000
            state.particles = addParticles(state.particles, drink.x + 12, drink.y + 16, COLORS.invincibleDrink, 15)
            break
          case 'speed':
            player.isSpeedBoost = true
            player.speedBoostTimer = 8000
            state.particles = addParticles(state.particles, drink.x + 12, drink.y + 16, COLORS.speedDrink, 15)
            break
          case 'poison':
            if (!player.isInvincible) {
              player.hp -= 1
              state.particles = addParticles(state.particles, drink.x + 12, drink.y + 16, COLORS.poisonDrink, 15)
            }
            break
        }
      }
    }
  }

  const updateEagleFeathers = (state: GameState): void => {
    const player = state.player

    for (const feather of state.eagleFeathers) {
      if (feather.collected) continue

      if (checkCollision(player.x, player.y, player.width, player.height,
                         feather.x, feather.y, 20, 30)) {
        feather.collected = true
        state.hasEagleCall = true
        state.score += 100
        state.particles = addParticles(state.particles, feather.x + 10, feather.y + 15, COLORS.eagleFeather, 10)
      }
    }
  }

  const updateSwitchesAndDoors = (state: GameState): void => {
    const player = state.player

    // Update switches
    for (const sw of state.switches) {
      const wasPressed = sw.isPressed
      sw.isPressed = checkCollision(player.x, player.y, player.width, player.height,
                                     sw.x, sw.y, sw.width, sw.height)
      
      if (sw.isPressed && !wasPressed) {
        state.particles = addParticles(state.particles, sw.x + sw.width / 2, sw.y, '#FFD700', 5)
      }
    }

    // Update doors
    for (const door of state.doors) {
      const allSwitchesPressed = door.requiredSwitches.every(switchId => {
        const sw = state.switches.find(s => s.id === switchId)
        return sw?.isPressed
      })
      
      if (allSwitchesPressed && !door.isOpen) {
        door.isOpen = true
        state.particles = addParticles(state.particles, door.x + door.width / 2, door.y + door.height / 2, '#8B4513', 15)
        state.score += 50
      }
    }
  }

  const updateCollectionItems = (state: GameState): void => {
    const player = state.player

    for (const item of state.collectionItems) {
      if (item.collected) continue

      if (checkCollision(player.x, player.y, player.width, player.height,
                         item.x, item.y, 24, 24)) {
        item.collected = true
        state.score += 200
        
        const color = item.type === 'goldCoin' ? COLORS.goldCoin :
                      item.type === 'ancientScroll' ? COLORS.ancientScroll :
                      item.type === 'gem' ? COLORS.gem : COLORS.artifact
        state.particles = addParticles(state.particles, item.x + 12, item.y + 12, color, 15)
      }
    }
  }

  const updateTreasureChest = (state: GameState): void => {
    const player = state.player
    const chest = state.treasureChest

    if (chest.reached) return

    if (checkCollision(player.x, player.y, player.width, player.height,
                       chest.x, chest.y, chest.width, chest.height)) {
      chest.reached = true
      state.gameStatus = 'cleared'
      state.score += 1000
      state.particles = addParticles(state.particles, chest.x + chest.width / 2, chest.y + chest.height / 2, COLORS.treasure, 30)
    }
  }

  const updateEagle = (state: GameState, deltaTime: number, keys: Set<string>, touch: TouchState): void => {
    const player = state.player

    // Check for eagle call activation
    if (state.hasEagleCall && !player.isFlying && (keys.has('q') || keys.has('Q') || touch.eagleCallPressed)) {
      // Spawn eagle above player
      state.eagle = {
        x: player.x,
        y: -50,
        targetX: player.x,
        targetY: player.y - 30,
        isDescending: true,
        isCarrying: false,
        animationFrame: 0,
      }
      touch.eagleCallPressed = false
    }

    if (state.eagle) {
      // Eagle animation
      state.eagle.animationFrame = (state.eagle.animationFrame + deltaTime * 0.01) % 4

      if (state.eagle.isDescending) {
        // Move toward player
        const dx = player.x - state.eagle.x
        const dy = player.y - 30 - state.eagle.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        
        if (dist < 10) {
          state.eagle.isDescending = false
          state.eagle.isCarrying = true
          player.isFlying = true
          player.flightTimer = EAGLE_FLIGHT_DURATION
          player.vy = 0
        } else {
          state.eagle.x += (dx / dist) * 8
          state.eagle.y += (dy / dist) * 8
        }
      }

      if (state.eagle.isCarrying && player.isFlying) {
        // Eagle follows player during flight
        state.eagle.x = player.x - 20
        state.eagle.y = player.y - 30
      }

      if (!player.isFlying && state.eagle) {
        // Eagle flies away
        state.eagle.y -= 5
        if (state.eagle.y < -100) {
          state.eagle = null
        }
      }
    }
  }

  // ============================================
  // BOSS UPDATE
  // ============================================

  const updateBoss = (state: GameState, deltaTime: number): void => {
    const boss = state.boss
    if (!boss || boss.defeated) return

    const player = state.player

    // Animation
    boss.animationTimer += deltaTime
    if (boss.animationTimer > 200) {
      boss.animationTimer = 0
      boss.animationFrame = (boss.animationFrame + 1) % 4
    }

    // Invincibility timer
    if (boss.invincibleTimer > 0) {
      boss.invincibleTimer -= deltaTime
    }

    // Attack timer
    boss.attackTimer += deltaTime

    // Phase changes based on HP
    if (boss.hp <= boss.maxHp * 0.3) {
      boss.phase = 3
    } else if (boss.hp <= boss.maxHp * 0.6) {
      boss.phase = 2
    }

    // Attack patterns based on type
    const attackInterval = boss.phase === 3 ? 1000 : boss.phase === 2 ? 1500 : 2000

    if (boss.attackTimer >= attackInterval) {
      boss.attackTimer = 0
      boss.attackPattern = (boss.attackPattern + 1) % 3
      boss.isAttacking = true

      // Attack based on pattern
      if (boss.type === 'golem') {
        if (boss.attackPattern === 0) {
          // Ground punch - shockwave
          state.particles = addParticles(state.particles, boss.x + boss.width / 2, boss.y + boss.height, '#8B4513', 20)
        } else if (boss.attackPattern === 1) {
          // Rock throw
          state.particles = addParticles(state.particles, boss.x, boss.y + 30, '#696969', 10)
        } else {
          // Charge
          boss.vx = player.x < boss.x ? -5 : 5
        }
      } else if (boss.type === 'phoenix') {
        // Fire attacks
        state.particles = addParticles(state.particles, boss.x + boss.width / 2, boss.y + boss.height / 2, '#FF4500', 15)
      } else if (boss.type === 'dragon') {
        // Fire breath
        state.particles = addParticles(state.particles, boss.x + boss.width / 2, boss.y + 40, '#FF0000', 20)
      }
    }

    // Movement AI
    if (boss.type === 'golem') {
      // Slow movement
      if (boss.attackPattern !== 2) {
        boss.vx *= 0.95
      }
      boss.x += boss.vx
      boss.x = Math.max(3400, Math.min(boss.x, 3700))
    } else if (boss.type === 'phoenix') {
      // Flying movement
      boss.flyingAngle = (boss.flyingAngle || 0) + deltaTime * 0.002
      boss.y = 250 + Math.sin(boss.flyingAngle) * 50
    }

    // Player collision with boss
    if (checkCollision(player.x, player.y, player.width, player.height,
                       boss.x, boss.y, boss.width, boss.height)) {
      // Stomp attack on boss head
      if (player.isStomping || (player.vy > 0 && player.y + player.height - 20 < boss.y + 30)) {
        if (boss.invincibleTimer <= 0) {
          boss.hp -= 2
          boss.invincibleTimer = 1000
          player.vy = -15 // Bounce
          state.score += 500
          state.particles = addParticles(state.particles, boss.x + boss.width / 2, boss.y, '#FFD700', 20)
          
          if (boss.hp <= 0) {
            boss.defeated = true
            state.gameStatus = 'bossDefeated'
            state.score += 5000
            // Unlock next stage
            const nextStage = state.currentStage + 1
            if (nextStage <= 3) {
              const stageIndex = state.stages.findIndex(s => s.id === nextStage)
              if (stageIndex >= 0) {
                state.stages[stageIndex].unlocked = true
              }
            }
            // Achievement
            const bossSlayer = state.achievements.find(a => a.id === 'boss_slayer')
            if (bossSlayer && !bossSlayer.unlocked) {
              bossSlayer.unlocked = true
              state.particles = addParticles(state.particles, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, '#FFD700', 50)
            }
          }
        }
      } else if (!player.isInvincible) {
        // Boss damages player
        player.hp -= 1
        player.invincibleTimer = 1500
        player.vx = player.x < boss.x ? -10 : 10
        player.vy = -8
        state.particles = addParticles(state.particles, player.x + player.width / 2, player.y + player.height / 2, '#FF0000', 10)
      }
    }
  }

  // ============================================
  // GIMMICKS UPDATE
  // ============================================

  const updateGimmicks = (state: GameState, deltaTime: number): void => {
    const player = state.player

    for (const gimmick of state.gimmicks) {
      if (!gimmick.active) continue

      // Gimmick timer updates
      if (gimmick.timer !== undefined) {
        gimmick.timer += deltaTime
      }

      // Check player collision with gimmick
      const collision = checkCollision(
        player.x, player.y, player.width, player.height,
        gimmick.x, gimmick.y, gimmick.width, gimmick.height
      )

      if (collision) {
        switch (gimmick.type) {
          case 'lava':
            // Instant death or heavy damage
            if (!player.isInvincible) {
              player.hp -= 2
              player.vy = -15
              state.particles = addParticles(state.particles, player.x + player.width / 2, player.y + player.height, '#FF4500', 15)
            }
            break

          case 'quicksand':
            // Slow sinking, jump to escape
            player.vx *= 0.3
            player.vy += 0.1 // Extra gravity
            if (player.y + player.height > gimmick.y + gimmick.height - 10) {
              player.y = gimmick.y + gimmick.height - player.height - 10
            }
            break

          case 'spring':
            // Super jump
            player.vy = -20
            state.particles = addParticles(state.particles, gimmick.x + gimmick.width / 2, gimmick.y, '#00FF00', 10)
            break

          case 'ice':
            // Slippery surface
            player.vx *= 1.1
            if (Math.abs(player.vx) > 10) player.vx = Math.sign(player.vx) * 10
            break

          case 'geyser':
            // Periodic updraft
            if (gimmick.timer && gimmick.timer > 2000 && gimmick.timer < 3500) {
              player.vy = -15
              state.particles = addParticles(state.particles, gimmick.x + gimmick.width / 2, gimmick.y, '#87CEEB', 5)
            }
            if (gimmick.timer && gimmick.timer > 4000) {
              gimmick.timer = 0
            }
            break
        }
      }
    }
  }

  // ============================================
  // SECRETS UPDATE
  // ============================================

  const updateSecrets = (state: GameState): void => {
    const player = state.player

    for (const secret of state.secrets) {
      if (secret.discovered) continue

      if (checkCollision(player.x, player.y, player.width, player.height,
                         secret.x, secret.y, secret.width, secret.height)) {
        secret.discovered = true
        state.score += 500

        // Give reward
        switch (secret.reward) {
          case 'coin':
            state.score += 200
            break
          case 'gem':
            state.score += 300
            // Add to collection
            state.collectionItems.push({
              id: Date.now(),
              type: 'gem',
              name: 'Hidden Gem',
              description: 'A secret gem found in a hidden area!',
              x: secret.x,
              y: secret.y,
              collected: true,
              hint: 'Found in a secret area!',
            })
            break
          case 'artifact':
            state.score += 500
            state.collectionItems.push({
              id: Date.now(),
              type: 'artifact',
              name: 'Secret Artifact',
              description: 'An ancient artifact from a hidden chamber!',
              x: secret.x,
              y: secret.y,
              collected: true,
              hint: 'Found in a secret area!',
            })
            break
          case 'powerup':
            player.hp = Math.min(player.hp + 2, player.maxHp)
            player.isInvincible = true
            player.invincibleTimer = 5000
            break
        }

        soundManager.play('powerup')
        state.particles = addParticles(state.particles, secret.x + secret.width / 2, secret.y + secret.height / 2, '#FFD700', 30)

        // Check collector achievement
        if (state.secrets.every(s => s.discovered)) {
          const collector = state.achievements.find(a => a.id === 'collector')
          if (collector && !collector.unlocked) {
            collector.unlocked = true
            state.particles = addParticles(state.particles, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, '#FFD700', 50)
          }
        }
      }
    }
  }

  // ============================================
  // TUTORIAL UPDATE
  // ============================================

  const updateTutorial = (state: GameState): void => {
    const tutorial = state.tutorial
    if (!tutorial.isActive || tutorial.hasSeenTutorial) return

    const player = state.player
    const currentStep = tutorial.steps[tutorial.currentStep]

    if (!currentStep) return

    // Check triggers
    let triggered = false
    switch (currentStep.trigger) {
      case 'start':
        triggered = true
        break
      case 'move':
        triggered = player.vx !== 0
        break
      case 'jump':
        triggered = !player.isGrounded && player.vy < 0
        break
      case 'wall':
        triggered = player.isWallSliding
        break
      case 'stomp':
        triggered = player.isStomping
        break
      case 'drink':
        triggered = state.drinks.some(d => d.collected)
        break
    }

    if (triggered) {
      tutorial.currentStep++
      if (tutorial.currentStep >= tutorial.steps.length) {
        tutorial.isActive = false
        tutorial.hasSeenTutorial = true
      }
    }
  }

  // ============================================
  // EDITOR FUNCTIONS
  // ============================================

  const handleEditorClick = (state: GameState, mouseX: number, mouseY: number): void => {
    const worldX = mouseX + state.cameraX
    const worldY = mouseY
    const editor = state.editor
    const gridX = Math.floor(worldX / editor.gridSize) * editor.gridSize
    const gridY = Math.floor(worldY / editor.gridSize) * editor.gridSize

    switch (editor.selectedTool) {
      case 'platform':
        state.platforms.push({
          x: gridX,
          y: gridY,
          width: editor.gridSize * 5,
          height: editor.gridSize,
          type: editor.selectedType as Platform['type'],
        })
        break

      case 'enemy':
        const enemyTypes: { [key: string]: Enemy['type'] } = {
          'crocodile': 'crocodile',
          'snake': 'snake',
          'bat': 'bat',
          'scorpion': 'scorpion',
        }
        state.enemies.push({
          id: Date.now(),
          x: gridX,
          y: gridY,
          vx: 1,
          vy: 0,
          width: editor.selectedType === 'bat' ? 30 : 50,
          height: editor.selectedType === 'bat' ? 20 : 30,
          type: enemyTypes[editor.selectedType] || 'crocodile',
          hp: 2,
          maxHp: 2,
          patrolLeft: gridX - 100,
          patrolRight: gridX + 100,
          isAttacking: false,
          attackCooldown: 0,
          animationFrame: 0,
          animationTimer: 0,
          isStomped: false,
          stompedTimer: 0,
          flyingAngle: 0,
        })
        break

      case 'drink':
        state.drinks.push({
          id: Date.now(),
          x: gridX,
          y: gridY,
          type: editor.selectedType as Drink['type'],
          collected: false,
        })
        break

      case 'feather':
        state.eagleFeathers.push({
          id: Date.now(),
          x: gridX,
          y: gridY,
          collected: false,
        })
        break

      case 'treasure':
        state.treasureChest = {
          x: gridX,
          y: gridY,
          width: 48,
          height: 40,
          reached: false,
        }
        break

      case 'spawn':
        state.player.x = gridX
        state.player.y = gridY
        break

      case 'delete':
        // Delete platforms
        state.platforms = state.platforms.filter(p => 
          !checkCollision(gridX, gridY, 10, 10, p.x, p.y, p.width, p.height)
        )
        // Delete enemies
        state.enemies = state.enemies.filter(e =>
          !checkCollision(gridX, gridY, 10, 10, e.x, e.y, e.width, e.height)
        )
        // Delete drinks
        state.drinks = state.drinks.filter(d =>
          !checkCollision(gridX, gridY, 10, 10, d.x, d.y, 24, 32)
        )
        break
    }
  }

  const saveCustomStage = (state: GameState): void => {
    const stageData = {
      name: state.editor.stageName,
      platforms: state.platforms,
      enemies: state.enemies,
      drinks: state.drinks,
      eagleFeathers: state.eagleFeathers,
      treasureChest: state.treasureChest,
      gimmicks: state.gimmicks,
      worldWidth: state.worldWidth,
    }
    try {
      localStorage.setItem(`custom_stage_${state.editor.currentStage}`, JSON.stringify(stageData))
      state.particles = addParticles(state.particles, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2, '#00FF00', 30)
    } catch (e) {
      console.error('Failed to save stage:', e)
    }
  }

  const loadCustomStage = (state: GameState, stageId: string): boolean => {
    try {
      const saved = localStorage.getItem(`custom_stage_${stageId}`)
      if (saved) {
        const stageData = JSON.parse(saved)
        state.platforms = stageData.platforms || []
        state.enemies = stageData.enemies || []
        state.drinks = stageData.drinks || []
        state.eagleFeathers = stageData.eagleFeathers || []
        state.treasureChest = stageData.treasureChest || createTreasureChest()
        state.gimmicks = stageData.gimmicks || []
        state.worldWidth = stageData.worldWidth || 2000
        state.editor.stageName = stageData.name || 'Custom Stage'
        return true
      }
    } catch (e) {
      console.error('Failed to load stage:', e)
    }
    return false
  }

  const updateParticles = (state: GameState, deltaTime: number): void => {
    for (const particle of state.particles) {
      particle.x += particle.vx
      particle.y += particle.vy
      particle.vy += 0.1
      particle.life -= deltaTime / 16
    }

    state.particles = state.particles.filter(p => p.life > 0)
  }

  const updateCamera = (state: GameState): void => {
    const player = state.player
    const targetCameraX = player.x - CANVAS_WIDTH / 2 + player.width / 2
    state.cameraX = Math.max(0, Math.min(targetCameraX, state.worldWidth - CANVAS_WIDTH))
  }

  // ============================================
  // RENDERING
  // ============================================

  const render = (state: GameState): void => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // ============================================
    // TITLE SCREEN
    // ============================================
    if (state.gameStatus === 'title') {
      // Background
      const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT)
      gradient.addColorStop(0, '#1a1a2e')
      gradient.addColorStop(0.5, '#16213e')
      gradient.addColorStop(1, '#0f3460')
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

      // Stars
      ctx.fillStyle = '#FFFFFF'
      for (let i = 0; i < 50; i++) {
        const x = (i * 137) % CANVAS_WIDTH
        const y = (i * 89) % (CANVAS_HEIGHT / 2)
        const size = (i % 3) + 1
        ctx.beginPath()
        ctx.arc(x, y, size, 0, Math.PI * 2)
        ctx.fill()
      }

      // Title
      ctx.fillStyle = '#FFD700'
      ctx.font = 'bold 48px Arial'
      ctx.textAlign = 'center'
      ctx.fillText("EXPLORER'S QUEST", CANVAS_WIDTH / 2, 100)
      
      ctx.fillStyle = '#FFFFFF'
      ctx.font = '20px Arial'
      ctx.fillText('🏛️ An Open Source Adventure 🏛️', CANVAS_WIDTH / 2, 140)

      // Large Character Face (animated)
      const faceX = CANVAS_WIDTH / 2
      const faceY = 280
      const bobAnim = Math.sin(Date.now() / 300) * 5
      const breatheAnim = Math.sin(Date.now() / 800) * 2
      
      // Face shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)'
      ctx.beginPath()
      ctx.ellipse(faceX, faceY + 85, 60, 15, 0, 0, Math.PI * 2)
      ctx.fill()
      
      // Head (large)
      ctx.fillStyle = '#FFE4C4'
      ctx.beginPath()
      ctx.arc(faceX, faceY + bobAnim, 70, 0, Math.PI * 2)
      ctx.fill()
      
      // Blush
      ctx.fillStyle = 'rgba(255, 150, 150, 0.4)'
      ctx.beginPath()
      ctx.ellipse(faceX - 45, faceY + 15 + bobAnim, 15, 10, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.ellipse(faceX + 45, faceY + 15 + bobAnim, 15, 10, 0, 0, Math.PI * 2)
      ctx.fill()
      
      // Hat
      ctx.fillStyle = '#8B4513'
      ctx.beginPath()
      ctx.ellipse(faceX, faceY - 25 + bobAnim, 75 + breatheAnim, 20, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillRect(faceX - 40, faceY - 75 + bobAnim, 80, 50)
      
      // Hat band
      ctx.fillStyle = '#654321'
      ctx.fillRect(faceX - 45, faceY - 30 + bobAnim, 90, 10)
      
      // Eyes
      const blinkTimer = Date.now() % 4000
      const isBlinking = blinkTimer > 3900
      const eyeHeight = isBlinking ? 2 : 12
      
      ctx.fillStyle = '#FFFFFF'
      ctx.beginPath()
      ctx.ellipse(faceX - 25, faceY - 5 + bobAnim, 15, eyeHeight, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.ellipse(faceX + 25, faceY - 5 + bobAnim, 15, eyeHeight, 0, 0, Math.PI * 2)
      ctx.fill()
      
      if (!isBlinking) {
        // Pupils (follow a subtle pattern)
        const pupilOffset = Math.sin(Date.now() / 500) * 3
        ctx.fillStyle = '#4A90D9'
        ctx.beginPath()
        ctx.arc(faceX - 25 + pupilOffset, faceY - 3 + bobAnim, 8, 0, Math.PI * 2)
        ctx.fill()
        ctx.beginPath()
        ctx.arc(faceX + 25 + pupilOffset, faceY - 3 + bobAnim, 8, 0, Math.PI * 2)
        ctx.fill()
        
        // Eye shine
        ctx.fillStyle = '#FFFFFF'
        ctx.beginPath()
        ctx.arc(faceX - 28 + pupilOffset, faceY - 7 + bobAnim, 3, 0, Math.PI * 2)
        ctx.fill()
        ctx.beginPath()
        ctx.arc(faceX + 22 + pupilOffset, faceY - 7 + bobAnim, 3, 0, Math.PI * 2)
        ctx.fill()
      }
      
      // Nose
      ctx.fillStyle = '#EDCDB8'
      ctx.beginPath()
      ctx.ellipse(faceX, faceY + 15 + bobAnim, 8, 6, 0, 0, Math.PI * 2)
      ctx.fill()
      
      // Smile
      ctx.strokeStyle = '#8B4513'
      ctx.lineWidth = 4
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.arc(faceX, faceY + 25 + bobAnim, 25, 0.2, Math.PI - 0.2)
      ctx.stroke()

      // Press Enter
      const blink = Math.floor(Date.now() / 500) % 2
      if (blink) {
        ctx.fillStyle = '#00FF00'
        ctx.font = 'bold 28px Arial'
        ctx.fillText('Press ENTER to Start', CANVAS_WIDTH / 2, 420)
      }

      // Editor access hint
      ctx.fillStyle = '#FFD700'
      ctx.font = '18px Arial'
      ctx.fillText('Press [E] for Stage Editor', CANVAS_WIDTH / 2, 455)

      ctx.fillStyle = '#888888'
      ctx.font = '14px Arial'
      ctx.fillText('Open Source like Linux', CANVAS_WIDTH / 2, 475)
      ctx.textAlign = 'left'
      return
    }

    // ============================================
    // STAGE SELECT SCREEN
    // ============================================
    if (state.gameStatus === 'stageSelect') {
      ctx.fillStyle = '#1a1a2e'
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

      ctx.fillStyle = '#FFD700'
      ctx.font = 'bold 36px Arial'
      ctx.textAlign = 'center'
      ctx.fillText('SELECT STAGE', CANVAS_WIDTH / 2, 60)

      const stageThemes = {
        jungle: { color: '#228B22', icon: '🌴' },
        desert: { color: '#DEB887', icon: '🏜️' },
        volcano: { color: '#FF4500', icon: '🌋' },
      }

      state.stages.forEach((stage, index) => {
        const y = 120 + index * 100
        const theme = stageThemes[stage.theme]
        
        // Stage box
        ctx.fillStyle = stage.unlocked ? theme.color : '#333333'
        ctx.fillRect(150, y, 500, 80)
        
        // Border
        ctx.strokeStyle = stage.cleared ? '#FFD700' : '#FFFFFF'
        ctx.lineWidth = stage.cleared ? 4 : 2
        ctx.strokeRect(150, y, 500, 80)

        // Stage info
        ctx.fillStyle = stage.unlocked ? '#FFFFFF' : '#666666'
        ctx.font = 'bold 24px Arial'
        ctx.textAlign = 'left'
        ctx.fillText(`${theme.icon} ${stage.id}. ${stage.name}`, 170, y + 35)
        
        ctx.font = '16px Arial'
        if (stage.unlocked) {
          ctx.fillText(stage.cleared ? '✓ CLEARED' : 'NEW', 170, y + 60)
          if (stage.bestScore > 0) {
            ctx.fillText(`Best: ${stage.bestScore}`, 450, y + 60)
          }
        } else {
          ctx.fillText('🔒 LOCKED', 170, y + 60)
        }
      })

      ctx.fillStyle = '#FFFFFF'
      ctx.font = '18px Arial'
      ctx.textAlign = 'center'
      ctx.fillText('Press 1-3 to select stage, or ENTER for recommended', CANVAS_WIDTH / 2, 450)
      ctx.textAlign = 'left'
      return
    }

    // ============================================
    // PAUSED SCREEN
    // ============================================
    if (state.gameStatus === 'paused') {
      // Dim background
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)'
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

      ctx.fillStyle = '#FFD700'
      ctx.font = 'bold 48px Arial'
      ctx.textAlign = 'center'
      ctx.fillText('PAUSED', CANVAS_WIDTH / 2, 150)

      ctx.fillStyle = '#FFFFFF'
      ctx.font = '24px Arial'
      ctx.fillText('Press ESC to Resume', CANVAS_WIDTH / 2, 250)
      ctx.fillText('Press C for Collection', CANVAS_WIDTH / 2, 290)
      ctx.fillText('Press TAB for Achievements', CANVAS_WIDTH / 2, 330)

      ctx.textAlign = 'left'
      return
    }

    // ============================================
    // ACHIEVEMENTS SCREEN
    // ============================================
    if (state.showAchievements) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.9)'
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

      ctx.fillStyle = '#FFD700'
      ctx.font = 'bold 32px Arial'
      ctx.textAlign = 'center'
      ctx.fillText('🏆 ACHIEVEMENTS 🏆', CANVAS_WIDTH / 2, 50)

      state.achievements.forEach((achievement, index) => {
        const y = 90 + index * 60
        ctx.fillStyle = achievement.unlocked ? '#2E8B57' : '#333333'
        ctx.fillRect(100, y, 600, 50)
        
        ctx.strokeStyle = achievement.unlocked ? '#FFD700' : '#555555'
        ctx.lineWidth = 2
        ctx.strokeRect(100, y, 600, 50)

        ctx.fillStyle = achievement.unlocked ? '#FFFFFF' : '#666666'
        ctx.font = 'bold 20px Arial'
        ctx.textAlign = 'left'
        ctx.fillText(`${achievement.icon} ${achievement.name}`, 120, y + 30)
        
        ctx.font = '14px Arial'
        ctx.fillText(achievement.description, 400, y + 30)
      })

      ctx.fillStyle = '#888888'
      ctx.font = '16px Arial'
      ctx.textAlign = 'center'
      ctx.fillText('Press TAB to close', CANVAS_WIDTH / 2, 460)
      ctx.textAlign = 'left'
      return
    }

    // ============================================
    // EDITOR MODE
    // ============================================
    if (state.gameStatus === 'editor') {
      // Background
      ctx.fillStyle = '#1a1a2e'
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

      ctx.save()
      ctx.translate(-state.cameraX, 0)

      // Draw grid
      if (state.editor.showGrid) {
        ctx.strokeStyle = '#333344'
        ctx.lineWidth = 1
        for (let x = 0; x < state.worldWidth; x += state.editor.gridSize) {
          ctx.beginPath()
          ctx.moveTo(x, 0)
          ctx.lineTo(x, CANVAS_HEIGHT)
          ctx.stroke()
        }
        for (let y = 0; y < CANVAS_HEIGHT; y += state.editor.gridSize) {
          ctx.beginPath()
          ctx.moveTo(0, y)
          ctx.lineTo(state.worldWidth, y)
          ctx.stroke()
        }
      }

      // Draw platforms
      for (const platform of state.platforms) {
        ctx.fillStyle = platform.type === 'lava' ? '#FF4500' : 
                        platform.type === 'ice' ? '#87CEEB' :
                        platform.type === 'quicksand' ? '#DEB887' : '#8B7355'
        ctx.fillRect(platform.x, platform.y, platform.width, platform.height)
        ctx.strokeStyle = '#FFFFFF'
        ctx.lineWidth = 1
        ctx.strokeRect(platform.x, platform.y, platform.width, platform.height)
      }

      // Draw enemies
      for (const enemy of state.enemies) {
        ctx.fillStyle = enemy.type === 'crocodile' ? '#2E8B57' :
                        enemy.type === 'snake' ? '#9370DB' :
                        enemy.type === 'bat' ? '#4A4A4A' : '#CD853F'
        ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height)
        ctx.fillStyle = '#FFFFFF'
        ctx.font = '10px Arial'
        ctx.textAlign = 'center'
        ctx.fillText(enemy.type.toUpperCase(), enemy.x + enemy.width / 2, enemy.y + enemy.height / 2 + 3)
      }

      // Draw drinks
      for (const drink of state.drinks) {
        ctx.fillStyle = drink.type === 'invincible' ? '#FFD700' :
                        drink.type === 'speed' ? '#00BFFF' : '#8B008B'
        ctx.fillRect(drink.x, drink.y, 24, 32)
      }

      // Draw feathers
      for (const feather of state.eagleFeathers) {
        ctx.fillStyle = '#F5F5DC'
        ctx.fillRect(feather.x, feather.y, 20, 30)
      }

      // Draw treasure chest
      ctx.fillStyle = '#8B4513'
      ctx.fillRect(state.treasureChest.x, state.treasureChest.y, state.treasureChest.width, state.treasureChest.height)
      ctx.fillStyle = '#FFD700'
      ctx.fillText('TREASURE', state.treasureChest.x + 24, state.treasureChest.y + 25)

      // Draw spawn point
      ctx.fillStyle = '#00FF00'
      ctx.beginPath()
      ctx.arc(state.player.x + state.player.width / 2, state.player.y + state.player.height / 2, 10, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#FFFFFF'
      ctx.font = '10px Arial'
      ctx.fillText('SPAWN', state.player.x + state.player.width / 2, state.player.y + state.player.height / 2 + 3)

      ctx.restore()

      // Editor UI
      ctx.fillStyle = 'rgba(0, 0, 0, 0.8)'
      ctx.fillRect(0, 0, CANVAS_WIDTH, 60)

      ctx.fillStyle = '#FFD700'
      ctx.font = 'bold 16px Arial'
      ctx.textAlign = 'left'
      ctx.fillText('STAGE EDITOR', 20, 25)

      // Tool selection
      const tools = [
        { key: '1', tool: 'platform', label: 'Platform' },
        { key: '2', tool: 'enemy', label: 'Enemy' },
        { key: '3', tool: 'drink', label: 'Drink' },
        { key: '4', tool: 'feather', label: 'Feather' },
        { key: '5', tool: 'treasure', label: 'Treasure' },
        { key: '6', tool: 'spawn', label: 'Spawn' },
        { key: '0', tool: 'delete', label: 'Delete' },
      ]

      let toolX = 150
      for (const t of tools) {
        ctx.fillStyle = state.editor.selectedTool === t.tool ? '#00FF00' : '#888888'
        ctx.fillText(`[${t.key}] ${t.label}`, toolX, 25)
        toolX += 100
      }

      // Selected type
      ctx.fillStyle = '#FFFFFF'
      ctx.fillText(`Type: ${state.editor.selectedType}`, 20, 50)

      // Help text
      ctx.fillStyle = '#888888'
      ctx.font = '12px Arial'
      ctx.fillText('[T] Test Play  [S] Save  [L] Load  [G] Grid  [ESC] Exit', 200, 50)

      // Camera position
      ctx.fillStyle = '#FFFFFF'
      ctx.textAlign = 'right'
      ctx.fillText(`Camera: ${Math.floor(state.cameraX)}`, CANVAS_WIDTH - 20, 50)
      ctx.textAlign = 'left'

      return
    }

    const player = state.player

    // Clear and draw background
    ctx.fillStyle = COLORS.sky
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)

    // Background ruins (parallax)
    ctx.fillStyle = '#D2B48C'
    for (let i = 0; i < 8; i++) {
      const bx = (i * 400 - state.cameraX * 0.3) % (CANVAS_WIDTH + 400) - 200
      ctx.fillRect(bx, 200, 80, 220)
      ctx.fillRect(bx + 30, 160, 20, 40)
    }

    // Apply camera transform
    ctx.save()
    ctx.translate(-state.cameraX, 0)

    // Draw platforms
    for (const platform of state.platforms) {
      if (platform.type === 'hidden' && platform.isHidden) continue
      
      if (platform.type === 'ground') {
        ctx.fillStyle = COLORS.ruins
        ctx.fillRect(platform.x, platform.y, platform.width, platform.height)
        ctx.fillStyle = COLORS.moss
        ctx.fillRect(platform.x, platform.y, platform.width, 8)
        ctx.fillStyle = COLORS.stone
        for (let i = 0; i < platform.width; i += 40) {
          ctx.fillRect(platform.x + i, platform.y + 15, 35, 15)
        }
      } else if (platform.type === 'platform' || platform.type === 'hidden') {
        ctx.fillStyle = COLORS.ruins
        ctx.fillRect(platform.x, platform.y, platform.width, platform.height)
        ctx.fillStyle = COLORS.moss
        ctx.fillRect(platform.x, platform.y, platform.width, 6)
        ctx.strokeStyle = '#555'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(platform.x + 20, platform.y + 5)
        ctx.lineTo(platform.x + 30, platform.y + platform.height)
        ctx.stroke()
      } else if (platform.type === 'wall') {
        ctx.fillStyle = COLORS.stone
        ctx.fillRect(platform.x, platform.y, platform.width, platform.height)
        ctx.fillStyle = '#228B22'
        for (let i = 0; i < platform.height; i += 30) {
          ctx.beginPath()
          ctx.arc(platform.x + 5, platform.y + i + 15, 8, 0, Math.PI * 2)
          ctx.fill()
        }
      }
    }

    // Draw switches
    for (const sw of state.switches) {
      ctx.fillStyle = sw.isPressed ? '#FFD700' : COLORS.switchColor
      ctx.fillRect(sw.x, sw.y, sw.width, sw.height)
      // Button top
      ctx.fillStyle = sw.isPressed ? '#FFA500' : '#8B0000'
      ctx.beginPath()
      ctx.ellipse(sw.x + sw.width / 2, sw.y, sw.width / 2, 8, 0, 0, Math.PI * 2)
      ctx.fill()
      // Glow when pressed
      if (sw.isPressed) {
        ctx.shadowColor = '#FFD700'
        ctx.shadowBlur = 15
        ctx.beginPath()
        ctx.arc(sw.x + sw.width / 2, sw.y + sw.height / 2, 15, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(255, 215, 0, 0.3)'
        ctx.fill()
        ctx.shadowBlur = 0
      }
    }

    // Draw doors
    for (const door of state.doors) {
      if (!door.isOpen) {
        ctx.fillStyle = COLORS.doorColor
        ctx.fillRect(door.x, door.y, door.width, door.height)
        // Door frame
        ctx.strokeStyle = '#8B4513'
        ctx.lineWidth = 3
        ctx.strokeRect(door.x, door.y, door.width, door.height)
        // Lock indicator
        ctx.fillStyle = '#FFD700'
        ctx.beginPath()
        ctx.arc(door.x + door.width / 2, door.y + door.height / 2, 6, 0, Math.PI * 2)
        ctx.fill()
        // Required switches indicator
        ctx.fillStyle = '#FFFFFF'
        ctx.font = '10px Arial'
        ctx.textAlign = 'center'
        ctx.fillText(door.requiredSwitches.length.toString(), door.x + door.width / 2, door.y + door.height - 8)
      } else {
        // Open door (show passage)
        ctx.strokeStyle = '#8B4513'
        ctx.lineWidth = 2
        ctx.setLineDash([5, 5])
        ctx.strokeRect(door.x, door.y, door.width, door.height)
        ctx.setLineDash([])
        // Shortcut indicator
        if (door.isShortcut) {
          ctx.fillStyle = '#00FF00'
          ctx.font = '12px Arial'
          ctx.textAlign = 'center'
          ctx.fillText('SHORTCUT', door.x + door.width / 2, door.y - 5)
        }
      }
    }

    // Draw drinks
    for (const drink of state.drinks) {
      if (drink.collected) continue

      const colors = {
        invincible: COLORS.invincibleDrink,
        speed: COLORS.speedDrink,
        poison: COLORS.poisonDrink,
      }

      ctx.fillStyle = colors[drink.type]
      ctx.beginPath()
      ctx.roundRect(drink.x + 6, drink.y, 12, 8, 2)
      ctx.fill()
      ctx.beginPath()
      ctx.roundRect(drink.x, drink.y + 8, 24, 24, 4)
      ctx.fill()

      ctx.shadowColor = colors[drink.type]
      ctx.shadowBlur = 10
      ctx.beginPath()
      ctx.arc(drink.x + 12, drink.y + 16, 6, 0, Math.PI * 2)
      ctx.fillStyle = '#FFFFFF'
      ctx.fill()
      ctx.shadowBlur = 0
    }

    // Draw eagle feathers
    for (const feather of state.eagleFeathers) {
      if (feather.collected) continue

      ctx.fillStyle = COLORS.eagleFeather
      ctx.beginPath()
      ctx.moveTo(feather.x + 10, feather.y)
      ctx.quadraticCurveTo(feather.x + 25, feather.y + 10, feather.x + 10, feather.y + 30)
      ctx.quadraticCurveTo(feather.x - 5, feather.y + 10, feather.x + 10, feather.y)
      ctx.fill()
      
      // Feather detail
      ctx.strokeStyle = '#D4AF37'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(feather.x + 10, feather.y + 5)
      ctx.lineTo(feather.x + 10, feather.y + 25)
      ctx.stroke()

      // Glow
      ctx.shadowColor = COLORS.eagleFeather
      ctx.shadowBlur = 8
      ctx.beginPath()
      ctx.arc(feather.x + 10, feather.y + 15, 5, 0, Math.PI * 2)
      ctx.fillStyle = '#FFFFFF'
      ctx.fill()
      ctx.shadowBlur = 0
    }

    // Draw collection items
    for (const item of state.collectionItems) {
      if (item.collected) continue

      const color = item.type === 'goldCoin' ? COLORS.goldCoin :
                    item.type === 'ancientScroll' ? COLORS.ancientScroll :
                    item.type === 'gem' ? COLORS.gem : COLORS.artifact

      ctx.shadowColor = color
      ctx.shadowBlur = 12

      if (item.type === 'goldCoin') {
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.arc(item.x + 12, item.y + 12, 10, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#DAA520'
        ctx.font = 'bold 12px Arial'
        ctx.textAlign = 'center'
        ctx.fillText('$', item.x + 12, item.y + 16)
      } else if (item.type === 'ancientScroll') {
        ctx.fillStyle = color
        ctx.fillRect(item.x, item.y, 24, 20)
        ctx.fillStyle = '#8B4513'
        ctx.fillRect(item.x + 2, item.y + 2, 20, 16)
        ctx.strokeStyle = '#DEB887'
        ctx.lineWidth = 1
        for (let i = 0; i < 3; i++) {
          ctx.beginPath()
          ctx.moveTo(item.x + 5, item.y + 6 + i * 5)
          ctx.lineTo(item.x + 19, item.y + 6 + i * 5)
          ctx.stroke()
        }
      } else if (item.type === 'gem') {
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.moveTo(item.x + 12, item.y)
        ctx.lineTo(item.x + 24, item.y + 12)
        ctx.lineTo(item.x + 12, item.y + 24)
        ctx.lineTo(item.x, item.y + 12)
        ctx.closePath()
        ctx.fill()
        ctx.fillStyle = '#FFB6C1'
        ctx.beginPath()
        ctx.moveTo(item.x + 12, item.y + 4)
        ctx.lineTo(item.x + 18, item.y + 12)
        ctx.lineTo(item.x + 12, item.y + 16)
        ctx.closePath()
        ctx.fill()
      } else {
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.moveTo(item.x + 12, item.y)
        ctx.lineTo(item.x + 20, item.y + 8)
        ctx.lineTo(item.x + 20, item.y + 20)
        ctx.lineTo(item.x + 12, item.y + 24)
        ctx.lineTo(item.x + 4, item.y + 20)
        ctx.lineTo(item.x + 4, item.y + 8)
        ctx.closePath()
        ctx.fill()
        ctx.fillStyle = '#6495ED'
        ctx.beginPath()
        ctx.arc(item.x + 12, item.y + 12, 4, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.shadowBlur = 0
    }

    // Draw treasure chest
    const chest = state.treasureChest
    if (!chest.reached) {
      ctx.fillStyle = '#8B4513'
      ctx.fillRect(chest.x, chest.y + 10, chest.width, chest.height - 10)
      ctx.fillStyle = '#A0522D'
      ctx.beginPath()
      ctx.ellipse(chest.x + chest.width / 2, chest.y + 10, chest.width / 2, 12, 0, Math.PI, 0)
      ctx.fill()
      ctx.fillStyle = COLORS.treasure
      ctx.fillRect(chest.x + 4, chest.y + 8, chest.width - 8, 6)
      ctx.beginPath()
      ctx.arc(chest.x + chest.width / 2, chest.y + 20, 8, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#FFFFFF'
      const sparkle = Math.sin(Date.now() / 200) * 0.5 + 0.5
      ctx.globalAlpha = sparkle
      ctx.beginPath()
      ctx.arc(chest.x + 10, chest.y + 5, 3, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = 1
    }

    // Draw enemies
    for (const enemy of state.enemies) {
      if (enemy.hp <= 0) continue

      ctx.save()
      
      if (enemy.type === 'crocodile') {
        const squash = enemy.isStomped ? 0.5 : 1
        ctx.translate(enemy.x + enemy.width / 2, enemy.y + enemy.height)
        ctx.scale(1, squash)
        ctx.translate(-(enemy.x + enemy.width / 2), -(enemy.y + enemy.height))

        ctx.fillStyle = COLORS.crocodile
        ctx.beginPath()
        ctx.ellipse(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, 
                    enemy.width / 2, enemy.height / 2, 0, 0, Math.PI * 2)
        ctx.fill()
        
        const snoutDir = enemy.vx > 0 ? 1 : -1
        ctx.fillStyle = '#3CB371'
        ctx.beginPath()
        ctx.ellipse(enemy.x + enemy.width / 2 + snoutDir * 20, enemy.y + enemy.height / 2 + 5,
                    15, 8, 0, 0, Math.PI * 2)
        ctx.fill()
        
        ctx.fillStyle = '#FFFFFF'
        ctx.beginPath()
        ctx.arc(enemy.x + enemy.width / 2 + snoutDir * 5, enemy.y + 8, 5, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = '#000000'
        ctx.beginPath()
        ctx.arc(enemy.x + enemy.width / 2 + snoutDir * 6, enemy.y + 8, 2, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = COLORS.crocodile
        const tailWag = Math.sin(enemy.animationFrame * Math.PI) * 5
        ctx.beginPath()
        ctx.moveTo(enemy.x + 5, enemy.y + enemy.height / 2)
        ctx.quadraticCurveTo(enemy.x - 15, enemy.y + enemy.height / 2 + tailWag, enemy.x - 20, enemy.y + enemy.height / 2)
        ctx.quadraticCurveTo(enemy.x - 15, enemy.y + enemy.height / 2 - tailWag, enemy.x + 5, enemy.y + enemy.height / 2)
        ctx.fill()
        
      } else if (enemy.type === 'snake') {
        if (player.attachedSnakeId !== enemy.id) {
          ctx.fillStyle = COLORS.snake
          ctx.beginPath()
          ctx.moveTo(enemy.x, enemy.y + enemy.height / 2)
          for (let i = 0; i < enemy.width; i += 5) {
            const wave = Math.sin((i + enemy.animationFrame * 10) * 0.3) * 5
            ctx.lineTo(enemy.x + i, enemy.y + enemy.height / 2 + wave)
          }
          ctx.lineTo(enemy.x + enemy.width, enemy.y + enemy.height / 2)
          ctx.lineTo(enemy.x + enemy.width, enemy.y + enemy.height)
          for (let i = enemy.width; i >= 0; i -= 5) {
            const wave = Math.sin((i + enemy.animationFrame * 10) * 0.3) * 5
            ctx.lineTo(enemy.x + i, enemy.y + enemy.height / 2 + wave + 5)
          }
          ctx.closePath()
          ctx.fill()

          const headDir = enemy.vx > 0 ? 1 : -1
          ctx.fillStyle = '#7B68EE'
          ctx.beginPath()
          ctx.ellipse(enemy.x + (headDir > 0 ? enemy.width : 0), enemy.y + enemy.height / 2,
                      8, 6, 0, 0, Math.PI * 2)
          ctx.fill()

          ctx.fillStyle = '#FFFF00'
          ctx.beginPath()
          ctx.arc(enemy.x + (headDir > 0 ? enemy.width - 3 : 3), enemy.y + enemy.height / 2 - 2, 2, 0, Math.PI * 2)
          ctx.fill()
        }
      } else if (enemy.type === 'bat') {
        // Bat - flying enemy
        ctx.fillStyle = COLORS.bat
        const wingFlap = Math.sin(enemy.animationFrame * Math.PI * 2) * 10
        
        // Body
        ctx.beginPath()
        ctx.ellipse(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, 12, 8, 0, 0, Math.PI * 2)
        ctx.fill()
        
        // Wings
        ctx.beginPath()
        ctx.moveTo(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2)
        ctx.quadraticCurveTo(enemy.x - 5, enemy.y + wingFlap, enemy.x - 10, enemy.y + enemy.height / 2 + wingFlap)
        ctx.quadraticCurveTo(enemy.x - 5, enemy.y + enemy.height / 2, enemy.x + enemy.width / 2, enemy.y + enemy.height / 2)
        ctx.fill()
        
        ctx.beginPath()
        ctx.moveTo(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2)
        ctx.quadraticCurveTo(enemy.x + enemy.width + 5, enemy.y + wingFlap, enemy.x + enemy.width + 10, enemy.y + enemy.height / 2 + wingFlap)
        ctx.quadraticCurveTo(enemy.x + enemy.width + 5, enemy.y + enemy.height / 2, enemy.x + enemy.width / 2, enemy.y + enemy.height / 2)
        ctx.fill()
        
        // Eyes
        ctx.fillStyle = '#FF0000'
        ctx.beginPath()
        ctx.arc(enemy.x + enemy.width / 2 - 4, enemy.y + enemy.height / 2 - 2, 2, 0, Math.PI * 2)
        ctx.fill()
        ctx.beginPath()
        ctx.arc(enemy.x + enemy.width / 2 + 4, enemy.y + enemy.height / 2 - 2, 2, 0, Math.PI * 2)
        ctx.fill()
        
        // Ears
        ctx.fillStyle = COLORS.bat
        ctx.beginPath()
        ctx.moveTo(enemy.x + enemy.width / 2 - 8, enemy.y + enemy.height / 2 - 5)
        ctx.lineTo(enemy.x + enemy.width / 2 - 10, enemy.y - 5)
        ctx.lineTo(enemy.x + enemy.width / 2 - 5, enemy.y + enemy.height / 2 - 8)
        ctx.fill()
        ctx.beginPath()
        ctx.moveTo(enemy.x + enemy.width / 2 + 8, enemy.y + enemy.height / 2 - 5)
        ctx.lineTo(enemy.x + enemy.width / 2 + 10, enemy.y - 5)
        ctx.lineTo(enemy.x + enemy.width / 2 + 5, enemy.y + enemy.height / 2 - 8)
        ctx.fill()
        
      } else if (enemy.type === 'scorpion') {
        // Scorpion - fast ground enemy
        const squash = enemy.isStomped ? 0.5 : 1
        ctx.translate(enemy.x + enemy.width / 2, enemy.y + enemy.height)
        ctx.scale(1, squash)
        ctx.translate(-(enemy.x + enemy.width / 2), -(enemy.y + enemy.height))
        
        ctx.fillStyle = COLORS.scorpion
        // Body
        ctx.beginPath()
        ctx.ellipse(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, 
                    enemy.width / 2 - 5, enemy.height / 2, 0, 0, Math.PI * 2)
        ctx.fill()
        
        // Tail with stinger
        const tailWave = Math.sin(enemy.animationFrame * Math.PI) * 5
        ctx.beginPath()
        ctx.moveTo(enemy.x + 5, enemy.y + enemy.height / 2)
        ctx.quadraticCurveTo(enemy.x - 15, enemy.y + tailWave, enemy.x - 20, enemy.y - 10 + tailWave)
        ctx.lineTo(enemy.x - 25, enemy.y - 5 + tailWave)
        ctx.quadraticCurveTo(enemy.x - 18, enemy.y - 15 + tailWave, enemy.x - 10, enemy.y + enemy.height / 2)
        ctx.fill()
        
        // Claws
        const clawDir = enemy.vx > 0 ? 1 : -1
        ctx.fillStyle = '#DEB887'
        ctx.beginPath()
        ctx.ellipse(enemy.x + enemy.width / 2 + clawDir * 15, enemy.y + enemy.height / 2 + 5, 8, 5, clawDir * 0.3, 0, Math.PI * 2)
        ctx.fill()
        
        // Eyes
        ctx.fillStyle = '#000000'
        ctx.beginPath()
        ctx.arc(enemy.x + enemy.width / 2 + clawDir * 3, enemy.y + 8, 2, 0, Math.PI * 2)
        ctx.fill()
        
        // Poison indicator
        if (enemy.poisonCooldown && enemy.poisonCooldown <= 0) {
          ctx.fillStyle = '#00FF00'
          ctx.beginPath()
          ctx.arc(enemy.x + enemy.width / 2, enemy.y - 5, 3, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      
      ctx.restore()
    }

    // Draw eagle
    if (state.eagle) {
      const eagle = state.eagle
      ctx.save()
      ctx.translate(eagle.x, eagle.y)
      
      // Eagle body
      ctx.fillStyle = '#8B4513'
      ctx.beginPath()
      ctx.ellipse(0, 0, 25, 15, 0, 0, Math.PI * 2)
      ctx.fill()
      
      // Wings
      const wingFlap = Math.sin(eagle.animationFrame * Math.PI) * 15
      ctx.fillStyle = '#654321'
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.quadraticCurveTo(-30, -10 + wingFlap, -50, 5 + wingFlap)
      ctx.quadraticCurveTo(-30, 10, 0, 5)
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.quadraticCurveTo(30, -10 + wingFlap, 50, 5 + wingFlap)
      ctx.quadraticCurveTo(30, 10, 0, 5)
      ctx.fill()
      
      // Head
      ctx.fillStyle = '#FFFFFF'
      ctx.beginPath()
      ctx.arc(20, -5, 10, 0, Math.PI * 2)
      ctx.fill()
      
      // Beak
      ctx.fillStyle = '#FFD700'
      ctx.beginPath()
      ctx.moveTo(28, -5)
      ctx.lineTo(35, -3)
      ctx.lineTo(28, 0)
      ctx.closePath()
      ctx.fill()
      
      // Eyes
      ctx.fillStyle = '#000000'
      ctx.beginPath()
      ctx.arc(23, -7, 2, 0, Math.PI * 2)
      ctx.fill()
      
      ctx.restore()
    }

    // Draw afterimages
    for (const afterImage of state.afterImages) {
      ctx.globalAlpha = afterImage.alpha
      ctx.fillStyle = '#00FFFF'
      ctx.fillRect(afterImage.x + 8, afterImage.y + 15, 16, 25)
      ctx.beginPath()
      ctx.arc(afterImage.x + 16, afterImage.y + 12, 12, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1

    // ============================================
    // DRAW BOSS
    // ============================================
    if (state.boss && !state.boss.defeated) {
      const boss = state.boss
      ctx.save()
      
      // Boss flash when hit
      if (boss.invincibleTimer > 0 && Math.floor(Date.now() / 100) % 2 === 0) {
        ctx.globalAlpha = 0.5
      }

      if (boss.type === 'golem') {
        // Stone Golem
        ctx.fillStyle = '#696969'
        // Body
        ctx.fillRect(boss.x + 10, boss.y + 30, 80, 90)
        // Head
        ctx.fillStyle = '#555555'
        ctx.beginPath()
        ctx.arc(boss.x + boss.width / 2, boss.y + 25, 30, 0, Math.PI * 2)
        ctx.fill()
        // Eyes (glowing)
        ctx.fillStyle = boss.phase >= 2 ? '#FF0000' : '#FFD700'
        ctx.beginPath()
        ctx.arc(boss.x + 40, boss.y + 20, 6, 0, Math.PI * 2)
        ctx.fill()
        ctx.beginPath()
        ctx.arc(boss.x + 60, boss.y + 20, 6, 0, Math.PI * 2)
        ctx.fill()
        // Arms
        ctx.fillStyle = '#555555'
        const armSwing = Math.sin(boss.animationFrame * Math.PI / 2) * 10
        ctx.fillRect(boss.x - 15, boss.y + 40 + armSwing, 25, 50)
        ctx.fillRect(boss.x + 90, boss.y + 40 - armSwing, 25, 50)
        // Cracks (more in later phases)
        ctx.strokeStyle = '#333333'
        ctx.lineWidth = 2
        if (boss.phase >= 2) {
          ctx.beginPath()
          ctx.moveTo(boss.x + 30, boss.y + 50)
          ctx.lineTo(boss.x + 50, boss.y + 80)
          ctx.stroke()
        }
        if (boss.phase >= 3) {
          ctx.beginPath()
          ctx.moveTo(boss.x + 60, boss.y + 40)
          ctx.lineTo(boss.x + 70, boss.y + 90)
          ctx.stroke()
        }
      } else if (boss.type === 'phoenix') {
        // Phoenix boss
        ctx.fillStyle = '#FF4500'
        // Body
        ctx.beginPath()
        ctx.ellipse(boss.x + boss.width / 2, boss.y + boss.height / 2, 40, 50, 0, 0, Math.PI * 2)
        ctx.fill()
        // Wings
        const wingFlap = Math.sin(boss.animationFrame * Math.PI) * 20
        ctx.fillStyle = '#FF6347'
        ctx.beginPath()
        ctx.moveTo(boss.x + 20, boss.y + 60)
        ctx.lineTo(boss.x - 30, boss.y + 40 + wingFlap)
        ctx.lineTo(boss.x + 20, boss.y + 80)
        ctx.fill()
        ctx.beginPath()
        ctx.moveTo(boss.x + 80, boss.y + 60)
        ctx.lineTo(boss.x + 130, boss.y + 40 - wingFlap)
        ctx.lineTo(boss.x + 80, boss.y + 80)
        ctx.fill()
        // Head
        ctx.fillStyle = '#FFD700'
        ctx.beginPath()
        ctx.arc(boss.x + boss.width / 2, boss.y + 30, 20, 0, Math.PI * 2)
        ctx.fill()
        // Flame effect
        ctx.fillStyle = '#FF0000'
        for (let i = 0; i < 3; i++) {
          ctx.beginPath()
          ctx.arc(boss.x + boss.width / 2 + (i - 1) * 10, boss.y + 5 - i * 5, 8 - i * 2, 0, Math.PI * 2)
          ctx.fill()
        }
      } else if (boss.type === 'dragon') {
        // Dragon boss
        ctx.fillStyle = '#4B0082'
        // Body
        ctx.beginPath()
        ctx.ellipse(boss.x + boss.width / 2, boss.y + boss.height / 2 + 20, 50, 40, 0, 0, Math.PI * 2)
        ctx.fill()
        // Head
        ctx.fillStyle = '#6A0DAD'
        ctx.beginPath()
        ctx.ellipse(boss.x + boss.width / 2, boss.y + 30, 25, 20, 0, 0, Math.PI * 2)
        ctx.fill()
        // Eyes
        ctx.fillStyle = '#00FF00'
        ctx.beginPath()
        ctx.arc(boss.x + 40, boss.y + 25, 5, 0, Math.PI * 2)
        ctx.fill()
        ctx.beginPath()
        ctx.arc(boss.x + 60, boss.y + 25, 5, 0, Math.PI * 2)
        ctx.fill()
        // Wings
        ctx.fillStyle = '#8B008B'
        ctx.beginPath()
        ctx.moveTo(boss.x + 20, boss.y + 50)
        ctx.lineTo(boss.x - 40, boss.y)
        ctx.lineTo(boss.x + 30, boss.y + 70)
        ctx.fill()
        ctx.beginPath()
        ctx.moveTo(boss.x + 80, boss.y + 50)
        ctx.lineTo(boss.x + 140, boss.y)
        ctx.lineTo(boss.x + 70, boss.y + 70)
        ctx.fill()
        // Fire breath when attacking
        if (boss.isAttacking && boss.attackPattern === 0) {
          ctx.fillStyle = '#FF4500'
          ctx.beginPath()
          ctx.moveTo(boss.x + boss.width / 2, boss.y + 45)
          ctx.lineTo(boss.x + boss.width / 2 - 100, boss.y + 80)
          ctx.lineTo(boss.x + boss.width / 2 - 80, boss.y + 40)
          ctx.fill()
        }
      }

      // HP Bar for boss
      ctx.fillStyle = '#333333'
      ctx.fillRect(boss.x, boss.y - 25, boss.width, 15)
      ctx.fillStyle = boss.hp > boss.maxHp * 0.3 ? '#FF0000' : '#FF4500'
      ctx.fillRect(boss.x + 2, boss.y - 23, (boss.width - 4) * (boss.hp / boss.maxHp), 11)
      
      // Boss name
      ctx.fillStyle = '#FFFFFF'
      ctx.font = 'bold 14px Arial'
      ctx.textAlign = 'center'
      const bossNames: { [key: string]: string } = { golem: 'STONE GOLEM', phoenix: 'FIRE PHOENIX', dragon: 'SHADOW DRAGON' }
      ctx.fillText(bossNames[boss.type] || 'BOSS', boss.x + boss.width / 2, boss.y - 30)
      ctx.textAlign = 'left'

      ctx.restore()
    }

    // ============================================
    // DRAW GIMMICKS
    // ============================================
    for (const gimmick of state.gimmicks) {
      if (!gimmick.active) continue
      
      ctx.save()
      
      switch (gimmick.type) {
        case 'lava':
          // Animated lava
          const lavaAnim = Math.sin(Date.now() / 200) * 3
          ctx.fillStyle = '#FF4500'
          ctx.fillRect(gimmick.x, gimmick.y + lavaAnim, gimmick.width, gimmick.height)
          ctx.fillStyle = '#FF0000'
          for (let i = 0; i < gimmick.width; i += 15) {
            ctx.beginPath()
            ctx.arc(gimmick.x + i + 7, gimmick.y + 5 + lavaAnim, 7, 0, Math.PI * 2)
            ctx.fill()
          }
          // Glow effect
          ctx.shadowColor = '#FF4500'
          ctx.shadowBlur = 20
          ctx.fillRect(gimmick.x, gimmick.y, gimmick.width, 5)
          break

        case 'quicksand':
          ctx.fillStyle = '#DEB887'
          ctx.fillRect(gimmick.x, gimmick.y, gimmick.width, gimmick.height)
          // Ripple effect
          ctx.strokeStyle = '#8B7355'
          ctx.lineWidth = 2
          for (let i = 0; i < 3; i++) {
            const ripple = (Date.now() / 500 + i) % 1
            ctx.beginPath()
            ctx.arc(gimmick.x + gimmick.width / 2, gimmick.y + gimmick.height / 2, 
                    ripple * gimmick.width / 2, 0, Math.PI * 2)
            ctx.stroke()
          }
          break

        case 'spring':
          const springBounce = Math.sin(Date.now() / 100) * 2
          ctx.fillStyle = '#00FF00'
          ctx.fillRect(gimmick.x, gimmick.y - 5 + springBounce, gimmick.width, gimmick.height + 5)
          // Coil effect
          ctx.strokeStyle = '#008800'
          ctx.lineWidth = 3
          for (let i = 0; i < 3; i++) {
            ctx.beginPath()
            ctx.arc(gimmick.x + gimmick.width / 2, gimmick.y + springBounce + i * 3, 
                    gimmick.width / 3, 0, Math.PI)
            ctx.stroke()
          }
          break

        case 'ice':
          ctx.fillStyle = '#87CEEB'
          ctx.fillRect(gimmick.x, gimmick.y, gimmick.width, gimmick.height)
          // Ice shine
          ctx.fillStyle = '#FFFFFF'
          ctx.globalAlpha = 0.5
          ctx.fillRect(gimmick.x + 5, gimmick.y + 3, gimmick.width - 10, 2)
          ctx.globalAlpha = 1
          break

        case 'geyser':
          // Base
          ctx.fillStyle = '#696969'
          ctx.fillRect(gimmick.x, gimmick.y + gimmick.height - 10, gimmick.width, 10)
          // Steam/water effect when active
          if (gimmick.timer && gimmick.timer > 2000 && gimmick.timer < 3500) {
            ctx.fillStyle = '#87CEEB'
            ctx.globalAlpha = 0.7
            const steamHeight = (gimmick.timer - 2000) / 10
            ctx.fillRect(gimmick.x + 5, gimmick.y - steamHeight, gimmick.width - 10, steamHeight)
            ctx.globalAlpha = 1
          }
          break
      }
      
      ctx.restore()
    }

    // Draw particles
    for (const particle of state.particles) {
      ctx.globalAlpha = particle.life / particle.maxLife
      ctx.fillStyle = particle.color
      ctx.beginPath()
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1

    // Draw player
    ctx.save()
    
    if (player.isInvincible && Math.floor(Date.now() / 100) % 2 === 0) {
      ctx.globalAlpha = 0.7
    }

    if (player.isSpeedBoost) {
      ctx.shadowColor = COLORS.speedDrink
      ctx.shadowBlur = 15
    }

    if (player.isFlying) {
      ctx.shadowColor = COLORS.eagleFeather
      ctx.shadowBlur = 20
    }

    if (player.isPoisoned) {
      ctx.shadowColor = '#00FF00'
      ctx.shadowBlur = 10
    }

    const px = player.x
    const py = player.y

    // Arms (with walking animation)
    ctx.fillStyle = '#FFE4C4'
    const armSwing = player.armSwing || 0
    const facingDir = player.facingRight ? 1 : -1
    
    if (!player.isSliding) {
      // Left arm - swings opposite to right leg
      ctx.save()
      ctx.translate(px + (player.facingRight ? 6 : 26), py + 22)
      ctx.rotate((armSwing * 0.05) * facingDir)
      ctx.fillRect(-3, 0, 6, 16)
      // Hand
      ctx.beginPath()
      ctx.arc(0, 16, 4, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
      
      // Right arm - swings opposite to left leg
      ctx.save()
      ctx.translate(px + (player.facingRight ? 26 : 6), py + 22)
      ctx.rotate((-armSwing * 0.05) * facingDir)
      ctx.fillRect(-3, 0, 6, 16)
      // Hand
      ctx.beginPath()
      ctx.arc(0, 16, 4, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }

    // Body
    ctx.fillStyle = '#FFE4C4'
    if (player.isSliding) {
      ctx.fillRect(px, py + player.height - 20, player.width + 10, 20)
    } else {
      ctx.fillRect(px + 8, py + 15, 16, 25)
    }

    // Head
    ctx.fillStyle = '#FFE4C4'
    ctx.beginPath()
    ctx.arc(px + player.width / 2, py + 12, 12, 0, Math.PI * 2)
    ctx.fill()

    // Hat
    ctx.fillStyle = COLORS.playerHat
    ctx.beginPath()
    ctx.ellipse(px + player.width / 2, py + 8, 16, 5, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillRect(px + player.width / 2 - 8, py - 5, 16, 10)

    // Eyes
    ctx.fillStyle = '#000000'
    const eyeOffset = player.facingRight ? 3 : -3
    ctx.beginPath()
    ctx.arc(px + player.width / 2 + eyeOffset - 3, py + 10, 2, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.arc(px + player.width / 2 + eyeOffset + 3, py + 10, 2, 0, Math.PI * 2)
    ctx.fill()

    // Smile
    ctx.strokeStyle = '#000000'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(px + player.width / 2 + eyeOffset, py + 14, 4, 0, Math.PI)
    ctx.stroke()

    // Shirt
    ctx.fillStyle = COLORS.player
    ctx.fillRect(px + 6, py + 20, 20, 15)

    // Legs (improved animation)
    ctx.fillStyle = '#8B4513'
    if (!player.isGrounded || player.isFlying) {
      // Jumping pose - legs spread slightly
      ctx.fillRect(px + 6, py + 35, 8, 13)
      ctx.fillRect(px + 18, py + 35, 8, 13)
    } else if (player.isSliding) {
      ctx.fillRect(px + player.width - 5, py + player.height - 8, 12, 8)
    } else {
      // Walking animation - legs alternate
      const legAnim = Math.sin((player.walkCycle || 0) * Math.PI * 2) * 5
      // Left leg
      ctx.save()
      ctx.translate(px + 10, py + 35)
      ctx.fillRect(-4 + legAnim * 0.3, 0, 8, 13)
      ctx.restore()
      // Right leg
      ctx.save()
      ctx.translate(px + 22, py + 35)
      ctx.fillRect(-4 - legAnim * 0.3, 0, 8, 13)
      ctx.restore()
      
      // Feet
      ctx.fillStyle = '#654321'
      ctx.fillRect(px + 6 + legAnim * 0.5, py + 46, 10, 4)
      ctx.fillRect(px + 18 - legAnim * 0.5, py + 46, 10, 4)
    }

    // Jump charge indicator
    if (player.isChargingJump) {
      ctx.strokeStyle = '#FFFFFF'
      ctx.lineWidth = 2
      for (let i = 0; i <= player.jumpChargeLevel; i++) {
        ctx.beginPath()
        ctx.arc(px + player.width / 2, py + player.height + 10 + i * 8, 5, 0, Math.PI * 2)
        ctx.stroke()
      }
    }

    // Wall slide effect
    if (player.isWallSliding) {
      ctx.fillStyle = '#AAAAAA'
      for (let i = 0; i < 5; i++) {
        ctx.beginPath()
        ctx.arc(px + (player.wallSlideDirection > 0 ? player.width + 5 : -5),
                py + 10 + i * 10, 2, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    // Air dash indicator
    if (player.isAirDashing) {
      ctx.strokeStyle = '#00FFFF'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(px + player.width / 2, py + player.height / 2, 20, 0, Math.PI * 2)
      ctx.stroke()
    }

    // Snake attached indicator
    if (player.attachedSnakeId !== null) {
      ctx.fillStyle = COLORS.snake
      ctx.beginPath()
      ctx.ellipse(px + player.width / 2, py + player.height / 2, 20, 15, 0, 0, Math.PI * 2)
      ctx.fill()
      
      ctx.fillStyle = '#333'
      ctx.fillRect(px - 10, py - 15, player.width + 20, 8)
      ctx.fillStyle = '#00FF00'
      ctx.fillRect(px - 10, py - 15, (player.width + 20) * player.snakeEscapeProgress, 8)
    }

    // Flying indicator
    if (player.isFlying) {
      ctx.fillStyle = '#FFFFFF'
      ctx.font = '12px Arial'
      ctx.textAlign = 'center'
      ctx.fillText(`FLYING: ${Math.ceil(player.flightTimer / 1000)}s`, px + player.width / 2, py - 20)
    }

    ctx.restore()
    ctx.restore() // Camera transform

    // ========== UI OVERLAYS ==========
    
    // Minimap (top right)
    const minimapWidth = 150
    const minimapHeight = 80
    const minimapX = CANVAS_WIDTH - minimapWidth - 10
    const minimapY = 10
    
    ctx.fillStyle = COLORS.minimap
    ctx.fillRect(minimapX, minimapY, minimapWidth, minimapHeight)
    ctx.strokeStyle = '#FFFFFF'
    ctx.lineWidth = 1
    ctx.strokeRect(minimapX, minimapY, minimapWidth, minimapHeight)
    
    // Draw platforms on minimap
    ctx.fillStyle = '#8B7355'
    const scaleX = minimapWidth / state.worldWidth
    const scaleY = minimapHeight / CANVAS_HEIGHT
    for (const platform of state.platforms) {
      if (platform.type !== 'hidden') {
        ctx.fillRect(
          minimapX + platform.x * scaleX,
          minimapY + platform.y * scaleY,
          Math.max(platform.width * scaleX, 2),
          Math.max(platform.height * scaleY, 2)
        )
      }
    }
    
    // Draw treasure chest on minimap
    if (!state.treasureChest.reached) {
      ctx.fillStyle = '#FFD700'
      ctx.beginPath()
      ctx.arc(
        minimapX + state.treasureChest.x * scaleX,
        minimapY + state.treasureChest.y * scaleY,
        4, 0, Math.PI * 2
      )
      ctx.fill()
    }
    
    // Draw player on minimap
    ctx.fillStyle = '#00FF00'
    ctx.beginPath()
    ctx.arc(
      minimapX + player.x * scaleX,
      minimapY + player.y * scaleY,
      4, 0, Math.PI * 2
    )
    ctx.fill()
    
    // Camera view rectangle
    ctx.strokeStyle = '#FFFFFF'
    ctx.lineWidth = 1
    ctx.strokeRect(
      minimapX + state.cameraX * scaleX,
      minimapY,
      CANVAS_WIDTH * scaleX,
      minimapHeight
    )

    // HP Bar
    ctx.fillStyle = '#333'
    ctx.fillRect(20, 20, 150, 20)
    ctx.fillStyle = '#FF0000'
    ctx.fillRect(22, 22, 146 * (player.hp / player.maxHp), 16)
    ctx.fillStyle = '#FFFFFF'
    ctx.font = '14px Arial'
    ctx.textAlign = 'left'
    ctx.fillText(`HP: ${player.hp}/${player.maxHp}`, 30, 35)

    // Air Dash indicator
    ctx.fillStyle = '#333'
    ctx.fillRect(20, 45, 100, 16)
    ctx.fillStyle = player.canAirDash ? '#00FFFF' : '#555555'
    ctx.fillRect(22, 47, 96, 12)
    ctx.fillStyle = '#FFFFFF'
    ctx.font = '10px Arial'
    ctx.fillText(player.canAirDash ? 'AIR DASH READY' : 'AIR DASH USED', 25, 57)

    // Eagle Call indicator
    if (state.hasEagleCall) {
      ctx.fillStyle = '#333'
      ctx.fillRect(20, 65, 100, 16)
      ctx.fillStyle = player.isFlying ? '#00FF00' : '#D4AF37'
      ctx.fillRect(22, 67, 96, 12)
      ctx.fillStyle = '#000000'
      ctx.font = '10px Arial'
      ctx.fillText(player.isFlying ? `EAGLE: ${Math.ceil(player.flightTimer / 1000)}s` : 'EAGLE CALL [Q]', 25, 77)
    }

    // Score
    ctx.fillStyle = '#FFFFFF'
    ctx.font = 'bold 18px Arial'
    ctx.textAlign = 'left'
    ctx.fillText(`Score: ${state.score}`, CANVAS_WIDTH - 180, 100)

    // Time
    const timeStr = Math.floor(state.time / 60000) + ':' + 
                    String(Math.floor((state.time % 60000) / 1000)).padStart(2, '0')
    ctx.fillText(`Time: ${timeStr}`, CANVAS_WIDTH - 180, 120)

    // Collection count
    const collectedCount = state.collectionItems.filter(i => i.collected).length
    ctx.font = '14px Arial'
    ctx.fillText(`Items: ${collectedCount}/${state.collectionItems.length}`, CANVAS_WIDTH - 180, 140)

    // Active effects
    let effectY = 95
    if (player.isInvincible) {
      ctx.fillStyle = COLORS.invincibleDrink
      ctx.fillText(`INVINCIBLE: ${Math.ceil(player.invincibleTimer / 1000)}s`, 20, effectY)
      effectY += 18
    }
    if (player.isSpeedBoost) {
      ctx.fillStyle = COLORS.speedDrink
      ctx.fillText(`SPEED UP: ${Math.ceil(player.speedBoostTimer / 1000)}s`, 20, effectY)
      effectY += 18
    }
    if (player.isPoisoned) {
      ctx.fillStyle = '#00FF00'
      ctx.fillText(`POISONED: ${Math.ceil(player.poisonTimer / 1000)}s`, 20, effectY)
    }

    // Collection screen overlay
    if (state.showCollection) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.8)'
      ctx.fillRect(100, 50, 600, 380)
      
      ctx.fillStyle = '#FFD700'
      ctx.font = 'bold 24px Arial'
      ctx.textAlign = 'center'
      ctx.fillText('COLLECTION', CANVAS_WIDTH / 2, 90)
      
      ctx.font = '14px Arial'
      let itemY = 130
      for (const item of state.collectionItems) {
        const color = item.type === 'goldCoin' ? COLORS.goldCoin :
                      item.type === 'ancientScroll' ? COLORS.ancientScroll :
                      item.type === 'gem' ? COLORS.gem : COLORS.artifact
        ctx.fillStyle = item.collected ? color : '#444444'
        ctx.textAlign = 'left'
        ctx.fillText(item.collected ? item.name : '???', 150, itemY)
        ctx.fillStyle = item.collected ? '#FFFFFF' : '#666666'
        ctx.fillText(item.collected ? item.description : item.hint, 150, itemY + 18)
        itemY += 50
      }
      
      ctx.fillStyle = '#FFFFFF'
      ctx.textAlign = 'center'
      ctx.font = '12px Arial'
      ctx.fillText('Press C to close', CANVAS_WIDTH / 2, 410)
    }

    // Game status overlays
    if (state.gameStatus === 'cleared') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)'
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
      
      ctx.fillStyle = COLORS.treasure
      ctx.font = 'bold 48px Arial'
      ctx.textAlign = 'center'
      ctx.fillText('🎉 CLEARED! 🎉', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 80)
      
      ctx.fillStyle = '#FFFFFF'
      ctx.font = '24px Arial'
      ctx.fillText(`Final Score: ${state.score}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 30)
      
      const finalTime = Math.floor(state.time / 60000) + ':' + 
                        String(Math.floor((state.time % 60000) / 1000)).padStart(2, '0')
      ctx.fillText(`Time: ${finalTime}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2)
      
      ctx.font = '18px Arial'
      ctx.fillText(`Items: ${state.collectionItems.filter(i => i.collected).length}/${state.collectionItems.length} | Secrets: ${state.secrets.filter(s => s.discovered).length}/${state.secrets.length}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 30)
      
      // Save progress
      const currentStage = state.stages.find(s => s.id === state.currentStage)
      if (currentStage) {
        currentStage.cleared = true
        if (state.score > currentStage.bestScore) {
          currentStage.bestScore = state.score
        }
        if (!currentStage.bestTime || state.time < currentStage.bestTime) {
          currentStage.bestTime = state.time
        }
      }
      
      // Save to leaderboard
      state.leaderboard = saveToLeaderboard({
        name: 'Explorer',
        score: state.score,
        time: state.time,
        stage: state.currentStage,
        date: new Date().toISOString().split('T')[0],
      }, state.leaderboard)
      
      saveGame(state)
      soundManager.play('clear')
      
      ctx.fillStyle = '#00FF00'
      ctx.font = '16px Arial'
      ctx.fillText('Progress Saved! Press ENTER to continue', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 70)
      ctx.fillText('Press R for Leaderboard', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 95)
      
      ctx.textAlign = 'left'
    }

    if (state.gameStatus === 'bossDefeated') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.8)'
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
      
      ctx.fillStyle = '#FFD700'
      ctx.font = 'bold 48px Arial'
      ctx.textAlign = 'center'
      ctx.fillText('🏆 BOSS DEFEATED! 🏆', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 80)
      
      ctx.fillStyle = '#FFFFFF'
      ctx.font = '28px Arial'
      ctx.fillText('The ancient guardian has fallen!', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 30)
      
      ctx.fillStyle = '#00FF00'
      ctx.font = '24px Arial'
      ctx.fillText(`Score: ${state.score}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 20)
      
      const nextStage = state.currentStage + 1
      if (nextStage <= 3) {
        ctx.fillStyle = '#FFD700'
        ctx.font = '22px Arial'
        ctx.fillText(`🌟 Stage ${nextStage} Unlocked! 🌟`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 60)
      } else {
        ctx.fillStyle = '#FFD700'
        ctx.font = '22px Arial'
        ctx.fillText('🎊 ALL STAGES CLEARED! 🎊', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 60)
      }
      
      saveGame(state)
      
      ctx.fillStyle = '#FFFFFF'
      ctx.font = '16px Arial'
      ctx.fillText('Press ENTER to continue', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 100)
      
      ctx.textAlign = 'left'
    }

    if (state.gameStatus === 'gameover') {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)'
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)
      
      ctx.fillStyle = '#FF0000'
      ctx.font = 'bold 48px Arial'
      ctx.textAlign = 'center'
      ctx.fillText('GAME OVER', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2)
      
      ctx.fillStyle = '#FFFFFF'
      ctx.font = '20px Arial'
      ctx.fillText('Press ENTER to restart', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 40)
      ctx.fillText('Press ESC for stage select', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 70)
      
      soundManager.play('gameover')
      ctx.textAlign = 'left'
    }

    // ============================================
    // LEADERBOARD SCREEN
    // ============================================
    if (state.showLeaderboard) {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.9)'
      ctx.fillRect(100, 50, 600, 380)

      ctx.fillStyle = '#FFD700'
      ctx.font = 'bold 28px Arial'
      ctx.textAlign = 'center'
      ctx.fillText('🏆 LEADERBOARD 🏆', CANVAS_WIDTH / 2, 90)

      ctx.fillStyle = '#FFFFFF'
      ctx.font = '14px Arial'
      ctx.fillText('Rank  Score    Time      Stage  Date', CANVAS_WIDTH / 2, 130)

      state.leaderboard.slice(0, 10).forEach((entry, index) => {
        const y = 160 + index * 28
        const timeStr = Math.floor(entry.time / 60000) + ':' + String(Math.floor((entry.time % 60000) / 1000)).padStart(2, '0')
        ctx.fillStyle = index < 3 ? '#FFD700' : '#FFFFFF'
        ctx.fillText(
          `${index + 1}.    ${entry.score.toString().padEnd(6)}  ${timeStr}    ${entry.stage}     ${entry.date}`,
          CANVAS_WIDTH / 2, y
        )
      })

      if (state.leaderboard.length === 0) {
        ctx.fillStyle = '#888888'
        ctx.fillText('No records yet. Be the first!', CANVAS_WIDTH / 2, 250)
      }

      ctx.fillStyle = '#888888'
      ctx.font = '16px Arial'
      ctx.fillText('Press R to close', CANVAS_WIDTH / 2, 410)
      ctx.textAlign = 'left'
    }

    // ============================================
    // TUTORIAL OVERLAY
    // ============================================
    if (state.tutorial.isActive && state.gameStatus === 'playing') {
      const tutorial = state.tutorial
      const currentStep = tutorial.steps[tutorial.currentStep]

      if (currentStep) {
        const x = Math.min(currentStep.position.x - state.cameraX, CANVAS_WIDTH - 250)
        const y = Math.max(currentStep.position.y, 80)

        // Background box
        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)'
        ctx.roundRect(x, y, 240, 60, 10)
        ctx.fill()

        // Border
        ctx.strokeStyle = '#FFD700'
        ctx.lineWidth = 2
        ctx.stroke()

        // Arrow
        ctx.fillStyle = '#FFD700'
        ctx.beginPath()
        ctx.moveTo(x + 120, y - 10)
        ctx.lineTo(x + 130, y)
        ctx.lineTo(x + 110, y)
        ctx.fill()

        // Text
        ctx.fillStyle = '#FFFFFF'
        ctx.font = 'bold 14px Arial'
        ctx.textAlign = 'center'
        const lines = currentStep.text.split('\n')
        lines.forEach((line, i) => {
          ctx.fillText(line, x + 120, y + 25 + i * 18)
        })

        // Progress indicator
        ctx.fillStyle = '#FFD700'
        ctx.font = '12px Arial'
        ctx.fillText(`${tutorial.currentStep + 1}/${tutorial.steps.length}`, x + 120, y + 55)

        ctx.textAlign = 'left'
      }
    }

    // Sound toggle indicator
    if (state.gameStatus === 'playing' || state.gameStatus === 'paused') {
      ctx.fillStyle = state.soundEnabled ? '#00FF00' : '#FF0000'
      ctx.font = '12px Arial'
      ctx.textAlign = 'right'
      ctx.fillText(state.soundEnabled ? '🔊 ON' : '🔇 OFF', CANVAS_WIDTH - 10, 20)
      ctx.textAlign = 'left'
    }
  }

  // ============================================
  // GAME LOOP
  // ============================================

  useEffect(() => {
    const gameLoop = (timestamp: number) => {
      const state = gameStateRef.current
      const deltaTime = Math.min(timestamp - lastTimeRef.current, 50) // Cap delta time
      lastTimeRef.current = timestamp

      if (state.gameStatus === 'playing' && !state.showCollection && !state.showAchievements) {
        state.time += deltaTime

        updatePlayer(state, deltaTime, touchStateRef.current, keysRef.current)
        updateEnemies(state, deltaTime)
        updateDrinks(state)
        updateEagleFeathers(state)
        updateSwitchesAndDoors(state)
        updateCollectionItems(state)
        updateTreasureChest(state)
        updateEagle(state, deltaTime, keysRef.current, touchStateRef.current)
        updateBoss(state, deltaTime)
        updateGimmicks(state, deltaTime)
        updateSecrets(state)
        updateTutorial(state)
        updateParticles(state, deltaTime)
        updateCamera(state)

        // Initialize sound on first interaction
        if (!soundManager['audioContext']) {
          soundManager.init()
        }

        // Track first jump achievement
        if (!state.player.isGrounded && !state.achievements.find(a => a.id === 'first_jump')?.unlocked) {
          const firstJump = state.achievements.find(a => a.id === 'first_jump')
          if (firstJump) firstJump.unlocked = true
        }

        // Track monster hunter achievement
        if (state.enemiesDefeated >= 10 && !state.achievements.find(a => a.id === 'monster_hunter')?.unlocked) {
          const monsterHunter = state.achievements.find(a => a.id === 'monster_hunter')
          if (monsterHunter) monsterHunter.unlocked = true
        }

        if (state.player.hp <= 0) {
          state.gameStatus = 'gameover'
        }
      }

      render(state)
      animationFrameRef.current = requestAnimationFrame(gameLoop)
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      const state = gameStateRef.current
      keysRef.current.add(e.key)
      
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault()
      }
      
      // Title screen - Enter to start
      if (state.gameStatus === 'title' && e.key === 'Enter') {
        state.gameStatus = 'stageSelect'
        return
      }
      
      // Stage select - number keys to select stage
      if (state.gameStatus === 'stageSelect') {
        const stageNum = parseInt(e.key)
        if (stageNum >= 1 && stageNum <= 3) {
          const stage = state.stages.find(s => s.id === stageNum)
          if (stage && stage.unlocked) {
            startStage(stageNum)
            return
          }
        }
        if (e.key === 'Enter') {
          const firstUnlocked = state.stages.find(s => s.unlocked && !s.cleared)
          if (firstUnlocked) {
            startStage(firstUnlocked.id)
          } else {
            startStage(1)
          }
        }
        return
      }
      
      // Pause menu
      if (e.key === 'Escape' && state.gameStatus === 'playing') {
        state.gameStatus = 'paused'
        return
      }
      if (e.key === 'Escape' && state.gameStatus === 'paused') {
        state.gameStatus = 'playing'
        return
      }
      
      // Game over - restart or go to stage select
      if (state.gameStatus === 'gameover') {
        if (e.key === 'Enter') {
          // Restart current stage
          startStage(state.currentStage)
          return
        }
        if (e.key === 'Escape') {
          state.gameStatus = 'stageSelect'
          return
        }
        return
      }
      
      // Stage cleared - continue
      if (state.gameStatus === 'cleared') {
        if (e.key === 'Enter') {
          state.gameStatus = 'stageSelect'
          return
        }
        if (e.key === 'r' || e.key === 'R') {
          state.showLeaderboard = !state.showLeaderboard
        }
        return
      }
      
      // Boss defeated - continue
      if (state.gameStatus === 'bossDefeated') {
        if (e.key === 'Enter') {
          state.gameStatus = 'stageSelect'
          return
        }
        return
      }
      
      // Editor mode toggle
      if (e.key === 'e' && state.gameStatus === 'title') {
        state.gameStatus = 'editor'
        state.editor.isActive = true
        return
      }
      if (e.key === 'Escape' && state.gameStatus === 'editor') {
        state.gameStatus = 'title'
        state.editor.isActive = false
        return
      }
      
      // Editor keybindings
      if (state.gameStatus === 'editor') {
        // Tool selection
        if (e.key === '1') state.editor.selectedTool = 'platform'
        if (e.key === '2') state.editor.selectedTool = 'enemy'
        if (e.key === '3') state.editor.selectedTool = 'drink'
        if (e.key === '4') state.editor.selectedTool = 'feather'
        if (e.key === '5') state.editor.selectedTool = 'treasure'
        if (e.key === '6') state.editor.selectedTool = 'spawn'
        if (e.key === '0') state.editor.selectedTool = 'delete'
        
        // Type selection
        if (e.key === 'p') state.editor.selectedType = 'platform'
        if (e.key === 'w') state.editor.selectedType = 'wall'
        if (e.key === 'g') state.editor.selectedType = 'ground'
        if (e.key === 'l') state.editor.selectedType = 'lava'
        if (e.key === 'q') state.editor.selectedType = 'quicksand'
        
        // Enemy types
        if (e.key === 'c' && state.editor.selectedTool === 'enemy') state.editor.selectedType = 'crocodile'
        if (e.key === 's' && state.editor.selectedTool === 'enemy') state.editor.selectedType = 'snake'
        if (e.key === 'b' && state.editor.selectedTool === 'enemy') state.editor.selectedType = 'bat'
        
        // Drink types
        if (e.key === 'i' && state.editor.selectedTool === 'drink') state.editor.selectedType = 'invincible'
        if (e.key === 'd' && state.editor.selectedTool === 'drink') state.editor.selectedType = 'speed'
        if (e.key === 'x' && state.editor.selectedTool === 'drink') state.editor.selectedType = 'poison'
        
        // Save/Load
        if (e.key === 'S' || (e.ctrlKey && e.key === 's')) {
          e.preventDefault()
          saveCustomStage(state)
        }
        if (e.key === 'L') {
          loadCustomStage(state, state.editor.currentStage)
        }
        
        // Test play
        if (e.key === 't' || e.key === 'T') {
          state.editor.testMode = !state.editor.testMode
          if (state.editor.testMode) {
            state.gameStatus = 'playing'
          }
        }
        
        // Grid toggle
        if (e.key === 'G') {
          state.editor.showGrid = !state.editor.showGrid
        }
        
        // Camera movement in editor
        if (e.key === 'ArrowLeft') state.cameraX = Math.max(0, state.cameraX - 50)
        if (e.key === 'ArrowRight') state.cameraX = Math.min(state.worldWidth - CANVAS_WIDTH, state.cameraX + 50)
        
        return
      }
      
      // Toggle collection screen
      if (e.key === 'c' || e.key === 'C') {
        state.showCollection = !state.showCollection
      }
      
      // Toggle achievements screen
      if (e.key === 'Tab') {
        e.preventDefault()
        state.showAchievements = !state.showAchievements
      }
      
      // Toggle leaderboard
      if (e.key === 'r' || e.key === 'R') {
        state.showLeaderboard = !state.showLeaderboard
      }
      
      // Toggle sound
      if (e.key === 'm' || e.key === 'M') {
        state.soundEnabled = soundManager.toggle()
      }
      
      // Skip tutorial
      if (e.key === 'h' || e.key === 'H') {
        if (state.tutorial.isActive) {
          state.tutorial.isActive = false
          state.tutorial.hasSeenTutorial = true
        }
      }
      
      // Air dash with Shift
      if (e.key === 'Shift') {
        touchStateRef.current.dashPressed = true
      }
      
      // Eagle call with Q
      if (e.key === 'q' || e.key === 'Q') {
        touchStateRef.current.eagleCallPressed = true
      }
    }

    const startStage = (stageId: number) => {
      const state = gameStateRef.current
      state.currentStage = stageId
      state.gameStatus = 'playing'
      state.player = createInitialPlayer()
      state.time = 0
      state.score = 0
      state.damageTaken = 0
      state.enemiesDefeated = 0
      state.cameraX = 0
      state.boss = createBoss(stageId)
      
      // Reset collectibles
      state.drinks = createDrinks()
      state.eagleFeathers = createEagleFeathers()
      state.switches = createSwitches()
      state.doors = createDoors()
      state.collectionItems = createCollectionItems()
      state.treasureChest = createTreasureChest()
      state.enemies = createEnemies()
      state.particles = []
      state.eagle = null
      state.hasEagleCall = false
    }

    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key)
      
      if (e.key === 'Shift') {
        touchStateRef.current.dashPressed = false
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)

    lastTimeRef.current = performance.now()
    animationFrameRef.current = requestAnimationFrame(gameLoop)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      cancelAnimationFrame(animationFrameRef.current)
    }
  }, [])

  // ============================================
  // INPUT HANDLING
  // ============================================

  const handleTouchStart = (button: string) => (e: React.TouchEvent) => {
    e.preventDefault()
    const touch = touchStateRef.current
    const now = Date.now()
    
    switch (button) {
      case 'left': 
        // Double tap detection for air dash
        if (now - touch.lastLeftTap < 300 && !gameStateRef.current.player.isGrounded) {
          touch.dashPressed = true
        }
        touch.lastLeftTap = now
        touch.leftPressed = true
        break
      case 'right':
        // Double tap detection for air dash
        if (now - touch.lastRightTap < 300 && !gameStateRef.current.player.isGrounded) {
          touch.dashPressed = true
        }
        touch.lastRightTap = now
        touch.rightPressed = true
        break
      case 'jump': 
        touch.jumpPressed = true
        touch.jumpPressStart = now
        break
      case 'action': touch.actionPressed = true; break
      case 'slide': touch.slidePressed = true; break
      case 'dash': touch.dashPressed = true; break
      case 'eagle': 
        touch.eagleCallPressed = true
        break
      case 'collection':
        gameStateRef.current.showCollection = !gameStateRef.current.showCollection
        break
    }
  }

  const handleTouchEnd = (button: string) => (e: React.TouchEvent) => {
    e.preventDefault()
    const touch = touchStateRef.current
    const state = gameStateRef.current
    
    switch (button) {
      case 'left': touch.leftPressed = false; break
      case 'right': touch.rightPressed = false; break
      case 'jump': 
        touch.jumpPressed = false
        break
      case 'action': touch.actionPressed = false; break
      case 'slide': touch.slidePressed = false; break
      case 'dash': touch.dashPressed = false; break
      case 'eagle': touch.eagleCallPressed = false; break
    }

    if (state.gameStatus === 'gameover') {
      gameStateRef.current = createInitialState()
      forceUpdate({})
    }
  }

  // ============================================
  // RENDER UI
  // ============================================

  const drinksInfo = [
    { type: 'invincible' as const, color: 'bg-yellow-400', label: 'Invincible' },
    { type: 'speed' as const, color: 'bg-cyan-400', label: 'Speed Up' },
    { type: 'poison' as const, color: 'bg-purple-600', label: 'Poison!' },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-400 to-sky-600 flex flex-col items-center justify-center p-2 sm:p-4">
      <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2 drop-shadow-lg">
        Explorer&apos;s Quest
      </h1>
      
      <div className="relative">
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          className="border-4 border-amber-800 rounded-lg shadow-2xl max-w-full h-auto"
          style={{ imageRendering: 'pixelated' }}
          onClick={(e) => {
            const state = gameStateRef.current
            if (state.gameStatus === 'editor') {
              const rect = e.currentTarget.getBoundingClientRect()
              const scaleX = CANVAS_WIDTH / rect.width
              const scaleY = CANVAS_HEIGHT / rect.height
              const mouseX = (e.clientX - rect.left) * scaleX
              const mouseY = (e.clientY - rect.top) * scaleY
              handleEditorClick(state, mouseX, mouseY)
            }
          }}
        />
        
        {/* Mobile Virtual Controller */}
        <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end pointer-events-none sm:hidden">
          {/* D-Pad */}
          <div className="pointer-events-auto grid grid-cols-3 gap-1">
            <div></div>
            <button
              className="w-14 h-14 bg-white/70 rounded-lg flex items-center justify-center text-2xl active:bg-white/90 shadow-lg"
              onTouchStart={handleTouchStart('jump')}
              onTouchEnd={handleTouchEnd('jump')}
            >
              ⬆️
            </button>
            <div></div>
            <button
              className="w-14 h-14 bg-white/70 rounded-lg flex items-center justify-center text-2xl active:bg-white/90 shadow-lg"
              onTouchStart={handleTouchStart('left')}
              onTouchEnd={handleTouchEnd('left')}
            >
              ⬅️
            </button>
            <button
              className="w-14 h-14 bg-white/70 rounded-lg flex items-center justify-center text-2xl active:bg-white/90 shadow-lg"
              onTouchStart={handleTouchStart('slide')}
              onTouchEnd={handleTouchEnd('slide')}
            >
              ⬇️
            </button>
            <button
              className="w-14 h-14 bg-white/70 rounded-lg flex items-center justify-center text-2xl active:bg-white/90 shadow-lg"
              onTouchStart={handleTouchStart('right')}
              onTouchEnd={handleTouchEnd('right')}
            >
              ➡️
            </button>
          </div>

          {/* Action Buttons */}
          <div className="pointer-events-auto flex flex-col gap-2">
            <button
              className="w-16 h-16 bg-cyan-500/80 rounded-full flex items-center justify-center text-2xl active:bg-cyan-500 shadow-lg"
              onTouchStart={handleTouchStart('dash')}
              onTouchEnd={handleTouchEnd('dash')}
            >
              💨
            </button>
            <button
              className="w-16 h-16 bg-amber-500/80 rounded-full flex items-center justify-center text-2xl active:bg-amber-500 shadow-lg"
              onTouchStart={handleTouchStart('action')}
              onTouchEnd={handleTouchEnd('action')}
            >
              🦶
            </button>
          </div>
        </div>
        
        {/* Mobile Eagle Call Button */}
        <div className="absolute top-4 left-4 pointer-events-auto sm:hidden">
          <button
            className="w-12 h-12 bg-yellow-500/80 rounded-full flex items-center justify-center text-xl active:bg-yellow-500 shadow-lg"
            onTouchStart={handleTouchStart('eagle')}
            onTouchEnd={handleTouchEnd('eagle')}
          >
            🦅
          </button>
        </div>
        
        {/* Mobile Collection Button */}
        <div className="absolute top-4 right-4 pointer-events-auto sm:hidden">
          <button
            className="w-12 h-12 bg-purple-500/80 rounded-full flex items-center justify-center text-xl active:bg-purple-500 shadow-lg"
            onTouchStart={handleTouchStart('collection')}
            onTouchEnd={handleTouchEnd('collection')}
          >
            📦
          </button>
        </div>
      </div>

      {/* Desktop Controls Info */}
      <div className="hidden sm:block mt-4 text-white/80 text-sm">
        <p>⬅️➡️: Move | ⬆️/Space: Jump (Hold to charge) | ⬇️: Slide/Stomp | Shift: Air Dash | Q: Eagle Call | C: Collection</p>
      </div>

      {/* Drink Legend */}
      <div className="mt-4 flex flex-wrap gap-4 text-sm text-white justify-center">
        {drinksInfo.map((drink) => (
          <div key={drink.type} className="flex items-center gap-1">
            <div className={`w-4 h-6 ${drink.color} rounded`}></div>
            <span>{drink.label}</span>
          </div>
        ))}
        <div className="flex items-center gap-1">
          <div className="w-4 h-6 bg-yellow-100 rounded"></div>
          <span>Eagle Feather</span>
        </div>
      </div>

      {/* Tips */}
      <div className="mt-2 text-xs text-white/70 text-center max-w-md px-2">
        <p>💡 Double-tap Left/Right for Air Dash! Collect Eagle Feathers to fly! Find all switches to open doors!</p>
      </div>
    </div>
  )
}
