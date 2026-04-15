# AirWarden Native App — Architecture Plan

> Senior architect blueprint for a React Native port of CoDDN_UI.
> This is a planning document. Do not begin implementation until reviewed.

---

## 1. Goals & Constraints

- **Feature parity** with CoDDN_UI: live drone tracking, history, dashboard, alert zone management, drone authorization, user settings.
- **Same backend**: same CoDDN_API REST endpoints and AWS AppSync GraphQL subscriptions.
- **Same auth**: Auth0 with organization-based multi-tenancy.
- **iOS + Android** from a single codebase.
- **OTA updates** for fast hotfixes without App Store/Play Store reviews.
- Maximize **code reuse** from CoDDN_UI (Redux slices, API layer, types, utils) — only rebuild UI layer.

---

## 2. Tech Stack Decisions

| Concern | Chosen Library | Rationale |
|---|---|---|
| **Framework** | Expo SDK 52 (managed → bare path) | OTA via EAS Update, EAS Build CI/CD, rich plugin ecosystem, easy ejection if needed |
| **Routing** | Expo Router v4 (file-based) | Native deep linking, typed routes, same mental model as React Router v7 |
| **Navigation patterns** | React Navigation v7 (under the hood via Expo Router) | Stack + bottom tabs + modal sheets |
| **Maps** | `@rnmapbox/maps` (Mapbox) | Single access token works on web, iOS, and Android — no per-platform key registration; offline map support for field operators; full style control via Mapbox Studio |
| **Auth** | `react-native-auth0` | Official Auth0 RN SDK; supports org-based login, invitation flow, token refresh |
| **State** | Redux Toolkit (same slices as web) | Direct reuse of all 8 Redux slices; RTK Query for REST caching |
| **GraphQL / AppSync** | `@aws-amplify/api` v6 (RN-compatible) | Same Amplify client used by CoDDN_UI; handles AppSync WebSocket subscriptions |
| **Charts** | `victory-native` v37+ with `@shopify/react-native-skia` | GPU-accelerated, best RN charting library; covers line, bar, pie (donut) |
| **Bottom sheets** | `@gorhom/bottom-sheet` | For drone info panels, zone selector, notification center — replaces modal pattern from web |
| **Animations** | `react-native-reanimated` v3 | Required by bottom-sheet; handles all gesture-based animations |
| **Gestures** | `react-native-gesture-handler` | Required by Expo Router + bottom-sheet |
| **Async storage** | `expo-secure-store` (tokens) + `@react-native-async-storage/async-storage` (preferences) | Secure storage for JWTs; plain storage for user preferences |
| **Audio alerts** | `expo-av` | Plays drone detection alert sound (same as web `playAudio` util) |
| **Push notifications** | `expo-notifications` | System-level alerts when app is backgrounded |
| **PDF export** | `expo-print` + `expo-sharing` | Replace jsPDF + browser download |
| **CSV export** | `react-native-fs` or `expo-file-system` + `expo-sharing` | Same data, native share sheet |
| **Toast / snackbar** | `react-native-toast-message` | Drop-in replacement for react-toastify |
| **Environment vars** | `expo-constants` + `.env` via `babel-plugin-dotenv` | Same variable names as CoDDN_UI (strip `VITE_` prefix → `EXPO_PUBLIC_`) |
| **Typing** | TypeScript strict mode | Same `EssentialTypes.ts` and `ApiTypes.ts` reused verbatim |
| **Linting** | ESLint + Prettier (same config as CoDDN_UI) | Consistency |

---

## 3. Folder Structure

