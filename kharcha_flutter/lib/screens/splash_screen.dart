import 'dart:math' as math;
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../utils/app_theme.dart';

class SplashScreen extends StatefulWidget {
  const SplashScreen({super.key});

  @override
  State<SplashScreen> createState() => _SplashScreenState();
}

class _SplashScreenState extends State<SplashScreen> with TickerProviderStateMixin {
  late AnimationController _flowController;
  late AnimationController _textController;
  late Animation<double> _flowProgress;
  late Animation<double> _textOpacity;
  late Animation<double> _textScale;

  @override
  void initState() {
    super.initState();
    _flowController = AnimationController(vsync: this, duration: const Duration(milliseconds: 1200));
    _textController = AnimationController(vsync: this, duration: const Duration(milliseconds: 800));

    _flowProgress = Tween<double>(begin: 0, end: 1).animate(
      CurvedAnimation(parent: _flowController, curve: Curves.easeInOutCubic),
    );

    _textOpacity = Tween<double>(begin: 0, end: 1).animate(
      CurvedAnimation(parent: _textController, curve: const Interval(0, 0.6, curve: Curves.easeOut)),
    );
    _textScale = Tween<double>(begin: 0.92, end: 1).animate(
      CurvedAnimation(parent: _textController, curve: const Interval(0, 0.7, curve: Curves.easeOutCubic)),
    );

    _flowController.forward().then((_) => _textController.forward());
  }

  @override
  void dispose() {
    _flowController.dispose();
    _textController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppTheme.bg,
      body: Container(
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: [
              Color(0xFF0A0A0C),
              Color(0xFF0D0D12),
            ],
          ),
        ),
        child: SafeArea(
          child: Center(
            child: AnimatedBuilder(
              animation: Listenable.merge([_flowController, _textController]),
              builder: (context, _) {
                return Column(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    _buildFlowRing(),
                    const SizedBox(height: 32),
                    Opacity(
                      opacity: _textOpacity.value,
                      child: Transform.scale(
                        scale: _textScale.value,
                        child: ShaderMask(
                          shaderCallback: (bounds) => const LinearGradient(
                            colors: [AppTheme.accentLight, AppTheme.accentHover],
                          ).createShader(bounds),
                          child: Text(
                            'FiftyFlow',
                            style: GoogleFonts.plusJakartaSans(
                              fontSize: 36,
                              fontWeight: FontWeight.w900,
                              letterSpacing: -1.2,
                              color: Colors.white,
                            ),
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(height: 8),
                    Opacity(
                      opacity: _textOpacity.value * 0.8,
                      child: Text(
                        '50 / 30 / 20',
                        style: GoogleFonts.plusJakartaSans(
                          fontSize: 13,
                          fontWeight: FontWeight.w600,
                          color: AppTheme.muted,
                          letterSpacing: 1.5,
                        ),
                      ),
                    ),
                  ],
                );
              },
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildFlowRing() {
    return SizedBox(
      width: 120,
      height: 120,
      child: CustomPaint(
        painter: _FlowRingPainter(progress: _flowProgress.value),
      ),
    );
  }
}

class _FlowRingPainter extends CustomPainter {
  final double progress;

  _FlowRingPainter({required this.progress});

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);
    final radius = size.width / 2 - 6;

    final bgPaint = Paint()
      ..color = const Color(0xFF1A1A1E)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 4
      ..strokeCap = StrokeCap.round;

    canvas.drawCircle(center, radius, bgPaint);

    final gradientPaint = Paint()
      ..shader = SweepGradient(
        colors: [AppTheme.accent, AppTheme.accentHover, AppTheme.accentLight, AppTheme.accent],
      ).createShader(Rect.fromCircle(center: center, radius: radius))
      ..style = PaintingStyle.stroke
      ..strokeWidth = 4
      ..strokeCap = StrokeCap.round;

    final sweepAngle = 2 * math.pi * progress;
    canvas.drawArc(
      Rect.fromCircle(center: center, radius: radius),
      -math.pi / 2,
      sweepAngle,
      false,
      gradientPaint,
    );

    if (progress >= 1) {
      final dotPaint = Paint()
        ..color = AppTheme.accentLight
        ..style = PaintingStyle.fill;
      final dotAngle = -math.pi / 2 + sweepAngle;
      final dotOffset = Offset(
        center.dx + radius * math.cos(dotAngle),
        center.dy + radius * math.sin(dotAngle),
      );
      canvas.drawCircle(dotOffset, 4, dotPaint);
    }
  }

  @override
  bool shouldRepaint(covariant _FlowRingPainter old) => old.progress != progress;
}
