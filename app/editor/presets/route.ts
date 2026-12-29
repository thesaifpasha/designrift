import { PRESET_CARDS } from "@/components/editor/preset-cards"

/** For the editor only, which asks for the library once its page is up. */
export function GET() {
  return Response.json(PRESET_CARDS)
}
