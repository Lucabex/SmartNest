import { Tabs } from "expo-router";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,          // hide page title at the top
        tabBarStyle: { display: "none" }, // hide bottom tab bar
      }}
    >
      {/* Dashboards */}
      <Tabs.Screen name="dashBoard" />
      <Tabs.Screen name="ChildDash" />

      {/* Chores & tasks */}
      <Tabs.Screen name="SetChores" />
      <Tabs.Screen name="Chores" />
      <Tabs.Screen name="tasksPage" />
      <Tabs.Screen name="weekly" />

      {/* Lists */}
      <Tabs.Screen name="lists" />
      <Tabs.Screen name="oneList" />

      {/* Auth / onboarding */}
      <Tabs.Screen name="LogIn" />
      <Tabs.Screen name="register" />
      <Tabs.Screen name="chooseReg" />
      <Tabs.Screen name="JoinFamily" />
      <Tabs.Screen name="familyCreated" />

      {/* Home index + messages */}
      <Tabs.Screen name="index" />
      <Tabs.Screen name="Messages" />
    </Tabs>
  );
}
