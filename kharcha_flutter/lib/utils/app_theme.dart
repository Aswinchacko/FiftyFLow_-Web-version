import 'package:flutter/material.dart';

/// Design tokens matching web (index.css)
class AppTheme {
  AppTheme._();

  static const Color bg = Color(0xFF0A0A0C);
  static const Color surface = Color(0x08FFFFFF);
  static const Color surfaceElevated = Color(0x0DFFFFFF);
  static const Color surfaceHover = Color(0x0FFFFFFF); // rgba(255,255,255,.06)
  static const Color surfaceGlass = Color(0x0AFFFFFF);
  static const Color text = Color(0xFFFAFAFA);
  static const Color textSecondary = Color(0xB8FFFFFF);
  static const Color muted = Color(0x73FFFFFF);
  static const Color accent = Color(0xFF6366F1);
  static const Color accentLight = Color(0xFF818CF8);
  static const Color accentHover = Color(0xFF8B5CF6);
  static const Color accentGlass = Color(0x1F6366F1);
  static const Color success = Color(0xFF22C55E);
  static const Color danger = Color(0xFFEF4444);
  static const Color border = Color(0x0FFFFFFF);
  static const Color borderMedium = Color(0x14FFFFFF);

  static const double radiusSm = 12;
  static const double radiusMd = 14;
  static const double radiusLg = 18;
  static const double radiusXl = 22;
  static const double radius2xl = 28;

  /// Letter-spacing matching web (softer, less sharp)
  static const double letterSpacingTight = -0.8;   // -0.04em for display
  static const double letterSpacingHeadline = -0.5; // -0.03em
  static const double letterSpacingTitle = -0.3;     // -0.02em
  static const double letterSpacingBody = -0.15;    // body text
  static const double letterSpacingWide = 0.8;     // 0.06em for labels
  static const double letterSpacingUppercase = 1.2; // 0.1em for INR etc

  /// Balance card: linear-gradient(160deg, ...)
  static const LinearGradient balanceCardGradient = LinearGradient(
    begin: Alignment(-0.34, -0.94),
    end: Alignment(0.94, 0.34),
    colors: [
      Color(0x2E6366F1),
      Color(0x1F8B5CF6),
      Color(0x144338CA),
    ],
  );

  /// Radial overlay for balance card (::before)
  static const RadialGradient balanceCardRadial = RadialGradient(
    center: Alignment(0.9, 0.1),
    radius: 0.8,
    colors: [
      Color(0x268B5CF6),
      Colors.transparent,
    ],
    stops: [0.0, 0.65],
  );

  /// Primary button / FAB: linear-gradient(135deg, accent 0%, accent-hover 100%)
  static const LinearGradient primaryGradient = LinearGradient(
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
    colors: [accent, accentHover],
  );

  /// FAB shadow
  static List<BoxShadow> get fabShadow => [
        BoxShadow(color: accent.withOpacity(0.45), blurRadius: 24, offset: const Offset(0, 4)),
        BoxShadow(color: accent.withOpacity(0.3), blurRadius: 0, spreadRadius: 0),
      ];

  static List<BoxShadow> get balanceCardShadow => [
        BoxShadow(color: Colors.black.withOpacity(0.25), blurRadius: 32, offset: const Offset(0, 4)),
      ];

  /// Layout page background gradients
  static const RadialGradient layoutTopGlow = RadialGradient(
    center: Alignment(0.5, -0.2),
    radius: 0.6,
    colors: [Color(0x0F6366F1), Colors.transparent],
    stops: [0.0, 0.55],
  );
  static const RadialGradient layoutBottomGlow = RadialGradient(
    center: Alignment(1.0, 1.0),
    radius: 0.5,
    colors: [Color(0x0A8B5CF6), Colors.transparent],
    stops: [0.0, 0.5],
  );
}
