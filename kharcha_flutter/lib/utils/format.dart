String _fmtNum(num n) {
  final s = n.toStringAsFixed(n.truncateToDouble() == n ? 0 : 2);
  final parts = s.split('.');
  String intPart = parts[0];
  final neg = intPart.startsWith('-');
  if (neg) intPart = intPart.substring(1);
  final sb = StringBuffer();
  for (var i = 0; i < intPart.length; i++) {
    if (i > 0 && (intPart.length - i) % 3 == 0) sb.write(',');
    sb.write(intPart[i]);
  }
  return '${neg ? "-" : ""}${sb.toString()}${parts.length > 1 ? ".${parts[1]}" : ""}';
}

String formatINR(num amount) {
  final n = amount.abs();
  return amount < 0 ? '-₹${_fmtNum(n)}' : '₹${_fmtNum(n)}';
}

String formatINRShort(num amount) {
  final n = amount.abs();
  return amount < 0 ? '-₹${_fmtNum(n)}' : '+₹${_fmtNum(n)}';
}

String getGreeting() {
  final h = DateTime.now().hour;
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

String getDisplayName(String? name) {
  if (name == null || name.trim().isEmpty) return 'there';
  return name.trim().split(' ').first;
}

const _months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

String formatDate(DateTime d) {
  return '${d.day} ${_months[d.month - 1]}';
}
