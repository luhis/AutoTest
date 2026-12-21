import type { TargetedEvent } from "preact";

export const addPreventDefault =
  (save: () => Promise<void>, setSavingStatus: (saving: boolean) => void) =>
  (e: TargetedEvent<HTMLFormElement>) => {
    const f = async () => {
      setSavingStatus(true);
      e.preventDefault();
      try {
        await save();
      } finally {
        setSavingStatus(false);
      }
    };
    void f();
  };

export const toggleValue = <T>(values: readonly T[], valueToToggle: T) =>
  values.includes(valueToToggle)
    ? values.filter((a) => a !== valueToToggle)
    : values.concat(valueToToggle);
