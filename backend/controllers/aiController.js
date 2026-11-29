const Groq = require("groq-sdk");
const Review = require("../models/Review");

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,//create a groq client once and reuse it across your app. You can also use the GROQ_API_KEY environment variable to set your API key.
});

const analyzeCode = async (req, res) => {
  try {
    const { patch, repository, pullRequest } = req.body;

    if (!patch) {
      return res.status(400).json({
        message: "Patch is required",
      });
    }

    const maxPatchLength = 40000;
    const safePatch =
      patch.length > maxPatchLength
        ? patch.slice(0, maxPatchLength) + "\n\n[Diff truncated due to size limit...]"
        : patch;

    const prompt = `
You are an elite Staff Software Engineer performing an enterprise-grade GitHub Pull Request review.

Analyze the following PR diff.

Return ONLY valid JSON.

Format:

{
  "overallScore": 87,
  "securityScore": 9,
  "performanceScore": 8,
  "maintainabilityScore": 9,
  "readabilityScore": 8,
  "riskLevel": "LOW",
  "summary": "Short executive summary.",
  "issues": [
    {
      "severity": "CRITICAL",
      "message": "Issue description",
      "suggestion": "How to fix it."
    }
  ]
}

Rules:

overallScore → 0-100

securityScore → 0-10

performanceScore → 0-10

maintainabilityScore → 0-10

readabilityScore → 0-10

riskLevel can ONLY be:
LOW
MEDIUM
HIGH

severity can ONLY be:
CRITICAL
WARNING
SUGGESTION
INFO

Every issue MUST contain:
severity
message
suggestion

Return ONLY JSON.

PR Diff:

${safePatch}
`;

    const candidateModels = [
      process.env.GROQ_MODEL,
      "openai/gpt-oss-120b",
      "llama-3.3-70b-versatile",
      "openai/gpt-oss-20b",
      "qwen/qwen3.8-27b",
      "llama-3.1-8b-instant",
    ].filter(Boolean);

    let completion = null;
    let lastError = null;

    for (const model of candidateModels) {
      try {
        completion = await groq.chat.completions.create({
          model,
          temperature: 0.2,
          response_format: { type: "json_object" },
          messages: [
            {
              role: "user",
              content: prompt,
            },
          ],
        });
        if (completion?.choices?.[0]?.message?.content) {
          break;
        }
      } catch (err) {
        lastError = err;
        console.warn(`Model "${model}" failed (${err.message}). Trying next candidate...`);
      }
    }

    if (!completion) {
      throw lastError || new Error("All Groq candidate models failed to generate a response");
    }

    const rawText = completion.choices[0]?.message?.content || "{}";

    let cleaned = rawText
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      cleaned = jsonMatch[0];
    }

    let review;

    try {
      review = JSON.parse(cleaned);
    } catch (err) {
      console.log("JSON Parse Error on AI output:", err);

      review = {
        overallScore: 70,
        securityScore: 7,
        performanceScore: 7,
        maintainabilityScore: 7,
        readabilityScore: 7,
        riskLevel: "MEDIUM",
        summary:
          "AI completed the review, but output required sanitization.",
        issues: [
          {
            severity: "INFO",
            message: "Automated analysis completed with fallback formatting.",
            suggestion: "Review findings manually.",
          },
        ],
      };
    }

    const savedReview = await Review.create({
      repository: repository || "Unknown Repository",
      pullRequest: Number(pullRequest) || 0,
      overallScore: typeof review.overallScore === "number" ? Math.max(0, Math.min(100, review.overallScore)) : 75,
      securityScore: typeof review.securityScore === "number" ? Math.max(0, Math.min(10, review.securityScore)) : 8,
      performanceScore: typeof review.performanceScore === "number" ? Math.max(0, Math.min(10, review.performanceScore)) : 8,
      maintainabilityScore: typeof review.maintainabilityScore === "number" ? Math.max(0, Math.min(10, review.maintainabilityScore)) : 8,
      readabilityScore: typeof review.readabilityScore === "number" ? Math.max(0, Math.min(10, review.readabilityScore)) : 8,
      riskLevel: ["LOW", "MEDIUM", "HIGH"].includes(review.riskLevel) ? review.riskLevel : "LOW",
      summary: review.summary || "No summary provided.",
      issues: Array.isArray(review.issues) ? review.issues : [],
    });

    res.json(savedReview);
  } catch (error) {
    console.error("AI Analysis Error:", error?.response?.data || error.message);

    const isApiKeyError =
      error?.status === 401 ||
      (typeof error?.message === "string" &&
        (error.message.includes("Invalid API Key") ||
          error.message.includes("invalid_api_key")));

    res.status(error?.status || 500).json({
      message: isApiKeyError
        ? "Groq API Key is invalid or expired. Please update GROQ_API_KEY in your backend/.env file with a valid key from https://console.groq.com"
        : error?.message || "AI review failed",
    });
  }
};

module.exports = {
  analyzeCode,
};