import { motion } from "framer-motion";
import {
  Check,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Loader2,
  ShieldCheck,
  AlertCircle,
  CreditCard,
  CheckCircle2,
  X,
} from "lucide-react";
import { useState } from "react";
import api from "../api/axios";

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const PricingPage = () => {
  const [openFaq, setOpenFaq] = useState(null);
  const [showProModal, setShowProModal] = useState(false);
  const [showEnterpriseModal, setShowEnterpriseModal] = useState(false);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(null);
  const [paymentError, setPaymentError] = useState("");

  const plans = [
    {
      name: "Free",
      price: "₹0",
      desc: "Perfect for students and individual developers.",
      features: [
        "20 AI Reviews / Month",
        "GitHub OAuth",
        "Review History",
        "Basic Security Analysis",
      ],
    },
    {
      name: "Pro",
      price: "₹99",
      billing: "/month",
      popular: true,
      desc: "Built for engineers who review code every day.",
      features: [
        "Unlimited Reviews",
        "Advanced AI Analysis",
        "Code Smell Detection",
        "Risk Scoring",
        "Priority Processing",
      ],
    },
    {
      name: "Enterprise",
      price: "Custom",
      desc: "Designed for large teams and organizations.",
      features: [
        "Unlimited Everything",
        "Team Analytics",
        "Custom Integrations",
        "Dedicated Support",
        "Private Deployment",
      ],
    },
  ];

  const handleUpgradePro = async () => {
    setPaymentError("");
    setPaymentLoading(true);

    const isLoaded = await loadRazorpayScript();
    if (!isLoaded) {
      setPaymentError("Razorpay SDK failed to load. Please check your internet connection.");
      setPaymentLoading(false);
      return;
    }

    try {
      const orderResponse = await api.post("/payment/order", { plan: "pro" });
      const { orderId, amount, currency, keyId } = orderResponse.data;

      if (!orderId || !keyId) {
        throw new Error("Unable to initialize payment order.");
      }

      const options = {
        key: keyId,
        amount: amount,
        currency: currency || "INR",
        name: "CodeSentinel",
        description: "CodeSentinel Pro Plan Subscription",
        order_id: orderId,
        handler: async function (response) {
          try {
            setPaymentLoading(true);
            const verifyRes = await api.post("/payment/verify", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              plan: "pro",
            });

            setShowProModal(false);
            setPaymentSuccess({
              paymentId: response.razorpay_payment_id,
              orderId: response.razorpay_order_id,
              message: verifyRes.data.message || "Payment verified successfully!",
            });
          } catch (err) {
            console.error("Verification failed:", err);
            setPaymentError(
              err.response?.data?.message || "Payment verification failed. Please try again."
            );
          } finally {
            setPaymentLoading(false);
          }
        },
        prefill: {
          name: "CodeSentinel User",
          email: "developer@example.com",
        },
        notes: {
          plan: "pro",
        },
        theme: {
          color: "#e5ff4a",
        },
        modal: {
          ondismiss: function () {
            setPaymentLoading(false);
          },
        },
      };

      const razorpayInstance = new window.Razorpay(options);
      razorpayInstance.on("payment.failed", function (resp) {
        console.error("Payment failed:", resp.error);
        setPaymentError(resp.error?.description || "Payment failed or was cancelled.");
        setPaymentLoading(false);
      });

      razorpayInstance.open();
    } catch (err) {
      console.error("Checkout initialization failed:", err);
      setPaymentError(
        err.response?.data?.message || err.message || "Failed to initialize payment."
      );
      setPaymentLoading(false);
    }
  };

  const faqData = [
    {
      q: "Can I use CodeSentinel for free?",
      a: "Yes. The Free plan includes GitHub integration and limited AI reviews every month.",
    },
    {
      q: "How are reviews generated?",
      a: "CodeSentinel analyzes pull request diffs using Groq-powered LLMs and security scanning techniques.",
    },
    {
      q: "Can I upgrade later?",
      a: "Absolutely. You can move between plans anytime.",
    },
    {
      q: "Do you support teams?",
      a: "Yes. Team-level dashboards and analytics are included in Enterprise.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#09090b] text-white">
      {/* NAVBAR */}
      <nav className="flex justify-between items-center px-10 py-6 border-b border-[#1f1f23]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-[#e5ff4a] rounded-lg flex items-center justify-center text-sm font-bold text-[#09090b]">
            C
          </div>
          <span className="text-lg font-semibold">CodeSentinel</span>
        </div>

        <button
          onClick={() => (window.location.href = "/")}
          className="text-sm text-[#ccc] border border-[#2a2a2e] px-4 py-2 rounded-lg hover:border-[#555] transition-all"
        >
          Back to Home
        </button>
      </nav>

      {/* HERO */}
      <section className="max-w-6xl mx-auto px-10 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-5xl font-bold mb-5">
            Pricing built for every developer
          </h1>

          <p className="text-[#888] text-lg max-w-2xl mx-auto">
            Start for free and scale your code review workflow as your team
            grows.
          </p>
        </motion.div>
      </section>

      {/* PRICING CARDS */}
      <section className="max-w-6xl mx-auto px-10 pb-24">
        <div className="grid md:grid-cols-3 gap-8">
          {plans.map((plan) => (
            <motion.div
              key={plan.name}
              whileHover={{ y: -8 }}
              className={`border rounded-2xl p-8 ${
                plan.popular ? "border-[#e5ff4a]" : "border-[#1f1f23]"
              }`}
            >
              {plan.popular && (
                <div className="inline-block px-3 py-1 rounded-full bg-[#e5ff4a] text-black text-xs font-semibold mb-4">
                  MOST POPULAR
                </div>
              )}

              <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>

              <div className="text-5xl font-bold mb-4">
                {plan.price}
                {plan.billing && (
                  <span className="text-base font-normal text-[#888]">
                    {" "}
                    {plan.billing}
                  </span>
                )}
              </div>

              <p className="text-[#888] mb-8">{plan.desc}</p>

              <div className="space-y-4 mb-8">
                {plan.features.map((feature) => (
                  <div key={feature} className="flex items-center gap-3">
                    <Check size={16} className="text-[#e5ff4a]" />
                    {feature}
                  </div>
                ))}
              </div>

              <button
                onClick={() => {
                  if (plan.name === "Free") {
                    window.location.href = "/dashboard";
                  }

                  if (plan.name === "Pro") {
                    setShowProModal(true);
                  }

                  if (plan.name === "Enterprise") {
                    setShowEnterpriseModal(true);
                  }
                }}
                className="w-full bg-[#e5ff4a] text-black py-3 rounded-lg font-semibold hover:bg-[#d4ee35] transition-all"
              >
                {plan.name === "Free"
                  ? "Get Started"
                  : plan.name === "Pro"
                    ? "Upgrade to Pro"
                    : "Contact Sales"}
              </button>
            </motion.div>
          ))}
        </div>
      </section>

      {/* COMPARISON TABLE */}
      <section className="max-w-6xl mx-auto px-10 pb-24">
        <h2 className="text-3xl font-bold text-center mb-10">Compare Plans</h2>

        <div className="border border-[#1f1f23] rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#111113] border-b border-[#1f1f23]">
                <th className="px-6 py-4 text-left">Feature</th>
                <th className="px-6 py-4 text-center">Free</th>
                <th className="px-6 py-4 text-center">Pro</th>
                <th className="px-6 py-4 text-center">Enterprise</th>
              </tr>
            </thead>

            <tbody>
              {[
                ["AI Reviews", "20/mo", "Unlimited", "Unlimited"],
                ["Security Analysis", "✓", "✓", "✓"],
                ["Code Smells", "-", "✓", "✓"],
                ["Risk Scoring", "-", "✓", "✓"],
                ["Team Analytics", "-", "-", "✓"],
                ["Custom Integrations", "-", "-", "✓"],
              ].map((row, i) => (
                <tr key={i} className="border-b border-[#1f1f23]">
                  <td className="px-6 py-4">{row[0]}</td>
                  <td className="px-6 py-4 text-center">{row[1]}</td>
                  <td className="px-6 py-4 text-center">{row[2]}</td>
                  <td className="px-6 py-4 text-center">{row[3]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-4xl mx-auto px-10 pb-24">
        <h2 className="text-3xl font-bold text-center mb-10">
          Frequently Asked Questions
        </h2>

        <div className="space-y-4">
          {faqData.map((faq, index) => (
            <div
              key={index}
              className="border border-[#1f1f23] rounded-xl overflow-hidden"
            >
              <button
                onClick={() => setOpenFaq(openFaq === index ? null : index)}
                className="w-full flex justify-between items-center p-5 bg-[#111113]"
              >
                <span>{faq.q}</span>

                {openFaq === index ? (
                  <ChevronUp size={18} />
                ) : (
                  <ChevronDown size={18} />
                )}
              </button>

              {openFaq === index && (
                <div className="p-5 text-[#888] border-t border-[#1f1f23]">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-10 pb-24 text-center">
        <h2 className="text-4xl font-bold mb-4">Ready to review smarter?</h2>

        <p className="text-[#888] mb-8">
          Join developers using AI-powered code reviews.
        </p>

        <button
          onClick={() => (window.location.href = "/")}
          className="bg-[#e5ff4a] text-black px-8 py-4 rounded-lg font-semibold hover:bg-[#d4ee35] transition-all inline-flex items-center gap-2"
        >
          Start Free
          <ArrowRight size={16} />
        </button>
      </section>
      {/* PRO CHECKOUT MODAL */}
      {showProModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#111113] border border-[#1f1f23] rounded-2xl p-8 w-full max-w-lg relative"
          >
            <button
              onClick={() => {
                setShowProModal(false);
                setPaymentError("");
              }}
              className="absolute top-5 right-5 text-[#888] hover:text-white transition-colors"
            >
              <X size={20} />
            </button>

            <div className="flex items-center gap-2 mb-4">
              <span className="px-3 py-1 rounded-full bg-[#e5ff4a]/20 text-[#e5ff4a] border border-[#e5ff4a]/40 text-xs font-bold uppercase tracking-wider">
                Razorpay Test Mode
              </span>
              <span className="text-xs text-[#888]">Instant Activation</span>
            </div>

            <h2 className="text-3xl font-bold mb-2">Upgrade to Pro</h2>
            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-4xl font-extrabold text-white">₹99</span>
              <span className="text-[#888] text-sm">/ month</span>
            </div>

            <p className="text-[#888] text-sm mb-6">
              Unlock enterprise-grade PR intelligence, unlimited reviews, and advanced security checks for your codebase.
            </p>

            <div className="space-y-3 mb-6 bg-[#09090b] border border-[#1f1f23] rounded-xl p-4">
              <div className="flex items-center gap-3 text-sm">
                <Check className="text-[#e5ff4a] shrink-0" size={16} />
                <span>Unlimited automated AI Pull Request Reviews</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Check className="text-[#e5ff4a] shrink-0" size={16} />
                <span>Deep Security Vulnerability & Code Smell Scan</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Check className="text-[#e5ff4a] shrink-0" size={16} />
                <span>Executive Risk Scoring (0–100) & PDF Audit Export</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Check className="text-[#e5ff4a] shrink-0" size={16} />
                <span>Priority processing queue</span>
              </div>
            </div>

            {paymentError && (
              <div className="mb-6 p-4 rounded-xl bg-red-950/40 border border-red-500/40 text-red-300 text-sm flex items-start gap-3">
                <AlertCircle size={18} className="shrink-0 mt-0.5 text-red-400" />
                <div>
                  <p className="font-semibold">Payment Issue</p>
                  <p className="text-xs text-red-300/90">{paymentError}</p>
                </div>
              </div>
            )}

            <button
              onClick={handleUpgradePro}
              disabled={paymentLoading}
              className="w-full bg-[#e5ff4a] text-black py-3.5 rounded-lg font-bold hover:bg-[#d4ee35] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed text-base shadow-lg shadow-[#e5ff4a]/10"
            >
              {paymentLoading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span>Preparing Checkout...</span>
                </>
              ) : (
                <>
                  <CreditCard size={18} />
                  <span>Pay ₹99 with Razorpay</span>
                </>
              )}
            </button>

            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-[#666]">
              <ShieldCheck size={14} className="text-emerald-400" />
              <span>Razorpay Test Gateway (Safe Sandbox Mode)</span>
            </div>
          </motion.div>
        </div>
      )}

      {/* PAYMENT SUCCESS MODAL */}
      {paymentSuccess && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#111113] border border-[#e5ff4a]/50 rounded-2xl p-8 w-full max-w-lg text-center relative"
          >
            <div className="w-16 h-16 rounded-full bg-[#e5ff4a]/20 border border-[#e5ff4a] flex items-center justify-center mx-auto mb-5 text-[#e5ff4a]">
              <CheckCircle2 size={36} />
            </div>

            <div className="inline-block px-3 py-1 rounded-full bg-[#e5ff4a] text-black text-xs font-bold mb-3">
              UPGRADE CONFIRMED
            </div>

            <h2 className="text-3xl font-extrabold mb-2 text-white">
              Welcome to CodeSentinel Pro!
            </h2>

            <p className="text-[#aaa] text-sm mb-6">
              {paymentSuccess.message || "Your payment was verified successfully."} Your account now has unlimited AI reviews and priority queue access.
            </p>

            <div className="bg-[#09090b] border border-[#1f1f23] rounded-xl p-4 text-left space-y-2 mb-6 text-xs text-[#888]">
              <div className="flex justify-between">
                <span>Plan:</span>
                <span className="font-semibold text-white">CodeSentinel Pro</span>
              </div>
              <div className="flex justify-between">
                <span>Amount Paid:</span>
                <span className="font-semibold text-[#e5ff4a]">₹99.00</span>
              </div>
              <div className="flex justify-between">
                <span>Payment ID:</span>
                <span className="font-mono text-zinc-300">{paymentSuccess.paymentId}</span>
              </div>
              <div className="flex justify-between">
                <span>Order ID:</span>
                <span className="font-mono text-zinc-300">{paymentSuccess.orderId}</span>
              </div>
            </div>

            <button
              onClick={() => (window.location.href = "/dashboard")}
              className="w-full bg-[#e5ff4a] text-black py-3.5 rounded-lg font-bold hover:bg-[#d4ee35] transition-all flex items-center justify-center gap-2"
            >
              <span>Go to Dashboard</span>
              <ArrowRight size={16} />
            </button>
          </motion.div>
        </div>
      )}
      {/* ENTERPRISE MODAL */}
      {showEnterpriseModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#111113] border border-[#1f1f23] rounded-2xl p-8 w-full max-w-lg"
          >
            <div className="inline-flex px-3 py-1 rounded-full bg-[#e5ff4a] text-black text-xs font-bold mb-4">
              ENTERPRISE
            </div>

            <h2 className="text-3xl font-bold mb-4">Contact Sales</h2>

            <p className="text-[#888] mb-6">
              Need custom integrations, private deployment, or team-wide AI
              review workflows?
            </p>

            <div className="space-y-3 mb-8">
              <div className="flex gap-3">
                <Check className="text-[#e5ff4a]" size={18} />
                Unlimited Reviews
              </div>

              <div className="flex gap-3">
                <Check className="text-[#e5ff4a]" size={18} />
                Team Analytics
              </div>

              <div className="flex gap-3">
                <Check className="text-[#e5ff4a]" size={18} />
                Custom Integrations
              </div>

              <div className="flex gap-3">
                <Check className="text-[#e5ff4a]" size={18} />
                Dedicated Support
              </div>

              <div className="flex gap-3">
                <Check className="text-[#e5ff4a]" size={18} />
                Private Deployment
              </div>
            </div>

            <div className="bg-[#09090b] border border-[#1f1f23] rounded-xl p-4 mb-6">
              <p className="text-sm text-[#888] mb-1">Contact Email</p>

              <p className="font-semibold">agarwalanish270902@gmail.com</p>
            </div>

            <button
              onClick={() => setShowEnterpriseModal(false)}
              className="w-full bg-[#e5ff4a] text-black py-3 rounded-lg font-semibold hover:bg-[#d4ee35]"
            >
              Close
            </button>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default PricingPage;
