import { useEffect, useRef } from 'react';

export default function HeroIsometricMap3D() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 1152;
      const h = canvas.clientHeight || 400;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Base background
      ctx.fillStyle = '#F5F7FA';
      ctx.fillRect(0, 0, w, h);

      // Scale helper from 1200x420 virtual space
      const sx = w / 1200;
      const sy = h / 420;
      const s = Math.max(sx, sy);
      const ox = (w - 1200 * s) / 2;
      const oy = (h - 420 * s) / 2;

      ctx.save();
      ctx.translate(ox, oy);
      ctx.scale(s, s);

      // Helper for isometric diamond
      const poly = (pts: [number, number][], fill: string, shadow = false) => {
        ctx.save();
        if (shadow) {
          ctx.shadowColor = 'rgba(15, 26, 68, 0.12)';
          ctx.shadowBlur = 18;
          ctx.shadowOffsetX = 4;
          ctx.shadowOffsetY = 8;
        }
        ctx.beginPath();
        pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.restore();
      };

      // Soft park patches
      poly([[790, 250], [1030, 145], [1190, 220], [950, 330]], '#E2F3E7');
      poly([[40, 240], [230, 155], [370, 220], [180, 305]], '#E7F5EB');

      // Isometric road network (crisp white avenues)
      const drawRoad = (x1: number, y1: number, x2: number, y2: number, width: number) => {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = width;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.restore();
      };

      drawRoad(60, 375, 780, 55, 24);
      drawRoad(250, 425, 1020, 85, 22);
      drawRoad(510, 435, 1180, 140, 20);
      drawRoad(110, 130, 880, 430, 22);
      drawRoad(340, 55, 1140, 365, 20);
      drawRoad(-30, 235, 530, 445, 18);

      // Helper for realistic shaded 3D isometric building
      const drawBuilding = (cx: number, cy: number, rx: number, ry: number, height: number) => {
        // Ground ambient shadow
        poly(
          [
            [cx, cy + ry + 6],
            [cx + rx + 14, cy + 4],
            [cx + 10, cy - ry + 6],
            [cx - rx + 6, cy + 4],
          ],
          'rgba(15, 26, 68, 0.08)'
        );

        // Left face
        poly(
          [
            [cx - rx, cy - height],
            [cx, cy + ry - height],
            [cx, cy + ry],
            [cx - rx, cy],
          ],
          '#E2E8F0'
        );

        // Right face
        poly(
          [
            [cx, cy + ry - height],
            [cx + rx, cy - height],
            [cx + rx, cy],
            [cx, cy + ry],
          ],
          '#CBD5E1'
        );

        // Top roof
        poly(
          [
            [cx, cy - ry - height],
            [cx + rx, cy - height],
            [cx, cy + ry - height],
            [cx - rx, cy - height],
          ],
          '#FFFFFF'
        );
      };

      // Render 3D buildings back-to-front
      drawBuilding(560, 140, 34, 17, 36);
      drawBuilding(385, 175, 42, 21, 52);
      drawBuilding(910, 165, 40, 20, 48);
      drawBuilding(225, 245, 44, 22, 68);
      drawBuilding(460, 275, 36, 18, 42);
      drawBuilding(1050, 225, 34, 17, 38);

      // Stylized 3D trees with soft shadows
      const drawTree = (tx: number, ty: number, scale = 1) => {
        ctx.save();
        ctx.translate(tx, ty);
        ctx.scale(scale, scale);

        // Shadow
        ctx.beginPath();
        ctx.ellipse(4, 14, 12, 6, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(15, 26, 68, 0.1)';
        ctx.fill();

        // Trunk
        ctx.fillStyle = '#94A3B8';
        ctx.fillRect(-2.5, 4, 5, 10);

        // Left cone half
        poly([[0, -24], [-13, 8], [0, 10]], '#86EFAC');
        // Right cone half (shaded)
        poly([[0, -24], [13, 8], [0, 10]], '#4ADE80');

        ctx.restore();
      };

      drawTree(425, 330, 1.05);
      drawTree(458, 346, 0.9);
      drawTree(935, 250, 1.1);
      drawTree(975, 232, 0.95);
      drawTree(1010, 260, 0.85);

      // Active #0F1A44 Route Path
      ctx.save();
      ctx.shadowColor = 'rgba(15, 26, 68, 0.2)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
      ctx.beginPath();
      ctx.moveTo(275, 315);
      ctx.lineTo(585, 422);
      ctx.lineTo(820, 322);
      ctx.lineTo(930, 365);
      ctx.lineTo(1065, 305);
      ctx.strokeStyle = '#0F1A44';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
      ctx.restore();

      // Subtle dashed center highlight on route
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(275, 315);
      ctx.lineTo(585, 422);
      ctx.lineTo(820, 322);
      ctx.lineTo(930, 365);
      ctx.lineTo(1065, 305);
      ctx.strokeStyle = 'rgba(255,255,255,0.35)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 12]);
      ctx.stroke();
      ctx.restore();

      // Realistic shaded 3D Sedan on route
      const drawSedan = (sxPos: number, syPos: number, scale = 1) => {
        ctx.save();
        ctx.translate(sxPos, syPos);
        ctx.scale(scale, scale);

        // Soft car shadow
        ctx.beginPath();
        ctx.ellipse(0, 14, 34, 12, -0.25, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(15, 26, 68, 0.16)';
        ctx.fill();

        // Car lower body
        poly([[-32, 2], [-6, -12], [28, -10], [36, 2], [10, 14], [-28, 10]], '#CBD5E1');
        poly([[-28, 0], [-4, -12], [26, -10], [32, 0], [8, 10], [-28, 0]], '#FFFFFF');
        // Cabin & windshield
        poly([[-14, -2], [-2, -16], [18, -15], [24, -2], [8, 4]], '#0F1A44');
        poly([[-8, -12], [2, -16], [16, -15], [14, -8], [-2, -7]], '#F8FAFC');
        // Wheels
        ctx.fillStyle = '#0F1A44';
        ctx.beginPath();
        ctx.ellipse(-16, 10, 5, 6, 0, 0, Math.PI * 2);
        ctx.ellipse(16, 8, 5, 6, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      };

      drawSedan(685, 365, 1.05);
      drawSedan(515, 210, 0.65);

      // Driver Pin (Left)
      ctx.save();
      ctx.translate(275, 315);
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, 6, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(15, 26, 68, 0.18)';
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -34);
      ctx.strokeStyle = '#0F1A44';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, -52, 16, 0, Math.PI * 2);
      ctx.fillStyle = '#0F1A44';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(0, -52, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.restore();

      // Mechanic Arrival Ring (Right)
      ctx.save();
      ctx.translate(1065, 305);
      ctx.beginPath();
      ctx.ellipse(0, 0, 16, 8, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(15, 26, 68, 0.18)';
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, 0, 9, 5, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#0F1A44';
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, 0, 4, 2.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#F59E0B';
      ctx.fill();
      ctx.restore();

      ctx.restore();
    };

    draw();
    window.addEventListener('resize', draw);
    return () => window.removeEventListener('resize', draw);
  }, []);

  return (
    <div className="relative w-full max-w-6xl mx-auto mt-4 sm:mt-6 select-none">
      {/* Seamless white fades */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-20 sm:h-28 bg-gradient-to-b from-white via-white/85 to-transparent z-10" />
      <div className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-24 bg-gradient-to-r from-white to-transparent z-10" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-24 bg-gradient-to-l from-white to-transparent z-10" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-white to-transparent z-10" />

      {/* Floating Frosted Status Card */}
      <div className="relative sm:absolute sm:right-[14%] sm:top-[12%] z-20 mx-auto mb-4 sm:mb-0 w-[235px] sm:w-[252px] rounded-3xl bg-white/95 backdrop-blur-xl border border-slate-200/80 p-4 shadow-[0_24px_60px_-15px_rgba(15,26,68,0.16)]">
        <div className="flex items-center justify-between mb-1">
          <span className="text-[11px] font-semibold text-slate-400">Your Mechanic</span>
          <span className="w-2 h-2 rounded-full bg-[#F59E0B]" />
        </div>
        <div className="text-xs text-slate-500 font-medium">Arriving in</div>
        <div className="text-2xl font-extrabold text-[#0F1A44] tracking-tight mb-2">
          4 <span className="text-sm font-semibold text-slate-500">min</span>
        </div>

        <div className="mt-3">
          <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div className="h-full w-2/3 rounded-full bg-[#0F1A44]" />
          </div>
          <div className="flex justify-between text-[10px] font-semibold text-slate-400 mt-1.5">
            <span>Matched</span>
            <span className="text-[#0F1A44]">En route</span>
            <span>Arrived</span>
          </div>
        </div>
      </div>

      {/* Guaranteed 2D Canvas Isometric Map */}
      <canvas
        ref={canvasRef}
        className="w-full h-[270px] sm:h-[360px] md:h-[410px] block"
        aria-hidden="true"
      />
    </div>
  );
}
