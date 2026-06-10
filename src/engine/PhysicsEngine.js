export default class PhysicsEngine {
  static clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  static distancePointSegment(point, a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    if (dx === 0 && dy === 0) {
      return Math.hypot(point.x - a.x, point.y - a.y);
    }
    const t = ((point.x - a.x) * dx + (point.y - a.y) * dy) / (dx * dx + dy * dy);
    if (t < 0) return Math.hypot(point.x - a.x, point.y - a.y);
    if (t > 1) return Math.hypot(point.x - b.x, point.y - b.y);
    const px = a.x + dx * t;
    const py = a.y + dy * t;
    return Math.hypot(point.x - px, point.y - py);
  }

  static pointLineIntersection(p1, p2, p3, p4) {
    const denom = (p1.x - p2.x) * (p3.y - p4.y) - (p1.y - p2.y) * (p3.x - p4.x);
    if (Math.abs(denom) < Number.EPSILON) return null;
    const x = ((p1.x * p2.y - p1.y * p2.x) * (p3.x - p4.x) - (p1.x - p2.x) * (p3.x * p4.y - p3.y * p4.x)) / denom;
    const y = ((p1.x * p2.y - p1.y * p2.x) * (p3.y - p4.y) - (p1.y - p2.y) * (p3.x * p4.y - p3.y * p4.x)) / denom;
    return { x, y };
  }

  static segmentsIntersect(a, b, c, d) {
    const det = (b.x - a.x) * (d.y - c.y) - (b.y - a.y) * (d.x - c.x);
    if (Math.abs(det) < Number.EPSILON) return false;
    const lambda = ((d.y - c.y) * (d.x - a.x) + (c.x - d.x) * (d.y - a.y)) / det;
    const gamma = ((a.y - b.y) * (d.x - a.x) + (b.x - a.x) * (d.y - a.y)) / det;
    return lambda > 0 && lambda < 1 && gamma > 0 && gamma < 1;
  }

  static raycast(origin, angle, segments, maxDistance = 1500) {
    const rayEnd = {
      x: origin.x + Math.cos(angle) * maxDistance,
      y: origin.y + Math.sin(angle) * maxDistance,
    };
    let closest = { distance: maxDistance, point: rayEnd };

    for (const segment of segments) {
      const intersection = PhysicsEngine.pointLineIntersection(origin, rayEnd, segment.a, segment.b);
      if (!intersection) continue;
      const onRay = PhysicsEngine.pointOnSegment(intersection, origin, rayEnd);
      const onSegment = PhysicsEngine.pointOnSegment(intersection, segment.a, segment.b);
      if (!onRay || !onSegment) continue;
      const distance = Math.hypot(intersection.x - origin.x, intersection.y - origin.y);
      if (distance < closest.distance) {
        closest = { distance, point: intersection };
      }
    }

    return closest;
  }

  static pointOnSegment(point, a, b) {
    const minX = Math.min(a.x, b.x) - 0.0001;
    const maxX = Math.max(a.x, b.x) + 0.0001;
    const minY = Math.min(a.y, b.y) - 0.0001;
    const maxY = Math.max(a.y, b.y) + 0.0001;
    return point.x >= minX && point.x <= maxX && point.y >= minY && point.y <= maxY;
  }

  static pointInsidePolygon(point, polygon) {
    let inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const xi = polygon[i].x;
      const yi = polygon[i].y;
      const xj = polygon[j].x;
      const yj = polygon[j].y;
      const intersect = ((yi > point.y) !== (yj > point.y)) && (point.x < ((xj - xi) * (point.y - yi)) / (yj - yi) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }
}
