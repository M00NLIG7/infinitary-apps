import { createServer, type Server } from "node:https";
import type { AddressInfo } from "node:net";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { collectorTlsFixture } from "../../../../../tests/helpers/collectorTlsFixture";
import { customApiCaFixture } from "../../../../../tests/helpers/customApiCaFixture";
import { scratchDir } from "../../../../../tests/helpers/scratchDirs";
import { useSystemRootsForTests } from "../../../trustedRoots";
import { readOpenChanges } from "./changes";
import { conditionalGets } from "./conditionalGets";
import { GitHubForge } from "./githubForge";
import { createGitHubSignIn, DeviceFlowError } from "./oauth";

// The GitHub certificate-chain repair must trust the computer's roots without
// letting either an untrusted chain or a wrong hostname carry credentials.
let matching: ReturnType<typeof collectorTlsFixture>;
let wrongHost: ReturnType<typeof customApiCaFixture>;
beforeAll(() => {
  matching = collectorTlsFixture(scratchDir("github-tls-"));
  wrongHost = customApiCaFixture(scratchDir("github-tls-wrong-host-"));
});
const servers: Server[] = [];
afterEach(async () => {
  useSystemRootsForTests();
  await Promise.all(
    servers.splice(0).map(
      (server) =>
        new Promise<void>((resolve) => {
          server.closeAllConnections();
          server.close(() => resolve());
        }),
    ),
  );
});

async function github(cached: boolean, cert = matching.serverCert, key = matching.serverKey) {
  const received: string[] = [];
  const server = createServer({ cert, key }, (request, response) => {
    request.resume();
    request.on("end", () => {
      received.push(request.url ?? "");
      response.setHeader("content-type", "application/json");
      response.setHeader("connection", "close");
      response.end(
        JSON.stringify(
          request.url === "/login/device/code"
            ? {
                device_code: "local-device",
                user_code: "ABCD-EFGH",
                verification_uri: "https://github.com/login/device",
                expires_in: 900,
                interval: 5,
              }
            : request.url === "/user"
              ? { login: "local-user" }
              : request.url === "/graphql"
                ? {
                    data: {
                      viewer: {
                        pullRequests: {
                          nodes: [
                            {
                              number: 23,
                              title: "Fix meter",
                              url: "https://github.com/octo/meter/pull/23",
                              isDraft: false,
                              repository: { nameWithOwner: "octo/meter" },
                            },
                          ],
                        },
                      },
                    },
                  }
                : {
                    access_token: "local-token",
                    refresh_token: "local-refresh",
                    expires_in: 28800,
                  },
        ),
      );
    });
  });
  servers.push(server);
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const base = `https://127.0.0.1:${(server.address() as AddressInfo).port}`;
  const fetchOptions = cached ? { fetch: conditionalGets() } : {};
  const forge = new GitHubForge(
    { kind: "github", host: "github.com", owner: "octo", name: "meter", dir: "." },
    { apiBaseUrl: base, token: async () => "local-token", ...fetchOptions },
  );
  return {
    received,
    forge,
    openChanges: () =>
      readOpenChanges({
        host: "github.com",
        token: "local-token",
        apiBaseUrl: base,
        ...fetchOptions,
      }),
    signIn: createGitHubSignIn({
      oauthBaseUrl: base,
      apiBaseUrl: base,
      sleep: async () => {},
      ...fetchOptions,
    }),
  };
}

const device = {
  deviceCode: "local-device",
  userCode: "ABCD-EFGH",
  verificationUri: "https://github.com/login/device",
  expiresInS: 900,
  intervalS: 5,
};

describe.each([false, true])(
  "GitHub certificate verification with conditional reads=%s",
  (cached) => {
    it("uses the computer's trusted authority for the complete device flow and refresh", async () => {
      useSystemRootsForTests(() => [matching.ca]);
      const { signIn, forge, openChanges, received } = await github(cached);
      const code = await signIn.start();
      expect(code.userCode).toBe("ABCD-EFGH");
      expect(await signIn.wait(code, new AbortController().signal)).toMatchObject({
        outcome: "signed-in",
        token: "local-token",
      });
      expect(await signIn.whoAmI("local-token")).toMatchObject({
        state: "ok",
        login: "local-user",
      });
      expect(await signIn.renew("local-refresh")).toMatchObject({
        outcome: "renewed",
        token: "local-token",
      });
      expect(await forge.api.call("GET", "/user")).toMatchObject({
        status: 200,
        body: JSON.stringify({ login: "local-user" }),
      });
      expect(await openChanges()).toEqual([
        {
          host: "github.com",
          project: "octo/meter",
          number: 23,
          label: "#23",
          title: "Fix meter",
          url: "https://github.com/octo/meter/pull/23",
          draft: false,
          checks: "none",
          updatedAt: null,
        },
      ]);
      expect(received).toEqual([
        "/login/device/code",
        "/login/oauth/access_token",
        "/user",
        "/login/oauth/access_token",
        "/user",
        "/graphql",
      ]);
    });

    for (const condition of ["untrusted-chain", "wrong-hostname"] as const) {
      it(`rejects ${condition} in sign-in and API operations without sending credentials`, async () => {
        const wrong = condition === "wrong-hostname";
        useSystemRootsForTests(() => (wrong ? [wrongHost.ca] : []));
        const { signIn, forge, openChanges, received } = await github(
          cached,
          wrong ? wrongHost.leaf : matching.serverCert + matching.ca,
          wrong ? wrongHost.leafKey : matching.serverKey,
        );
        const code = wrong ? "ERR_TLS_CERT_ALTNAME_INVALID" : "SELF_SIGNED_CERT_IN_CHAIN";
        for (const perform of [
          () => signIn.start(),
          () => signIn.wait(device, new AbortController().signal),
        ]) {
          const error = await perform().catch((caught: unknown) => caught);
          expect(error).toBeInstanceOf(DeviceFlowError);
          expect(error).toMatchObject({ cause: { cause: { code } } });
        }
        expect(await signIn.whoAmI("local-token")).toMatchObject({ state: "unavailable" });
        expect(await signIn.renew("local-refresh")).toMatchObject({ outcome: "unavailable" });
        await expect(forge.api.call("GET", "/user")).rejects.toMatchObject({
          failure: "transient",
        });
        await expect(openChanges()).rejects.toMatchObject({ failure: "transient" });
        expect(received).toEqual([]);
      });
    }
  },
);
