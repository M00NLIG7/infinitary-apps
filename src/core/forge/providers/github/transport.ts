// Node's fetch uses the Undici 7 dispatcher contract. The dependency alias
// keeps this pin from changing the model SDK's optional Undici peer.
import { Agent, buildConnector } from "undici-node";
import { computerRoots } from "../../../trustedRoots";

// Keep the computer's trust local to GitHub requests, not Node's global
// dispatcher or another provider. Each new TLS connection reads the current
// roots so an expired root is not kept alive by a cached secure context.
const dispatcher = new Agent({
  connect(options, callback) {
    const connect = buildConnector(
      options.protocol === "https:" ? { ca: computerRoots(), rejectUnauthorized: true } : {},
    );
    connect(options, callback);
  },
});

export const githubFetch: typeof fetch = (input, init) => {
  const options = { ...init, dispatcher };
  return fetch(input, options);
};
