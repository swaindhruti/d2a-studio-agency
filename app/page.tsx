import { Landing } from "@/components/landing/landing";
import { LandingFooter } from "@/components/landing/landing-footer";
import { PlanProvider } from "@/components/plan/plan-provider";

export const ensureStatic = "navigation";

export default function Home() {
  return (
    <PlanProvider>
      <Landing>
        <LandingFooter />
      </Landing>
    </PlanProvider>
  );
}
