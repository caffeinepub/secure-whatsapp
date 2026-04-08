# Secure WhatsApp Design Brief

## Purpose & Category
Messaging app for secure, private conversations with Internet Computer identity (Principal ID). **Productivity/Messaging** — restrained, high-contrast, functional clarity.

## Visual Direction & Tone
**Brutalist minimalism**: deep black (#1a1a1a) dominates with vibrant red (#EF4444) as accent. Clean, intimate, secure aesthetic. No gradients, minimal decoration. High contrast for trust and readability.

## Differentiation
- Message bubbles: user-sent in vibrant red (right-aligned), received in dark gray (left-aligned) — immediate visual hierarchy
- Principal ID visible in header — explicit identity assertion
- Tight spacing, minimal radii — industrial, functional

## Color Palette

| Token | Light | Dark | Usage |
|-------|-------|------|-------|
| **Primary (Red)** | `0.55 0.22 25` | `0.58 0.24 24` | Send button, user bubbles, active states, destructive actions |
| **Background** | `0.98 0 0` (off-white) | `0.11 0 0` (near-black) | Page base |
| **Card** | `0.965 0 0` | `0.145 0 0` | Message bubbles, chat list items, components |
| **Foreground** | `0.1 0 0` (near-black) | `0.95 0 0` (off-white) | Text on light/dark |
| **Muted** | `0.92 0 0` (light gray) | `0.18 0 0` (dark gray) | Received bubbles, timestamps, secondary text |
| **Border** | `0.88 0 0` | `0.22 0 0` | Dividers, input focus rings |

## Typography

| Tier | Font | Usage |
|------|------|-------|
| **Display** | Plus Jakarta Sans 600 | Header "Secure WhatsApp", Principal ID label |
| **Body** | Plus Jakarta Sans 400 | Chat content, labels, descriptions |
| **Mono** | JetBrains Mono 400 | Timestamps, Principal ID value, code snippets |

Type scale: 12px (xs) → 14px (sm) → 16px (base) → 18px (lg) → 24px (xl, header).

## Structural Zones

| Zone | Background | Border | Depth | Rationale |
|------|-----------|--------|-------|-----------|
| **Header** | card | border-b | elevated | App title + Principal ID; visual anchor |
| **Chat List (Sidebar)** | card | border-r | surface | Contact/group list; secondary focus |
| **Message Window** | background | none | recessed | Main content area; clean, distraction-free |
| **Input Area** | card | border-t | elevated | Message compose with red send button |

Desktop: sidebar left (240px) + message window right. Mobile: stacked, sidebar drawer on demand.

## Component Patterns

- **Message Bubble**: border-sm, shadow-message, padding-3. User (red bg, white text, right-aligned). Received (gray bg, dark text, left-aligned).
- **Button**: CTA red primary, hover opacity-90. Destructive action also red. Ghost variant for secondary.
- **Input**: border-input, focus:border-primary, placeholder muted-foreground. No shadow.
- **Avatar**: 40px circle, initials or placeholder icon, background muted.

## Motion & Interaction

- **Smooth transitions**: all 0.3s easing (default cubic-bezier 0.4, 0, 0.2, 1)
- **Message appear**: fade + slide-up 0.2s on new message
- **Send button**: active state darkens, smooth scale-95 on press (no bounce)

## Spacing & Rhythm

- Base: 4px grid. Padding: 8px (xs), 12px (sm), 16px (md), 24px (lg).
- Border radius: 0px (square), 4px (sm), 6px (md, default), 8px (lg).
- Dense layout: chat list rows 12px vertical padding, message content 12px horizontal margin.

## Constraints & Anti-Patterns

- ❌ No rounded corners on message bubbles (square or sm only)
- ❌ No gradient backgrounds
- ❌ No animations on scroll (only on interaction)
- ❌ No opacity as sole contrast tool (use L & C in OKLCH)
- ✓ Red ONLY for user actions, destructive, and user-sent messages
- ✓ Dark mode always active in production; light mode for testing only
- ✓ Sidebar collapses to drawer on mobile (< 768px)

## Signature Detail

**Red message bubble on dark background**: the user's action becomes the brightest element on screen. Sends intentional signal: "you are in control."
