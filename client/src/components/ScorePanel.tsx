import type { GameState, Player } from "@shared/schema";
import { BALL_COLORS } from "@/lib/gameConstants";
import { ThemeToggle } from "@/components/ThemeToggle";

interface ScorePanelProps {
  gameState: GameState;
}

function BallIndicator({ number, pocketed }: { number: number; pocketed: boolean }) {
  const ballInfo = BALL_COLORS[number];
  const isStripe = ballInfo.stripe;

  return (
    <div
      className={`relative w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-opacity ${
        pocketed ? "opacity-30" : "opacity-100"
      }`}
      style={{
        background: isStripe
          ? `linear-gradient(to bottom, ${ballInfo.color} 0%, ${ballInfo.color} 30%, white 30%, white 70%, ${ballInfo.color} 70%, ${ballInfo.color} 100%)`
          : ballInfo.color,
        boxShadow: "inset -2px -2px 4px rgba(0,0,0,0.3), inset 2px 2px 4px rgba(255,255,255,0.2)",
      }}
      data-testid={`ball-indicator-${number}`}
    >
      <span
        className="w-4 h-4 rounded-full bg-white flex items-center justify-center"
        style={{ fontSize: "10px", color: "#000" }}
      >
        {number}
      </span>
    </div>
  );
}

function PlayerCard({
  player,
  isCurrentTurn,
  balls,
}: {
  player: Player;
  isCurrentTurn: boolean;
  balls: number[];
}) {
  const pocketedSet = new Set(player.pocketedBalls);

  return (
    <div
      className={`p-4 rounded-xl transition-all ${
        isCurrentTurn
          ? "bg-primary/10 ring-2 ring-primary ring-offset-2 ring-offset-background"
          : "bg-card"
      }`}
      data-testid={`player-card-${player.id}`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div
            className={`w-3 h-3 rounded-full ${
              isCurrentTurn ? "bg-primary animate-pulse" : "bg-muted"
            }`}
          />
          <span className="font-semibold text-lg" data-testid={`text-player-name-${player.id}`}>
            {player.name}
          </span>
        </div>
        <span
          className="text-sm px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-medium"
          data-testid={`text-ball-type-${player.id}`}
        >
          {player.ballType === "solid"
            ? "Solids"
            : player.ballType === "stripe"
            ? "Stripes"
            : "Not assigned"}
        </span>
      </div>

      <div className="flex flex-wrap gap-1">
        {balls.map((num) => (
          <BallIndicator key={num} number={num} pocketed={pocketedSet.has(num)} />
        ))}
      </div>

      <div className="mt-3 text-sm text-muted-foreground">
        Pocketed: <span className="font-semibold text-foreground">{player.pocketedBalls.length}</span>
      </div>
    </div>
  );
}

export function ScorePanel({ gameState }: ScorePanelProps) {
  const solidBalls = [1, 2, 3, 4, 5, 6, 7];
  const stripeBalls = [9, 10, 11, 12, 13, 14, 15];

  const player1Balls =
    gameState.players[0].ballType === "solid"
      ? solidBalls
      : gameState.players[0].ballType === "stripe"
      ? stripeBalls
      : [];

  const player2Balls =
    gameState.players[1].ballType === "solid"
      ? solidBalls
      : gameState.players[1].ballType === "stripe"
      ? stripeBalls
      : [];

  return (
    <div className="w-full lg:w-80 p-4 space-y-4">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" data-testid="text-game-title">
            8-Ball Pool
          </h1>
          <p className="text-sm text-muted-foreground">Professional Edition</p>
        </div>
        <ThemeToggle />
      </div>

      <PlayerCard
        player={gameState.players[0]}
        isCurrentTurn={gameState.currentPlayer === "player1"}
        balls={player1Balls}
      />

      <div className="flex items-center justify-center gap-2 py-2">
        <div className="h-px flex-1 bg-border" />
        <div className="flex items-center gap-2">
          <BallIndicator number={8} pocketed={gameState.balls.find((b) => b.number === 8)?.pocketed || false} />
        </div>
        <div className="h-px flex-1 bg-border" />
      </div>

      <PlayerCard
        player={gameState.players[1]}
        isCurrentTurn={gameState.currentPlayer === "player2"}
        balls={player2Balls}
      />

      {gameState.phase === "gameover" && gameState.winner && (
        <div className="p-4 bg-primary/20 rounded-xl text-center" data-testid="winner-announcement">
          <p className="text-xl font-bold text-primary">
            {gameState.players.find((p) => p.id === gameState.winner)?.name} Wins!
          </p>
        </div>
      )}
    </div>
  );
}
