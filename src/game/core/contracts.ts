import Phaser from 'phaser';
import type { AbilityId, DamagePacket } from '../../types/game';
import type { PlayableRoomDefinition } from '../../types/world';

/**
 * Shared interface for any actor capable of receiving combat or hazard damage.
 */
export interface IDamageable {
  readonly currentHealth: number;
  readonly maxHealth: number;
  readonly isDead: boolean;
  takeDamage(packet: DamagePacket): boolean;
}

/**
 * Reusable contract and base class for unlockable player abilities.
 */
export interface IAbility {
  readonly id: AbilityId;
  readonly displayName: string;
  readonly cooldownMs: number;
  isUnlocked: boolean;
  canActivate(nowMs: number): boolean;
  markUsed(nowMs: number): void;
  getCooldownProgress(nowMs: number): number;
}

export abstract class BaseAbility implements IAbility {
  public readonly id: AbilityId;
  public readonly displayName: string;
  public readonly cooldownMs: number;
  public isUnlocked: boolean;
  protected lastUsedAtMs = -Infinity;

  protected constructor(
    id: AbilityId,
    displayName: string,
    cooldownMs: number,
    initiallyUnlocked = false,
  ) {
    this.id = id;
    this.displayName = displayName;
    this.cooldownMs = cooldownMs;
    this.isUnlocked = initiallyUnlocked;
  }

  public canActivate(nowMs: number): boolean {
    if (!this.isUnlocked) {
      return false;
    }
    return nowMs - this.lastUsedAtMs >= this.cooldownMs;
  }

  public markUsed(nowMs: number): void {
    this.lastUsedAtMs = nowMs;
  }

  public getCooldownProgress(nowMs: number): number {
    if (this.cooldownMs <= 0) {
      return 1;
    }
    return Phaser.Math.Clamp((nowMs - this.lastUsedAtMs) / this.cooldownMs, 0, 1);
  }
}

/**
 * Reusable base class for all enemy archetypes introduced in Phase 3+.
 */
export type EnemyAIState = 'PATROL' | 'ALERT' | 'CHASE' | 'ATTACK' | 'RETURN' | 'HURT' | 'DEAD';

export interface IEnemy extends IDamageable {
  readonly enemyId: string;
  readonly aiState: EnemyAIState;
  updateAI(time: number, delta: number, targetX: number, targetY: number): void;
}

export abstract class BaseEnemy extends Phaser.Physics.Arcade.Sprite implements IEnemy {
  public readonly enemyId: string;
  public readonly maxHealth: number;
  public currentHealth: number;
  public aiState: EnemyAIState = 'PATROL';
  protected readonly homeX: number;
  protected readonly homeY: number;

  protected constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    texture: string,
    enemyId: string,
    maxHealth: number,
  ) {
    super(scene, x, y, texture);
    this.enemyId = enemyId;
    this.maxHealth = maxHealth;
    this.currentHealth = maxHealth;
    this.homeX = x;
    this.homeY = y;
    scene.add.existing(this);
    scene.physics.add.existing(this);
  }

  public get isDead(): boolean {
    return this.aiState === 'DEAD' || this.currentHealth <= 0;
  }

  public takeDamage(packet: DamagePacket): boolean {
    if (this.isDead) {
      return false;
    }
    this.currentHealth = Math.max(0, this.currentHealth - packet.amount);
    if (this.currentHealth <= 0) {
      this.aiState = 'DEAD';
      this.onDeath();
      return true;
    }
    this.aiState = 'HURT';
    this.onDamaged(packet);
    return true;
  }

  public abstract updateAI(time: number, delta: number, targetX: number, targetY: number): void;
  protected abstract onDamaged(packet: DamagePacket): void;
  protected abstract onDeath(): void;
}

/**
 * Reusable contract and base class for environmental hazards (slag, spikes, brine, censers).
 */
export interface IHazard {
  readonly hazardId: string;
  readonly zone: Phaser.GameObjects.Zone;
  getDamagePacket(): DamagePacket;
  update(time: number, delta: number): void;
  destroy(): void;
}

export abstract class BaseHazard implements IHazard {
  public readonly hazardId: string;
  public readonly zone: Phaser.GameObjects.Zone;
  protected readonly scene: Phaser.Scene;
  protected readonly damageAmount: number;

  protected constructor(
    scene: Phaser.Scene,
    hazardId: string,
    x: number,
    y: number,
    width: number,
    height: number,
    damageAmount: number,
  ) {
    this.scene = scene;
    this.hazardId = hazardId;
    this.damageAmount = damageAmount;
    this.zone = scene.add.zone(x + width / 2, y + height / 2, width, height);
    scene.physics.add.existing(this.zone, true);
  }

  public getDamagePacket(): DamagePacket {
    return {
      amount: this.damageAmount,
      sourceX: this.zone.x,
      sourceY: this.zone.y,
      isEnvironmental: true,
    };
  }

  public abstract update(time: number, delta: number): void;

  public destroy(): void {
    this.zone.destroy();
  }
}

/**
 * Reusable contract and base class for interactive world objects
 * (Resonance Braziers, levers, lore tablets, shrines, doors).
 */
export interface IInteractiveObject {
  readonly objectId: string;
  readonly promptText: string;
  readonly zone: Phaser.GameObjects.Zone;
  canInteract(): boolean;
  interact(): void;
  update(time: number, delta: number): void;
  destroy(): void;
}

export abstract class BaseInteractiveObject implements IInteractiveObject {
  public readonly objectId: string;
  public readonly promptText: string;
  public readonly zone: Phaser.GameObjects.Zone;
  protected readonly scene: Phaser.Scene;

  protected constructor(
    scene: Phaser.Scene,
    objectId: string,
    promptText: string,
    x: number,
    y: number,
    width: number,
    height: number,
  ) {
    this.scene = scene;
    this.objectId = objectId;
    this.promptText = promptText;
    this.zone = scene.add.zone(x, y, width, height);
    scene.physics.add.existing(this.zone, true);
  }

  public canInteract(): boolean {
    return true;
  }

  public abstract interact(): void;
  public abstract update(time: number, delta: number): void;

  public destroy(): void {
    this.zone.destroy();
  }
}

/**
 * Contract for instantiated room controllers managed by WorldScene / RoomManager.
 */
export interface IActiveRoom {
  readonly definition: PlayableRoomDefinition;
  readonly solidLayer: Phaser.Tilemaps.TilemapLayer;
  readonly hazards: readonly IHazard[];
  readonly interactives: readonly IInteractiveObject[];
  readonly worldWidth: number;
  readonly worldHeight: number;
  update(time: number, delta: number): void;
  destroy(): void;
}
