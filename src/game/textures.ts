import * as THREE from 'three';

/** Small procedural textures shared by every session (never disposed). */

let glow: THREE.Texture | null = null;
let blob: THREE.Texture | null = null;
let backdrop: THREE.Texture | null = null;
let scorch: THREE.Texture | null = null;
let wallMark: THREE.Texture | null = null;
let hazard: THREE.Texture | null = null;
let zombieFace: THREE.Texture | null = null;
let devilFace: THREE.Texture | null = null;

function canvasTexture(draw: (ctx: CanvasRenderingContext2D, size: number) => void): THREE.Texture {
  const canvas = document.createElement('canvas');
  const size = 128;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.userData.shared = true;
  return texture;
}

/** Soft white radial falloff for additive glow sprites. */
export function getGlowTexture(): THREE.Texture {
  if (!glow) {
    glow = canvasTexture((ctx, s) => {
      const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.18, 'rgba(255,255,255,0.75)');
      g.addColorStop(0.45, 'rgba(255,255,255,0.22)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
    });
  }
  return glow;
}

/** Charred ground decal left by explosions (original `Draw_ScorchMark`). */
export function getScorchTexture(): THREE.Texture {
  if (!scorch) {
    scorch = canvasTexture((ctx, s) => {
      const c = s / 2;
      const g = ctx.createRadialGradient(c, c, 0, c, c, c * 0.86);
      g.addColorStop(0, 'rgba(12,9,7,0.92)');
      g.addColorStop(0.45, 'rgba(28,20,14,0.68)');
      g.addColorStop(0.78, 'rgba(46,33,22,0.24)');
      g.addColorStop(1, 'rgba(30,22,16,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
      // Broken, sooty edge instead of a perfect circle.
      ctx.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < 26; i++) {
        const a = (i / 26) * Math.PI * 2 + Math.random() * 0.16;
        const r = c * (0.7 + Math.random() * 0.2);
        ctx.beginPath();
        ctx.arc(c + Math.cos(a) * r, c + Math.sin(a) * r, 2 + Math.random() * 7, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
    });
  }
  return scorch;
}

/** Small dark impact/crack decal for wall hits (original `Effect.WallMark`). */
export function getWallMarkTexture(): THREE.Texture {
  if (!wallMark) {
    wallMark = canvasTexture((ctx, s) => {
      const c = s / 2;
      const g = ctx.createRadialGradient(c, c, 0, c, c, c * 0.52);
      g.addColorStop(0, 'rgba(9,7,5,0.95)');
      g.addColorStop(0.38, 'rgba(20,15,11,0.8)');
      g.addColorStop(0.72, 'rgba(30,22,16,0.32)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
      // Radiating cracks.
      ctx.strokeStyle = 'rgba(14,10,7,0.8)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2 + Math.random() * 0.5;
        const len = c * (0.3 + Math.random() * 0.26);
        ctx.beginPath();
        ctx.moveTo(c + Math.cos(a) * 3, c + Math.sin(a) * 3);
        ctx.lineTo(c + Math.cos(a) * len, c + Math.sin(a) * len);
        ctx.stroke();
      }
      // Pale chipped rim.
      ctx.strokeStyle = 'rgba(205,195,175,0.28)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(c, c, c * 0.2, 0, Math.PI * 2);
      ctx.stroke();
    });
  }
  return wallMark;
}

/** Dark radial backdrop; replaces the pure-black void behind the level. */
export function getBackdropTexture(): THREE.Texture {
  if (!backdrop) {
    backdrop = canvasTexture((ctx, s) => {
      const g = ctx.createRadialGradient(s / 2, s * 0.42, s * 0.05, s / 2, s / 2, s * 0.75);
      g.addColorStop(0, '#1f2940');
      g.addColorStop(0.5, '#121824');
      g.addColorStop(1, '#07090d');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
    });
  }
  return backdrop;
}

/** Dark elliptical falloff used as a cheap contact shadow under characters. */
export function getBlobTexture(): THREE.Texture {
  if (!blob) {
    blob = canvasTexture((ctx, s) => {
      const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      g.addColorStop(0, 'rgba(0,0,0,0.85)');
      g.addColorStop(0.45, 'rgba(0,0,0,0.4)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
    });
  }
  return blob;
}

/** Yellow/black diagonal hazard wrap for explosive barrels. */
export function getHazardTexture(): THREE.Texture {
  if (!hazard) {
    hazard = canvasTexture((ctx, s) => {
      ctx.fillStyle = '#dda51f';
      ctx.fillRect(0, 0, s, s);
      ctx.save();
      ctx.translate(s / 2, s / 2);
      ctx.rotate(-Math.PI / 4);
      for (let x = -s * 1.5; x < s * 1.5; x += 34) {
        ctx.fillStyle = '#17130f';
        ctx.fillRect(x, -s, 10, s * 2);
      }
      ctx.restore();
      // Worn metal scratches, kept subtle so the band still reads at distance.
      ctx.globalAlpha = 0.22;
      ctx.strokeStyle = '#f8e6b0';
      ctx.lineWidth = 1;
      for (let i = 0; i < 9; i++) {
        const y = 10 + (i * 15) % 108;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(s, y + 5);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    });
    hazard.wrapS = hazard.wrapT = THREE.RepeatWrapping;
    hazard.repeat.set(2, 1);
    hazard.magFilter = THREE.NearestFilter;
    hazard.minFilter = THREE.NearestFilter;
  }
  return hazard;
}

/**
 * A small transparent face decal for the otherwise blank zombie/devil heads.
 * Drawn in canvas space and applied to a plane just in front of the head box.
 */
export function getFaceTexture(kind: 'zombie' | 'devil'): THREE.Texture {
  if (kind === 'zombie') {
    if (!zombieFace) {
      zombieFace = canvasTexture((ctx, s) => {
        ctx.clearRect(0, 0, s, s);
        // Sunken sockets.
        ctx.fillStyle = 'rgba(18, 20, 12, 0.86)';
        for (const x of [43, 85]) {
          ctx.beginPath();
          ctx.ellipse(x, 49, 12, 9, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        // Sickly orange-red eyes.
        ctx.save();
        ctx.shadowColor = '#ff4b21';
        ctx.shadowBlur = 16;
        ctx.fillStyle = '#ff6a32';
        for (const x of [43, 85]) {
          ctx.beginPath();
          ctx.ellipse(x, 49, 5.5, 4, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        // Stitched mouth.
        ctx.strokeStyle = 'rgba(24, 18, 12, 0.92)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(44, 79);
        ctx.quadraticCurveTo(64, 86, 84, 78);
        ctx.stroke();
        ctx.lineWidth = 2;
        for (let i = 0; i < 5; i++) {
          const x = 48 + i * 8;
          ctx.beginPath();
          ctx.moveTo(x, 76);
          ctx.lineTo(x + 2, 87);
          ctx.stroke();
        }
        // A rough scar across one brow.
        ctx.strokeStyle = 'rgba(52, 70, 40, 0.9)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(70, 26);
        ctx.lineTo(78, 38);
        ctx.stroke();
      });
      zombieFace.magFilter = THREE.NearestFilter;
      zombieFace.minFilter = THREE.NearestFilter;
    }
    return zombieFace;
  }

  if (!devilFace) {
    devilFace = canvasTexture((ctx, s) => {
      ctx.clearRect(0, 0, s, s);
      // Angry brow shadow.
      ctx.fillStyle = 'rgba(24, 3, 2, 0.65)';
      ctx.beginPath();
      ctx.moveTo(28, 34);
      ctx.lineTo(62, 44);
      ctx.lineTo(92, 32);
      ctx.lineTo(96, 48);
      ctx.lineTo(64, 58);
      ctx.lineTo(28, 50);
      ctx.closePath();
      ctx.fill();
      // Molten yellow eyes.
      ctx.save();
      ctx.shadowColor = '#ffb21e';
      ctx.shadowBlur = 18;
      ctx.fillStyle = '#ffd23e';
      ctx.beginPath();
      ctx.moveTo(34, 52);
      ctx.lineTo(53, 48);
      ctx.lineTo(47, 61);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(74, 48);
      ctx.lineTo(93, 52);
      ctx.lineTo(80, 61);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      // Jagged grin.
      ctx.fillStyle = 'rgba(26, 4, 3, 0.94)';
      ctx.beginPath();
      ctx.moveTo(38, 80);
      ctx.lineTo(52, 76);
      ctx.lineTo(62, 84);
      ctx.lineTo(72, 76);
      ctx.lineTo(90, 81);
      ctx.lineTo(82, 98);
      ctx.lineTo(47, 98);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#d9c7a2';
      for (const x of [48, 62, 76]) {
        ctx.beginPath();
        ctx.moveTo(x, 82);
        ctx.lineTo(x + 6, 82);
        ctx.lineTo(x + 3, 92);
        ctx.closePath();
        ctx.fill();
      }
    });
    devilFace.magFilter = THREE.NearestFilter;
    devilFace.minFilter = THREE.NearestFilter;
  }
  return devilFace;
}
