import Phaser from 'phaser';
import { GAMEPLAY_CONFIG } from '../../config/gameplayConfig';
import { ASSET_KEYS, PLAYER_ANIMS, PLAYER_FRAME_SIZE } from './AssetManifest';

/**
 * TEMPORARY REPLACEABLE PROCEDURAL ASSET PIPELINE.
 *
 * These canvas-baked textures are structured dark-fantasy placeholders designed
 * for gameplay validation, silhouette readability, and animation state testing.
 * They are NOT finished hand-painted artwork. Production TexturePacker/Aseprite
 * atlases will replace these textures cleanly through ASSET_KEYS.
 */
export class ProceduralAtlasFactory {
  public static ensurePlaceholders(scene: Phaser.Scene): void {
    if (!scene.textures.exists(ASSET_KEYS.PLAYER_SHEET)) {
      this.createPlayerSheet(scene);
    }
    if (!scene.textures.exists(ASSET_KEYS.SLASH_ARC)) {
      this.createSlashArcTexture(scene);
    }
    if (!scene.textures.exists(ASSET_KEYS.TILES_ASH_KILN)) {
      this.createAshKilnTileset(scene);
    }
    if (!scene.textures.exists(ASSET_KEYS.BRAZIER_SHEET)) {
      this.createBrazierSheet(scene);
    }
    if (!scene.textures.exists(ASSET_KEYS.PARTICLE_EMBER)) {
      this.createParticleTexture(scene, ASSET_KEYS.PARTICLE_EMBER, '#ffae52', '#ff6426');
    }
    if (!scene.textures.exists(ASSET_KEYS.PARTICLE_DUST)) {
      this.createParticleTexture(scene, ASSET_KEYS.PARTICLE_DUST, '#d8cfc0', '#7e766b');
    }

    this.registerPlayerAnimations(scene);
  }

  private static createPlayerSheet(scene: Phaser.Scene): void {
    const fw = PLAYER_FRAME_SIZE.width;
    const fh = PLAYER_FRAME_SIZE.height;
    const totalFrames = 14;
    const tex = scene.textures.createCanvas(ASSET_KEYS.PLAYER_SHEET, fw * totalFrames, fh);
    if (!tex) {
      throw new Error('Failed to create procedural canvas texture for player sheet.');
    }

    const ctx = tex.getContext();
    ctx.clearRect(0, 0, fw * totalFrames, fh);

    // Frame layout:
    // 0-1: Idle | 2-5: Run | 6: Jump | 7: Fall | 8: Wall Slide
    // 9-10: Attack | 11: Dash | 12: Hurt | 13: Death
    for (let i = 0; i < totalFrames; i++) {
      const ox = i * fw;
      this.drawVirelFrame(ctx, ox, 0, i);
      tex.add(i, 0, ox, 0, fw, fh);
    }

    tex.refresh();
  }

