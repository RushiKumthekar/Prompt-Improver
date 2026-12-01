
const apiKeyInput = document.getElementById("apiKey");
const saveButton = document.getElementById("saveKey");
const toggleButton = document.getElementById("toggleKey");
const testButton = document.getElementById("testKey");
const status = document.getElementById("status");

// Load previously saved API key
chrome.storage.local.get(["geminiApiKey"], (result) => {
  if (result.geminiApiKey) {
    apiKeyInput.value = result.geminiApiKey;
    status.textContent = "API key is already saved.";
  }
});

// Show or hide API key
toggleButton.addEventListener("click", () => {
  if (apiKeyInput.type === "password") {
    apiKeyInput.type = "text";
    toggleButton.textContent = "Hide API Key";
  } else {
    apiKeyInput.type = "password";
    toggleButton.textContent = "Show API Key";
  }
});

// Save API key
saveButton.addEventListener("click", () => {
  const apiKey = apiKeyInput.value.trim();

  if (!apiKey) {
    status.textContent = "Please enter your API key.";
    return;
  }

  chrome.storage.local.set(
    { geminiApiKey: apiKey },
    () => {
      status.textContent = "API key saved successfully!";
    }
  );
});

// Test API key with Google
testButton.addEventListener("click", async () => {
  const apiKey = apiKeyInput.value.trim();

  if (!apiKey) {
    status.textContent = "Enter your API key first.";
    return;
  }

  testButton.disabled = true;
  status.textContent = "Testing API key...";

  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models",
      {
        method: "GET",
        headers: {
          "x-goog-api-key": apiKey
        }
      }
    );

    if (!response.ok) {
      throw new Error("Google rejected the API key.");
    }

    status.textContent = "Connection successful! Your API key works.";

  } catch (error) {
    status.textContent = "Connection failed: " + error.message;
  } finally {
    testButton.disabled = false;
  }
});
