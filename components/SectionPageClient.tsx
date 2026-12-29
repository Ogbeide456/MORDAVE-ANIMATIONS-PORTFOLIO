import { PortfolioContent } from "@/components/PortfolioContent"; // Import the main portfolio layout component

export function SectionPageClient({ section }: { section: string }) { // Export a wrapper that displays only one requested section
  return ( // Return the JSX for the dedicated section page
    <div className="page-enter"> {/* Wrap content with the page fade-in animation class */}
      <PortfolioContent initialSection={section} singleSection /> {/* Render only this section with shared Navbar and Footer */}
    </div> // Close the fade-in wrapper div
  ); // End return statement
} // End SectionPageClient component