```
AirWardenNativeApp/
│
├── app/                              # Expo Router — file-based routes
│   ├── _layout.tsx                   # Root layout: Auth0 provider, Redux store, theme
│   ├── index.tsx                     # Redirect to /(app)/live
│   ├── callback.tsx                  # Auth0 callback handler (deep link)
│   │
│   ├── (auth)/                       # Unauthenticated stack
│   │   ├── _layout.tsx
│   │   └── login.tsx                 # Auth0 login screen
│   │
│   └── (app)/                        # Authenticated tab stack
│       ├── _layout.tsx               # Bottom tab navigator + Handler components mount here
│       │
│       ├── live/
│       │   ├── _layout.tsx           # Stack navigator
│       │   ├── index.tsx             # Alert zone selector list
│       │   └── [alertZoneId].tsx     # Live map view with drone tracking
│       │
│       ├── history/
│       │   ├── _layout.tsx
│       │   ├── index.tsx             # Alert zone selector (history)
│       │   └── [alertZoneId].tsx     # Historical event map view
│       │
│       ├── dashboard/
│       │   └── index.tsx             # Analytics charts + filters
│       │
│       └── zones/
│           ├── add.tsx               # Create new alert zone
│           └── [alertZoneId]/
│               └── edit.tsx          # Edit zone polygon
│
├── src/
│   │
│   ├── api/                          # REST layer — reuse from CoDDN_UI (swap fetch → native-compatible)
│   │   ├── alertZonesAPI.ts
│   │   ├── dashboardAPI.ts
│   │   ├── droneAuthAPI.ts
│   │   └── usersAPI.ts
│   │
│   ├── store/                        # Redux — direct reuse of web slices
│   │   ├── index.ts                  # configureStore
│   │   ├── alertZonesSlice.ts        # Pin[], serviceZones, org info, authorizedDrones
│   │   ├── currentEventsSlice.ts     # events, spectrumEvents, notifications, alertZonesInAlarm
│   │   ├── usersSlice.ts             # userPreferences, userInfo
│   │   ├── dashboardSlice.ts         # chart types, filters, date ranges
│   │   ├── systemNotificationsSlice.ts
│   │   ├── togglesSlice.ts           # UI state (sheets open/closed, editing state)
│   │   └── thunks/
│   │       ├── loadAlertZoneData.ts
│   │       ├── loadActiveNotificationEvents.ts
│   │       ├── loadUserPreferences.ts
│   │       └── loadSystemNotifications.ts
│   │
│   ├── services/
│   │   ├── auth/
│   │   │   └── authService.ts        # react-native-auth0 wrapper; getToken(), login(), logout(), org flow
│   │   └── appsync/
│   │       └── client.ts             # Amplify.configure() + generateClient() for RN
│   │
│   ├── components/
│   │   │
│   │   ├── handlers/                 # Non-rendering subscription managers — same pattern as web
│   │   │   ├── DroneHandler.tsx      # Subscribes to service zone; dispatches drone events
│   │   │   ├── NotificationHandler.tsx # Org-wide; dispatches notifications + audio alerts
│   │   │   └── SpectrumHandler.tsx   # Spectrum events (feature-flagged)
│   │   │
│   │   ├── map/
│   │   │   ├── AirWardenMap.tsx      # @rnmapbox/maps MapView wrapper
│   │   │   ├── AlertZonePolygon.tsx  # ShapeSource + FillLayer + LineLayer per zone
│   │   │   ├── DroneMarker.tsx       # PointAnnotation; long-press → DroneInfoSheet
│   │   │   ├── PilotMarker.tsx       # PointAnnotation for pilot position
│   │   │   ├── FlightPath.tsx        # ShapeSource + LineLayer for drone trail
│   │   │   └── MapControls.tsx       # Satellite/streets style toggle, recenter button
│   │   │
│   │   ├── droneInfo/
│   │   │   ├── DroneInfoSheet.tsx    # @gorhom/bottom-sheet with drone details (replaces web modal)
│   │   │   ├── DroneInfoCard.tsx     # Inner card: coordinates, altitude, speed, ODID fields
│   │   │   └── DroneList.tsx         # Horizontal scroll list of active drones in zone
│   │   │
│   │   ├── notifications/
│   │   │   ├── NotificationSheet.tsx # Bottom sheet: tabs for Drone Events + System Notifications
│   │   │   ├── DroneEventCard.tsx    # Unauthorized drone alert card with authorize action
│   │   │   └── SystemNotificationCard.tsx
│   │   │
│   │   ├── alertZones/
│   │   │   ├── AlertZoneList.tsx     # FlatList of zones with status badges (selector screens)
│   │   │   ├── AlertZoneListItem.tsx # Single zone row with search highlight
│   │   │   ├── ZoneStatusBadge.tsx   # Color-coded: AVAILABLE / IMPAIRED / OFFLINE / UN_AVAILABLE
│   │   │   └── ZonePolygonEditor.tsx # Map-based polygon tap editor (replace web draw manager)
│   │   │
│   │   ├── dashboard/
│   │   │   ├── DashboardChart.tsx    # victory-native chart: Line / Bar / Pie
│   │   │   ├── MetricCard.tsx        # Total flights, unique UAS IDs, avg duration, alerts/day
│   │   │   ├── DateRangeFilter.tsx   # RN date picker modal
│   │   │   ├── TimeRangeFilter.tsx
│   │   │   ├── AzFilterSheet.tsx     # Bottom sheet: alert zone multi-select
│   │   │   └── ChartTypeSelector.tsx # Line / Bar / Donut segmented control
│   │   │
│   │   └── ui/                       # Shared primitives
│   │       ├── BottomSheet.tsx       # Thin wrapper over @gorhom/bottom-sheet
│   │       ├── SearchInput.tsx       # Debounced text input (reuse debounce logic from web)
│   │       ├── LoadingState.tsx      # Skeleton placeholders
│   │       ├── EmptyState.tsx
│   │       ├── Badge.tsx
│   │       ├── Divider.tsx
│   │       └── IconButton.tsx
│   │
│   ├── graphql/
│   │   └── subscriptions.ts          # Reuse verbatim from CoDDN_UI
│   │
│   ├── hooks/
│   │   ├── useAuth.ts                # Token retrieval, org selector, logout
│   │   ├── useAlertZones.ts          # Selector for alertZones slice
│   │   ├── useCurrentEvents.ts       # Selector for currentEvents slice
│   │   └── useMapCamera.ts           # Animate map camera to zone/drone
│   │
│   └── utils/                        # Reuse from CoDDN_UI (no changes needed)
│       ├── EssentialTypes.ts         # Pin, UserInfo, flightInfo, userPreferences
│       ├── ApiTypes.ts               # DroneData, UsersMe, AuthorizeDroneAPIResponse
│       ├── enums.ts                  # NotificationTypeEnum, AlertZoneStatusEnum
│       ├── convertToPinArray.ts
│       ├── formatEventDetails.ts
│       ├── haversineDistance.ts
│       ├── parseCoord.ts
│       └── getDateTimeString.ts
│
├── assets/
│   ├── sounds/
│   │   └── alert.mp3                 # Same alert audio as web
│   ├── images/
│   │   └── icon.png
│   └── fonts/
│       ├── Poppins-Regular.ttf
│       └── Saira-Regular.ttf
│
├── app.json                          # Expo config (bundle ID, permissions, plugins)
├── babel.config.js
├── tsconfig.json
├── .env                              # Env vars (EXPO_PUBLIC_ prefix)
└── package.json
```

