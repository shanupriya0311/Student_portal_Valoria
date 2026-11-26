
import { defineConfig } from "vite";
import { execFileSync } from "child_process";
import path from "path";

let cachedToken = null;
let tokenExpiresAt = 0;

const SALESFORCE_ORG = "Valoria-Org";
const SALESFORCE_INSTANCE =
  "https://orgfarm-5c6f02648d-dev-ed.develop.my.salesforce.com";

const SALESFORCE_ENDPOINT =
  `${SALESFORCE_INSTANCE}/services/apexrest/applicant-cases`;

function getSalesforceToken() {
  const now = Date.now();

  // Reuse the token for 5 minutes
  if (cachedToken && now < tokenExpiresAt) {
    return cachedToken;
  }

  try {
    const sfProjectPath = path.resolve(process.cwd(), "SF-Case-Org");

    const raw = execFileSync(
      "sf",
      [
        "org",
        "auth",
        "show-access-token",
        "--target-org",
        SALESFORCE_ORG,
        "--json",
      ],
      {
        cwd: sfProjectPath,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
      }
    );

    const parsed = JSON.parse(raw);
    const token = parsed?.result?.accessToken;

    if (!token) {
      throw new Error("Salesforce access token was not returned.");
    }

    cachedToken = token;
    tokenExpiresAt = now + 5 * 60 * 1000;

    return cachedToken;
  } catch (error) {
    cachedToken = null;
    tokenExpiresAt = 0;

    console.error(
      "[Salesforce Bridge] Token retrieval failed:",
      error.message
    );

    return null;
  }
}

async function readRequestBody(req) {
  let body = "";

  for await (const chunk of req) {
    body += chunk;
  }

  return JSON.parse(body || "{}");
}

async function salesforceRequest(url, options) {
  const response = await fetch(url, options);
  const responseText = await response.text();

  let data;

  try {
    data = responseText ? JSON.parse(responseText) : {};
  } catch {
    data = { message: responseText };
  }

  return {
    status: response.status,
    data,
  };
}

function salesforceBridgePlugin() {
  return {
    name: "salesforce-case-bridge",

    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const requestUrl = new URL(
          req.url || "/",
          "http://localhost"
        );

        if (requestUrl.pathname !== "/api/cases") {
          return next();
        }

        res.setHeader("Content-Type", "application/json");

        if (!["GET", "POST"].includes(req.method)) {
          res.statusCode = 405;
          res.end(JSON.stringify({
            success: false,
            message: "Method not allowed",
          }));
          return;
        }

        try {
          const token = getSalesforceToken();

          if (!token) {
            res.statusCode = 503;
            res.end(JSON.stringify({
              success: false,
              message: "Salesforce authentication failed.",
            }));
            return;
          }

          const headers = {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          };

          if (req.method === "GET") {
            const email = requestUrl.searchParams.get("email");

            if (!email) {
              res.statusCode = 400;
              res.end(JSON.stringify({
                success: false,
                message: "Applicant email is required.",
              }));
              return;
            }

            const result = await salesforceRequest(
              `${SALESFORCE_ENDPOINT}/?email=${encodeURIComponent(email)}`,
              { method: "GET", headers }
            );

            res.statusCode = result.status;
            res.end(JSON.stringify(result.data));
            return;
          }

          if (req.method === "POST") {
            const body = await readRequestBody(req);

            if (!body.applicantEmail || !body.changedFields) {
              res.statusCode = 400;
              res.end(JSON.stringify({
                success: false,
                message: "Applicant email and changed fields are required.",
              }));
              return;
            }

            const result = await salesforceRequest(
              `${SALESFORCE_ENDPOINT}/`,
              {
                method: "POST",
                headers,
                body: JSON.stringify(body),
              }
            );

            res.statusCode = result.status;
            res.end(JSON.stringify(result.data));
          }
        } catch (error) {
          console.error("[Salesforce Bridge Error]:", error);

          res.statusCode = 500;
          res.end(JSON.stringify({
            success: false,
            message: error.message || "Salesforce request failed.",
          }));
        }
      });
    },
  };
}

export default defineConfig({
  envPrefix: ["VITE_", "NEXT_PUBLIC_"],
  plugins: [salesforceBridgePlugin()],
});
