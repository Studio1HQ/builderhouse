import { PageHead } from "@/components/dash/ui";
import FlipBook from "@/components/dash/FlipBook";

export default function HandbookPage() {
  return (
    <div className="dp">
      <PageHead title="Handbook" sub="Your mission manual. Turn pages with the buttons, arrow keys or a swipe, or download it as a PDF." />
      <FlipBook />
    </div>
  );
}
