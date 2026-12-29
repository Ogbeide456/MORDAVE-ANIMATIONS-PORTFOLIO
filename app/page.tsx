import { PortfolioContent } from "@/components/PortfolioContent"; // Import the full portfolio page component

export default function Page() { // Export the home route (/) page component
  return ( // Return the home page markup
    <div className="page-enter"> {/* Apply smooth page fade-in animation */}
      <PortfolioContent initialSection="home" /> {/* Render all portfolio sections starting at home */}
    </div> // Close fade-in wrapper
  ); // End return statement
} // End Page component