---

## 4. Key Architectural Decisions

### 4.1 Handler Components — Same Pattern as Web

The CoDDN_UI Handler pattern (non-rendering React components that manage AppSync subscription lifecycles) translates directly to React Native. Mount them in `app/(app)/_layout.tsx` so subscriptions persist across tab navigation.

```
app/(app)/_layout.tsx
  └── NotificationHandler   ← always mounted (org-wide)
  └── DroneHandler          ← conditional: only when inside a live/:alertZoneId route
  └── SpectrumHandler       ← conditional + feature-flagged
  └── <Tabs>                ← bottom tab navigator
```

`DroneHandler` and `SpectrumHandler` receive the active alert zone as a prop and are mounted/unmounted using `useSegments()` (Expo Router) to detect when the user enters/exits a zone view.

### 4.2 Maps Strategy

Using `@rnmapbox/maps` (Mapbox) instead of Google Maps. A single Mapbox access token covers web, iOS, and Android with no per-platform key registration, and the library provides native offline map support — useful for field operators in low-connectivity environments.

Mapbox API equivalents for each CoDDN_UI map feature:

| Feature | Web (Google Maps) | Mobile (Mapbox) |
|---|---|---|
| Alert zone polygons | `<Polygon>` | `<ShapeSource>` + `<FillLayer>` + `<LineLayer>` |
| Drone markers | `<Marker>` | `<PointAnnotation>` or `<SymbolLayer>` |
| Pilot markers | `<Marker>` | `<PointAnnotation>` |
| Flight path polyline | `<Polyline>` | `<ShapeSource>` + `<LineLayer>` |
| Satellite toggle | `mapType` prop | `styleURL`: `mapbox://styles/mapbox/satellite-streets-v12` vs `mapbox://styles/mapbox/streets-v12` |
| Camera animation | `panTo` / `fitBounds` | `<Camera>` component with `animationMode` |

