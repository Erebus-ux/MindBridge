# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased] - 2026-04-20

### Added
- **Smart Resume Feature**: Dashboard now tracks and displays the last active module (Journal, Games, Breathing) for quick access.
- **Enhanced Breathing Exercise**: Complete redesign of the Breathing page with a "Neural Reset" theme.
- **Scientific Benefits Section**: Added "Why this works" info cards to the Breathing page explaining Vagus nerve stimulation and cortisol reduction.
- **Improved Neural Noise**: Significant performance and aesthetic updates to the WebGL background system.
- **Rich Iconography**: Integration of Lucide-React icons throughout the new Breathing and Dashboard interfaces.

### Changed
- **Premium Glassmorphic UI**: Refactored `BreathingPage` and `DashboardPage` to use enhanced glassmorphism and Tailwind-based layouts for better responsiveness.
- **Auth Robustness**: Improved `useAuth` hook and routing logic in `App.jsx` to prevent blank screens on state transitions.
- **Activity Tracking**: Refined `useActivityTracker` to better handle navigation paths.

### Removed
- **Legacy Breathing UI**: Removed the basic centered layout and replaced it with a multi-column, benefit-focused design.
- **Generic Styling**: Replaced many inline styles with consistent theme variables and Tailwind utility classes.