  private static drawVirelFrame(
    ctx: CanvasRenderingContext2D,
    ox: number,
    oy: number,
    frame: number,
  ): void {
    ctx.save();
    ctx.translate(ox, oy);

    const isHurt = frame === 12;
    const isDeath = frame === 13;
    const isDash = frame === 11;
    const isAttack = frame === 9 || frame === 10;
    const isWall = frame === 8;

    const bob =
      frame === 1 ? 1 : frame === 3 || frame === 5 ? -1.5 : frame === 6 ? -2 : frame === 7 ? 1 : 0;
    const lean =
      frame >= 2 && frame <= 5 ? 2 : isDash ? 5 : isAttack ? 3 : isWall ? -3 : isHurt ? -4 : 0;

    if (isDeath) {
      ctx.globalAlpha = 0.65;
      ctx.fillStyle = '#252638';
      ctx.beginPath();
      ctx.ellipse(24, 42, 14, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ddd6c7';
      ctx.beginPath();
      ctx.arc(28, 38, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    // Trailing dark mantle silhouette
    ctx.fillStyle = isHurt ? '#f0e7db' : isDash ? '#405d72' : '#1b1d2e';
    ctx.beginPath();
    ctx.moveTo(22 + lean, 19 + bob);
    const cloakFlare = frame >= 2 && frame <= 5 ? -9 : isDash ? -14 : frame === 6 ? -5 : -6;
    ctx.lineTo(14 + cloakFlare, 41 + bob);
    ctx.lineTo(25 + lean * 0.4, 43 + bob);
    ctx.lineTo(31 + lean * 0.6, 40 + bob);
    ctx.lineTo(28 + lean, 19 + bob);
    ctx.closePath();
    ctx.fill();

    // Subtle rim highlight along mantle edge
    ctx.strokeStyle = isDash ? '#74d7dc' : '#4a5070';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Legs (animated stride)
    ctx.strokeStyle = '#12121b';
    ctx.lineWidth = 3;
    const stride =
      frame === 2 ? 5 : frame === 3 ? 2 : frame === 4 ? -5 : frame === 5 ? -2 : frame === 6 ? 3 : 0;
    ctx.beginPath();
    ctx.moveTo(22, 37 + bob);
    ctx.lineTo(21 - stride, 46);
    ctx.moveTo(26, 37 + bob);
    ctx.lineTo(27 + stride, 46);
    ctx.stroke();

    // Copper collar / shoulder clasp
    ctx.fillStyle = '#b47a44';
    ctx.fillRect(19 + lean, 19 + bob, 10, 3);

    // Cracked porcelain-and-smoked-glass helm
    ctx.fillStyle = isHurt ? '#ffffff' : '#dfd7c8';
    ctx.beginPath();
    ctx.ellipse(24 + lean, 13 + bob, 7.5, 6.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Smoked-glass visor faceplate
    ctx.fillStyle = '#171722';
    ctx.beginPath();
    ctx.ellipse(26 + lean, 13.5 + bob, 4.5, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Glowing resonance eye slit
    ctx.fillStyle = isDash ? '#7aeef2' : isHurt ? '#ff595e' : '#f4a24c';
    ctx.fillRect(25.5 + lean, 12.5 + bob, 4, 2);

    // Tuning-blade carried at hip or swung forward
    ctx.strokeStyle = isAttack ? '#f8cb7c' : '#c69a5c';
    ctx.lineWidth = isAttack ? 2.4 : 1.8;
    ctx.beginPath();
    if (isAttack) {
      ctx.moveTo(26 + lean, 25 + bob);
      ctx.lineTo(44, frame === 9 ? 16 : 30);
    } else {
      ctx.moveTo(21 + lean, 28 + bob);
      ctx.lineTo(10 + lean * 0.4, 22 + bob);
    }
    ctx.stroke();

    ctx.restore();
  }

  private static createSlashArcTexture(scene: Phaser.Scene): void {
    const w = 52;
    const h = 44;
    const tex = scene.textures.createCanvas(ASSET_KEYS.SLASH_ARC, w, h);
    if (!tex) {
      return;
    }
    const ctx = tex.getContext();
    ctx.clearRect(0, 0, w, h);

    const grad = ctx.createLinearGradient(8, 22, 48, 22);
    grad.addColorStop(0, 'rgba(226, 135, 56, 0.05)');
    grad.addColorStop(0.55, 'rgba(247, 198, 121, 0.72)');
    grad.addColorStop(1, 'rgba(255, 245, 224, 0.96)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(10, 6);
    ctx.quadraticCurveTo(46, 22, 10, 38);
    ctx.quadraticCurveTo(30, 22, 10, 6);
    ctx.closePath();
    ctx.fill();
    tex.refresh();
  }

  private static createAshKilnTileset(scene: Phaser.Scene): void {
    const s = GAMEPLAY_CONFIG.world.tileSize;
    const tileCount = 4;
    const tex = scene.textures.createCanvas(ASSET_KEYS.TILES_ASH_KILN, s * tileCount, s);
    if (!tex) {
      throw new Error('Failed to create procedural Ash-Kiln tileset.');
    }
    const ctx = tex.getContext();

    // Tile 0: Obsidian Ash-Brick
    this.drawBrickTile(ctx, 0, s, '#1c1b26', '#2a2838', '#100f17', false);
    // Tile 1: Floor Slab with warm soot/ash top bevel
    this.drawBrickTile(ctx, s, s, '#21202e', '#343146', '#100f17', true);
    // Tile 2: Kiln-Trimmed Pillar Brick with faint ember vein
    this.drawBrickTile(ctx, s * 2, s, '#201c28', '#332b3d', '#110e17', false);
    ctx.fillStyle = 'rgba(226, 135, 56, 0.45)';
    ctx.fillRect(s * 2 + 13, 0, 2, s);
    ctx.fillStyle = 'rgba(255, 196, 118, 0.55)';
    ctx.fillRect(s * 2 + 13, 6, 1, 14);
    // Tile 3: Vitreous Glass Shelf
    ctx.fillStyle = '#1b2c36';
    ctx.fillRect(s * 3, 0, s, s);
    ctx.fillStyle = '#40707c';
    ctx.fillRect(s * 3, 0, s, 5);
    ctx.strokeStyle = '#73b3bd';
    ctx.lineWidth = 1;
    ctx.strokeRect(s * 3 + 1.5, 1.5, s - 3, s - 3);
    ctx.beginPath();
    ctx.moveTo(s * 3 + 6, 6);
    ctx.lineTo(s * 3 + 18, 22);
    ctx.stroke();

    tex.refresh();
  }

  private static drawBrickTile(
    ctx: CanvasRenderingContext2D,
    x: number,
    s: number,
    base: string,
    highlight: string,
    mortar: string,
    hasTopCap: boolean,
  ): void {
    ctx.fillStyle = base;
    ctx.fillRect(x, 0, s, s);

    ctx.strokeStyle = mortar;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, s / 2);
    ctx.lineTo(x + s, s / 2);
    ctx.moveTo(x + s / 2, 0);
    ctx.lineTo(x + s / 2, s / 2);
    ctx.moveTo(x + s / 4, s / 2);
    ctx.lineTo(x + s / 4, s);
    ctx.stroke();

    ctx.fillStyle = highlight;
    ctx.fillRect(x + 2, 2, s / 2 - 4, 2);
    ctx.fillRect(x + s / 2 + 2, 2, s / 2 - 4, 2);

    if (hasTopCap) {
      ctx.fillStyle = '#4e485f';
      ctx.fillRect(x, 0, s, 4);
      ctx.fillStyle = '#8b7e72';
      ctx.fillRect(x + 2, 0, s - 4, 1.5);
    }
  }

  private static createBrazierSheet(scene: Phaser.Scene): void {
    const fw = 36;
    const fh = 48;
    const tex = scene.textures.createCanvas(ASSET_KEYS.BRAZIER_SHEET, fw * 2, fh);
    if (!tex) {
      return;
    }
    const ctx = tex.getContext();

    for (let state = 0; state < 2; state++) {
      const ox = state * fw;
      // Iron pedestal
      ctx.fillStyle = '#2c2934';
      ctx.fillRect(ox + 10, 42, 16, 6);
      ctx.fillRect(ox + 14, 26, 8, 16);
      // Brass bowl
      ctx.fillStyle = '#8e6d45';
      ctx.beginPath();
      ctx.moveTo(ox + 6, 22);
      ctx.lineTo(ox + 30, 22);
      ctx.lineTo(ox + 25, 30);
      ctx.lineTo(ox + 11, 30);
      ctx.closePath();
      ctx.fill();

      if (state === 1) {
        // Lit resonance flame
        const flameGrad = ctx.createRadialGradient(ox + 18, 17, 2, ox + 18, 16, 13);
        flameGrad.addColorStop(0, '#fff4cf');
        flameGrad.addColorStop(0.5, '#f29838');
        flameGrad.addColorStop(1, 'rgba(226, 98, 34, 0)');
        ctx.fillStyle = flameGrad;
        ctx.beginPath();
        ctx.arc(ox + 18, 16, 13, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Dormant ash embers
        ctx.fillStyle = '#4c4654';
        ctx.fillRect(ox + 11, 20, 14, 3);
      }

      tex.add(state, 0, ox, 0, fw, fh);
    }

    tex.refresh();
  }

  private static createParticleTexture(
    scene: Phaser.Scene,
    key: string,
    inner: string,
    outer: string,
  ): void {
    const tex = scene.textures.createCanvas(key, 8, 8);
    if (!tex) {
      return;
    }
    const ctx = tex.getContext();
    const grad = ctx.createRadialGradient(4, 4, 0.5, 4, 4, 4);
    grad.addColorStop(0, inner);
    grad.addColorStop(0.7, outer);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 8, 8);
    tex.refresh();
  }

  private static registerPlayerAnimations(scene: Phaser.Scene): void {
    const createAnim = (
      key: string,
      frames: number[],
      frameRate: number,
      repeat: number,
    ): void => {
      if (scene.anims.exists(key)) {
        return;
      }
      scene.anims.create({
        key,
        frames: frames.map((frame) => ({ key: ASSET_KEYS.PLAYER_SHEET, frame })),
        frameRate,
        repeat,
      });
    };

    createAnim(PLAYER_ANIMS.IDLE, [0, 1], 3, -1);
    createAnim(PLAYER_ANIMS.RUN, [2, 3, 4, 5], 10, -1);
    createAnim(PLAYER_ANIMS.JUMP, [6], 1, 0);
    createAnim(PLAYER_ANIMS.FALL, [7], 1, 0);
    createAnim(PLAYER_ANIMS.WALL_SLIDE, [8], 1, 0);
    createAnim(PLAYER_ANIMS.ATTACK, [9, 10], 14, 0);
    createAnim(PLAYER_ANIMS.DASH, [11], 1, 0);
    createAnim(PLAYER_ANIMS.HURT, [12], 1, 0);
    createAnim(PLAYER_ANIMS.DEATH, [13], 1, 0);
  }
}