- Zone boundary polygon editor → custom tap-to-add-vertex overlay (same approach regardless of map provider; Mapbox `onPress` on `<MapView>`)
- Drone marker long-press → opens `DroneInfoSheet` bottom sheet

### 4.3 Bottom Sheets Replace Modals

The web app uses floating modals and dropdowns that don't translate naturally to mobile. Replace with:

| Web Pattern | Mobile Pattern |
|---|---|
| AlertZone selector dropdown | `AlertZoneList` bottom sheet (80% screen height, scrollable) |
| DroneInfoCard modal | `DroneInfoSheet` bottom sheet (snap points: 40%, 90%) |
| Notification center panel | `NotificationSheet` bottom sheet with tabs |
| Settings modal | Full-screen modal stack (Expo Router modal group) |
| User profile modal | Full-screen modal stack |

### 4.4 Auth0 + Organization Flow

`react-native-auth0` supports the same org-based tenancy as the web. The native flow uses a system browser (ASWebAuthenticationSession on iOS, Chrome Custom Tabs on Android) instead of redirect callbacks. Deep link `airwarden://callback` handles the return.

Organization invitation links (`?invitation=&organization=`) trigger the same org-selection flow — pass params through the deep link URL.

### 4.5 Redux State — Near-Zero Changes

All 8 Redux slices from CoDDN_UI are portable as-is. The only adjustment:

- Replace `redux-persist` with `expo-secure-store` adapter for token storage.
- `togglesSlice`: rename `showDropDown` → `showZoneSheet`, `showDroneList` → `showDroneSheet` to match the mobile UX vocabulary.

### 4.6 AppSync Subscriptions on Mobile

AWS Amplify v6 works in React Native with a few native-specific overrides (no `window`, use RN `fetch`, etc.). Configure in `src/services/appsync/client.ts`:

```typescript
import { Amplify } from 'aws-amplify';
import { createNativeModulePlugin } from '@aws-amplify/react-native';

Amplify.configure({
  API: { GraphQL: { endpoint, region, apiKey, defaultAuthMode: 'apiKey' } }
}, { Storage: { S3: undefined } });
```

Subscription lifecycle: same subscribe/unsubscribe in `useEffect` cleanup — identical to web Handlers.

**Background handling:** When app is backgrounded, subscriptions disconnect. On foreground resume, the Handlers should trigger a REST reconciliation fetch (same "reconcileEvents" pattern from CoDDN_UI) to re-sync missed events.

### 4.7 Notifications — Dual Channel

| Channel | Library | When |
|---|---|---|
| In-app toast | `react-native-toast-message` | App is foregrounded |
| Push notification | `expo-notifications` | App is backgrounded / killed |
| Audio alert | `expo-av` | App foregrounded + drone unauthorized |

