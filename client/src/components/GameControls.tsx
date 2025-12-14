import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import type { GameState } from "@shared/schema";
import { RotateCcw, HelpCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface GameControlsProps {
  gameState: GameState;
  power: number;
  onReset: () => void;
}

export function GameControls({ gameState, power, onReset }: GameControlsProps) {
  const currentPlayer = gameState.players.find((p) => p.id === gameState.currentPlayer);

  return (
    <div className="w-full backdrop-blur-md bg-background/80 border-t border-border rounded-t-3xl px-4 md:px-8 py-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4 flex-wrap justify-center">
            <div className="flex items-center gap-2">
              <div
                className={`w-3 h-3 rounded-full ${
                  gameState.phase === "moving" ? "bg-yellow-500 animate-pulse" : "bg-green-500"
                }`}
              />
              <span className="text-sm font-medium text-muted-foreground" data-testid="text-game-phase">
                {gameState.phase === "aiming"
                  ? "Ready to shoot"
                  : gameState.phase === "moving"
                  ? "Balls in motion..."
                  : gameState.phase === "gameover"
                  ? "Game Over"
                  : "Shooting..."}
              </span>
            </div>

            {gameState.cueBallPlacement && (
              <div className="px-3 py-1 bg-yellow-500/20 text-yellow-600 dark:text-yellow-400 rounded-full text-sm font-medium">
                Click to place cue ball
              </div>
            )}
          </div>

          <div className="flex items-center gap-4">
            <div className="flex flex-col items-center gap-1 min-w-[200px]">
              <span className="text-xs text-muted-foreground font-medium">POWER</span>
              <div className="w-full h-3 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full transition-all duration-75 rounded-full"
                  style={{
                    width: `${power}%`,
                    background: `linear-gradient(to right, 
                      hsl(142, 76%, 36%) 0%, 
                      hsl(48, 96%, 53%) 50%, 
                      hsl(0, 84%, 40%) 100%)`,
                  }}
                  data-testid="power-meter"
                />
              </div>
              <span className="text-xs text-muted-foreground">{Math.round(power)}%</span>
            </div>

            <div className="flex items-center gap-2">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" size="icon" data-testid="button-rules">
                    <HelpCircle className="w-4 h-4" />
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>8-Ball Pool Rules</DialogTitle>
                    <DialogDescription asChild>
                      <div className="space-y-3 text-sm text-left mt-4">
                        <p>
                          <strong>Objective:</strong> Pocket all your balls (solids 1-7 or stripes 9-15) then legally pocket the 8-ball.
                        </p>
                        <p>
                          <strong>Break Shot:</strong> Player 1 breaks. The first ball pocketed determines your group.
                        </p>
                        <p>
                          <strong>Gameplay:</strong> Drag back from the cue ball to aim and set power, then release to shoot.
                        </p>
                        <p>
                          <strong>Fouls:</strong> Pocketing the cue ball is a scratch - opponent gets ball in hand.
                        </p>
                        <p>
                          <strong>Winning:</strong> Pocket all your balls, then legally pocket the 8-ball. Pocketing the 8-ball early loses the game.
                        </p>
                      </div>
                    </DialogDescription>
                  </DialogHeader>
                </DialogContent>
              </Dialog>

              <Button variant="outline" size="icon" onClick={onReset} data-testid="button-reset">
                <RotateCcw className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {(gameState.turnMessage || gameState.foulMessage) && (
          <div className="mt-3 text-center">
            {gameState.foulMessage && (
              <span className="inline-block px-4 py-1 bg-destructive/20 text-destructive rounded-full text-sm font-medium mr-2" data-testid="text-foul-message">
                {gameState.foulMessage}
              </span>
            )}
            {gameState.turnMessage && (
              <span className="inline-block px-4 py-1 bg-primary/20 text-primary rounded-full text-sm font-medium" data-testid="text-turn-message">
                {gameState.turnMessage}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
