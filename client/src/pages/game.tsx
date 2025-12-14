import { usePoolGame } from "@/hooks/usePoolGame";
import { PoolTable } from "@/components/PoolTable";
import { GameControls } from "@/components/GameControls";
import { ScorePanel } from "@/components/ScorePanel";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Button } from "@/components/ui/button";
import { RotateCcw } from "lucide-react";

export default function GamePage() {
  const {
    gameState,
    power,
    isCharging,
    aimDirection,
    updateAim,
    startCharging,
    updatePower,
    shoot,
    placeCueBall,
    resetGame,
  } = usePoolGame();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/30 flex flex-col lg:flex-row" data-testid="game-page">
      <div className="hidden lg:block">
        <ScorePanel gameState={gameState} />
      </div>

      <div className="flex-1 flex flex-col">
        <header className="flex items-center justify-between p-4 lg:hidden">
          <h1 className="text-2xl font-bold tracking-tight">8-Ball Pool</h1>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="outline" size="icon" onClick={resetGame} data-testid="button-reset-mobile">
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>
        </header>

        <div className="lg:hidden px-4 pb-4">
          <div className="flex justify-between items-center gap-4">
            <div
              className={`flex-1 p-3 rounded-lg text-center transition-all ${
                gameState.currentPlayer === "player1"
                  ? "bg-primary/20 ring-2 ring-primary"
                  : "bg-card"
              }`}
              data-testid="mobile-player1-indicator"
            >
              <p className="font-semibold">{gameState.players[0].name}</p>
              <p className="text-xs text-muted-foreground">
                {gameState.players[0].ballType === "solid"
                  ? "Solids"
                  : gameState.players[0].ballType === "stripe"
                  ? "Stripes"
                  : "-"}
              </p>
            </div>

            <div className="text-2xl font-bold text-muted-foreground">VS</div>

            <div
              className={`flex-1 p-3 rounded-lg text-center transition-all ${
                gameState.currentPlayer === "player2"
                  ? "bg-primary/20 ring-2 ring-primary"
                  : "bg-card"
              }`}
              data-testid="mobile-player2-indicator"
            >
              <p className="font-semibold">{gameState.players[1].name}</p>
              <p className="text-xs text-muted-foreground">
                {gameState.players[1].ballType === "solid"
                  ? "Solids"
                  : gameState.players[1].ballType === "stripe"
                  ? "Stripes"
                  : "-"}
              </p>
            </div>
          </div>
        </div>

        <div className="flex-1 p-4 lg:p-8 min-h-[300px] lg:min-h-[500px]">
          <PoolTable
            gameState={gameState}
            aimDirection={aimDirection}
            power={power}
            isCharging={isCharging}
            onAimUpdate={updateAim}
            onStartCharging={startCharging}
            onUpdatePower={updatePower}
            onShoot={shoot}
            onPlaceCueBall={placeCueBall}
          />
        </div>

        <GameControls gameState={gameState} power={power} onReset={resetGame} />
      </div>

      {gameState.phase === "gameover" && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50" data-testid="gameover-overlay">
          <div className="bg-card p-8 rounded-2xl shadow-2xl text-center max-w-sm mx-4">
            <h2 className="text-3xl font-bold mb-2">Game Over</h2>
            <p className="text-xl mb-6" data-testid="text-winner">
              {gameState.players.find((p) => p.id === gameState.winner)?.name} Wins!
            </p>
            <Button onClick={resetGame} size="lg" data-testid="button-play-again">
              Play Again
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
