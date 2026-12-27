"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  Circle,
  Plus,
  Trash2,
  Briefcase,
  BookOpen,
  Home,
  Scale,
  RotateCcw,
} from "lucide-react";

type PipelineStage = "Wishlist" | "Applied" | "Interview" | "Offer";
type Priority = "High" | "Medium" | "Low";

interface MilestoneItem {
  id: string;
  title: string;
  done: boolean;
}

interface ApplicationItem {
  id: string;
  company: string;
  role: string;
  stage: PipelineStage;
}

interface StudyItem {
  id: string;
  title: string;
  minutes: number;
  done: boolean;
}

interface HomeItem {
  id: string;
  title: string;
  category: string;
  priority: Priority;
  done: boolean;
}

interface WeightEntry {
  id: string;
  date: string;
  kg: number;
}

interface LifeOSState {
  milestones: MilestoneItem[];
  applications: ApplicationItem[];
  studyItems: StudyItem[];
  dailyStudyGoalMinutes: number;
  homeItems: HomeItem[];
  startWeight: number;
  targetWeight: number;
  weightLogs: WeightEntry[];
  waterGlasses: number;
  walkDone: boolean;
}

const STORAGE_KEY = "hafsa_life_os_v1";

const INITIAL_STATE: LifeOSState = {
  milestones: [
    { id: "m1", title: "Finish Full Stack core modules", done: false },
    { id: "m2", title: "Polish portfolio & GitHub projects", done: false },
    { id: "m3", title: "Mock interviews & DSA/JS prep", done: false },
  ],
  applications: [
    { id: "a1", company: "Accenture", role: "Associate Software Engineer", stage: "Wishlist" },
  ],
  studyItems: [
    { id: "s1", title: "React & Framer Motion practice", minutes: 45, done: false },
    { id: "s2", title: "Spoken English & reading drill", minutes: 20, done: false },
  ],
  dailyStudyGoalMinutes: 120,
  homeItems: [
    { id: "h1", title: "Morning walk & stretch", category: "Health", priority: "High", done: false },
    { id: "h2", title: "Grocery & kitchen prep", category: "Home", priority: "Medium", done: false },
  ],
  startWeight: 112,
  targetWeight: 85,
  weightLogs: [{ id: "w1", date: "Today", kg: 112 }],
  waterGlasses: 4,
  walkDone: false,
};

const STAGES: PipelineStage[] = ["Wishlist", "Applied", "Interview", "Offer"];

