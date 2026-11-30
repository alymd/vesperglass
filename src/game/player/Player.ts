import Phaser from 'phaser';
import { GAMEPLAY_CONFIG } from '../../config/gameplayConfig';
import { gameEvents } from '../../bridge/EventBus';
import type { AbilityId, AttackDirection, DamagePacket, PlayerActionState } from '../../types/game';
import { BaseAbility, type IDamageable } from '../core/contracts';
import { ASSET_KEYS, PLAYER_ANIMS } from '../assets/AssetManifest';
import type { InputSnapshot } from '../input/InputController';
import { PlayerStateMachine } from './PlayerStateMachine';

class PlayerAbilitySlot extends BaseAbility {
  constructor(id: AbilityId, displayName: string, cooldownMs: number, unlocked: boolean) {
    super(id, displayName, cooldownMs, unlocked);
  }
}

export class Player extends Phaser.Physics.Arcade.Sprite implements IDamageable {
  public readonly maxHealth: number = GAMEPLAY_CONFIG.player.maxHealth;
  public currentHealth: number = GAMEPLAY_CONFIG.player.maxHealth;
  public shards = 0;
  public facing: 1 | -1 = 1;

  private readonly stateMachine = new PlayerStateMachine();
  private readonly abilities: Map<AbilityId, PlayerAbilitySlot>;

  private coyoteTimerMs = 0;
  private jumpBufferTimerMs = 0;
  private wallJumpLockTimerMs = 0;
  private dashTimerMs = 0;
  private attackTimerMs = 0;
  private hurtTimerMs = 0;
  private invulnerableTimerMs = 0;
  private airJumpsRemaining = 0;
  private isWallSliding = false;
  private wallContactDir: -1 | 0 | 1 = 0;
  private deadFlag = false;
  private respawnX: number;
  private respawnY: number;

