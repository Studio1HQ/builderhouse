import { PageHead } from "@/components/dash/ui";
import FlipBook from "@/components/dash/FlipBook";

export default function HandbookPage() {
  return (
    <div className="dp">
      <PageHead title="Handbook" sub="Builder House 2027 by Studio1. Turn the pages with the buttons or your arrow keys." />
      <FlipBook />
    </div>
  );
}
