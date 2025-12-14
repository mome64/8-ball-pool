import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertHighScoreSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get("/api/highscores", async (req, res) => {
    try {
      const scores = await storage.getHighScores();
      res.json(scores);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch high scores" });
    }
  });

  app.post("/api/highscores", async (req, res) => {
    try {
      const parsed = insertHighScoreSchema.parse(req.body);
      const score = await storage.createHighScore(parsed);
      res.status(201).json(score);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ error: "Invalid data", details: error.errors });
      } else {
        res.status(500).json({ error: "Failed to create high score" });
      }
    }
  });

  app.patch("/api/highscores/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const score = await storage.updateHighScore(id, updates);
      if (!score) {
        res.status(404).json({ error: "High score not found" });
        return;
      }
      res.json(score);
    } catch (error) {
      res.status(500).json({ error: "Failed to update high score" });
    }
  });

  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  return httpServer;
}
