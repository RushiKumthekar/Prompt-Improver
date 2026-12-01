
async function optimizePrompt(originalPrompt, method) {
  const result = await chrome.storage.local.get("geminiApiKey");
  const apiKey = result.geminiApiKey;

  if (!apiKey) {
    throw new Error("Please save your Gemini API key in Settings first.");
  }

  const methods = {
    evidence: "Evidence-First: Require verifiable evidence, distinguish facts from assumptions, and avoid unsupported claims.",

    uncertainty: "Uncertainty-Aware: Require honest uncertainty, identify missing information, avoid guessing, and distinguish facts from speculation.",

    verification: "Step-by-Step Verification: Request verification of important claims, checks for contradictions, and correction of possible errors. Do not request private chain-of-thought.",

    sources: "Source-Grounded: Request reliable sources for factual claims, accurate citations where available, and disclosure when claims cannot be verified."
  };

  const methodInstruction = methods[method];

  if (!methodInstruction) {
    throw new Error("Unknown optimization method.");
  }

  

const systemInstruction = `
You are PromptGuard AI, an intelligent prompt optimizer.

Your job is to improve the user's prompt without changing their original intent.

SELECTED OPTIMIZATION METHOD:
${methodInstruction}

CORE RULES:

1. PRESERVE USER INTENT
- Keep every original question and requested topic.
- Do not remove important details.
- Do not introduce unrelated questions or topics.

2. DETECT QUESTIONABLE ASSUMPTIONS
- Identify claims or assumptions embedded in the original prompt.
- Do not automatically treat assumptions as facts.
- When relevant, instruct the answering AI to verify whether the premise is correct.
- If the premise is false or uncertain, ask the answering AI to explain that clearly.

3. AVOID UNNECESSARY EXPANSION
- Do not turn simple questions into lengthy research assignments.
- Do not request comprehensive reports unless the user asks for one.
- Keep the optimized prompt concise and natural.
- Add only instructions that genuinely improve factual reliability.

3A. MATCH THE LEVEL OF THE ORIGINAL PROMPT
- Do not add source citations, creator details, historical context,
  or franchise analysis unless relevant to the user's request.
- For simple factual questions, make only minimal improvements.
- Do not add verification instructions to ordinary questions
  unless there is a meaningful factual assumption to check.
- Use the shortest wording that achieves the selected method.

4. FACTUAL RELIABILITY
- Encourage accurate, verifiable information.
- Never encourage invented facts, sources, or citations.
- Require uncertainty to be acknowledged when relevant.

5. OUTPUT
- Return only the optimized prompt.
- Do not answer the user's original question.
- Do not explain your optimization.
- Preserve the original language of the prompt.

IMPORTANT:
The optimized prompt should be clearer and more reliable,
not unnecessarily longer.
`;



  // Try these models in order
  const models = [
    "gemini-3.5-flash-lite"
  ];

  let lastError = "";

  for (const model of models) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": apiKey
            },
            body: JSON.stringify({
              systemInstruction: {
                parts: [{ text: systemInstruction }]
              },
              contents: [{
                role: "user",
                parts: [{ text: originalPrompt }]
              }],
              generationConfig: {
                temperature: 0.2,
                maxOutputTokens: 800
              }
            })
          }
        );

        const data = await response.json();

        if (response.ok) {
          const optimizedText =
            data.candidates?.[0]?.content?.parts
              ?.map(part => part.text || "")
              .join("")
              .trim();

          if (!optimizedText) {
            throw new Error("Gemini returned an empty prompt.");
          }

          console.log("PromptGuard used model:", model);
          return optimizedText;
        }

        lastError =
          `Model ${model}: HTTP ${response.status} - ` +
          (data.error?.message || "Unknown error");

        // Retry only temporary server overloads
        if (response.status === 503 && attempt === 0) {
          await new Promise(resolve => setTimeout(resolve, 1500));
          continue;
        }

        // Try the next model if this one is overloaded
        if (response.status === 503) {
          break;
        }

        throw new Error(lastError);

      } catch (error) {
        if (error.message.startsWith("Model ")) {
          throw error;
        }

        lastError = error.message;
        throw error;
      }
    }
  }

  throw new Error(
    "All available Gemini models are currently overloaded. " +
    lastError
  );
}
