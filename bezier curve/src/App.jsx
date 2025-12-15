import React, { useEffect, useRef, useState } from 'react';

const BezierPhysics = () => {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const [fps, setFps] = useState(60);
  const [gyroSupported, setGyroSupported] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Set canvas size
    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // ============ MATH SECTION ============
    // Cubic Bézier curve calculation
    const bezierPoint = (t, p0, p1, p2, p3) => {
      const mt = 1 - t;
      const mt2 = mt * mt;
      const mt3 = mt2 * mt;
      const t2 = t * t;
      const t3 = t2 * t;
      
      return {
        x: mt3 * p0.x + 3 * mt2 * t * p1.x + 3 * mt * t2 * p2.x + t3 * p3.x,
        y: mt3 * p0.y + 3 * mt2 * t * p1.y + 3 * mt * t2 * p2.y + t3 * p3.y
      };
    };

    // Bézier tangent (derivative) calculation
    const bezierTangent = (t, p0, p1, p2, p3) => {
      const mt = 1 - t;
      const mt2 = mt * mt;
      const t2 = t * t;
      
      return {
        x: 3 * mt2 * (p1.x - p0.x) + 6 * mt * t * (p2.x - p1.x) + 3 * t2 * (p3.x - p2.x),
        y: 3 * mt2 * (p1.y - p0.y) + 6 * mt * t * (p2.y - p1.y) + 3 * t2 * (p3.y - p2.y)
      };
    };

    // Normalize vector
    const normalize = (v) => {
      const len = Math.sqrt(v.x * v.x + v.y * v.y);
      return len > 0 ? { x: v.x / len, y: v.y / len } : { x: 0, y: 0 };
    };

    // ============ PHYSICS SECTION ============
    
    // Control points with physics properties
    const points = {
      p0: { x: canvas.width * 0.2, y: canvas.height * 0.5, fixed: true },
      p1: { 
        x: canvas.width * 0.4, 
        y: canvas.height * 0.3,
        vx: 0, vy: 0,
        tx: canvas.width * 0.4, 
        ty: canvas.height * 0.3,
        fixed: false
      },
      p2: { 
        x: canvas.width * 0.6, 
        y: canvas.height * 0.7,
        vx: 0, vy: 0,
        tx: canvas.width * 0.6, 
        ty: canvas.height * 0.7,
        fixed: false
      },
      p3: { x: canvas.width * 0.8, y: canvas.height * 0.5, fixed: true }
    };

    // Spring-damping physics constants
    const k = 0.15;        // Spring stiffness
    const damping = 0.85;  // Damping factor

    // Update physics for dynamic points
    const updatePhysics = (point, dt) => {
      if (point.fixed) return;
      
      // Spring force: F = -k * displacement
      const dx = point.x - point.tx;
      const dy = point.y - point.ty;
      
      // Acceleration = -k * displacement - damping * velocity
      const ax = -k * dx - damping * point.vx;
      const ay = -k * dy - damping * point.vy;
      
      // Velocity integration
      point.vx += ax * dt;
      point.vy += ay * dt;
      
      // Position integration
      point.x += point.vx * dt;
      point.y += point.vy * dt;
    };

    // ============ INPUT SECTION ============
    
    let mouseX = canvas.width * 0.5;
    let mouseY = canvas.height * 0.5;
    let gyroX = 0;
    let gyroY = 0;
    let useGyro = false;

    // Mouse input handler
    const handleMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };

    // Touch input handler
    const handleTouchMove = (e) => {
      e.preventDefault();
      if (e.touches.length > 0) {
        mouseX = e.touches[0].clientX;
        mouseY = e.touches[0].clientY;
      }
    };

    // Gyroscope input handler
    const handleOrientation = (e) => {
      if (e.beta !== null && e.gamma !== null) {
        useGyro = true;
        setGyroSupported(true);
        // Map gyroscope values to screen coordinates
        // beta: front-to-back tilt (-180 to 180)
        // gamma: left-to-right tilt (-90 to 90)
        gyroX = canvas.width * 0.5 + (e.gamma / 90) * canvas.width * 0.3;
        gyroY = canvas.height * 0.5 + (e.beta / 180) * canvas.height * 0.3;
        
        // Clamp values
        gyroX = Math.max(0, Math.min(canvas.width, gyroX));
        gyroY = Math.max(0, Math.min(canvas.height, gyroY));
      }
    };

    // Request gyroscope permission (iOS 13+)
    const requestGyro = async () => {
      if (typeof DeviceOrientationEvent !== 'undefined' && 
          typeof DeviceOrientationEvent.requestPermission === 'function') {
        try {
          const permission = await DeviceOrientationEvent.requestPermission();
          if (permission === 'granted') {
            window.addEventListener('deviceorientation', handleOrientation);
          }
        } catch (err) {
          console.log('Gyroscope permission denied');
        }
      } else if (window.DeviceOrientationEvent) {
        window.addEventListener('deviceorientation', handleOrientation);
      }
    };

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
    canvas.addEventListener('click', requestGyro);

    // ============ RENDERING SECTION ============
    
    let lastTime = performance.now();
    let frameCount = 0;
    let fpsTime = 0;

    const render = (currentTime) => {
      const dt = Math.min((currentTime - lastTime) / 1000, 0.1);
      lastTime = currentTime;

      // FPS calculation
      frameCount++;
      fpsTime += dt;
      if (fpsTime >= 1) {
        setFps(Math.round(frameCount / fpsTime));
        frameCount = 0;
        fpsTime = 0;
      }

      // Update target positions based on input
      const inputX = useGyro ? gyroX : mouseX;
      const inputY = useGyro ? gyroY : mouseY;
      
      points.p1.tx = inputX - 100;
      points.p1.ty = inputY - 50;
      points.p2.tx = inputX + 100;
      points.p2.ty = inputY + 50;

      // Update physics
      updatePhysics(points.p1, dt);
      updatePhysics(points.p2, dt);

      // Clear canvas
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw control points
      ctx.fillStyle = '#ff4444';
      ctx.strokeStyle = '#ff4444';
      ctx.lineWidth = 2;
      
      [points.p0, points.p1, points.p2, points.p3].forEach((p, i) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.fixed ? 6 : 8, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw control polygon
        if (i < 3) {
          ctx.beginPath();
          const next = [points.p1, points.p2, points.p3][i];
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(next.x, next.y);
          ctx.strokeStyle = '#ff444433';
          ctx.stroke();
        }
      });

      // Draw Bézier curve
      ctx.strokeStyle = '#00ff88';
      ctx.lineWidth = 3;
      ctx.beginPath();
      
      const steps = 100;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const pt = bezierPoint(t, points.p0, points.p1, points.p2, points.p3);
        
        if (i === 0) {
          ctx.moveTo(pt.x, pt.y);
        } else {
          ctx.lineTo(pt.x, pt.y);
        }
      }
      ctx.stroke();

      // Draw tangent vectors
      ctx.strokeStyle = '#ffaa00';
      ctx.lineWidth = 2;
      
      const tangentCount = 10;
      for (let i = 0; i <= tangentCount; i++) {
        const t = i / tangentCount;
        const pt = bezierPoint(t, points.p0, points.p1, points.p2, points.p3);
        const tangent = bezierTangent(t, points.p0, points.p1, points.p2, points.p3);
        const norm = normalize(tangent);
        
        const len = 30;
        ctx.beginPath();
        ctx.moveTo(pt.x - norm.x * len, pt.y - norm.y * len);
        ctx.lineTo(pt.x + norm.x * len, pt.y + norm.y * len);
        ctx.stroke();
        
        // Draw arrow head
        ctx.beginPath();
        const angle = Math.atan2(norm.y, norm.x);
        ctx.moveTo(pt.x + norm.x * len, pt.y + norm.y * len);
        ctx.lineTo(
          pt.x + norm.x * len - 8 * Math.cos(angle - Math.PI / 6),
          pt.y + norm.y * len - 8 * Math.sin(angle - Math.PI / 6)
        );
        ctx.moveTo(pt.x + norm.x * len, pt.y + norm.y * len);
        ctx.lineTo(
          pt.x + norm.x * len - 8 * Math.cos(angle + Math.PI / 6),
          pt.y + norm.y * len - 8 * Math.sin(angle + Math.PI / 6)
        );
        ctx.stroke();
      }

      animationRef.current = requestAnimationFrame(render);
    };

    animationRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('touchmove', handleTouchMove);
      canvas.removeEventListener('click', requestGyro);
      window.removeEventListener('deviceorientation', handleOrientation);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return (
    <div style={{ width: '100vw', height: '100vh', margin: 0, padding: 0, overflow: 'hidden', background: '#0a0a0a' }}>
      <canvas ref={canvasRef} style={{ display: 'block' }} />
      <div style={{
        position: 'absolute',
        top: 20,
        left: 20,
        color: '#00ff88',
        fontFamily: 'monospace',
        fontSize: '14px',
        background: 'rgba(0,0,0,0.7)',
        padding: '10px',
        borderRadius: '5px'
      }}>
        <div>FPS: {fps}</div>
        <div>Input: {gyroSupported ? 'Gyroscope' : 'Mouse/Touch'}</div>
        <div style={{ marginTop: '10px', fontSize: '12px', color: '#ffaa00' }}>
          {gyroSupported ? 'Tilt device to control' : 'Move mouse to control'}
        </div>
        {!gyroSupported && (
          <div style={{ marginTop: '5px', fontSize: '11px', color: '#ff4444' }}>
            (Click on mobile to enable gyro)
          </div>
        )}
      </div>
      <div style={{
        position: 'absolute',
        bottom: 20,
        left: 20,
        color: '#888',
        fontFamily: 'monospace',
        fontSize: '11px',
        background: 'rgba(0,0,0,0.7)',
        padding: '8px',
        borderRadius: '5px',
        maxWidth: '300px'
      }}>
        <div style={{ color: '#ff4444' }}>● Control Points</div>
        <div style={{ color: '#00ff88' }}>━ Bézier Curve</div>
        <div style={{ color: '#ffaa00' }}>→ Tangent Vectors</div>
      </div>
    </div>
  );
};

export default BezierPhysics;