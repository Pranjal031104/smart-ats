import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api, errorSchemas } from "@shared/routes";
import { z } from "zod";
import multer from "multer";
import path from "path";
import fs from "fs";
import { spawn } from "child_process";

const upload = multer({ dest: "uploads/" });

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Ensure uploads directory exists
  if (!fs.existsSync("uploads")) {
    fs.mkdirSync("uploads");
  }

  // Auth Routes
  app.post(api.auth.register.path, async (req, res) => {
    try {
      const input = api.auth.register.input.parse(req.body);
      const existingUser = await storage.getUserByUsername(input.username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }
      const user = await storage.createUser(input);
      // In a real app, we would set a session here
      res.status(201).json(user);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal server error" });
    }
  });

  app.post(api.auth.login.path, async (req, res) => {
    try {
      const input = api.auth.login.input.parse(req.body);
      const user = await storage.getUserByUsername(input.username);
      if (!user || user.password !== input.password) {
        return res.status(401).json({ message: "Invalid username or password" });
      }
      // In a real app, we would set a session here
      res.json(user);
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  app.post(api.auth.logout.path, (req, res) => {
    // In a real app, we would destroy session
    res.json({ message: "Logged out" });
  });

  // Analysis Route
  app.post(api.analyze.process.path, upload.single('resume'), async (req, res) => {
    if (!req.file) {
      return res.status(400).json({ message: "No resume file uploaded" });
    }

    const { jobTitle, jobDescription } = req.body;
    if (!jobTitle || !jobDescription) {
      return res.status(400).json({ message: "Job Title and Description are required" });
    }

    const filePath = req.file.path;
    
    // Spawn Python process
    const pythonProcess = spawn("python3", [
      "server/ats_analyzer.py",
      filePath,
      jobTitle,
      jobDescription
    ], {
      env: { ...process.env } // Explicitly pass environment variables
    });

    let dataString = "";
    let errorString = "";

    pythonProcess.stdout.on("data", (data) => {
      dataString += data.toString();
    });

    pythonProcess.stderr.on("data", (data) => {
      errorString += data.toString();
    });

    pythonProcess.on("close", (code) => {
      // Cleanup file
      fs.unlink(filePath, (err) => {
        if (err) console.error("Error deleting file:", err);
      });

      if (code !== 0) {
        console.error("Python script error:", errorString);
        return res.status(500).json({ message: "Analysis failed", details: errorString });
      }

      try {
        const result = JSON.parse(dataString);
        res.json(result);
      } catch (e) {
        console.error("Failed to parse Python output:", dataString);
        res.status(500).json({ message: "Failed to parse analysis results" });
      }
    });
  });

  return httpServer;
}
