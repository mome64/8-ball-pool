import { useState, useCallback, useRef, useEffect } from "react";
import type { Ball, GameState, PlayerType, Vector2D } from "@shared/schema";
import { createInitialBalls, TABLE, BALL_RADIUS } from "@/lib/gameConstants";
import {
  updateBallPhysics,
  areBallsMoving,
  shootCueBall,
  resetCueBall,
  isValidCueBallPosition,
} from "@/lib/gamePhysics";

function createInitialGameState(): GameState {
  return {
    balls: createInitialBalls(),
    players: [
      { id: "player1", name: "Player 1", ballType: null, score: 0, pocketedBalls: [] },
      { id: "player2", name: "Player 2", ballType: null, score: 0, pocketedBalls: [] },
    ],
    currentPlayer: "player1",
    phase: "aiming",
    winner: null,
    foulMessage: null,
    turnMessage: "Player 1's turn - Break shot!",
    isBreakShot: true,
    cueBallPlacement: false,
  };
}

const MAX_POWER = 20; // Define a constant for the maximum power value

export function usePoolGame() {
  const [gameState, setGameState] = useState<GameState>(createInitialGameState);
  const [power, setPower] = useState(0);
  const [isCharging, setIsCharging] = useState(false);
  const [aimDirection, setAimDirection] = useState<Vector2D | null>(null);
  const [aimSpin, setAimSpin] = useState<Vector2D | null>(null); // For spin direction
  const animationRef = useRef<number | null>(null);
  const firstPocketedRef = useRef<number[]>([]);

  const getCueBall = useCallback(() => {
    return gameState.balls.find((b) => b.number === 0);
  }, [gameState.balls]);

  const updateAim = useCallback((direction: Vector2D | null, spin?: Vector2D | null) => {
    setAimDirection(direction);
    if (spin !== undefined) {
      setAimSpin(spin);
    }
  }, []);

  const startCharging = useCallback(() => {
    if (gameState.phase !== "aiming") return;
    setIsCharging(true);
  }, [gameState.phase]);

  const updatePower = useCallback((newPower: number) => {
    setPower(Math.min(Math.max(newPower, 0), 100));
  }, []);

  const shoot = useCallback(() => {
    if (gameState.phase !== "aiming" || !aimDirection || power === 0) return;

    setIsCharging(false);
    const cueBall = getCueBall();
    if (!cueBall) return;

    const shotPower = (power / 100) * MAX_POWER; // Use the updated MAX_POWER constant
    shootCueBall(cueBall, aimDirection, shotPower, aimSpin || undefined);
    firstPocketedRef.current = [];

    setGameState((prev) => ({
      ...prev,
      phase: "moving",
      foulMessage: null,
    }));
    setPower(0);
    setAimSpin(null);
  }, [gameState.phase, aimDirection, aimSpin, power, getCueBall]);

  const placeCueBall = useCallback(
    (pos: Vector2D) => {
      if (!gameState.cueBallPlacement) return;

      if (isValidCueBallPosition(pos, gameState.balls)) {
        setGameState((prev) => {
          const newBalls = prev.balls.map((b) =>
            b.number === 0
              ? { ...b, position: pos, pocketed: false, velocity: { x: 0, y: 0 } }
              : b
          );
          return {
            ...prev,
            balls: newBalls,
            cueBallPlacement: false,
            phase: "aiming",
          };
        });
      }
    },
    [gameState.cueBallPlacement, gameState.balls]
  );

  const switchPlayer = useCallback((currentPlayer: PlayerType): PlayerType => {
    return currentPlayer === "player1" ? "player2" : "player1";
  }, []);

  const processGameLogic = useCallback(
    (pocketedThisTurn: number[], currentState: GameState): Partial<GameState> => {
      const { currentPlayer, players, isBreakShot } = currentState;
      const cuePocketed = pocketedThisTurn.includes(0);
      const eightPocketed = pocketedThisTurn.includes(8);
      const currentPlayerData = players.find((p) => p.id === currentPlayer)!;
      const otherPlayer = switchPlayer(currentPlayer);

      if (eightPocketed) {
        const solidsRemaining = currentState.balls.filter(
          (b) => b.number >= 1 && b.number <= 7 && !b.pocketed
        ).length;
        const stripesRemaining = currentState.balls.filter(
          (b) => b.number >= 9 && b.number <= 15 && !b.pocketed
        ).length;

        const playerBallType = currentPlayerData.ballType;
        let legalEightBallShot = false;

        if (playerBallType === "solid") {
          legalEightBallShot = solidsRemaining === 0;
        } else if (playerBallType === "stripe") {
          legalEightBallShot = stripesRemaining === 0;
        }

        if (legalEightBallShot && !cuePocketed) {
          return {
            phase: "gameover",
            winner: currentPlayer,
            turnMessage: `${currentPlayerData.name} wins!`,
          };
        } else {
          return {
            phase: "gameover",
            winner: otherPlayer,
            turnMessage: `${players.find((p) => p.id === otherPlayer)!.name} wins! (8-ball pocketed illegally)`,
          };
        }
      }

      if (cuePocketed) {
        resetCueBall(currentState.balls);
        return {
          foulMessage: "Scratch! Cue ball pocketed.",
          currentPlayer: otherPlayer,
          turnMessage: `${players.find((p) => p.id === otherPlayer)!.name}'s turn`,
          cueBallPlacement: true,
          phase: "aiming",
          isBreakShot: false,
        };
      }

      const otherBallsPocketed = pocketedThisTurn.filter((n) => n !== 0 && n !== 8);

      if (otherBallsPocketed.length > 0) {
        const newPlayers = [...players] as [typeof players[0], typeof players[1]];
        const playerIndex = newPlayers.findIndex((p) => p.id === currentPlayer);

        if (players[0].ballType === null && players[1].ballType === null) {
          const firstPocketed = otherBallsPocketed[0];
          const isSolid = firstPocketed >= 1 && firstPocketed <= 7;

          newPlayers[playerIndex] = {
            ...newPlayers[playerIndex],
            ballType: isSolid ? "solid" : "stripe",
            pocketedBalls: [...newPlayers[playerIndex].pocketedBalls, ...otherBallsPocketed],
          };
          newPlayers[1 - playerIndex] = {
            ...newPlayers[1 - playerIndex],
            ballType: isSolid ? "stripe" : "solid",
          };

          return {
            phase: "aiming" as const,
            players: newPlayers,
            turnMessage: `${newPlayers[playerIndex].name} is ${isSolid ? "Solids" : "Stripes"}!`,
            isBreakShot: false,
          };
        } else {
          const playerBallType = currentPlayerData.ballType;
          const legalBalls = otherBallsPocketed.filter((n) => {
            if (playerBallType === "solid") return n >= 1 && n <= 7;
            if (playerBallType === "stripe") return n >= 9 && n <= 15;
            return false;
          });

          if (legalBalls.length > 0) {
            newPlayers[playerIndex] = {
              ...newPlayers[playerIndex],
              pocketedBalls: [...newPlayers[playerIndex].pocketedBalls, ...legalBalls],
            };
            return {
              phase: "aiming" as const,
              players: newPlayers,
              isBreakShot: false,
            };
          } else {
            return {
              phase: "aiming" as const,
              currentPlayer: otherPlayer,
              turnMessage: `${players.find((p) => p.id === otherPlayer)!.name}'s turn`,
              isBreakShot: false,
            };
          }
        }
      }

      return {
        phase: "aiming" as const,
        currentPlayer: otherPlayer,
        turnMessage: `${players.find((p) => p.id === otherPlayer)!.name}'s turn`,
        isBreakShot: false,
      };
    },
    [switchPlayer]
  );

  useEffect(() => {
    if (gameState.phase !== "moving") {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      return;
    }

    const gameLoop = () => {
      setGameState((prev) => {
        if (prev.phase !== "moving") {
          return prev;
        }

        const ballsCopy = prev.balls.map(b => ({...b, position: {...b.position}, velocity: {...b.velocity}}));
        const { balls, pocketedThisTurn } = updateBallPhysics(ballsCopy);
        firstPocketedRef.current = [...firstPocketedRef.current, ...pocketedThisTurn];

        if (!areBallsMoving(balls)) {
          const updates = processGameLogic(firstPocketedRef.current, { ...prev, balls });
          firstPocketedRef.current = [];
          return {
            ...prev,
            balls,
            ...updates,
          };
        }

        return { ...prev, balls };
      });

      animationRef.current = requestAnimationFrame(gameLoop);
    };

    animationRef.current = requestAnimationFrame(gameLoop);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [gameState.phase, processGameLogic]);

  const resetGame = useCallback(() => {
    setGameState(createInitialGameState());
    setPower(0);
    setIsCharging(false);
    setAimDirection(null);
    firstPocketedRef.current = [];
  }, []);

  return {
    gameState,
    power,
    isCharging,
    aimDirection,
    getCueBall,
    updateAim,
    startCharging,
    updatePower,
    shoot,
    placeCueBall,
    resetGame,
  };
}
