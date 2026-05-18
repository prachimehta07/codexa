import React, { useEffect } from 'react';
import Hero from './Hero.jsx';
import FeatureGrid from './FeatureGrid.jsx';
import VisualPerformance from './VisualPerformance.jsx';
import ComparisonPreview from './ComparisonPreview.jsx';
import StatsBar from './StatsBar.jsx';
import Footer from '../../components/layout/Footer.jsx';

const LandingPage = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-background w-full overflow-x-hidden">
      <Hero />
      <FeatureGrid />
      <VisualPerformance />
      <ComparisonPreview />
      <StatsBar />
      <Footer />
    </div>
  );
};

export default LandingPage;
