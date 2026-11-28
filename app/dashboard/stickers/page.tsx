import { PageHead } from "@/components/dash/ui";
import StickerBook from "@/components/dash/StickerBook";

export default function Stickers() {
  return (
    <div className="dp">
      <PageHead title="Sticker book" sub="Six printable stickers for your laptop. Pick one to preview and download, or grab the whole set." />
      <StickerBook />
    </div>
  );
}
