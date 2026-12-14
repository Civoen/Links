import { useEffect, useState } from "react";

/** Whether "Pause all links" is on, kept in sync with the tray menu. */
export function useEnginePaused(): [boolean, (value: boolean) => void] {
  const [paused, setPausedState] = useState(false);

  useEffect(() => {
    window.linksAPI.getEnginePaused().then(setPausedState);
    return window.linksAPI.onEnginePausedChanged(setPausedState);
  }, []);

  function setPaused(value: boolean) {
    setPausedState(value);
    window.linksAPI.setEnginePaused(value);
  }

  return [paused, setPaused];
}
