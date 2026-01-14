// App.tsx
import "./App.css";
import { Hello, Register, ProfileSetup } from "./Setup";
import { Chats, Settings } from "./Chats";
import { useState, useEffect } from "react";

type WindowKey = "hello" | "register" | "profileSetup" | "settings" | "chats";

const windows: Record<WindowKey, React.ComponentType<any>> = {
  hello: Hello,
  register: Register,
  profileSetup: ProfileSetup,
  settings: Settings,
  chats: Chats,
};

// Интерфейс должен совпадать с тем, что в Setup.tsx

function App() {
  const [currentWindow, setCurrentWindow] = useState<WindowKey>("hello");

  useEffect(() => {
    console.log("Current window:", currentWindow);
    console.log("Window component:", windows[currentWindow]);
  }, [currentWindow]);

  // switchWindow должен принимать string, а не WindowKey
  const switchWindow = (window: string) => {
    console.log("Switching to:", window);
    // Приводим строку к WindowKey (если это валидный ключ)
    if (window in windows) {
      setCurrentWindow(window as WindowKey);
    } else {
      console.error("Invalid window key:", window);
    }
  };

  const CurrentWindow = windows[currentWindow];

  if (!CurrentWindow) {
    console.error("Window not found:", currentWindow);
    return (
      <div className="h-screen w-screen bg-red-900 flex items-center justify-center">
        <h1 className="text-white text-2xl">
          ERROR: Window "{currentWindow}" not found
        </h1>
      </div>
    );
  }
  console.log(CurrentWindow); // HACK: я ХУЙ ЗНАЕТ КАК ЭТО РАБОТАЕТ
  return <CurrentWindow switchWindow={switchWindow} />;
}

export default App;
