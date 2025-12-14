import { useRef, useEffect, useCallback, useState } from "react";
import type { Ball, Vector2D, GameState } from "@shared/schema";
import {
  TABLE,
  getPockets,
  BALL_RADIUS,
  distance,
  normalize,
  subtract,
  add,
  scale,
} from "@/lib/gameConstants";

interface PoolTableProps {
  gameState: GameState;
  aimDirection: Vector2D | null;
  power: number;
  isCharging: boolean;
  onAimUpdate: (direction: Vector2D | null) => void;
  onStartCharging: () => void;
  onUpdatePower: (power: number) => void;
  onShoot: () => void;
  onPlaceCueBall: (pos: Vector2D) => void;
}

export function PoolTable({
  gameState,
  aimDirection,
  power,
  isCharging,
  onAimUpdate,
  onStartCharging,
  onUpdatePower,
  onShoot,
  onPlaceCueBall,
}: PoolTableProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [tableScale, setTableScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dragStartRef = useRef<Vector2D | null>(null);
  const isDraggingRef = useRef(false);

  useEffect(() => {
    const updateScale = () => {
      if (!containerRef.current) return;
      const containerWidth = containerRef.current.clientWidth;
      const containerHeight = containerRef.current.clientHeight;
      const scaleX = containerWidth / TABLE.width;
      const scaleY = containerHeight / TABLE.height;
      const newScale = Math.min(scaleX, scaleY, 1.5);
      setTableScale(newScale);
      setOffset({
        x: (containerWidth - TABLE.width * newScale) / 2,
        y: (containerHeight - TABLE.height * newScale) / 2,
      });
    };

    updateScale();
    window.addEventListener("resize", updateScale);
    return () => window.removeEventListener("resize", updateScale);
  }, []);

  const canvasToTable = useCallback(
    (clientX: number, clientY: number): Vector2D => {
      const canvas = canvasRef.current;
      if (!canvas) return { x: 0, y: 0 };
      const rect = canvas.getBoundingClientRect();
      return {
        x: (clientX - rect.left) / tableScale,
        y: (clientY - rect.top) / tableScale,
      };
    },
    [tableScale]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (gameState.phase !== "aiming") return;
      const pos = canvasToTable(e.clientX, e.clientY);

      if (gameState.cueBallPlacement) {
        onPlaceCueBall(pos);
        return;
      }

      const cueBall = gameState.balls.find(
        (b) => b.number === 0 && !b.pocketed
      );
      if (!cueBall) return;

      dragStartRef.current = pos;
      isDraggingRef.current = true;
      onStartCharging();
    },
    [gameState, canvasToTable, onStartCharging, onPlaceCueBall]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      const pos = canvasToTable(e.clientX, e.clientY);

      if (gameState.cueBallPlacement) {
        return;
      }

      const cueBall = gameState.balls.find(
        (b) => b.number === 0 && !b.pocketed
      );
      if (!cueBall) return;

      if (isDraggingRef.current && dragStartRef.current) {
        const dist = distance(pos, cueBall.position);
        const maxDist = 200;
        const powerPercent = Math.min((dist / maxDist) * 100, 100);
        onUpdatePower(powerPercent);

        const direction = normalize(subtract(cueBall.position, pos));
        onAimUpdate(direction);
      } else if (gameState.phase === "aiming") {
        const direction = normalize(subtract(cueBall.position, pos));
        onAimUpdate(direction);
      }
    },
    [gameState, canvasToTable, onUpdatePower, onAimUpdate]
  );

  const handleMouseUp = useCallback(() => {
    if (isDraggingRef.current && power > 5) {
      onShoot();
    }
    isDraggingRef.current = false;
    dragStartRef.current = null;
    onUpdatePower(0);
  }, [power, onShoot, onUpdatePower]);

  const handleTouchStart = useCallback(
    (e: React.TouchEvent) => {
      if (gameState.phase !== "aiming") return;
      e.preventDefault();
      const touch = e.touches[0];
      const pos = canvasToTable(touch.clientX, touch.clientY);

      if (gameState.cueBallPlacement) {
        onPlaceCueBall(pos);
        return;
      }

      const cueBall = gameState.balls.find(
        (b) => b.number === 0 && !b.pocketed
      );
      if (!cueBall) return;

      dragStartRef.current = pos;
      isDraggingRef.current = true;
      onStartCharging();
    },
    [gameState, canvasToTable, onStartCharging, onPlaceCueBall]
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      e.preventDefault();
      const touch = e.touches[0];
      const pos = canvasToTable(touch.clientX, touch.clientY);

      const cueBall = gameState.balls.find(
        (b) => b.number === 0 && !b.pocketed
      );
      if (!cueBall) return;

      if (isDraggingRef.current && dragStartRef.current) {
        const dist = distance(pos, cueBall.position);
        const maxDist = 200;
        const powerPercent = Math.min((dist / maxDist) * 100, 100);
        onUpdatePower(powerPercent);

        const direction = normalize(subtract(cueBall.position, pos));
        onAimUpdate(direction);
      }
    },
    [gameState, canvasToTable, onUpdatePower, onAimUpdate]
  );

  const handleTouchEnd = useCallback(() => {
    if (isDraggingRef.current && power > 5) {
      onShoot();
    }
    isDraggingRef.current = false;
    dragStartRef.current = null;
    onUpdatePower(0);
  }, [power, onShoot, onUpdatePower]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.save();
    ctx.scale(tableScale, tableScale);

    ctx.fillStyle = "#1a3d2a";
    ctx.fillRect(0, 0, TABLE.width, TABLE.height);

    const cushion = TABLE.cushionWidth;
    const gradient = ctx.createLinearGradient(0, 0, TABLE.width, TABLE.height);
    gradient.addColorStop(0, "#5d3a1a");
    gradient.addColorStop(0.5, "#8b5a2b");
    gradient.addColorStop(1, "#5d3a1a");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, TABLE.width, cushion);
    ctx.fillRect(0, TABLE.height - cushion, TABLE.width, cushion);
    ctx.fillRect(0, 0, cushion, TABLE.height);
    ctx.fillRect(TABLE.width - cushion, 0, cushion, TABLE.height);

    const feltGradient = ctx.createRadialGradient(
      TABLE.width / 2,
      TABLE.height / 2,
      0,
      TABLE.width / 2,
      TABLE.height / 2,
      TABLE.width / 2
    );
    feltGradient.addColorStop(0, "#1e5c3a");
    feltGradient.addColorStop(1, "#0d4026");
    ctx.fillStyle = feltGradient;
    ctx.fillRect(
      cushion,
      cushion,
      TABLE.width - cushion * 2,
      TABLE.height - cushion * 2
    );

    ctx.strokeStyle = "#0a2e1a";
    ctx.lineWidth = 2;
    ctx.strokeRect(
      cushion,
      cushion,
      TABLE.width - cushion * 2,
      TABLE.height - cushion * 2
    );

    const pockets = getPockets();
    for (const pocket of pockets) {
      const pocketGradient = ctx.createRadialGradient(
        pocket.x,
        pocket.y,
        0,
        pocket.x,
        pocket.y,
        pocket.radius
      );
      pocketGradient.addColorStop(0, "#000000");
      pocketGradient.addColorStop(0.7, "#1a1a1a");
      pocketGradient.addColorStop(1, "#333333");
      ctx.fillStyle = pocketGradient;
      ctx.beginPath();
      ctx.arc(pocket.x, pocket.y, pocket.radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#4a3520";
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(TABLE.width * 0.25, cushion);
    ctx.lineTo(TABLE.width * 0.25, TABLE.height - cushion);
    ctx.stroke();
    ctx.setLineDash([]);

    for (const ball of gameState.balls) {
      if (ball.pocketed) continue;

      ctx.save();
      ctx.translate(ball.position.x, ball.position.y);

      const ballGradient = ctx.createRadialGradient(
        -ball.radius * 0.3,
        -ball.radius * 0.3,
        0,
        0,
        0,
        ball.radius
      );

      if (ball.number === 0) {
        ballGradient.addColorStop(0, "#ffffff");
        ballGradient.addColorStop(0.5, "#f0f0f0");
        ballGradient.addColorStop(1, "#cccccc");
      } else {
        const baseColor = ball.color;
        ballGradient.addColorStop(0, "#ffffff");
        ballGradient.addColorStop(0.3, baseColor);
        ballGradient.addColorStop(1, shadeColor(baseColor, -30));
      }

      ctx.beginPath();
      ctx.arc(0, 0, ball.radius, 0, Math.PI * 2);
      ctx.fillStyle = ballGradient;
      ctx.fill();

      if (ball.stripe && ball.number !== 0) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, 0, ball.radius, 0, Math.PI * 2);
        ctx.clip();

        ctx.fillStyle = "#ffffff";
        ctx.fillRect(
          -ball.radius,
          -ball.radius * 0.4,
          ball.radius * 2,
          ball.radius * 0.8
        );
        ctx.restore();
      }

      if (ball.number !== 0) {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(0, 0, ball.radius * 0.45, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#000000";
        ctx.font = `bold ${ball.radius * 0.7}px Inter, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(ball.number.toString(), 0, 1);
      }

      ctx.shadowColor = "rgba(0, 0, 0, 0.3)";
      ctx.shadowBlur = 4;
      ctx.shadowOffsetX = 2;
      ctx.shadowOffsetY = 2;

      ctx.restore();
    }

    const cueBall = gameState.balls.find((b) => b.number === 0 && !b.pocketed);
    if (
      cueBall &&
      aimDirection &&
      gameState.phase === "aiming" &&
      !gameState.cueBallPlacement
    ) {
      const lineLength = 150 + (power / 100) * 100;
      const endPoint = add(cueBall.position, scale(aimDirection, lineLength));

      ctx.strokeStyle = "rgba(255, 255, 255, 0.6)";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 4]);
      ctx.beginPath();
      ctx.moveTo(cueBall.position.x, cueBall.position.y);
      ctx.lineTo(endPoint.x, endPoint.y);
      ctx.stroke();
      ctx.setLineDash([]);

      const cueLength = 200;
      const cueStart = subtract(
        cueBall.position,
        scale(aimDirection, BALL_RADIUS + 5 + (power / 100) * 30)
      );
      const cueEnd = subtract(cueStart, scale(aimDirection, cueLength));

      const cueGradient = ctx.createLinearGradient(
        cueStart.x,
        cueStart.y,
        cueEnd.x,
        cueEnd.y
      );
      cueGradient.addColorStop(0, "#f5deb3");
      cueGradient.addColorStop(0.1, "#8b7355");
      cueGradient.addColorStop(1, "#4a3728");

      ctx.strokeStyle = cueGradient;
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cueStart.x, cueStart.y);
      ctx.lineTo(cueEnd.x, cueEnd.y);
      ctx.stroke();

      ctx.strokeStyle = "#1a1a1a";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(cueEnd.x, cueEnd.y);
      ctx.lineTo(
        cueEnd.x - aimDirection.x * 15,
        cueEnd.y - aimDirection.y * 15
      );
      ctx.stroke();
    }

    if (gameState.cueBallPlacement) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.3)";
      ctx.strokeStyle = "rgba(255, 255, 255, 0.6)";
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(
        TABLE.width * 0.25,
        TABLE.height / 2,
        BALL_RADIUS,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
  }, [gameState, aimDirection, power, tableScale]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full flex items-center justify-center"
      data-testid="pool-table-container"
    >
      <canvas
        ref={canvasRef}
        width={TABLE.width * tableScale}
        height={TABLE.height * tableScale}
        className="rounded-2xl shadow-2xl cursor-crosshair"
        style={{
          width: TABLE.width * tableScale,
          height: TABLE.height * tableScale,
        }}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        data-testid="pool-table-canvas"
      />
    </div>
  );
}

function shadeColor(color: string, percent: number): string {
  const num = parseInt(color.replace("#", ""), 16);
  const amt = Math.round(2.55 * percent);
  const R = (num >> 16) + amt;
  const G = ((num >> 8) & 0x00ff) + amt;
  const B = (num & 0x0000ff) + amt;
  return (
    "#" +
    (
      0x1000000 +
      (R < 255 ? (R < 1 ? 0 : R) : 255) * 0x10000 +
      (G < 255 ? (G < 1 ? 0 : G) : 255) * 0x100 +
      (B < 255 ? (B < 1 ? 0 : B) : 255)
    )
      .toString(16)
      .slice(1)
  );
}
