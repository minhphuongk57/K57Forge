import type { Values } from "./registry";

/** Sent by the platform to a preview frame. The frame answers "k57forge-ready" once, when it can listen. */
export interface PreviewMessage {
  type: "k57forge";
  values: Values;
  stage: "light" | "dark";
  /** Changing this number mounts the item again, which replays its entrance. */
  run: number;
}
