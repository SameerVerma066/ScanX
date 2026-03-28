# 🔍 LensAI

> A production-grade AI-powered camera app built with React Native — scan anything, understand everything.

![React Native](https://img.shields.io/badge/React_Native-CLI-61DAFB?style=for-the-badge&logo=react&logoColor=white)
![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-764ABC?style=for-the-badge&logo=redux&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)
![Claude AI](https://img.shields.io/badge/Claude_Vision_API-D97706?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

---

## 📱 Overview

**LensAI** is a smart camera scanner app that lets users point their phone at anything — receipts, objects, text, plants — and get instant AI-powered analysis. Built as a portfolio project to demonstrate production-level React Native development across native APIs, complex animations, offline-first architecture, and AI integration.

---

## ✨ Features

- 🔐 **Biometric Authentication** — Face ID / Fingerprint login via Firebase Auth
- 📷 **Smart Camera Scanner** — Real-time camera feed with animated laser sweep overlay
- 🤖 **AI-Powered Analysis** — Frame capture sent to Claude Vision API for instant insights
- 🎞️ **Animated Results** — Smooth card reveal animations powered by Reanimated 2
- 💾 **Offline-First History** — All scans saved locally with WatermelonDB + synced via Redux
- 🌙 **Dark / Light Mode** — Animated theme toggle with system preference support
- 📤 **Native Share Sheet** — Share scan results via the native iOS/Android share dialog
- 📳 **Haptic Feedback** — Tactile response on scan success and key interactions

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Framework | React Native CLI |
| Navigation | React Navigation v6 (Stack + Bottom Tabs) |
| State Management | Redux Toolkit + RTK Query |
| Camera | react-native-vision-camera |
| Animations | Reanimated 2 + React Native Skia |
| Local Database | WatermelonDB |
| Authentication | Firebase Auth + react-native-biometrics |
| AI API | Claude Vision API (Anthropic) |
| Styling | StyleSheet + custom theme system |

---

## 📂 Project Structure

```
LensAI/
├── src/
│   ├── api/              # RTK Query API slices (AI, auth endpoints)
│   ├── components/       # Reusable UI components
│   │   ├── camera/       # CameraOverlay, ScanFrame, LaserSweep
│   │   ├── common/       # Button, Card, SkeletonLoader, Badge
│   │   └── results/      # ResultCard, AnalysisView
│   ├── db/               # WatermelonDB models and schema
│   ├── navigation/       # Stack, Tab, and Auth navigators
│   ├── screens/          # CameraScreen, ResultsScreen, HistoryScreen, SettingsScreen
│   ├── store/            # Redux store, slices, selectors
│   ├── theme/            # Colors, typography, spacing (dark + light)
│   ├── hooks/            # useCamera, useBiometrics, useHaptics, useTheme
│   └── utils/            # API helpers, image processing, formatters
├── android/
├── ios/
├── .env.example
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js >= 18
- React Native CLI
- Xcode (for iOS) / Android Studio (for Android)
- A Firebase project
- An Anthropic API key

### Installation

```bash
# Clone the repo
git clone https://github.com/yourusername/lensai.git
cd lensai

# Install dependencies
npm install

# Install iOS pods
cd ios && pod install && cd ..
```

### Environment Setup

```bash
cp .env.example .env
```

Fill in your `.env`:

```env
ANTHROPIC_API_KEY=your_claude_api_key
FIREBASE_API_KEY=your_firebase_api_key
FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
FIREBASE_PROJECT_ID=your_project_id
```

### Run the App

```bash
# iOS
npx react-native run-ios

# Android
npx react-native run-android
```

---

## 📸 Screenshots

> *(Add screenshots here after building the app)*

| Camera Screen | Results Screen | History Screen | Settings |
|---|---|---|---|
| `screenshot1.png` | `screenshot2.png` | `screenshot3.png` | `screenshot4.png` |

---

## 🧠 Key Technical Decisions

**WatermelonDB over AsyncStorage** — Chosen for its lazy-loading architecture and SQLite performance on large scan histories. Scales to thousands of records without blocking the JS thread.

**RTK Query over plain Axios** — Provides automatic caching, background refetching, and loading/error states out of the box, reducing boilerplate significantly.

**Vision Camera over Camera2 / AVFoundation direct calls** — Offers a unified JS API with frame processor plugins, enabling real-time frame analysis without bridging native code manually.

**Reanimated 2 + Skia** — All animations run on the UI thread, keeping the scanner overlay at a consistent 60fps even during heavy AI API calls on the JS thread.

---

## 🔮 Roadmap

- [ ] Multi-mode scanning (receipt, plant, text, barcode)
- [ ] Cloud sync for scan history
- [ ] Batch scanning mode
- [ ] Export history as PDF
- [ ] Android widget for quick-scan shortcut

---


---

## 📄 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

> *Built to demonstrate production-level React Native development. Every architectural decision was made with scalability, performance, and maintainability in mind.*