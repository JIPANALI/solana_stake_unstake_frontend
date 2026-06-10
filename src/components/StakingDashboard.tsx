import StakingHeroSection from "./StakingHeroSecion";
import TokenInfoSection from "./TokenInfoSection";

export default function StakingDashboard() {



  return (
    <div className="StakingDashboard space-y-24 w-full">
      <StakingHeroSection />
      <TokenInfoSection />      
    </div>
  );
}