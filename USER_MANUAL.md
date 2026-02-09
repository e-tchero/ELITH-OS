# E.L.I.T.H - Elite Local Intelligence Tactical Hub
## Operational User Manual (v1.0)

**Classified**: EYES ONLY  
**System Status**: ONLINE  
**Architecture**: LOCAL-FIRST / PORTLESS / SECURE

---

## 1. System Overview
E.L.I.T.H is an AI-native desktop environment designed to replace traditional operating system workflows with an intelligent, autonomous interface. It operates entirely offline (unless networked features are manually engaged), ensuring maximum privacy and security.

### Key Capabilities
*   **Local Intelligence**: All AI processing (Local LLM) happens on your machine. No data leaves your device.
*   **Tactical HUD**: Real-time system monitoring, command console, and visual feedback.
*   **Visual Perception**: Can "see" your screen to analyze errors, logs, and context.
*   **Code Engine**: Autonomous project scaffolding and code generation.
*   **Network Swarm**: Securely connect multiple devices to offload tasks or share data.

---

## 2. Getting Started

### Launch Sequence
1.  Open your terminal in the project directory.
2.  Run the initialization command:
    ```bash
    npm run dev
    ```
3.  The **Tactical HUD** will launch in a full-screen Electron window.

### Navigation
The left-hand sidebar provides access to all core modules:
*   **CONSOLE**: The main dashboard and command interface.
*   **CODE ENGINE**: Project management and generation tools.
*   **VISUAL INTEL**: Screen capture and analysis.
*   **PLUGINS**: Manage installed system extensions.
*   **WORKFLOWS**: Create automated logic flows.
*   **NETWORK**: Manage secure connections and swarm tasks.
*   **SYSTEM**: Hardware metrics and power controls.

---

## 3. Module Operations

### 🖥️ Dashboard (Console)
*   **Command Line**: Type natural language commands at the bottom.
    *   *Example*: "Analyze system memory usage."
    *   *Example*: "What time is it in Tokyo?"
*   **System Status**: Top bar displays real-time CPU, RAM, and Network status.

### 💻 Code Engine
*   **Create Project**: Click "Initialize New Project", select a template (React, Node, Python), and name it.
*   **Generate Code**: Select a project, enter a prompt (e.g., "Create a login form"), and click "Generate".
*   **File System**: Browse and view files created by the AI directly within the interface.

### 👁️ Visual Intelligence
1.  **Capture**: Click `[ 1. CAPTURE ]` to take a snapshot of your current screen.
2.  **Extract**: Click `[ 2. EXTRACT TEXT ]` to use OCR (Tesseract) to read text from the image.
3.  **Analyze**: Click `[ 3. ANALYZE ]` to have the local AI interpret the screen content (e.g., "Explain this error message").

### 🧩 Plugins
*   **Browse**: View list of installed extensions.
*   **Execute**: Select a plugin to see available commands. Click a command (e.g., `get-weather`) to run it.
*   *Note*: Plugins run in a sandboxed environment for safety.

### ⚡ Workflows
*   **Builder**: Use the node-based editor to design automation logic.
*   **Nodes**: Connect `Trigger` -> `Action` -> `Condition`.
*   **Run**: Save and execute workflows to automate repetitive tasks.

### 📡 Network Command
*   **Secure Gateway**: Click "INITIATE UPLINK" to start the encrypted WebSocket server.
*   **Pairing**: Use the displayed **Session Token** to authenticate remote devices.
*   **Sync**: Type data into the "Shared Data Uplink" to broadcast to all connected nodes.
*   **Swarm**: Enter a task in "Distributed Task Offloading" to have other connected E.L.I.T.H nodes execute it for you.

---

## 4. Security Protocols
*   **Offline by Default**: The system does not connect to the internet unless you explicitly use a plugin or network feature that requires it.
*   **Token Rotation**: The network access token is generated freshly on every startup. Rotate it manually if you suspect a breach.
*   **Local Storage**: All memories and vectors are stored in `./chroma_db` and `./elith.db`. Deleting these folders resets the system memory.

---

## 5. Troubleshooting
*   **AI Not Responding**: Ensure Ollama is running in the background (`ollama serve`).
*   **Network Error**: Check if Port 3300 is available. Ensure "INITIATE UPLINK" is active.
*   **Screen Capture Black**: Ensure E.L.I.T.H has screen recording permissions in your OS settings.

---

**System Architect**: Trae AI  
**Version**: 1.0.0 (Phase 3 Complete)
