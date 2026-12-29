import { isStill } from "../stars";
import { inTurn, rest } from "./index";

export default function cast(host: HTMLElement): (() => void) | void {
  if (isStill()) {
    host.dataset.state = "done";
    return;
  }
  host.dataset.state = "waiting";
  const wake = rest([host]);
  const stop = inTurn(host, "cast", 1200, () => (host.dataset.state = "arriving"));
  return () => {
    wake();
    stop();
    host.dataset.state = "done";
  };
}