Push notifications require a small webhook or SNS integration with CoDDN_API to send APNs/FCM tokens — this is a **new backend requirement** not present in the web app.

### 4.8 Dashboard Charts

`victory-native` v37+ (Skia-based) provides Line, Bar, and Pie chart types matching the three chart modes in CoDDN_UI. Chart data transformations from the dashboard API response are reusable from the web.

PDF export: `expo-print` renders an HTML template (same data as web `PDFContent` component) to PDF, then `expo-sharing` triggers the native share sheet.

---

## 5. Environment Variables

Rename `VITE_` prefix to `EXPO_PUBLIC_` (Expo's convention for client-exposed vars):

```
EXPO_PUBLIC_AUTH0_DOMAIN=
EXPO_PUBLIC_AUTH0_CLIENT_ID=
EXPO_PUBLIC_AUTH0_REDIRECT_URI=airwarden://callback
EXPO_PUBLIC_API_AUDIENCE=
EXPO_PUBLIC_AWS_AMPLIFY_ENDPOINT=
EXPO_PUBLIC_AWS_AMPLIFY_REGION=
EXPO_PUBLIC_AWS_API_KEY=
EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN=  # Single token for iOS + Android (no per-platform setup)
EXPO_PUBLIC_SPECTRUM_IS_ON=false
EXPO_PUBLIC_VERSION=1.0.0
EXPO_PUBLIC_ENVIRONMENT=dev
EXPO_PUBLIC_USER_MANAGEMENT_ENDPOINT=
```

---

## 6. App Load Sequence (Mobile)

```
App cold start
  └── Expo SDK initializes, fonts load
  └── Auth0 checks stored credentials (SecureStore)
      ├── No credentials → (auth)/login.tsx
      └── Valid token →
            └── Redux store hydrates
            └── Parallel thunks fire:
                  loadAlertZoneData()
                  loadActiveNotificationEvents()
                  loadUserPreferences()
                  loadSystemNotifications()
            └── app/(app)/_layout.tsx renders
                  └── NotificationHandler mounts
                  └── Bottom tab navigator renders
                  └── Redirect → live/index (zone selector)
```

---

## 7. Native-Specific Concerns

| Concern | Approach |
|---|---|
| **Background app refresh** | On foreground resume (`AppState` listener), trigger reconciliation fetch for missed events |
| **Location permissions** | Not required (we receive drone locations from API/subscriptions, not device GPS) |
| **Camera permissions** | Not required |
| **Deep links** | `airwarden://` scheme for Auth0 callback + potential alert zone deep links |
| **Offline state** | Show a banner when network is unavailable; disable subscription features |
| **Tablet layout** | Use `useWindowDimensions` breakpoints; bottom sheets expand to side panels on iPad |
| **Gesture conflicts** | Configure `<GestureHandlerRootView>` at root; tune `activeOffsetX/Y` on map vs bottom sheet |
| **Font loading** | `expo-font` + `useFonts()` hook for Poppins and Saira |
| **Status bar** | Managed via `expo-status-bar` |
| **Safe area** | `react-native-safe-area-context` wraps all screens |

---

## 8. Screens Summary

| Screen | Route | Key Components |
|---|---|---|
| Login | `/(auth)/login` | Auth0 login button, org invitation handling |
| Zone Selector (Live) | `/(app)/live/` | `AlertZoneList`, status badges, search |
| Live Tracking | `/(app)/live/[alertZoneId]` | `AirWardenMap`, `DroneHandler`, `DroneList`, `NotificationSheet` |
| Zone Selector (History) | `/(app)/history/` | Same as Live selector |
| History View | `/(app)/history/[alertZoneId]` | `AirWardenMap` (read-only), historical event markers |
| Dashboard | `/(app)/dashboard/` | `MetricCard`s, `DashboardChart`s, filter sheets |
| Add Zone | `/(app)/zones/add` | `ZonePolygonEditor` on map, name input |
| Edit Zone | `/(app)/zones/[id]/edit` | `ZonePolygonEditor`, status toggle |
| Settings | Modal stack | `UserPreferences` form |
| Profile | Modal stack | `MyProfile`, org selector |

---

## 9. Build & CI/CD

- **Local dev:** `npx expo start` (Expo Go for quick iteration; dev build for native modules)
- **Native builds:** EAS Build (`eas build --platform all`)
- **OTA updates:** EAS Update for JS/asset-only changes
- **Environments:** Three EAS profiles — `development`, `staging`, `production` — matching CoDDN_API environments
- **Code signing:** Managed by EAS (auto-provisioning for iOS, keystore for Android)

---

## 10. Packages to Install (Initial)

```json
{
  "dependencies": {
    "expo": "~52.0.0",
    "expo-router": "~4.0.0",
    "react-native": "0.76.x",
    "@rnmapbox/maps": "^10.x",
    "react-native-auth0": "^3.2.0",
    "@reduxjs/toolkit": "^2.x",
    "react-redux": "^9.x",
    "@aws-amplify/api": "^6.x",
    "@aws-amplify/react-native": "^1.x",
    "aws-amplify": "^6.x",
    "victory-native": "^37.x",
    "@shopify/react-native-skia": "^1.x",
    "@gorhom/bottom-sheet": "^5.x",
    "react-native-reanimated": "~3.16.0",
    "react-native-gesture-handler": "~2.20.0",
    "react-native-safe-area-context": "4.12.0",
    "react-native-screens": "~4.4.0",
    "@react-native-async-storage/async-storage": "^2.x",
    "expo-secure-store": "~14.0.0",
    "expo-av": "~15.0.0",
    "expo-notifications": "~0.29.0",
    "expo-print": "~13.0.0",
    "expo-sharing": "~12.0.0",
    "expo-file-system": "~18.0.0",
    "expo-font": "~13.0.0",
    "expo-status-bar": "~2.0.0",
    "expo-constants": "~17.0.0",
    "react-native-toast-message": "^2.x"
  }
}
```

---

## 11. Open Questions Before Implementation

1. ~~**Google Maps API key**~~ — **Resolved: using Mapbox instead.** A single Mapbox access token covers iOS, Android, and (optionally) web with no per-platform registration. Create a token at mapbox.com with `styles:read` and `tiles:read` scopes. The web app (CoDDN_UI) remains on Google Maps.

2. **Auth0 Native app registration** — A new Auth0 application of type "Native" must be created; the existing SPA client ID is not reusable for native apps. The native app will need its own client ID, and the `airwarden://callback` deep link URI must be added to the allowed callback URLs in the Auth0 dashboard.

3. **Push notifications** — CoDDN_API currently has no FCM/APNs integration. A new endpoint is needed to register device push tokens (per user/device) so the backend can send backgrounded alerts. Decide whether to use Expo's push notification service as a relay or integrate FCM/APNs directly.

4. **Zone polygon editor on mobile** — The web uses Google Maps DrawingManager, which has no equivalent in Mapbox RN either. Confirm that a tap-to-place-vertex UX (user taps the Mapbox `<MapView>` to add polygon vertices, taps the first vertex to close the shape) is an acceptable substitute before building the editor.

5. **AppSync API key auth vs Cognito** — CoDDN_UI uses a hardcoded API key for AppSync subscriptions. Confirm whether this is acceptable for the native app, or if per-user AppSync authorization (e.g. Lambda authorizer validating the Auth0 JWT) is required for mobile clients.

6. **Spectrum feature** — `EXPO_PUBLIC_SPECTRUM_IS_ON` defaults to false; confirm if this should be enabled in any environment for the native build, and whether `SpectrumHandler` needs to be included in the initial release scope.

7. **Minimum OS versions** — iOS 16+ and Android 10+ (API 29+) are recommended given the dependency stack. Confirm these are acceptable given the target user base (likely field operators on managed devices).