export default function LifeOSPage() {
  const [state, setState] = useState<LifeOSState>(INITIAL_STATE);
  const [hydrated, setHydrated] = useState(false);

  // Inputs
  const [newMilestone, setNewMilestone] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [studyTitle, setStudyTitle] = useState("");
  const [studyMins, setStudyMins] = useState("30");
  const [homeTitle, setHomeTitle] = useState("");
  const [homeCategory, setHomeCategory] = useState("Home");
  const [homePriority, setHomePriority] = useState<Priority>("Medium");
  const [newWeight, setNewWeight] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setState({ ...INITIAL_STATE, ...JSON.parse(saved) });
      }
    } catch {
      // ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state, hydrated]);

  const completedStudyMinutes = useMemo(
    () => state.studyItems.filter((i) => i.done).reduce((sum, i) => sum + i.minutes, 0),
    [state.studyItems]
  );

  const studyProgressPct = Math.min(
    100,
    Math.round((completedStudyMinutes / Math.max(1, state.dailyStudyGoalMinutes)) * 100)
  );

  const latestWeight = state.weightLogs[state.weightLogs.length - 1]?.kg ?? state.startWeight;
  const totalToLose = Math.max(0.1, state.startWeight - state.targetWeight);
  const lostSoFar = Math.max(0, state.startWeight - latestWeight);
  const weightProgressPct = Math.min(100, Math.round((lostSoFar / totalToLose) * 100));

  const addMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMilestone.trim()) return;
    setState((prev) => ({
      ...prev,
      milestones: [
        ...prev.milestones,
        { id: crypto.randomUUID(), title: newMilestone.trim(), done: false },
      ],
    }));
    setNewMilestone("");
  };

  const addApplication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) return;
    setState((prev) => ({
      ...prev,
      applications: [
        ...prev.applications,
        {
          id: crypto.randomUUID(),
          company: company.trim(),
          role: role.trim(),
          stage: "Wishlist",
        },
      ],
    }));
    setCompany("");
    setRole("");
  };

  const addStudyItem = (e: React.FormEvent) => {
    e.preventDefault();
    const mins = Math.max(5, Number(studyMins) || 30);
    if (!studyTitle.trim()) return;
    setState((prev) => ({
      ...prev,
      studyItems: [
        ...prev.studyItems,
        { id: crypto.randomUUID(), title: studyTitle.trim(), minutes: mins, done: false },
      ],
    }));
    setStudyTitle("");
  };

  const addHomeItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!homeTitle.trim()) return;
    setState((prev) => ({
      ...prev,
      homeItems: [
        ...prev.homeItems,
        {
          id: crypto.randomUUID(),
          title: homeTitle.trim(),
          category: homeCategory.trim() || "Home",
          priority: homePriority,
          done: false,
        },
      ],
    }));
    setHomeTitle("");
  };

  const logWeight = (e: React.FormEvent) => {
    e.preventDefault();
    const kg = Number(newWeight);
    if (!kg || kg < 30 || kg > 250) return;
    const today = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
    setState((prev) => ({
      ...prev,
      weightLogs: [...prev.weightLogs, { id: crypto.randomUUID(), date: today, kg }],
    }));
    setNewWeight("");
  };

  const resetAll = () => {
    setState(INITIAL_STATE);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <motion.header
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-4"
        >
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Hafsa&apos;s Life OS</h1>
            <p className="text-sm text-zinc-400">
              Work, Study, Home &amp; Weight Tracker • Auto-saved in browser
            </p>
          </div>
          <button
            onClick={resetAll}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 px-3 py-2 text-xs text-zinc-300 hover:bg-zinc-900 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Demo Data
          </button>
        </motion.header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 1. Work & Placement */}
          <motion.section
            whileHover={{ y: -2 }}
            className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-4"
          >
            <div className="flex items-center gap-2 text-emerald-400 font-semibold">
              <Briefcase className="w-5 h-5" />
              <h2>Work &amp; Placement</h2>
            </div>

            <form onSubmit={addMilestone} className="flex gap-2">
              <input
                value={newMilestone}
                onChange={(e) => setNewMilestone(e.target.value)}
                placeholder="Add career milestone..."
                className="flex-1 rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                className="rounded-lg bg-emerald-600 hover:bg-emerald-500 px-3 py-2 text-sm font-medium inline-flex items-center gap-1"
              >
                <Plus className="w-4 h-4" /> Add
              </button>
            </form>

            <ul className="space-y-2">
              <AnimatePresence>
                {state.milestones.map((m) => (
                  <motion.li
                    key={m.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 8 }}
                    className="flex items-center justify-between rounded-xl bg-zinc-950/80 border border-zinc-800/80 px-3 py-2"
                  >
                    <button
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          milestones: prev.milestones.map((item) =>
                            item.id === m.id ? { ...item, done: !item.done } : item
                          ),
                        }))
                      }
                      className="flex items-center gap-2 text-left text-sm"
                    >
                      {m.done ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-zinc-500 shrink-0" />
                      )}
                      <span className={m.done ? "line-through text-zinc-500" : ""}>{m.title}</span>
                    </button>
                    <button
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          milestones: prev.milestones.filter((item) => item.id !== m.id),
                        }))
                      }
                      className="text-zinc-500 hover:text-rose-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>

            <div className="pt-2 border-t border-zinc-800 space-y-2">
              <p className="text-xs uppercase tracking-wider text-zinc-400">Application Pipeline</p>
              <form onSubmit={addApplication} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Company"
                  className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm"
                />
                <input
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="Role"
                  className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-zinc-800 hover:bg-zinc-700 px-3 py-2 text-sm font-medium"
                >
                  + Pipeline
                </button>
              </form>

              <div className="space-y-2">
                {state.applications.map((app) => (
                  <div
                    key={app.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm"
                  >
                    <div>
                      <span className="font-medium">{app.company}</span>{" "}
                      <span className="text-zinc-400">• {app.role}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={app.stage}
                        onChange={(e) =>
                          setState((prev) => ({
                            ...prev,
                            applications: prev.applications.map((item) =>
                              item.id === app.id
                                ? { ...item, stage: e.target.value as PipelineStage }
                                : item
                            ),
                          }))
                        }
                        className="rounded-md bg-zinc-900 border border-zinc-700 px-2 py-1 text-xs"
                      >
                        {STAGES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() =>
                          setState((prev) => ({
                            ...prev,
                            applications: prev.applications.filter((item) => item.id !== app.id),
                          }))
                        }
                        className="text-zinc-500 hover:text-rose-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.section>

          {/* 2. Daily Course & Study */}
          <motion.section
            whileHover={{ y: -2 }}
            className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sky-400 font-semibold">
                <BookOpen className="w-5 h-5" />
                <h2>Daily Course &amp; Study</h2>
              </div>
              <span className="text-xs text-zinc-400">
                {completedStudyMinutes} / {state.dailyStudyGoalMinutes} mins ({studyProgressPct}%)
              </span>
            </div>

            <div className="h-2.5 w-full rounded-full bg-zinc-800 overflow-hidden">
              <motion.div
                className="h-full bg-sky-500"
                initial={false}
                animate={{ width: `${studyProgressPct}%` }}
                transition={{ type: "spring", stiffness: 120, damping: 20 }}
              />
            </div>

            <form onSubmit={addStudyItem} className="flex gap-2">
              <input
                value={studyTitle}
                onChange={(e) => setStudyTitle(e.target.value)}
                placeholder="Topic or lesson..."
                className="flex-1 rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm"
              />
              <input
                type="number"
                min={5}
                value={studyMins}
                onChange={(e) => setStudyMins(e.target.value)}
                className="w-20 rounded-lg bg-zinc-950 border border-zinc-800 px-2 py-2 text-sm"
              />
              <button
                type="submit"
                className="rounded-lg bg-sky-600 hover:bg-sky-500 px-3 py-2 text-sm font-medium"
              >
                Add
              </button>
            </form>

            <ul className="space-y-2">
              {state.studyItems.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between rounded-xl bg-zinc-950/80 border border-zinc-800 px-3 py-2 text-sm"
                >
                  <button
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        studyItems: prev.studyItems.map((s) =>
                          s.id === item.id ? { ...s, done: !s.done } : s
                        ),
                      }))
                    }
                    className="flex items-center gap-2 text-left"
                  >
                    {item.done ? (
                      <CheckCircle2 className="w-4 h-4 text-sky-400" />
                    ) : (
                      <Circle className="w-4 h-4 text-zinc-500" />
                    )}
                    <span className={item.done ? "line-through text-zinc-500" : ""}>
                      {item.title}{" "}
                      <span className="text-xs text-zinc-400">({item.minutes}m)</span>
                    </span>
                  </button>
                  <button
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        studyItems: prev.studyItems.filter((s) => s.id !== item.id),
                      }))
                    }
                    className="text-zinc-500 hover:text-rose-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          </motion.section>

          {/* 3. Home & Family */}
          <motion.section
            whileHover={{ y: -2 }}
            className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-4"
          >
            <div className="flex items-center gap-2 text-amber-400 font-semibold">
              <Home className="w-5 h-5" />
              <h2>Home &amp; Family</h2>
            </div>

            <form onSubmit={addHomeItem} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
              <input
                value={homeTitle}
                onChange={(e) => setHomeTitle(e.target.value)}
                placeholder="Task..."
                className="sm:col-span-2 rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm"
              />
              <input
                value={homeCategory}
                onChange={(e) => setHomeCategory(e.target.value)}
                placeholder="Category"
                className="rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm"
              />
              <div className="flex gap-1">
                <select
                  value={homePriority}
                  onChange={(e) => setHomePriority(e.target.value as Priority)}
                  className="flex-1 rounded-lg bg-zinc-950 border border-zinc-800 px-2 py-2 text-xs"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
                <button
                  type="submit"
                  className="rounded-lg bg-amber-600 hover:bg-amber-500 px-3 py-2 text-sm font-medium"
                >
                  +
                </button>
              </div>
            </form>

            <ul className="space-y-2">
              {state.homeItems.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between rounded-xl bg-zinc-950/80 border border-zinc-800 px-3 py-2 text-sm"
                >
                  <button
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        homeItems: prev.homeItems.map((h) =>
                          h.id === item.id ? { ...h, done: !h.done } : h
                        ),
                      }))
                    }
                    className="flex items-center gap-2 text-left"
                  >
                    {item.done ? (
                      <CheckCircle2 className="w-4 h-4 text-amber-400" />
                    ) : (
                      <Circle className="w-4 h-4 text-zinc-500" />
                    )}
                    <span className={item.done ? "line-through text-zinc-500" : ""}>
                      {item.title}
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300">
                      {item.category} • {item.priority}
                    </span>
                  </button>
                  <button
                    onClick={() =>
                      setState((prev) => ({
                        ...prev,
                        homeItems: prev.homeItems.filter((h) => h.id !== item.id),
                      }))
                    }
                    className="text-zinc-500 hover:text-rose-400"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </li>
              ))}
            </ul>
          </motion.section>

          {/* 4. Weight Loss Journey */}
          <motion.section
            whileHover={{ y: -2 }}
            className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-fuchsia-400 font-semibold">
                <Scale className="w-5 h-5" />
                <h2>Weight Loss Journey</h2>
              </div>
              <span className="text-xs text-zinc-400">
                {latestWeight} kg → {state.targetWeight} kg ({weightProgressPct}%)
              </span>
            </div>

            <div className="h-2.5 w-full rounded-full bg-zinc-800 overflow-hidden">
              <motion.div
                className="h-full bg-fuchsia-500"
                initial={false}
                animate={{ width: `${weightProgressPct}%` }}
                transition={{ type: "spring", stiffness: 120, damping: 20 }}
              />
            </div>

            <form onSubmit={logWeight} className="flex gap-2">
              <input
                type="number"
                step="0.1"
                value={newWeight}
                onChange={(e) => setNewWeight(e.target.value)}
                placeholder="Log weight in kg (e.g. 110.5)"
                className="flex-1 rounded-lg bg-zinc-950 border border-zinc-800 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="rounded-lg bg-fuchsia-600 hover:bg-fuchsia-500 px-4 py-2 text-sm font-medium"
              >
                Log
              </button>
            </form>

            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-zinc-950 border border-zinc-800 p-3 text-sm">
              <div>
                <p className="text-zinc-400 text-xs">Water Intake</p>
                <p className="font-semibold">{state.waterGlasses} glasses</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      waterGlasses: Math.max(0, prev.waterGlasses - 1),
                    }))
                  }
                  className="rounded-lg bg-zinc-800 px-3 py-1.5 text-xs"
                >
                  -1
                </button>
                <button
                  onClick={() =>
                    setState((prev) => ({ ...prev, waterGlasses: prev.waterGlasses + 1 }))
                  }
                  className="rounded-lg bg-fuchsia-700 hover:bg-fuchsia-600 px-3 py-1.5 text-xs"
                >
                  +1 Glass
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {state.weightLogs.slice(-6).map((w) => (
                <span
                  key={w.id}
                  className="rounded-lg bg-zinc-950 border border-zinc-800 px-2.5 py-1 text-xs text-zinc-300"
                >
                  {w.date}: <strong>{w.kg} kg</strong>
                </span>
              ))}
            </div>
          </motion.section>
        </div>
      </div>
    </main>
  );
}