
importScripts("optimizer.js");

const MENU_ROOT = "promptguard-ai";

const methods = [
  { id: "evidence", title: "Method 1: Evidence-First" },
  { id: "uncertainty", title: "Method 2: Uncertainty-Aware" },
  { id: "verification", title: "Method 3: Step-by-Step Verification" },
  { id: "sources", title: "Method 4: Source-Grounded" }
];

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_ROOT,
      title: "PromptGuard AI",
      contexts: ["selection"]
    });

    methods.forEach((method) => {
      chrome.contextMenus.create({
        id: method.id,
        parentId: MENU_ROOT,
        title: method.title,
        contexts: ["selection"]
      });
    });
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  const method = methods.find(
    (item) => item.id === info.menuItemId
  );

  if (!method || !tab?.id || !info.selectionText) {
    return;
  }

  try {
    // Ask Gemini to rewrite the selected prompt
    const optimizedPrompt = await optimizePrompt(
      info.selectionText,
      method.id
    );

    // Replace the selected text
    
const results = await chrome.scripting.executeScript({
  target: { tabId: tab.id },

  func: (originalText, replacementText) => {
    const active = document.activeElement;

    // Handle input and textarea
    if (
      active &&
      (active.tagName === "TEXTAREA" ||
       active.tagName === "INPUT") &&
      typeof active.selectionStart === "number"
    ) {
      let start = active.selectionStart;
      let end = active.selectionEnd;

      if (active.value.slice(start, end) !== originalText) {
        start = active.value.indexOf(originalText);

        if (
          start === -1 ||
          active.value.indexOf(originalText, start + 1) !== -1
        ) {
          return "Could not find a unique matching selection.";
        }

        end = start + originalText.length;
      }

      active.focus();
      active.setRangeText(replacementText, start, end, "end");

      active.dispatchEvent(new Event("input", {
        bubbles: true
      }));

      return "Prompt replaced in text field.";
    }

    // Handle rich-text editors
    const selection = window.getSelection();

    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);

      if (range.toString() === originalText) {
        range.deleteContents();

        const node = document.createTextNode(replacementText);
        range.insertNode(node);

        range.setStartAfter(node);
        range.collapse(true);

        selection.removeAllRanges();
        selection.addRange(range);

        node.parentElement?.closest("[contenteditable='true']")
          ?.dispatchEvent(new Event("input", { bubbles: true }));

        return "Prompt replaced using selected range.";
      }
    }

    // Fallback: find the text inside an editable area
    const editors = Array.from(
      document.querySelectorAll(
        '[contenteditable="true"], textarea'
      )
    );

    for (const editor of editors) {
      if (!editor.isContentEditable) continue;

      const walker = document.createTreeWalker(
        editor,
        NodeFilter.SHOW_TEXT
      );

      const matches = [];

      while (walker.nextNode()) {
        const node = walker.currentNode;
        const index = node.textContent.indexOf(originalText);

        if (index !== -1) {
          matches.push({ node, index });
        }
      }

      if (matches.length === 1) {
        const { node, index } = matches[0];
        const newRange = document.createRange();

        newRange.setStart(node, index);
        newRange.setEnd(node, index + originalText.length);

        const newSelection = window.getSelection();
        newSelection.removeAllRanges();
        newSelection.addRange(newRange);

        const inserted = document.execCommand(
          "insertText",
          false,
          replacementText
        );

        if (inserted) {
          editor.dispatchEvent(new Event("input", {
            bubbles: true
          }));

          return "Prompt replaced using editor fallback.";
        }
      }
    }

    return "Gemini worked, but the selected text could not be replaced.";
  },

  args: [info.selectionText, optimizedPrompt]
});

console.log("Replacement result:", results?.[0]?.result);

  

} catch (error) {
  const errorMessage = error.message || String(error);

  // Missing API key is an expected first-time setup situation
  if (errorMessage.includes("Please save your Gemini API key")) {
    await chrome.runtime.openOptionsPage();
    return;
  }

  // Log only unexpected errors
  console.error("PromptGuard AI error:", error);

  try {
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: (message) => {
        alert("PromptGuard AI Error:\n" + message);
      },
      args: [errorMessage]
    });
  } catch (displayError) {
    console.error("Could not display error:", displayError);
  }
}

});
