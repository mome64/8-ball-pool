import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, jsonb, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const highScores = pgTable("high_scores", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  playerName: text("player_name").notNull(),
  gamesWon: integer("games_won").notNull().default(0),
  gamesPlayed: integer("games_played").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertHighScoreSchema = createInsertSchema(highScores).pick({
  playerName: true,
  gamesWon: true,
  gamesPlayed: true,
});

export type InsertHighScore = z.infer<typeof insertHighScoreSchema>;
export type HighScore = typeof highScores.$inferSelect;

export interface Vector2D {
  x: number;
  y: number;
}

export interface Ball {
  id: number;
  position: Vector2D;
  velocity: Vector2D;
  radius: number;
  color: string;
  stripe: boolean;
  pocketed: boolean;
  number: number;
}

export type BallType = 'cue' | 'solid' | 'stripe' | 'eight';
export type PlayerType = 'player1' | 'player2';
export type GamePhase = 'aiming' | 'shooting' | 'moving' | 'gameover';

export interface Player {
  id: PlayerType;
  name: string;
  ballType: BallType | null;
  score: number;
  pocketedBalls: number[];
}

export interface GameState {
  balls: Ball[];
  players: [Player, Player];
  currentPlayer: PlayerType;
  phase: GamePhase;
  winner: PlayerType | null;
  foulMessage: string | null;
  turnMessage: string | null;
  isBreakShot: boolean;
  cueBallPlacement: boolean;
}

export interface Pocket {
  x: number;
  y: number;
  radius: number;
}

export interface TableDimensions {
  width: number;
  height: number;
  cushionWidth: number;
  pocketRadius: number;
}
