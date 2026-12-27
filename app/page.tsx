"use client";

import React, { useState } from "react";
import {
  Plus,
  Trash2,
  Edit2,
  Search,
  CheckCircle,
  Clock,
  Circle,
  FolderPlus,
  Calendar,
} from "lucide-react";

interface Task {
  id: string;
  projectId: string;
  title: string;
  description: string;
  priority: "High" | "Medium" | "Low";
  dueDate: string;
  status: "To Do" | "In Progress" | "Completed";
}

interface Project {
  id: string;
  name: string;
}

export default function TaskBoardApp() {
  const [projects, setProjects] = useState<Project[]>([
    { id: "p1", name: "Main Workspace" },
  ]);
  const [activeProjectId, setActiveProjectId] = useState<string>("p1");
  const [newProjectName, setNewProjectName] = useState("");

  const [tasks, setTasks] = useState<Task[]>([
    {
      id: "t1",
      projectId: "p1",
      title: "Design Dashboard UI",
      description: "Create wireframe and styling",
      priority: "High",
      dueDate: "2026-12-30",
      status: "In Progress",
    },
  ]);

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [priorityFilter, setPriorityFilter] = useState<string>("All");
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDesc, setTaskDesc] = useState("");
  const [taskPriority, setTaskPriority] = useState<"High" | "Medium" | "Low">("Medium");
  const [taskDueDate, setTaskDueDate] = useState("2026-12-31");

  const addProject = () => {
    if (!newProjectName.trim()) return;
    const newProj: Project = {
      id: Date.now().toString(),
      name: newProjectName.trim(),
    };
    setProjects([...projects, newProj]);
    setActiveProjectId(newProj.id);
    setNewProjectName("");
  };

  const addTask = () => {
    if (!taskTitle.trim()) return;
    const newTask: Task = {
      id: Date.now().toString(),
      projectId: activeProjectId,
      title: taskTitle.trim(),
      description: taskDesc.trim(),
      priority: taskPriority,
      dueDate: taskDueDate,
      status: "To Do",
    };
    setTasks([...tasks, newTask]);
    setTaskTitle("");
    setTaskDesc("");
    setShowTaskForm(false);
  };

  const updateTaskStatus = (id: string, status: Task["status"]) => {
    setTasks(
      tasks.map((t) => (t.id === id ? { ...t, status } : t))
    );
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter((t) => t.id !== id));
  };

  const activeTasks = tasks.filter((t) => t.projectId === activeProjectId);

  const filteredTasks = activeTasks.filter((t) => {
    const matchesSearch = t.title
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "All" || t.status === statusFilter;
    const matchesPriority =
      priorityFilter === "All" || t.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const totals = {
    total: activeTasks.length,
    todo: activeTasks.filter((t) => t.status === "To Do").length,
    inProgress: activeTasks.filter((t) => t.status === "In Progress").length,
    completed: activeTasks.filter((t) => t.status === "Completed").length,
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        <header className="flex flex-wrap justify-between items-center gap-4 border-b border-zinc-800 pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              TaskBoard • Project Management
            </h1>
            <p className="text-sm text-zinc-400">
              Manage projects, tasks, and team tracking
            </p>
          </div>
          <button
            onClick={() => setShowTaskForm(!showTaskForm)}
            className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 px-4 py-2 rounded-lg text-sm font-medium transition"
          >
            <Plus className="w-4 h-4" /> Add Task
          </button>
        </header>
        <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-zinc-800/80">
          {projects.map((proj) => (
            <button
              key={proj.id}
              onClick={() => setActiveProjectId(proj.id)}
              className={`px-4 py-1.5 rounded-lg text-sm transition ${
                activeProjectId === proj.id
                  ? "bg-zinc-800 text-white font-medium border border-zinc-700"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              {proj.name}
            </button>
          ))}
          <div className="flex items-center gap-2 ml-auto">
            <input
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
              placeholder="New project name..."
              className="bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-1.5 text-sm outline-none focus:border-zinc-500"
            />
            <button
              onClick={addProject}
              className="p-1.5 bg-zinc-800 hover:bg-zinc-700 rounded-lg"
            >
              <FolderPlus className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl">
            <p className="text-xs text-zinc-400">Total Tasks</p>
            <p className="text-2xl font-bold mt-1">{totals.total}</p>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl">
            <p className="text-xs text-zinc-400">To Do</p>
            <p className="text-2xl font-bold mt-1 text-amber-400">
              {totals.todo}
            </p>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl">
            <p className="text-xs text-zinc-400">In Progress</p>
            <p className="text-2xl font-bold mt-1 text-sky-400">
              {totals.inProgress}
            </p>
          </div>
          <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl">
            <p className="text-xs text-zinc-400">Completed</p>
            <p className="text-2xl font-bold mt-1 text-emerald-400">
              {totals.completed}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 bg-zinc-900/60 p-4 rounded-xl border border-zinc-800">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tasks by title..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-9 pr-3 py-2 text-sm outline-none focus:border-zinc-600"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="To Do">To Do</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-2 text-sm outline-none"
          >
            <option value="All">All Priorities</option>
            <option value="High">High Priority</option>
            <option value="Medium">Medium Priority</option>
            <option value="Low">Low Priority</option>
          </select>
        </div>
        {showTaskForm && (
          <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-xl space-y-3">
            <h3 className="font-semibold text-base">Create New Task</h3>
            <input
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="Task Title..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-sm"
            />
            <textarea
              value={taskDesc}
              onChange={(e) => setTaskDesc(e.target.value)}
              placeholder="Description..."
              className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-sm"
              rows={2}
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={taskPriority}
                onChange={(e) =>
                  setTaskPriority(e.target.value as "High" | "Medium" | "Low")
                }
                className="bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-sm"
              >
                <option value="High">High Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="Low">Low Priority</option>
              </select>
              <input
                type="date"
                value={taskDueDate}
                onChange={(e) => setTaskDueDate(e.target.value)}
                className="bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowTaskForm(false)}
                className="px-4 py-1.5 rounded-lg text-sm bg-zinc-800 hover:bg-zinc-700"
              >
                Cancel
              </button>
              <button
                onClick={addTask}
                className="px-4 py-1.5 rounded-lg text-sm bg-emerald-600 hover:bg-emerald-500 font-medium"
              >
                Save Task
              </button>
            </div>
          </div>
        )}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* To Do */}
          <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-xl p-4 space-y-3">
            <h3 className="flex items-center gap-2 font-semibold text-amber-400">
              <Circle className="w-4 h-4" /> To Do ({totals.todo})
            </h3>
            <div className="space-y-3">
              {filteredTasks
                .filter((t) => t.status === "To Do")
                .map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onStatusChange={updateTaskStatus}
                    onDelete={deleteTask}
                  />
                ))}
            </div>
          </div>
          <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-xl p-4 space-y-3">
            <h3 className="flex items-center gap-2 font-semibold text-sky-400">
              <Clock className="w-4 h-4" /> In Progress ({totals.inProgress})
            </h3>
            <div className="space-y-3">
              {filteredTasks
                .filter((t) => t.status === "In Progress")
                .map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onStatusChange={updateTaskStatus}
                    onDelete={deleteTask}
                  />
                ))}
            </div>
          </div>
          <div className="bg-zinc-900/40 border border-zinc-800/80 rounded-xl p-4 space-y-3">
            <h3 className="flex items-center gap-2 font-semibold text-emerald-400">
              <CheckCircle className="w-4 h-4" /> Completed ({totals.completed})
            </h3>
            <div className="space-y-3">
              {filteredTasks
                .filter((t) => t.status === "Completed")
                .map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onStatusChange={updateTaskStatus}
                    onDelete={deleteTask}
                  />
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TaskCard({
  task,
  onStatusChange,
  onDelete,
}: {
  task: Task;
  onStatusChange: (id: string, status: Task["status"]) => void;
  onDelete: (id: string) => void;
}) {
  const priorityColors = {
    High: "bg-rose-500/10 text-rose-400 border-rose-500/20",
    Medium: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    Low: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-3 hover:border-zinc-700 transition">
      <div className="flex justify-between items-start gap-2">
        <span
          className={`text-[11px] px-2 py-0.5 rounded border ${priorityColors[task.priority]}`}
        >
          {task.priority}
        </span>
        <button
          onClick={() => onDelete(task.id)}
          className="text-zinc-500 hover:text-rose-400 transition"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <div>
        <h4 className="font-medium text-sm">{task.title}</h4>
        <p className="text-xs text-zinc-400 mt-1">{task.description}</p>
      </div>

      <div className="flex items-center justify-between text-xs text-zinc-500 pt-2 border-t border-zinc-800">
        <span className="flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5" />
          {task.dueDate}
        </span>

        <select
          value={task.status}
          onChange={(e) =>
            onStatusChange(task.id, e.target.value as Task["status"])
          }
          className="bg-zinc-950 border border-zinc-800 rounded px-2 py-1 text-xs text-zinc-300 outline-none"
        >
          <option value="To Do">To Do</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
      </div>
    </div>
  );
}