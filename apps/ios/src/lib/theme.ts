import { colour, colourDark } from "@alo/brand";
import { useColorScheme } from "react-native";

/** Brand colours for the current appearance. */
export function useColours() {
  return useColorScheme() === "dark" ? colourDark : colour;
}

/**
 * Fonts. The interface uses Apple's system font (SF Pro): it's the most native
 * choice and it stacks Yorùbá tone marks correctly. Fraunces carries titles and
 * the text you read, as the brand guidelines set out.
 */
export const serif = {
  regular: "Fraunces_400Regular",
  italic: "Fraunces_400Regular_Italic",
  semibold: "Fraunces_600SemiBold",
} as const;
