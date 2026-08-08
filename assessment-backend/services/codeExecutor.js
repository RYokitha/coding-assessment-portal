const axios = require("axios");

const JUDGE0_URL =
  process.env.JUDGE0_URL || "https://ce.judge0.com";

const LANGUAGE_IDS = {
  C: 50,
  Java: 62,
  Python: 71,
};

const sleep = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

async function executeCode({
  sourceCode,
  language,
  input,
  expectedOutput,
  timeLimit = 2,
}) {
  const languageId = LANGUAGE_IDS[language];

  if (!languageId) {
    throw new Error(`Unsupported language: ${language}`);
  }

  const submission = await axios.post(
    `${JUDGE0_URL}/submissions?base64_encoded=false&wait=false`,
    {
      source_code: sourceCode,
      language_id: languageId,
      stdin: input || "",
      expected_output: expectedOutput || "",
      cpu_time_limit: Math.min(timeLimit, 2),
    },
    {
      headers: {
        "Content-Type": "application/json",
      },
      timeout: 10000,
    }
  );

  const token = submission.data.token;

  for (let attempt = 0; attempt < 30; attempt++) {
    await sleep(500);

    const response = await axios.get(
      `${JUDGE0_URL}/submissions/${token}?base64_encoded=false`,
      {
        timeout: 10000,
      }
    );

    const result = response.data;

    if (result.status && result.status.id > 2) {
      return result;
    }
  }

  throw new Error("Code execution timed out");
}

module.exports = {
  executeCode,
};