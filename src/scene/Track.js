import PhysicsEngine from '../engine/PhysicsEngine.js';

export default class Track {
  constructor(trackData) {
    this.id = trackData.id;
    this.name = trackData.name;
    this.outer = trackData.outer;
    this.inner = trackData.inner;
    this.checkpoints = trackData.checkpoints;
    this.start = trackData.start;
    this.style = {
      background: '#08111f',
      trackFill: trackData.trackFill || '#1f324d',
      trackBorder: trackData.trackBorder || '#6ea7ff',
      innerBorder: trackData.innerBorder || '#7aa1ff',
      checkpoint: trackData.checkpoint || 'rgba(255, 200, 0, 0.75)',
      startLine: trackData.startLine || 'rgba(144, 255, 144, 0.95)',
    };
    this.walls = [...this.buildSegments(this.outer), ...this.buildSegments(this.inner)];
  }

  buildSegments(polygon) {
    return polygon.map((point, index) => {
      const next = polygon[(index + 1) % polygon.length];
      return { a: point, b: next };
    });
  }

  draw(ctx) {
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.save();
    ctx.fillStyle = this.style.background;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    ctx.save();
    ctx.beginPath();
    this.drawPath(ctx, this.outer);
    ctx.fillStyle = this.style.trackFill;
    ctx.fill();
    ctx.strokeStyle = this.style.trackBorder;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.beginPath();
    this.drawPath(ctx, this.inner);
    ctx.fillStyle = this.style.background;
    ctx.fill();
    ctx.strokeStyle = this.style.innerBorder;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();

    this.drawTrackDecoration(ctx);
    this.drawCheckpoints(ctx);
    this.drawStartLine(ctx);
    this.drawLabel(ctx);

    ctx.restore();
  }

  drawPath(ctx, polygon) {
    polygon.forEach((point, index) => {
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.closePath();
  }

  drawStartLine(ctx) {
    const startDir = { x: Math.cos(this.start.angle), y: Math.sin(this.start.angle) };
    const perp = { x: -startDir.y, y: startDir.x };
    const p1 = { x: this.start.x + perp.x * 26, y: this.start.y + perp.y * 26 };
    const p2 = { x: this.start.x - perp.x * 26, y: this.start.y - perp.y * 26 };

    ctx.save();
    ctx.strokeStyle = this.style.startLine;
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 6]);
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
    ctx.restore();
  }

  drawLabel(ctx) {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.font = 'bold 18px Arial';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(this.name, 24, 20);
    ctx.restore();
  }

  drawTrackDecoration(ctx) {
    ctx.save();
    if (this.id === 'oval') {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.lineWidth = 2;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.moveTo(260, 300);
      ctx.lineTo(940, 300);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(260, 440);
      ctx.lineTo(940, 440);
      ctx.stroke();
    } else if (this.id === 'lshape') {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 2;
      ctx.setLineDash([10, 10]);
      ctx.beginPath();
      ctx.moveTo(330, 260);
      ctx.lineTo(620, 260);
      ctx.lineTo(620, 430);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.beginPath();
      ctx.moveTo(620, 430);
      ctx.lineTo(610, 420);
      ctx.lineTo(630, 420);
      ctx.closePath();
      ctx.fill();
    } else if (this.id === 'chicane') {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(340, 260);
      ctx.lineTo(520, 320);
      ctx.lineTo(620, 260);
      ctx.lineTo(770, 260);
      ctx.lineTo(910, 330);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  drawCheckpoints(ctx) {
    for (let i = 0; i < this.checkpoints.length; i += 1) {
      const checkpoint = this.checkpoints[i];
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(checkpoint.a.x, checkpoint.a.y);
      ctx.lineTo(checkpoint.b.x, checkpoint.b.y);
      ctx.strokeStyle = 'rgba(255, 200, 0, 0.75)';
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 6]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      const midX = (checkpoint.a.x + checkpoint.b.x) / 2;
      const midY = (checkpoint.a.y + checkpoint.b.y) / 2;
      ctx.save();
      ctx.fillStyle = 'rgba(255, 240, 120, 0.9)';
      ctx.beginPath();
      ctx.arc(midX, midY, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.fillStyle = 'rgba(15, 25, 40, 0.95)';
      ctx.font = 'bold 11px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i + 1), midX, midY);
      ctx.restore();
    }
  }

  raycast(position, angle) {
    return PhysicsEngine.raycast(position, angle, this.walls);
  }

  collides(car) {
    for (const point of car.collisionPoints()) {
      for (const segment of this.walls) {
        const distance = PhysicsEngine.distancePointSegment(point, segment.a, segment.b);
        if (distance < 8) {
          return true;
        }
      }
    }
    return false;
  }

  checkCheckpoint(car) {
    if (!car.prevPosition) return false;
    const nextIndex = car.checkpointIndex % this.checkpoints.length;
    const checkpoint = this.checkpoints[nextIndex];
    if (PhysicsEngine.segmentsIntersect(car.prevPosition, car.position, checkpoint.a, checkpoint.b)) {
      car.checkpointIndex += 1;
      car.fitness = car.checkpointIndex * 1000 + car.localProgress;
      return true;
    }
    return false;
  }
}

