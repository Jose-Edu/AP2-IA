import NeuralNetwork from '../ai/NeuralNetwork.js';

const SENSOR_ANGLES = [-1.2, -0.6, -0.25, 0, 0.25, 0.6, 1.2];
const MAX_SENSOR_DISTANCE = 220;

export default class Car {
  constructor(start, brain = null) {
    this.position = { x: start.x, y: start.y };
    this.prevPosition = { x: start.x, y: start.y };
    this.angle = start.angle;
    this.speed = 0;
    this.width = 18;
    this.height = 10;
    this.alive = true;
    this.checkpointIndex = 0;
    this.fitness = 0;
    this.localProgress = 0;
    this.sensors = [];
    this.brain = brain ? brain.clone() : new NeuralNetwork([8, 10, 6, 4]);
    this.color = `hsl(${Math.floor(Math.random() * 60) + 180}, 80%, 70%)`;
  }

  clone(start) {
    const clone = new Car(start, this.brain.clone());
    clone.color = this.color;
    return clone;
  }

  collisionPoints() {
    const cos = Math.cos(this.angle);
    const sin = Math.sin(this.angle);
    const halfW = this.width / 2;
    const halfH = this.height / 2;
    return [
      { x: this.position.x + cos * halfW - sin * halfH, y: this.position.y + sin * halfW + cos * halfH },
      { x: this.position.x - cos * halfW - sin * halfH, y: this.position.y - sin * halfW + cos * halfH },
      { x: this.position.x - cos * halfW + sin * halfH, y: this.position.y - sin * halfW - cos * halfH },
      { x: this.position.x + cos * halfW + sin * halfH, y: this.position.y + sin * halfW - cos * halfH },
    ];
  }

  sense(track) {
    this.sensors = SENSOR_ANGLES.map((relativeAngle) => {
      const angle = this.angle + relativeAngle;
      const result = track.raycast(this.position, angle, MAX_SENSOR_DISTANCE);
      return {
        angle,
        distance: result.distance,
        point: result.point,
      };
    });

    const normalizedDistances = this.sensors.map((sensor) => Math.min(1, sensor.distance / MAX_SENSOR_DISTANCE));
    const normalizedSpeed = Math.max(0, Math.min(1, this.speed / 4));
    return [...normalizedDistances, normalizedSpeed];
  }

  update(track, deltaTime) {
    if (!this.alive) return;
    this.prevPosition = { x: this.position.x, y: this.position.y };
    const inputs = this.sense(track);
    const outputs = this.brain.predict(inputs);

    const accelerate = outputs[0] > 0.15;
    const brake = outputs[1] > 0.15;
    const steerLeft = outputs[2] > 0.2;
    const steerRight = outputs[3] > 0.2;

    const acceleration = accelerate ? 0.15 : 0;
    const friction = 0.06;
    if (brake) {
      this.speed -= 0.2 * deltaTime;
    } else {
      this.speed += acceleration * deltaTime;
    }
    this.speed -= friction * deltaTime;
    this.speed = Math.max(-2, Math.min(4, this.speed));

    if (steerLeft) {
      this.angle -= 0.03 * deltaTime * (1 + Math.abs(this.speed) * 0.3);
    }
    if (steerRight) {
      this.angle += 0.03 * deltaTime * (1 + Math.abs(this.speed) * 0.3);
    }

    this.position.x += Math.cos(this.angle) * this.speed * deltaTime * 0.8;
    this.position.y += Math.sin(this.angle) * this.speed * deltaTime * 0.8;

    this.localProgress = this.sensorAdvance(track);
    this.fitness = this.checkpointIndex * 1000 + this.localProgress;
  }

  sensorAdvance(track) {
    const nextCheckpoint = track.checkpoints[this.checkpointIndex % track.checkpoints.length];
    if (!nextCheckpoint) return 0;
    const dx = nextCheckpoint.a.x - this.position.x;
    const dy = nextCheckpoint.a.y - this.position.y;
    return Math.max(0, 1 - Math.hypot(dx, dy) / 500) * 250;
  }

  draw(ctx, isHighlight = false) {
    ctx.save();
    ctx.translate(this.position.x, this.position.y);
    ctx.rotate(this.angle);

    ctx.fillStyle = isHighlight ? '#ffea70' : this.color;
    ctx.strokeStyle = isHighlight ? '#fff' : '#07203f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const radius = 4;
    ctx.moveTo(-this.width / 2 + radius, -this.height / 2);
    ctx.lineTo(this.width / 2 - radius, -this.height / 2);
    ctx.quadraticCurveTo(this.width / 2, -this.height / 2, this.width / 2, -this.height / 2 + radius);
    ctx.lineTo(this.width / 2, this.height / 2 - radius);
    ctx.quadraticCurveTo(this.width / 2, this.height / 2, this.width / 2 - radius, this.height / 2);
    ctx.lineTo(-this.width / 2 + radius, this.height / 2);
    ctx.quadraticCurveTo(-this.width / 2, this.height / 2, -this.width / 2, this.height / 2 - radius);
    ctx.lineTo(-this.width / 2, -this.height / 2 + radius);
    ctx.quadraticCurveTo(-this.width / 2, -this.height / 2, -this.width / 2 + radius, -this.height / 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore();

    ctx.strokeStyle = 'rgba(180, 220, 255, 0.6)';
    ctx.lineWidth = 1;
    for (const sensor of this.sensors) {
      ctx.beginPath();
      ctx.moveTo(this.position.x, this.position.y);
      ctx.lineTo(sensor.point.x, sensor.point.y);
      ctx.stroke();
    }
  }
}