  private readonly slashSprite: Phaser.GameObjects.Image;
  private readonly dustEmitter: Phaser.GameObjects.Particles.ParticleEmitter;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, ASSET_KEYS.PLAYER_SHEET, 0);
    this.respawnX = x;
    this.respawnY = y;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    const cfg = GAMEPLAY_CONFIG.player;
    const body = this.arcadeBody;
    body.setSize(cfg.bodyWidth, cfg.bodyHeight);
    body.setOffset(cfg.bodyOffsetX, cfg.bodyOffsetY);
    body.setMaxVelocity(cfg.dashSpeed, cfg.maxFallSpeed);
    body.setCollideWorldBounds(true);

    this.setDepth(20);

    // Reusable ability slots (starting kit: Tuning Blade + Wall Cling)
    this.abilities = new Map<AbilityId, PlayerAbilitySlot>([
      ['melee_blade', new PlayerAbilitySlot('melee_blade', 'Tuning Blade', cfg.attackCooldownMs, true)],
      ['wall_cling', new PlayerAbilitySlot('wall_cling', 'Glass-Grip Cling', 0, true)],
      ['phase_dash', new PlayerAbilitySlot('phase_dash', 'Phase Dash', cfg.dashCooldownMs, false)],
      ['harmonic_lift', new PlayerAbilitySlot('harmonic_lift', 'Harmonic Lift', 0, false)],
    ]);

    this.slashSprite = scene.add.image(x, y, ASSET_KEYS.SLASH_ARC).setDepth(22).setVisible(false);

    this.dustEmitter = scene.add.particles(0, 0, ASSET_KEYS.PARTICLE_DUST, {
      speed: { min: 15, max: 65 },
      angle: { min: 210, max: 330 },
      scale: { start: 0.9, end: 0 },
      alpha: { start: 0.7, end: 0 },
      lifespan: 260,
      emitting: false,
    });
    this.dustEmitter.setDepth(18);

    this.play(PLAYER_ANIMS.IDLE);
    this.emitVitals();
  }

  public get arcadeBody(): Phaser.Physics.Arcade.Body {
    return this.body as Phaser.Physics.Arcade.Body;
  }

  public get isDead(): boolean {
    return this.deadFlag;
  }

  public get actionState(): PlayerActionState {
    return this.stateMachine.state;
  }

  public setRespawnPoint(x: number, y: number): void {
    this.respawnX = x;
    this.respawnY = y;
  }

  public unlockAbility(id: AbilityId): void {
    const slot = this.abilities.get(id);
    if (slot && !slot.isUnlocked) {
      slot.isUnlocked = true;
      this.emitVitals();
    }
  }

  public hasAbility(id: AbilityId): boolean {
    return this.abilities.get(id)?.isUnlocked ?? false;
  }

  public healFull(): void {
    this.currentHealth = this.maxHealth;
    this.emitVitals();
  }

  public updatePlayer(time: number, delta: number, input: InputSnapshot): void {
    if (this.deadFlag) {
      return;
    }

    const cfg = GAMEPLAY_CONFIG.player;
    const body = this.arcadeBody;
    const dtSec = delta / 1000;

    // Tick timers
    this.coyoteTimerMs = Math.max(0, this.coyoteTimerMs - delta);
    this.jumpBufferTimerMs = Math.max(0, this.jumpBufferTimerMs - delta);
    this.wallJumpLockTimerMs = Math.max(0, this.wallJumpLockTimerMs - delta);
    this.dashTimerMs = Math.max(0, this.dashTimerMs - delta);
    this.attackTimerMs = Math.max(0, this.attackTimerMs - delta);
    this.hurtTimerMs = Math.max(0, this.hurtTimerMs - delta);

    if (this.invulnerableTimerMs > 0) {
      this.invulnerableTimerMs = Math.max(0, this.invulnerableTimerMs - delta);
      this.setAlpha(Math.floor(time / 65) % 2 === 0 ? 0.45 : 1);
      if (this.invulnerableTimerMs === 0) {
        this.setAlpha(1);
      }
    }

    const onGround = body.blocked.down;
    if (onGround) {
      this.coyoteTimerMs = cfg.coyoteTimeMs;
      this.airJumpsRemaining = this.hasAbility('harmonic_lift') ? 1 : 0;
    }

    // Wall detection
    const wallLeft = body.blocked.left;
    const wallRight = body.blocked.right;
    this.wallContactDir = wallLeft ? -1 : wallRight ? 1 : 0;
    const pushingIntoWall =
      (wallLeft && input.moveX === -1) || (wallRight && input.moveX === 1);
    this.isWallSliding =
      !onGround &&
      this.hasAbility('wall_cling') &&
      this.wallContactDir !== 0 &&
      pushingIntoWall &&
      body.velocity.y > 0;

    // Buffer jump press
    if (input.jumpJustPressed) {
      this.jumpBufferTimerMs = cfg.jumpBufferMs;
    }

    // Phase Dash (if unlocked)
    const dashSlot = this.abilities.get('phase_dash');
    if (
      input.dashJustPressed &&
      this.hurtTimerMs <= 0 &&
      dashSlot &&
      dashSlot.canActivate(time)
    ) {
      dashSlot.markUsed(time);
      this.dashTimerMs = cfg.dashDurationMs;
      this.attackTimerMs = 0;
      this.slashSprite.setVisible(false);
      if (input.moveX !== 0) {
        this.facing = input.moveX;
      }
      body.setAllowGravity(false);
      body.setVelocity(this.facing * cfg.dashSpeed, 0);
      this.dustEmitter.emitParticleAt(this.x, this.y + 8, 8);
    }

    if (this.dashTimerMs > 0) {
      body.setVelocity(this.facing * cfg.dashSpeed, 0);
    } else {
      body.setAllowGravity(true);

      // Horizontal movement (respects hurt & wall-jump impulse lock)
      if (this.hurtTimerMs <= 0 && this.wallJumpLockTimerMs <= 0) {
        const accel = onGround ? cfg.groundAcceleration : cfg.airAcceleration;
        const decel = onGround ? cfg.groundDeceleration : cfg.airDeceleration;

        if (input.moveX !== 0) {
          this.facing = input.moveX;
          const nextVx = Phaser.Math.Clamp(
            body.velocity.x + input.moveX * accel * dtSec,
            -cfg.maxRunSpeed,
            cfg.maxRunSpeed,
          );
          body.setVelocityX(nextVx);
        } else {
          const dv = decel * dtSec;
          if (Math.abs(body.velocity.x) <= dv) {
            body.setVelocityX(0);
          } else {
            body.setVelocityX(body.velocity.x - Math.sign(body.velocity.x) * dv);
          }
        }
      }

      // Jump execution: ground/coyote -> wall jump -> harmonic double jump
      if (this.jumpBufferTimerMs > 0 && this.hurtTimerMs <= 0) {
        if (this.coyoteTimerMs > 0) {
          body.setVelocityY(cfg.jumpVelocity);
          this.coyoteTimerMs = 0;
          this.jumpBufferTimerMs = 0;
          this.dustEmitter.emitParticleAt(this.x, this.y + 18, 6);
        } else if (
          this.hasAbility('wall_cling') &&
          !onGround &&
          this.wallContactDir !== 0
        ) {
          const kickDir = -this.wallContactDir as -1 | 1;
          this.facing = kickDir;
          body.setVelocity(kickDir * cfg.wallJumpVelocityX, cfg.wallJumpVelocityY);
          this.wallJumpLockTimerMs = cfg.wallJumpLockMs;
          this.jumpBufferTimerMs = 0;
          this.dustEmitter.emitParticleAt(this.x + this.wallContactDir * 10, this.y, 6);
        } else if (this.airJumpsRemaining > 0) {
          this.airJumpsRemaining -= 1;
          body.setVelocityY(cfg.doubleJumpVelocity);
          this.jumpBufferTimerMs = 0;
          this.dustEmitter.emitParticleAt(this.x, this.y + 14, 8);
        }
      }

      // Variable jump height cut
      if (input.jumpJustReleased && body.velocity.y < 0) {
        body.setVelocityY(body.velocity.y * cfg.jumpCutMultiplier);
      }

      // Apex hang time modulation + wall slide cap
      if (!onGround && Math.abs(body.velocity.y) < cfg.apexVelocityThreshold) {
        body.setGravityY(
          GAMEPLAY_CONFIG.world.gravityY * (cfg.apexGravityMultiplier - 1),
        );
      } else {
        body.setGravityY(0);
      }

      if (this.isWallSliding && body.velocity.y > cfg.wallSlideMaxSpeed) {
        body.setVelocityY(cfg.wallSlideMaxSpeed);
      }
    }

    // Melee Tuning-Blade strike
    const attackSlot = this.abilities.get('melee_blade');
    if (
      input.attackJustPressed &&
      this.hurtTimerMs <= 0 &&
      this.dashTimerMs <= 0 &&
      attackSlot &&
      attackSlot.canActivate(time)
    ) {
      attackSlot.markUsed(time);
      this.attackTimerMs = cfg.attackDurationMs;
      const direction: AttackDirection =
        input.moveY === -1 ? 'up' : input.moveY === 1 && !onGround ? 'down' : 'forward';
      this.positionSlashArc(direction);
    }

    if (this.attackTimerMs > 0) {
      this.slashSprite.setPosition(
        this.x + (this.slashSprite.getData('offsetX') as number),
        this.y + (this.slashSprite.getData('offsetY') as number),
      );
    } else if (this.slashSprite.visible) {
      this.slashSprite.setVisible(false);
    }

    // Sprite flip
    this.setFlipX(this.facing === -1);

    // Animation state machine update
    const { state, changed } = this.stateMachine.evaluate({
      isDead: this.deadFlag,
      isHurt: this.hurtTimerMs > 0,
      isDashing: this.dashTimerMs > 0,
      isAttacking: this.attackTimerMs > 0,
      isWallSliding: this.isWallSliding,
      onGround,
      velocityX: body.velocity.x,
      velocityY: body.velocity.y,
    });

    if (changed) {
      this.applyAnimationForState(state);
      gameEvents.emit('player:state', { state });
    }
  }

  public takeDamage(packet: DamagePacket): boolean {
    if (this.deadFlag || this.invulnerableTimerMs > 0) {
      return false;
    }

    const cfg = GAMEPLAY_CONFIG.player;
    this.currentHealth = Math.max(0, this.currentHealth - packet.amount);
    this.hurtTimerMs = cfg.hurtDurationMs;
    this.invulnerableTimerMs = cfg.invulnerableDurationMs;
    this.dashTimerMs = 0;
    this.attackTimerMs = 0;
    this.slashSprite.setVisible(false);

    const pushDir = this.x < packet.sourceX ? -1 : 1;
    const kbX = packet.knockbackX ?? cfg.knockbackX;
    const kbY = packet.knockbackY ?? cfg.knockbackY;
    this.arcadeBody.setAllowGravity(true);
    this.arcadeBody.setVelocity(pushDir * kbX, kbY);

    this.scene.cameras.main.shake(
      GAMEPLAY_CONFIG.camera.damageShakeDurationMs,
      GAMEPLAY_CONFIG.camera.damageShakeIntensity,
    );

    this.emitVitals();

    if (this.currentHealth <= 0) {
      this.triggerDeath();
    } else if (packet.isEnvironmental) {
      // Brief recovery back onto safe checkpoint ground if falling into molten slag
      this.scene.time.delayedCall(GAMEPLAY_CONFIG.hazards.hazardRespawnDelayMs, () => {
        if (!this.deadFlag && this.active) {
          this.setPosition(this.respawnX, this.respawnY);
          this.arcadeBody.setVelocity(0, 0);
        }
      });
    }

    return true;
  }

  private triggerDeath(): void {
    this.deadFlag = true;
    this.arcadeBody.setVelocity(0, 0);
    this.arcadeBody.setAllowGravity(false);
    this.play(PLAYER_ANIMS.DEATH);
    gameEvents.emit('player:state', { state: 'DEATH' });
    gameEvents.emit('ui:banner', {
      text: 'VESSEL SHATTERED — REFORMING AT BRAZIER',
      durationMs: 1400,
    });

    this.scene.time.delayedCall(GAMEPLAY_CONFIG.player.deathRespawnDelayMs, () => {
      if (!this.active) {
        return;
      }
      this.respawn();
    });
  }

  private respawn(): void {
    this.deadFlag = false;
    this.currentHealth = this.maxHealth;
    this.hurtTimerMs = 0;
    this.invulnerableTimerMs = 600;
    this.setAlpha(1);
    this.setPosition(this.respawnX, this.respawnY);
    this.arcadeBody.setAllowGravity(true);
    this.arcadeBody.setVelocity(0, 0);
    this.stateMachine.reset();
    this.play(PLAYER_ANIMS.IDLE);
    this.emitVitals();
    gameEvents.emit('player:state', { state: 'IDLE' });
  }

  private positionSlashArc(direction: AttackDirection): void {
    const cfg = GAMEPLAY_CONFIG.player;
    let ox = this.facing * cfg.attackReachX * 0.78;
    let oy = 0;
    let angle = this.facing === 1 ? 0 : 180;

    if (direction === 'up') {
      ox = 0;
      oy = -cfg.attackReachY * 0.85;
      angle = -90;
    } else if (direction === 'down') {
      ox = 0;
      oy = cfg.attackReachY * 0.85;
      angle = 90;
    }

    this.slashSprite
      .setData('offsetX', ox)
      .setData('offsetY', oy)
      .setPosition(this.x + ox, this.y + oy)
      .setAngle(angle)
      .setAlpha(0.95)
      .setVisible(true);
  }

  private applyAnimationForState(state: PlayerActionState): void {
    const map: Record<PlayerActionState, string> = {
      IDLE: PLAYER_ANIMS.IDLE,
      RUN: PLAYER_ANIMS.RUN,
      JUMP: PLAYER_ANIMS.JUMP,
      FALL: PLAYER_ANIMS.FALL,
      WALL_SLIDE: PLAYER_ANIMS.WALL_SLIDE,
      ATTACK: PLAYER_ANIMS.ATTACK,
      DASH: PLAYER_ANIMS.DASH,
      HURT: PLAYER_ANIMS.HURT,
      DEATH: PLAYER_ANIMS.DEATH,
    };
    this.play(map[state], true);
  }

  private emitVitals(): void {
    const unlocked: AbilityId[] = [];
    for (const slot of this.abilities.values()) {
      if (slot.isUnlocked) {
        unlocked.push(slot.id);
      }
    }
    gameEvents.emit('player:vitals', {
      health: this.currentHealth,
      maxHealth: this.maxHealth,
      shards: this.shards,
      abilities: unlocked,
    });
  }

  public override destroy(fromScene?: boolean): void {
    this.slashSprite.destroy();
    this.dustEmitter.destroy();
    super.destroy(fromScene);
  }
}
