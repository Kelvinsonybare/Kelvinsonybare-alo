import { NativeTabs } from "expo-router/native-tabs";
import { useColours } from "@/lib/theme";

/** The system iOS tab bar with SF Symbols. */
export default function TabsLayout() {
  const c = useColours();
  return (
    <NativeTabs tintColor={c.clay}>
      <NativeTabs.Trigger name="(home)">
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: "house", selected: "house.fill" }} />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="search">
        <NativeTabs.Trigger.Label>Search</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="magnifyingglass" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="library">
        <NativeTabs.Trigger.Label>Library</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: "books.vertical", selected: "books.vertical.fill" }} />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="tonight">
        <NativeTabs.Trigger.Label>Tonight</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf={{ default: "moon", selected: "moon.fill" }} />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
