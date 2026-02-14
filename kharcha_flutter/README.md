# Kharcha Flutter

Flutter version of Kharcha expense tracker. Same UI and API as the React app.

## Setup

1. Install [Flutter SDK](https://flutter.dev/docs/get-started/install)
2. From this folder: `flutter pub get`
3. Ensure backend runs at `http://localhost:3000`

## Run

- **Android**: `flutter run` (device/emulator)
- **iOS**: `flutter run` (simulator)
- **Web**: `flutter run -d chrome`

## API

Uses the same backend as the React app. Base URL: `http://localhost:3000`

For Android emulator, use `10.0.2.2:3000` instead of `localhost:3000`. Edit `lib/api/client.dart` and change `_baseUrl`.
