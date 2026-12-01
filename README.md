# PromptGuard AI

PromptGuard AI is a Chrome extension that helps improve prompts before
they are sent to an AI chat tool. It uses Google's Gemini API to rewrite
selected text with one of four prompt-optimization methods.

## Features

-   **Evidence-First** --- encourages evidence-based responses and
    distinguishes supported information from assumptions.
-   **Uncertainty-Aware** --- encourages the AI to state uncertainty
    rather than present guesses as facts.
-   **Step-by-Step Verification** --- encourages a structured approach
    and checking of important steps.
-   **Source-Grounded** --- encourages answers grounded in relevant
    sources.

Select text in a supported chat editor, right-click, and choose a
PromptGuard AI method. The extension sends the selected text to Gemini
and replaces the selection with the optimized prompt.

> PromptGuard AI is designed to encourage clearer, more careful prompts.
> It does not guarantee that an AI system's answers will be accurate or
> free of hallucinations.

## Requirements

-   Google Chrome or a Chromium-based browser that supports Manifest V3
    extensions.
-   Your own Google Gemini API key.
-   An internet connection to send optimization requests to Google's
    Gemini API.

Gemini API usage may be subject to Google's terms, limits, and pricing.

## Installation

### Load the extension locally

1.  Download or clone this repository.
2.  In Chrome, open `chrome://extensions`.
3.  Turn on **Developer mode**.
4.  Select **Load unpacked**.
5.  Choose the project folder containing `manifest.json` (the
    `PromptGuard-AI` folder).

The extension's manifest is at the project root, so select that
folder---not the `icons` folder.

## Configure your Gemini API key

1.  Open Chrome's Extensions page.
2.  Find **PromptGuard AI** and open its **Details** page.
3.  Open the extension's **Extension options** / settings page.
4.  Paste your Gemini API key into the API key field.
5.  Select **Save**.
6.  Optionally, use **Test** to check whether the entered key can access
    the Gemini API. The Test action checks the key but does not save it;
    select **Save** separately.

The extension stores the key in `chrome.storage.local` in your browser.

## How to use

1.  Open a chat page with a supported text editor.
2.  Select the prompt text you want to improve.
3.  Right-click the selected text.
4.  Open the **PromptGuard AI** context-menu item.
5.  Choose one of the four optimization methods:
    -   Evidence-First
    -   Uncertainty-Aware
    -   Step-by-Step Verification
    -   Source-Grounded
6.  The extension sends the selected text to Google's Gemini API and
    replaces the selection with the optimized prompt.

The extension has been tested by its developer with ChatGPT.
Compatibility with other chat websites is not claimed here.

## Project structure

``` text
PromptGuard-AI/
├── manifest.json
├── background.js
├── optimizer.js
├── settings.html
├── settings.js
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

-   `manifest.json` --- declares the Manifest V3 extension, permissions,
    service worker, options page, and icons.
-   `background.js` --- creates the PromptGuard AI context menu, handles
    optimization requests, and injects the replacement logic into the
    active page.
-   `optimizer.js` --- reads the saved Gemini API key and sends
    prompt-optimization requests to the Gemini API.
-   `settings.html` and `settings.js` --- provide the settings page for
    saving, showing/hiding, and testing the API key.
-   `icons/` --- contains the extension icons in the sizes declared by
    the manifest.

## Privacy and data handling

-   Your Gemini API key is stored locally in Chrome using
    `chrome.storage.local`.
-   The selected prompt text is sent to Google's Gemini API for
    optimization.
-   The API key is included in the request header for authentication.
-   PromptGuard AI does not use its own prompt-processing server,
    according to the project's current implementation.
-   Google's data handling practices apply to requests sent to the
    Gemini API. Review [Google's Privacy
    Policy](https://policies.google.com/privacy).

See the project's [Privacy
Policy](https://prompt-guard.netlify.app/privacy.html) for additional
information.

## Technology

-   JavaScript
-   HTML
-   Chrome Extensions API (Manifest V3)
-   Chrome Storage and Scripting APIs
-   Google Gemini API

## Limitations

-   A Gemini API key is required.
-   Optimization requires an internet connection.
-   Website compatibility may vary; only ChatGPT has been reported as
    tested by the developer.
-   Prompt optimization can encourage more reliable prompting, but
    cannot guarantee factual correctness in generated answers.

## License

No license file or license terms are included in the project structure
described here. Unless a license is added to the repository, do not
assume that the code is available for reuse under an open-source
license.
