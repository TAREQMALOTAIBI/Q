import React, { useState } from "react";
import { Navbar } from "./components/Navbar";
import { HomePage, PricingPlan, PRICING_PLANS } from "./components/HomePage";
import { QuantChatPage } from "./components/QuantChatPage";
import { PricingModal } from "./components/PricingModal";

export default function App() {
  const [activeView, setActiveView] = useState<"home" | "chat">("home");
  const [initialChatPrompt, setInitialChatPrompt] = useState<string>("");
  const [userPlan, setUserPlan] = useState<string>("Pro");
  
  // Pricing Modal State
  const [selectedPlanForModal, setSelectedPlanForModal] = useState<PricingPlan | null>(null);
  const [isPricingModalOpen, setIsPricingModalOpen] = useState<boolean>(false);

  // Navigate to chat with optional prompt
  const handleNavigateToChat = (prompt?: string) => {
    if (prompt) {
      setInitialChatPrompt(prompt);
    }
    setActiveView("chat");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Open Pricing Modal for a plan
  const handleSelectPlan = (plan: PricingPlan) => {
    setSelectedPlanForModal(plan);
    setIsPricingModalOpen(true);
  };

  // Confirm plan subscription
  const handleConfirmPlan = (planId: string) => {
    const matched = PRICING_PLANS.find((p) => p.id === planId);
    if (matched) {
      setUserPlan(matched.nameEn.includes("Pro") ? "Pro" : matched.nameEn.includes("Enterprise") ? "Enterprise" : "Starter");
    }
  };

  return (
    <div
      className="min-h-screen bg-[#0a0a0c] text-[#e0e0e0] flex flex-col font-sans selection:bg-blue-600 selection:text-white"
      dir="rtl"
    >
      {/* Navigation Header */}
      <Navbar
        activeView={activeView}
        onNavigate={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
        onOpenPricing={() => handleSelectPlan(PRICING_PLANS[1])}
        userPlan={userPlan}
      />

      {/* Main Content Area: Home or Chat */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeView === "home" && (
          <HomePage
            onNavigateToChat={handleNavigateToChat}
            onSelectPlan={handleSelectPlan}
          />
        )}

        {activeView === "chat" && (
          <QuantChatPage
            initialPrompt={initialChatPrompt}
            onClearInitialPrompt={() => setInitialChatPrompt("")}
            userPlan={userPlan}
            onOpenPricing={() => handleSelectPlan(PRICING_PLANS[1])}
          />
        )}
      </main>

      {/* Plan Subscription & Checkout Modal */}
      <PricingModal
        isOpen={isPricingModalOpen}
        onClose={() => setIsPricingModalOpen(false)}
        plan={selectedPlanForModal}
        onConfirmPlan={handleConfirmPlan}
      />

      {/* Clean Global Footer */}
      <footer id="app-footer" className="border-t border-[#26262b] bg-[#0a0a0c] py-4 text-center text-xs text-[#888891] mt-auto">
        <div className="max-w-7xl mx-auto px-4">
          <p className="text-[11px] sm:text-xs text-[#71717a] font-sans">
            AQT هي منصة برمجية هندسية للبحث الكمي والباكتيستنغ وليست وسيطاً أو مستشاراً مالياً.
          </p>
        </div>
      </footer>
    </div>
  );
}
