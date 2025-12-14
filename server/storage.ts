import { type User, type InsertUser, type HighScore, type InsertHighScore } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getHighScores(): Promise<HighScore[]>;
  getHighScore(id: string): Promise<HighScore | undefined>;
  createHighScore(score: InsertHighScore): Promise<HighScore>;
  updateHighScore(id: string, updates: Partial<InsertHighScore>): Promise<HighScore | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private highScores: Map<string, HighScore>;

  constructor() {
    this.users = new Map();
    this.highScores = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getHighScores(): Promise<HighScore[]> {
    return Array.from(this.highScores.values()).sort((a, b) => b.gamesWon - a.gamesWon);
  }

  async getHighScore(id: string): Promise<HighScore | undefined> {
    return this.highScores.get(id);
  }

  async createHighScore(insertScore: InsertHighScore): Promise<HighScore> {
    const id = randomUUID();
    const score: HighScore = {
      ...insertScore,
      id,
      createdAt: new Date(),
    };
    this.highScores.set(id, score);
    return score;
  }

  async updateHighScore(id: string, updates: Partial<InsertHighScore>): Promise<HighScore | undefined> {
    const existing = this.highScores.get(id);
    if (!existing) return undefined;

    const updated: HighScore = {
      ...existing,
      ...updates,
    };
    this.highScores.set(id, updated);
    return updated;
  }
}

export const storage = new MemStorage();
