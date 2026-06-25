import { Router, type IRouter } from "express";
import { RecommendBody, GetToolsQueryParams, CompareToolsBody } from '../lib/api-zod';
import { allTools, categories, detectCategory, compareScores } from "../data/tools";

const router: IRouter = Router();

const searchHistory = new Map<string, Array<{ id: string; query: string; category: string | null; timestamp: string; resultCount: number }>>();

function getSessionId(req: import("express").Request): string {
  const cookieHeader = req.headers.cookie ?? "";
  const match = cookieHeader.match(/session_id=([^;]+)/);
  if (match) return match[1];
  return "default";
}

// GET /tools — browse & filter all tools
router.get("/tools", (req, res) => {
  const parsed = GetToolsQueryParams.safeParse(req.query);
  const params = parsed.success ? parsed.data : {};

  let results = [...allTools];

  if (params.q) {
    const q = params.q.toLowerCase();
    results = results.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.bestFor.toLowerCase().includes(q) ||
        t.features.some((f) => f.toLowerCase().includes(q))
    );
  }

  if (params.category) {
    results = results.filter((t) => t.category === params.category);
  }

  if (params.freePlan !== undefined) {
    results = results.filter((t) => t.freePlan === params.freePlan);
  }

  if (params.easeOfUse) {
    results = results.filter((t) => t.easeOfUse === params.easeOfUse);
  }

  results.sort((a, b) => b.popularity - a.popularity);
  res.json(results);
});

// GET /tools/popular — top 12 by popularity
router.get("/tools/popular", (_req, res) => {
  const popular = [...allTools].sort((a, b) => b.popularity - a.popularity).slice(0, 12);
  res.json(popular);
});

// GET /tools/categories — all categories with counts
router.get("/tools/categories", (_req, res) => {
  const result = categories.map((cat) => ({
    ...cat,
    count: allTools.filter((t) => t.category === cat.id).length,
  }));
  res.json(result);
});

// POST /tools/compare — side-by-side comparison
router.post("/tools/compare", (req, res) => {
  const parsed = CompareToolsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { ids } = parsed.data;
  const tools = ids.map((id) => allTools.find((t) => t.id === id)).filter(Boolean) as typeof allTools;

  if (tools.length < 2) {
    res.status(400).json({ error: "At least 2 valid tool IDs required" });
    return;
  }

  const allCriteria = new Set<string>();
  for (const tool of tools) {
    const scores = compareScores[tool.id];
    if (scores) Object.keys(scores).forEach((k) => allCriteria.add(k));
  }

  const criteria = Array.from(allCriteria).map((name) => {
    const scores: Record<string, number> = {};
    for (const tool of tools) {
      scores[tool.id] = compareScores[tool.id]?.[name] ?? 5;
    }
    return { name, scores };
  });

  res.json({ tools, criteria });
});

// GET /tools/:id — single tool detail (must come after /tools/popular and /tools/categories)
router.get("/tools/:id", (req, res) => {
  const tool = allTools.find((t) => t.id === req.params.id);
  if (!tool) {
    res.status(404).json({ error: "Tool not found" });
    return;
  }
  res.json(tool);
});

// POST /recommend — smart recommendations, fully free, no paywall
router.post("/recommend", (req, res) => {
  const parsed = RecommendBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { query } = parsed.data;
  const sessionId = getSessionId(req);
  const category = detectCategory(query);

  const categoryTools = category
    ? allTools.filter((t) => t.category === category).sort((a, b) => b.popularity - a.popularity)
    : [...allTools].sort((a, b) => b.popularity - a.popularity).slice(0, 8);

  const totalCount = categoryTools.length;
  const bestChoice = categoryTools.length > 0 ? categoryTools[0].name : null;

  const historyEntry = {
    id: Date.now().toString(),
    query,
    category,
    timestamp: new Date().toISOString(),
    resultCount: totalCount,
  };

  const history = searchHistory.get(sessionId) ?? [];
  history.unshift(historyEntry);
  if (history.length > 20) history.pop();
  searchHistory.set(sessionId, history);

  res.json({ query, category, tools: categoryTools, totalCount, bestChoice });
});

// GET /history
router.get("/history", (req, res) => {
  const sessionId = getSessionId(req);
  const history = searchHistory.get(sessionId) ?? [];
  res.json(history);
});

export default router;
