import { Link, useSearchParams } from "react-router-dom";
import { useEffect, useMemo, useRef, useState } from "react";
import axios from "../api/axios";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  GitBranch,
  ShieldCheck,
  History,
  Search,
  Sparkles,
  ChevronRight,
  GitPullRequest,
  CheckCircle2,
  AlertTriangle,
  Info,
  Loader2,
  Send,
  LogOut,
} from "lucide-react";

/* ─── Sidebar ─────────────────────────────────────────────── */
const NAV = [
  {
    icon: LayoutDashboard,
    label: "Dashboard",
    id: "dashboard",
    path: "/dashboard",
  },
  {
    icon: GitBranch,
    label: "Repositories",
    id: "repos",
    path: "/repositories",
  },
  { icon: ShieldCheck, label: "AI Reviews", id: "reviews", path: "/reviews" },
  { icon: History, label: "History", id: "history", path: "/history" },
];

const Sidebar = ({ active = "dashboard" }) => (
  <aside className="w-[220px] shrink-0 border-r border-[#1f1f23] bg-[#09090b] flex flex-col min-h-screen">
    {/* Logo */}
    <div className="px-5 py-[18px] border-b border-[#1f1f23] flex items-center gap-2.5">
      <div className="w-8 h-8 bg-[#e5ff4a] rounded-lg flex items-center justify-center text-sm font-bold text-[#09090b] shrink-0">
        C
      </div>
      <div>
        <div className="text-[14px] font-semibold tracking-tight text-white leading-none">
          CodeSentinel
        </div>
        <div className="text-[10px] text-[#444] mt-0.5">AI PR Reviewer</div>
      </div>
    </div>

    {/* Nav */}
    <nav className="flex-1 px-3 py-4 space-y-0.5">
      {NAV.map(({ icon: Icon, label, id, path }) => {
        const isActive = active === id;
        return (
          <Link
            key={id}
            to={path}
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all ${
              isActive
                ? "bg-[#e5ff4a] text-[#09090b]"
                : "text-[#666] hover:text-[#ccc] hover:bg-[#111113]"
            }`}
          >
            <Icon size={15} />
            {label}
          </Link>
        );
      })}
    </nav>

    {/* Upgrade Banner in Sidebar */}
    <div className="px-3 pb-2">
      <Link
        to="/pricing"
        className="block p-3 rounded-xl bg-gradient-to-br from-[#18181b] to-[#111113] border border-[#e5ff4a]/30 hover:border-[#e5ff4a] transition-all group"
      >
        <div className="flex items-center justify-between mb-1">
          <span className="text-[11px] font-bold text-[#e5ff4a] flex items-center gap-1">
            <Sparkles size={12} /> PRO PLAN
          </span>
          <span className="text-[10px] text-zinc-400 font-semibold">₹99/mo</span>
        </div>
        <p className="text-[11px] text-[#888] group-hover:text-white transition-colors">
          Unlimited reviews & security
        </p>
      </Link>
    </div>

    {/* Bottom */}
    <div className="px-4 py-4 border-t border-[#1f1f23] space-y-3">
      <div className="text-[11px] text-[#333] leading-relaxed">
        Connected via GitHub OAuth
      </div>
      <a
        href={`${import.meta.env.VITE_API_URL}/auth/logout`}
        className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[13px] font-medium text-[#555] hover:text-[#f87171] hover:bg-[#1a0a0a] transition-all"
      >
        <LogOut size={15} />
        Logout
      </a>
    </div>
  </aside>
);

/* ─── Stat Card ───────────────────────────────────────────── */
const StatCard = ({ title, value, icon: Icon, accent }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-[#09090b] border border-[#1f1f23] rounded-xl p-5 hover:border-[#2a2a2e] transition-all"
  >
    <div className="flex items-center justify-between mb-4">
      <span className="text-[12px] text-[#555] font-medium">{title}</span>
      <div className="w-7 h-7 rounded-md bg-[#111113] border border-[#1f1f23] flex items-center justify-center">
        <Icon size={13} className={accent} />
      </div>
    </div>
    <div
      className={`text-[32px] font-semibold tracking-tight leading-none ${accent}`}
    >
      {value ?? "—"}
    </div>
  </motion.div>
);

/* ─── Severity badge ──────────────────────────────────────── */
const SeverityBadge = ({ severity }) => {
  const map = {
    CRITICAL: "bg-[#1a0a0a] border-[#3d1414] text-[#f87171]",
    WARNING: "bg-[#1a1500] border-[#3d3200] text-[#fbbf24]",
    SUGGESTION: "bg-[#0a0f1a] border-[#0f2040] text-[#60a5fa]",
    INFO: "bg-[#111113] border-[#2a2a2e] text-[#888]",
  };
  const icons = {
    CRITICAL: AlertTriangle,
    WARNING: AlertTriangle,
    SUGGESTION: Info,
    INFO: Info,
  };
  const cls = map[severity] || map.INFO;
  const Icon = icons[severity] || Info;
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[11px] font-semibold ${cls}`}
    >
      <Icon size={11} />
      {severity}
    </span>
  );
};

/* ─── Risk Level Badge ───────────────────────────────────── */
const RiskLevelBadge = ({ riskLevel }) => {
  const map = {
    LOW: "bg-green-500/20 text-green-400 border-green-500/30",
    MEDIUM: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
    HIGH: "bg-red-500/20 text-red-400 border-red-500/30",
  };
  const cls = map[riskLevel] || map.MEDIUM;
  return (
    <span
      className={`inline-flex items-center px-3 py-1.5 rounded-lg border text-[12px] font-semibold ${cls}`}
    >
      {riskLevel}
    </span>
  );
};

/* ─── Main Dashboard ──────────────────────────────────────── */
const Dashboard = () => {
  const [searchParams] = useSearchParams();
  const [user, setUser] = useState(null);
  const [repos, setRepos] = useState([]);
  const [reviewStats, setReviewStats] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [pullRequests, setPullRequests] = useState([]);
  const [selectedRepo, setSelectedRepo] = useState(null);
  const [prFiles, setPrFiles] = useState([]);
  const [selectedPR, setSelectedPR] = useState(null);
  const [aiReview, setAiReview] = useState(null);
  const [loadingAI, setLoadingAI] = useState(false);
  const [loadingStage, setLoadingStage] = useState("");
  const [postingComment, setPostingComment] = useState(false);
  const [postNotice, setPostNotice] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [loadingRepo, setLoadingRepo] = useState(null);
  const [loadingPR, setLoadingPR] = useState(null);
  const aiReviewRef = useRef(null);
  const prSectionRef = useRef(null);
  const filesSectionRef = useRef(null);

  const filteredRepos = useMemo(
    () =>
      repos.filter((r) =>
        r.name.toLowerCase().includes(searchTerm.toLowerCase()),
      ),
    [repos, searchTerm],
  );

  async function fetchReviewStats() {
    try {
      const r = await axios.get(`${import.meta.env.VITE_API_URL}/reviews`);
      setReviewStats(r.data);
    } catch (e) {
      console.log(e);
    }
  }

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      axios.get(`${import.meta.env.VITE_API_URL}/auth/user`, {
        withCredentials: true,
      }),
      axios.get(`${import.meta.env.VITE_API_URL}/github/repos`, {
        withCredentials: true,
      }),
      axios.get(`${import.meta.env.VITE_API_URL}/reviews`),
    ])
      .then(([userRes, reposRes, statsRes]) => {
        if (cancelled) return;
        setUser(userRes.data);
        setRepos(reposRes.data);
        setReviewStats(statsRes.data);
      })
      .catch((e) => console.log(e));

    return () => {
      cancelled = true;
    };
  }, []);

  const fetchPullRequests = async (rawOwner, repo) => {
    const owner =
      typeof rawOwner === "string"
        ? rawOwner
        : rawOwner?.login || rawOwner?.name;

    if (!owner || !repo) {
      setPostNotice("Invalid repository information.");
      setTimeout(() => setPostNotice(""), 3000);
      return;
    }

    try {
      setLoadingRepo(repo);
      setAiReview(null);
      setPrFiles([]);
      setSelectedPR(null);
      setSelectedRepo({ owner, repo });

      const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";
      const r = await axios.get(
        `${apiUrl}/github/repos/${owner}/${repo}/pulls`,
        { withCredentials: true },
      );
      setPullRequests(Array.isArray(r.data) ? r.data : []);

      setTimeout(() => {
        prSectionRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 150);
    } catch (e) {
      console.log(e);
      setPostNotice(
        e?.response?.data?.message ||
          "Failed to fetch pull requests. Please make sure you are authenticated with GitHub.",
      );
      setTimeout(() => setPostNotice(""), 4000);
    } finally {
      setLoadingRepo(null);
    }
  };

  const fetchPRFiles = async (pullNumber, optOwner, optRepo) => {
    try {
      setLoadingPR(pullNumber);
      const owner = optOwner || selectedRepo?.owner;
      const repo = optRepo || selectedRepo?.repo;
      if (!owner || !repo) return;

      const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";
      const r = await axios.get(
        `${apiUrl}/github/repos/${owner}/${repo}/pulls/${pullNumber}/files`,
        { withCredentials: true },
      );
      setPrFiles(Array.isArray(r.data) ? r.data : []);
      setSelectedPR(pullNumber);

      setTimeout(() => {
        filesSectionRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 150);
    } catch (e) {
      console.log(e);
      setPostNotice(
        e?.response?.data?.message || "Failed to fetch files for this PR.",
      );
      setTimeout(() => setPostNotice(""), 4000);
    } finally {
      setLoadingPR(null);
    }
  };

  useEffect(() => {
    const owner = searchParams.get("owner");
    const repo = searchParams.get("repo");
    const pr = searchParams.get("pr");
    if (!owner || !repo) return;

    let cancelled = false;

    axios
      .get(
        `${import.meta.env.VITE_API_URL}/github/repos/${owner}/${repo}/pulls`,
        { withCredentials: true },
      )
      .then((r) => {
        if (cancelled) return;
        setPullRequests(r.data);
        setSelectedRepo({ owner, repo });
        if (pr) {
          return axios.get(
            `${import.meta.env.VITE_API_URL}/github/repos/${owner}/${repo}/pulls/${pr}/files`,
            { withCredentials: true },
          );
        }
      })
      .then((fileRes) => {
        if (cancelled || !fileRes) return;
        setPrFiles(fileRes.data);
        setSelectedPR(pr);
      })
      .catch((e) => console.log(e));

    return () => {
      cancelled = true;
    };
  }, [searchParams]);

  // Auto-scroll to AI Review section
  useEffect(() => {
    if (loadingAI || aiReview) {
      aiReviewRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [loadingAI, aiReview, reviewError]);

  // Simulate loading stages
  const runLoadingStages = async () => {
    const stages = [
      "Analyzing security…",
      "Evaluating performance…",
      "Reviewing maintainability…",
      "Analyzing readability…",
      "Generating suggestions…",
    ];
    for (const stage of stages) {
      setLoadingStage(stage);
      await new Promise((resolve) => setTimeout(resolve, 800));
    }
  };

  const analyzePatch = async (patch) => {
    if (!patch || !patch.trim()) {
      setPostNotice("No diff patch available for this file.");
      setTimeout(() => setPostNotice(""), 3000);
      return;
    }

    try {
      setLoadingAI(true);
      setAiReview(null);
      setReviewError("");
      runLoadingStages();
      const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:5000";
      const r = await axios.post(`${apiUrl}/ai/review`, {
        patch,
        repository: selectedRepo?.repo,
        pullRequest: selectedPR,
      });
      setAiReview(r.data);
      fetchReviewStats();
      setLoadingAI(false);
      setLoadingStage("");
    } catch (e) {
      console.log(e);
      setLoadingAI(false);
      setLoadingStage("");
      const errMsg =
        e?.response?.data?.message ||
        "AI review failed. Please check your backend terminal or GROQ_API_KEY in backend/.env.";
      setReviewError(errMsg);
      setPostNotice(errMsg);
      setTimeout(() => setPostNotice(""), 6000);
    }
  };

  const postReviewToGitHub = async () => {
    try {
      setPostingComment(true);
      setPostNotice("");

      const formattedComment = `# CodeSentinel Review

## Overall Assessment

| Metric | Score |
|--------|------:|
| Overall Score | ${aiReview.overallScore}/100 |
| Security | ${aiReview.securityScore}/10 |
| Performance | ${aiReview.performanceScore}/10 |
| Maintainability | ${aiReview.maintainabilityScore}/10 |
| Readability | ${aiReview.readabilityScore}/10 |

---

## Risk Level

**${aiReview.riskLevel}**

---

## Executive Summary

${aiReview.summary}

---

## Findings

${
  aiReview.issues && aiReview.issues.length > 0
    ? aiReview.issues
        .map(
          (issue, index) => `### ${index + 1}. ${issue.severity}

**Issue**

${issue.message}

**Suggested Fix**

${issue.suggestion || "Review and refactor as needed"}`,
        )
        .join("\n\n")
    : "No critical issues found."
}

---

Generated automatically by **CodeSentinel AI**`;

      await axios.post(
        `${import.meta.env.VITE_API_URL}/github/repos/${selectedRepo.owner}/${selectedRepo.repo}/pulls/${selectedPR}/comment`,
        { comment: formattedComment },
        { withCredentials: true },
      );

      setPostingComment(false);
      setPostNotice("Posted to GitHub successfully!");

      setTimeout(() => {
        setPostNotice("");
      }, 3000);
    } catch (e) {
      console.log(e);
      setPostingComment(false);
      setPostNotice(e?.response?.data?.message || "Failed to post comment");

      setTimeout(() => {
        setPostNotice("");
      }, 3000);
    }
  };

  // Helpers for stats
  const averageScore = reviewStats.length
    ? Math.round(
        reviewStats.reduce((sum, r) => sum + (r.overallScore || 0), 0) /
          reviewStats.length,
      )
    : 0;

  const criticalIssueCount = reviewStats.reduce(
    (total, r) =>
      total + (r.issues?.filter((i) => i.severity === "CRITICAL").length || 0),
    0,
  );

  const highestScore = reviewStats.length
    ? Math.max(...reviewStats.map((r) => r.overallScore || 0))
    : 0;

  const lowestScore = reviewStats.length
    ? Math.min(...reviewStats.map((r) => r.overallScore || 0))
    : 0;

  const getRepoHealth = (repo) => {
    if (!repo || !reviewStats || !reviewStats.length) return null;

    const repoName = (repo.name || "").toLowerCase().trim();
    const fullName = (repo.full_name || "").toLowerCase().trim();

    const repoReviews = reviewStats.filter((r) => {
      const revRepo = (r.repository || "").toLowerCase().trim();
      return (
        revRepo === repoName ||
        revRepo === fullName ||
        revRepo.endsWith("/" + repoName)
      );
    });

    if (!repoReviews.length) return null;

    const total = repoReviews.reduce(
      (sum, r) => sum + (Number(r.overallScore) || 0),
      0,
    );
    const score = Math.round(total / repoReviews.length);

    return {
      score,
      count: repoReviews.length,
      status: score >= 80 ? "Healthy" : score >= 60 ? "Moderate" : "Needs Review",
      color:
        score >= 80
          ? "text-[#4ade80]"
          : score >= 60
            ? "text-[#facc15]"
            : "text-[#f87171]",
      barColor:
        score >= 80
          ? "bg-[#4ade80]"
          : score >= 60
            ? "bg-[#facc15]"
            : "bg-[#f87171]",
    };
  };

  return (
    <div
      className="flex bg-[#09090b] text-white min-h-screen"
      style={{ fontFamily: "'DM Sans', sans-serif" }}
    >
      <Sidebar />

      {/* Toast Notification */}
      {postNotice && (
        <div className="fixed top-6 right-6 z-50 border border-[#1f1f23] bg-[#111113] text-white px-5 py-3 rounded-xl text-sm shadow-2xl flex items-center gap-2.5 max-w-md">
          <Info size={16} className="text-[#e5ff4a] shrink-0" />
          <span className="text-[12px] leading-relaxed">{postNotice}</span>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Top bar */}
        <header className="flex items-center justify-between px-8 py-[14px] border-b border-[#1f1f23] bg-[#09090b] sticky top-0 z-10">
          <div>
            <h1 className="text-[18px] font-semibold tracking-tight text-white">
              Dashboard
            </h1>
            <p className="text-[12px] text-[#444] mt-0.5">
              AI-powered pull request insights
            </p>
          </div>
          <div className="flex items-center gap-3">
            {user?.plan === "pro" ? (
              <span className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#e5ff4a]/15 text-[#e5ff4a] border border-[#e5ff4a]/40 flex items-center gap-1.5 shadow-sm">
                <Sparkles size={13} /> PRO PLAN
              </span>
            ) : (
              <Link
                to="/pricing"
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#e5ff4a] text-black hover:bg-[#d4ee35] transition-all flex items-center gap-1.5 shadow-md shadow-[#e5ff4a]/10"
              >
                <Sparkles size={13} /> Upgrade to Pro (₹99)
              </Link>
            )}

            {user && (
              <div className="flex items-center gap-3 border border-[#1f1f23] bg-[#111113] px-3.5 py-2 rounded-xl">
                <img
                  src={user.avatar}
                  alt="avatar"
                  className="w-7 h-7 rounded-full ring-1 ring-[#2a2a2e]"
                />
                <div>
                  <div className="text-[13px] font-semibold leading-none text-white">
                    {user.username}
                  </div>
                  <div className="text-[10px] text-[#555] mt-0.5 flex items-center gap-1">
                    <CheckCircle2 size={9} className="text-[#4ade80]" /> GitHub
                    Connected
                  </div>
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-8 py-7 space-y-8">
          {/* Dashboard Statistics */}
          <div className="grid lg:grid-cols-4 md:grid-cols-2 gap-5">
            <StatCard
              title="Repositories"
              value={repos.length}
              icon={GitBranch}
              accent="text-[#e5ff4a]"
            />
            <StatCard
              title="Reviews Generated"
              value={reviewStats.length}
              icon={Sparkles}
              accent="text-[#60a5fa]"
            />
            <StatCard
              title="Average Score"
              value={averageScore}
              icon={ShieldCheck}
              accent="text-[#4ade80]"
            />
            <StatCard
              title="Critical Issues"
              value={criticalIssueCount}
              icon={AlertTriangle}
              accent="text-[#f87171]"
            />
          </div>

          {/* Repository Health */}
          <div className="border border-[#1f1f23] rounded-2xl p-6 bg-[#111113]">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-lg font-semibold">Repository Health</h2>
                <p className="text-[#666] text-sm">Portfolio average across all AI reviews</p>
              </div>
              <div className="text-5xl font-bold text-[#e5ff4a]">
                {reviewStats.length > 0 ? `${averageScore}%` : "--"}
              </div>
            </div>

            <div className="w-full h-3 rounded-full bg-[#1f1f23] overflow-hidden">
              <div
                style={{ width: `${reviewStats.length > 0 ? averageScore : 0}%` }}
                className="bg-[#e5ff4a] h-full rounded-full transition-all duration-700"
              />
            </div>

            <div className="mt-3 text-sm text-[#888]">
              {reviewStats.length === 0
                ? "No reviews yet. Run your first AI analysis to see insights."
                : `Average quality score based on ${reviewStats.length} review${reviewStats.length > 1 ? "s" : ""}.`}
            </div>
          </div>

          {/* Trend Summary */}
          <div className="grid lg:grid-cols-3 gap-5">
            <div className="border border-[#1f1f23] rounded-xl p-5 bg-[#09090b]">
              <div className="text-[#666] text-sm mb-2">Latest Review</div>
              <div className="text-3xl font-bold text-white">
                {reviewStats[0]?.overallScore || "--"}
              </div>
            </div>

            <div className="border border-[#1f1f23] rounded-xl p-5 bg-[#09090b]">
              <div className="text-[#666] text-sm mb-2">Highest Score</div>
              <div className="text-3xl font-bold text-green-400">
                {highestScore || "--"}
              </div>
            </div>

            <div className="border border-[#1f1f23] rounded-xl p-5 bg-[#09090b]">
              <div className="text-[#666] text-sm mb-2">Lowest Score</div>
              <div className="text-3xl font-bold text-red-400">
                {lowestScore || "--"}
              </div>
            </div>
          </div>

          {/* Search */}
          <div className="flex items-center gap-3 border border-[#1f1f23] bg-[#111113] rounded-xl px-4 py-2.5 focus-within:border-[#2a2a2e] transition-all">
            <Search size={14} className="text-[#444] shrink-0" />
            <input
              type="text"
              placeholder="Search repositories..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent outline-none flex-1 text-[13px] text-white placeholder:text-[#333]"
            />
          </div>

          {/* Repositories */}
          <section>
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-xl font-semibold">Repositories</h2>
                <p className="text-[#666] text-sm">
                  Select a repository to analyze its Pull Requests
                </p>
              </div>
              <div className="text-sm text-[#888]">
                {filteredRepos.length} repositories
              </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-5">
              {filteredRepos.length === 0 ? (
                <div className="col-span-full py-10 text-center text-[13px] text-[#444]">
                  No repositories found
                </div>
              ) : (
                filteredRepos.map((repo) => {
                  const health = getRepoHealth(repo);

                  return (
                    <motion.div
                      key={repo.id}
                      whileHover={{ y: -4 }}
                      transition={{ duration: 0.2 }}
                      className="border border-[#1f1f23] rounded-2xl p-6 bg-[#111113] hover:border-[#2a2a2e] transition-all"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="text-lg font-semibold">{repo.name}</h3>
                          <p className="text-sm text-[#666] mt-2">
                            {repo.description || "No description available"}
                          </p>
                        </div>
                        <div>
                          {repo.private ? (
                            <span className="px-3 py-1 rounded-full text-xs bg-red-500/20 text-red-400">
                              Private
                            </span>
                          ) : (
                            <span className="px-3 py-1 rounded-full text-xs bg-green-500/20 text-green-400">
                              Public
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mt-6">
                        <div>
                          <div className="text-[#666] text-xs">Language</div>
                          <div className="font-medium mt-1">
                            {repo.language || "--"}
                          </div>
                        </div>

                        <div>
                          <div className="text-[#666] text-xs">Forks</div>
                          <div className="font-medium mt-1">
                            {repo.forks_count || 0}
                          </div>
                        </div>
                      </div>

                      <div className="mt-6">
                        <div className="flex justify-between items-center text-xs mb-2">
                          <span className="text-[#666]">Repository Health</span>
                          {health ? (
                            <span
                              className={`font-semibold flex items-center gap-1.5 ${health.color}`}
                            >
                              <span>{health.status}</span>
                              <span className="text-white font-bold">
                                {health.score}%
                              </span>
                            </span>
                          ) : (
                            <span className="text-[#666] text-[11px] font-medium">
                              Not Reviewed Yet
                            </span>
                          )}
                        </div>
                        <div className="w-full h-2 rounded-full bg-[#1f1f23] overflow-hidden">
                          {health ? (
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${health.barColor}`}
                              style={{ width: `${health.score}%` }}
                            />
                          ) : (
                            <div
                              className="bg-[#2a2a2e] h-full"
                              style={{ width: "0%" }}
                            />
                          )}
                        </div>
                        <div className="flex justify-between text-[11px] text-[#555] mt-1.5">
                          <span>
                            {health
                              ? `${health.count} review${health.count > 1 ? "s" : ""} recorded`
                              : "Analyze a PR to compute AI health score"}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          const owner =
                            repo.owner?.login ||
                            (typeof repo.owner === "string"
                              ? repo.owner
                              : repo.full_name?.split("/")[0]);
                          fetchPullRequests(owner, repo.name);
                        }}
                        disabled={loadingRepo === repo.name}
                        className="mt-6 w-full bg-[#e5ff4a] hover:bg-[#d4ee35] text-black font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                      >
                        {loadingRepo === repo.name ? (
                          <>
                            <Loader2 size={16} className="animate-spin" />
                            Fetching Pull Requests...
                          </>
                        ) : (
                          "Analyze Pull Requests"
                        )}
                      </button>
                    </motion.div>
                  );
                })
              )}
            </div>
          </section>

          {/* Pull Requests */}
          <AnimatePresence>
            {selectedRepo && (
              <motion.section
                ref={prSectionRef}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="scroll-mt-6"
              >
                <div className="flex items-center gap-2 mb-4">
                  <h2 className="text-[15px] font-semibold text-white">
                    Pull Requests
                  </h2>
                  <span className="text-[11px] text-[#444] border border-[#1f1f23] px-2 py-0.5 rounded-md font-mono">
                    {selectedRepo.repo}
                  </span>
                </div>
                {pullRequests.length === 0 ? (
                  <div className="border border-[#1f1f23] rounded-xl py-12 text-center px-4">
                    <GitPullRequest size={24} className="text-[#555] mx-auto mb-2" />
                    <div className="text-[14px] font-semibold text-white">No pull requests found</div>
                    <p className="text-[12px] text-[#666] mt-1">
                      No open or closed pull requests exist for {selectedRepo?.repo}.
                    </p>
                  </div>
                ) : (
                  <div className="border border-[#1f1f23] rounded-xl overflow-hidden divide-y divide-[#1f1f23]">
                    {pullRequests.map((pr) => (
                      <div
                        key={pr.id}
                        className="flex items-center justify-between px-5 py-4 bg-[#09090b] hover:bg-[#111113] transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <GitPullRequest
                            size={14}
                            className={
                              pr.merged_at
                                ? "text-purple-400 shrink-0"
                                : pr.state === "open"
                                ? "text-[#4ade80] shrink-0"
                                : "text-[#f87171] shrink-0"
                            }
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-[13px] font-medium text-white truncate">
                                {pr.title}
                              </span>
                              <span
                                className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                                  pr.merged_at
                                    ? "bg-purple-500/20 text-purple-300 border border-purple-500/30"
                                    : pr.state === "open"
                                    ? "bg-green-500/20 text-green-300 border border-green-500/30"
                                    : "bg-red-500/20 text-red-300 border border-red-500/30"
                                }`}
                              >
                                {pr.merged_at ? "MERGED" : pr.state?.toUpperCase()}
                              </span>
                            </div>
                            <div className="text-[11px] text-[#444] mt-0.5">
                              #{pr.number} {pr.user?.login ? `by ${pr.user.login}` : ""}
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => fetchPRFiles(pr.number)}
                          disabled={loadingPR === pr.number}
                          className="flex items-center gap-1.5 text-[12px] font-medium border border-[#1f1f23] text-[#ccc] px-3 py-1.5 rounded-lg hover:border-[#2a2a2e] hover:text-white transition-all disabled:opacity-50 shrink-0 ml-4"
                        >
                          {loadingPR === pr.number ? (
                            <>
                              <Loader2 size={11} className="animate-spin" />
                              Loading...
                            </>
                          ) : (
                            <>
                              Analyze <ChevronRight size={11} />
                            </>
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </motion.section>
            )}
          </AnimatePresence>

          {/* Changed Files */}
          <AnimatePresence>
            {selectedPR && prFiles.length > 0 && (
              <motion.section
                ref={filesSectionRef}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="scroll-mt-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-[15px] font-semibold text-white">
                    Changed Files (PR #{selectedPR})
                  </h2>
                  {prFiles.some((f) => f.patch) && (
                    <button
                      onClick={() => {
                        const combined = prFiles
                          .map((f) => f.patch)
                          .filter(Boolean)
                          .join("\n\n");
                        analyzePatch(combined);
                      }}
                      disabled={loadingAI}
                      className="flex items-center gap-1.5 text-[12px] font-semibold bg-[#e5ff4a] text-[#09090b] px-3.5 py-1.5 rounded-lg hover:bg-[#d4ee35] transition-all disabled:opacity-50"
                    >
                      <Sparkles size={12} /> Analyze Entire PR ({prFiles.length} files)
                    </button>
                  )}
                </div>
                <div className="space-y-4">
                  {prFiles.map((file) => (
                    <div
                      key={file.sha || file.filename}
                      className="border border-[#1f1f23] rounded-xl overflow-hidden"
                    >
                      <div className="flex items-center justify-between px-5 py-3 border-b border-[#1f1f23] bg-[#111113]">
                        <span className="text-[12px] font-mono text-[#ccc] truncate">
                          {file.filename}
                        </span>
                        <div className="flex items-center gap-3 shrink-0 ml-4">
                          <span className="text-[11px] text-[#4ade80] font-mono">
                            +{file.additions}
                          </span>
                          <span className="text-[11px] text-[#f87171] font-mono">
                            -{file.deletions}
                          </span>
                          <button
                            onClick={() => analyzePatch(file.patch)}
                            disabled={!file.patch || loadingAI}
                            title={!file.patch ? "No patch available for this file" : "Run AI Review"}
                            className="flex items-center gap-1.5 text-[11px] font-semibold bg-[#e5ff4a] text-[#09090b] px-3 py-1.5 rounded-lg hover:bg-[#d4ee35] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            <Sparkles size={11} /> Run AI Review
                          </button>
                        </div>
                      </div>
                      <SyntaxHighlighter
                        language="javascript"
                        style={vscDarkPlus}
                        customStyle={{
                          margin: 0,
                          padding: "16px 20px",
                          background: "#0a0a0d",
                          fontSize: "12px",
                          lineHeight: "1.7",
                        }}
                      >
                        {file.patch || "No patch available"}
                      </SyntaxHighlighter>
                    </div>
                  ))}
                </div>
              </motion.section>
            )}
          </AnimatePresence>

          {/* AI Review Section */}
          <AnimatePresence>
            {(loadingAI || aiReview || reviewError) && (
              <motion.section
                ref={aiReviewRef}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="border border-[#1f1f23] rounded-xl overflow-hidden scroll-mt-6"
              >
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-5 border-b border-[#1f1f23] bg-[#111113]">
                  <div className="flex items-center gap-3">
                    <Sparkles size={16} className="text-[#e5ff4a]" />
                    <span className="text-[16px] font-semibold text-white">
                      CodeSentinel Review
                    </span>
                  </div>
                  {aiReview && !loadingAI && (
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2 border border-[#1f1f23] bg-[#09090b] px-3 py-1.5 rounded-lg">
                        <span className="text-[11px] text-[#555]">
                          Overall Score
                        </span>
                        <span className="text-[14px] font-bold text-[#e5ff4a]">
                          {aiReview.overallScore}/100
                        </span>
                      </div>
                      <RiskLevelBadge
                        riskLevel={aiReview.riskLevel || "MEDIUM"}
                      />
                      <button
                        onClick={postReviewToGitHub}
                        disabled={postingComment}
                        className="flex items-center gap-1.5 text-[12px] font-semibold bg-[#4ade80] text-[#09090b] px-4 py-2 rounded-lg hover:bg-[#22c55e] transition-all disabled:opacity-50"
                      >
                        {postingComment ? (
                          <Loader2 size={12} className="animate-spin" />
                        ) : (
                          <Send size={12} />
                        )}
                        {postingComment ? "Posting..." : "Post to GitHub"}
                      </button>
                    </div>
                  )}
                </div>

                <div className="p-6 bg-[#09090b]">
                  {reviewError && !loadingAI && (
                    <div className="border border-red-500/30 bg-red-500/10 rounded-xl p-6 text-red-400">
                      <div className="font-semibold text-sm mb-2 flex items-center gap-2">
                        <AlertTriangle size={18} className="text-red-400" /> AI Review Error
                      </div>
                      <p className="text-[13px] text-red-300 leading-relaxed mb-4">
                        {reviewError}
                      </p>
                      <div className="text-xs text-[#888] bg-[#111113] border border-[#1f1f23] rounded-lg p-3.5 space-y-1">
                        <div className="font-semibold text-white">How to fix this:</div>
                        <div>1. Visit <a href="https://console.groq.com/keys" target="_blank" rel="noreferrer" className="text-[#e5ff4a] underline">console.groq.com/keys</a> and generate a free API key.</div>
                        <div>2. Open <code className="text-[#ccc] bg-[#1f1f23] px-1.5 py-0.5 rounded">backend/.env</code> and update <code className="text-[#ccc] bg-[#1f1f23] px-1.5 py-0.5 rounded">GROQ_API_KEY=gsk_your_key_here</code>.</div>
                        <div>3. Restart your backend server.</div>
                      </div>
                    </div>
                  )}

                  {loadingAI ? (
                    <div className="space-y-6">
                      <div className="space-y-3">
                        <div className="flex items-center gap-3 text-[13px] text-[#888]">
                          <Loader2
                            size={14}
                            className="animate-spin text-[#e5ff4a] shrink-0"
                          />
                          <span>{loadingStage || "Analyzing code…"}</span>
                        </div>
                        <div className="w-full h-1.5 bg-[#1f1f23] rounded-full overflow-hidden">
                          <div className="h-full bg-[#e5ff4a] animate-pulse w-2/3 rounded-full" />
                        </div>
                      </div>
                    </div>
                  ) : aiReview ? (
                    <div className="space-y-6">
                      {/* Score Table */}
                      <div className="border border-[#1f1f23] rounded-lg overflow-hidden">
                        <table className="w-full text-sm">
                          <tbody>
                            <tr className="border-b border-[#1f1f23]">
                              <td className="px-4 py-3 text-[#888]">Overall</td>
                              <td className="px-4 py-3 text-right font-bold text-[#e5ff4a]">
                                {aiReview.overallScore}/100
                              </td>
                            </tr>
                            <tr className="border-b border-[#1f1f23]">
                              <td className="px-4 py-3 text-[#888]">
                                Security
                              </td>
                              <td className="px-4 py-3 text-right font-bold text-green-400">
                                {aiReview.securityScore}/10
                              </td>
                            </tr>
                            <tr className="border-b border-[#1f1f23]">
                              <td className="px-4 py-3 text-[#888]">
                                Performance
                              </td>
                              <td className="px-4 py-3 text-right font-bold text-blue-400">
                                {aiReview.performanceScore}/10
                              </td>
                            </tr>
                            <tr className="border-b border-[#1f1f23]">
                              <td className="px-4 py-3 text-[#888]">
                                Maintainability
                              </td>
                              <td className="px-4 py-3 text-right font-bold text-yellow-400">
                                {aiReview.maintainabilityScore}/10
                              </td>
                            </tr>
                            <tr>
                              <td className="px-4 py-3 text-[#888]">
                                Readability
                              </td>
                              <td className="px-4 py-3 text-right font-bold text-purple-400">
                                {aiReview.readabilityScore}/10
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>

                      {/* Score Cards Grid */}
                      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="border border-[#1f1f23] rounded-xl p-4 bg-[#111113]">
                          <div className="text-xs text-[#666] mb-2">
                            Overall Score
                          </div>
                          <div className="text-2xl font-bold text-[#e5ff4a]">
                            {aiReview.overallScore}/100
                          </div>
                        </div>
                        <div className="border border-[#1f1f23] rounded-xl p-4 bg-[#111113]">
                          <div className="text-xs text-[#666] mb-2">
                            Security
                          </div>
                          <div className="text-2xl font-bold text-green-400">
                            {aiReview.securityScore}/10
                          </div>
                        </div>
                        <div className="border border-[#1f1f23] rounded-xl p-4 bg-[#111113]">
                          <div className="text-xs text-[#666] mb-2">
                            Performance
                          </div>
                          <div className="text-2xl font-bold text-blue-400">
                            {aiReview.performanceScore}/10
                          </div>
                        </div>
                        <div className="border border-[#1f1f23] rounded-xl p-4 bg-[#111113]">
                          <div className="text-xs text-[#666] mb-2">
                            Maintainability
                          </div>
                          <div className="text-2xl font-bold text-yellow-400">
                            {aiReview.maintainabilityScore}/10
                          </div>
                        </div>
                      </div>

                      {/* Risk Level */}
                      <div>
                        <div className="text-xs text-[#666] mb-3 font-medium uppercase tracking-wide">
                          Risk Level
                        </div>
                        <RiskLevelBadge
                          riskLevel={aiReview.riskLevel || "MEDIUM"}
                        />
                      </div>

                      {/* Summary */}
                      <div>
                        <div className="text-xs text-[#666] mb-3 font-medium uppercase tracking-wide">
                          Summary
                        </div>
                        <div className="border border-[#1f1f23] rounded-lg p-4 bg-[#111113]">
                          <p className="text-[13px] text-[#aaa] leading-relaxed">
                            {aiReview.summary}
                          </p>
                        </div>
                      </div>

                      {/* Findings */}
                      {aiReview.issues && aiReview.issues.length > 0 ? (
                        <div>
                          <div className="text-xs text-[#666] mb-3 font-medium uppercase tracking-wide">
                            Findings — {aiReview.issues.length} found
                          </div>
                          <div className="space-y-3">
                            {aiReview.issues.map((issue, i) => (
                              <div
                                key={i}
                                className="border border-[#1f1f23] rounded-lg p-4 bg-[#111113] hover:border-[#2a2a2e] transition-all"
                              >
                                <div className="mb-3">
                                  <SeverityBadge severity={issue.severity} />
                                </div>
                                <div className="mb-3">
                                  <p className="text-[13px] text-[#888] leading-relaxed">
                                    {issue.message}
                                  </p>
                                </div>
                                <div className="border-t border-[#1f1f23] pt-3">
                                  <div className="text-xs text-[#666] mb-1">
                                    Suggested Fix
                                  </div>
                                  <p className="text-sm text-[#ddd]">
                                    {issue.suggestion ||
                                      "Review and refactor as needed"}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="border border-[#1f1f23] rounded-lg p-4 bg-[#111113] text-center">
                          <p className="text-[13px] text-[#888]">
                            No issues found. Code looks good!
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="py-8 text-center">
                      <p className="text-[13px] text-[#666]">
                        Run an AI review to generate code quality insights.
                      </p>
                    </div>
                  )}
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;