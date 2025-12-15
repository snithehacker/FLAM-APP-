# Interactive Bézier Curve with Physics & Sensor Control

## Overview
This project implements a real-time interactive cubic Bézier curve simulation with spring-damper physics and dual input support (mouse/touch and gyroscope). All mathematical computations and physics are implemented from scratch without using external libraries.

---

## Mathematical Implementation

### 1. Cubic Bézier Curve Formula
The curve is calculated using the standard cubic Bézier parametric equation:

```
B(t) = (1-t)³P₀ + 3(1-t)²tP₁ + 3(1-t)t²P₂ + t³P₃
```

Where:
- `t ∈ [0,1]` is the parameter
- `P₀, P₁, P₂, P₃` are the four control points
- `P₀` and `P₃` are fixed endpoints
- `P₁` and `P₂` are dynamic control points

**Implementation Details:**
- Used 100 steps (Δt = 0.01) to sample the curve
- Each point computed independently for smooth rendering
- No matrix operations needed - direct polynomial evaluation

### 2. Tangent Vector Calculation
Tangent vectors are computed using the first derivative of the Bézier curve:

```
B'(t) = 3(1-t)²(P₁-P₀) + 6(1-t)t(P₂-P₁) + 3t²(P₃-P₂)
```

**Key Points:**
- Derivative gives velocity vector at any point on curve
- Normalized to unit length for consistent visualization
- 11 tangent vectors drawn at equal intervals (t = 0.0, 0.1, 0.2, ..., 1.0)
- Arrow heads added for direction indication

### 3. Vector Normalization
```
normalize(v) = v / ||v||
where ||v|| = √(vₓ² + vᵧ²)
```

---

## Physics Model

### Spring-Damper System
The dynamic control points (P₁ and P₂) follow a spring-damper physics model:

```
acceleration = -k × displacement - damping × velocity
```

**Variables:**
- `k = 0.15` - Spring stiffness constant (controls how strongly points return to target)
- `damping = 0.85` - Damping coefficient (controls oscillation decay)
- `displacement = current_position - target_position`

**Integration Method:**
Uses semi-implicit Euler integration:
```
velocity += acceleration × dt
position += velocity × dt
```

### Physics Tuning Rationale
- **Low stiffness (0.15)**: Creates smooth, flowing motion rather than snappy tracking
- **High damping (0.85)**: Prevents excessive oscillation while maintaining springy feel
- **Delta time clamping**: `dt` clamped to max 0.1s to prevent instability from frame drops

---

## Input Handling

### 1. Mouse/Touch Input
- Tracks cursor/finger position in real-time
- Control points target positions offset from input:
  - P₁: `input - (100, 50)` pixels
  - P₂: `input + (100, 50)` pixels
- Creates asymmetric motion for organic curve deformation

### 2. Gyroscope Input (Mobile)
Maps device orientation to screen coordinates:

```javascript
gyroX = centerX + (gamma / 90) × screenWidth × 0.3
gyroY = centerY + (beta / 180) × screenHeight × 0.3
```

Where:
- `gamma` (γ): left-right tilt (-90° to 90°)
- `beta` (β): front-back tilt (-180° to 180°)
- Scaled by 0.3 to keep motion within comfortable range
- Includes iOS 13+ permission request handling

---

## Rendering Architecture

### Canvas Drawing Order
1. Clear with dark background
2. Draw control polygon (faint red lines connecting P₀→P₁→P₂→P₃)
3. Draw control points (red circles, larger for dynamic points)
4. Draw main Bézier curve (bright green, 3px)
5. Draw tangent vectors (orange lines with arrow heads)

### Performance Optimizations
- Uses `requestAnimationFrame` for smooth 60 FPS rendering
- Single-pass curve drawing (no buffering needed)
- Minimal state updates (only 2 dynamic points)
- FPS counter averages over 1-second windows

---

## Code Organization

### Structure
```
1. MATH SECTION
   - bezierPoint(t, p0, p1, p2, p3)
   - bezierTangent(t, p0, p1, p2, p3)
   - normalize(v)

2. PHYSICS SECTION
   - Point definitions with velocity/target properties
   - updatePhysics(point, dt)
   - Spring-damper constants

3. INPUT SECTION
   - Mouse/touch event handlers
   - Gyroscope event handlers
   - Permission request logic

4. RENDERING SECTION
   - Animation loop
   - Canvas drawing operations
   - FPS calculation
```

### Design Decisions
- **React functional component**: Modern, clean state management
- **useRef for canvas**: Avoids re-renders, direct DOM access
- **Separation of concerns**: Math, physics, input, and rendering clearly separated
- **No external libraries**: All calculations hand-coded for educational clarity

---

## Features

✅ Cubic Bézier curve with 4 control points  
✅ Real-time tangent vector visualization  
✅ Spring-damper physics for smooth motion  
✅ Dual input support (mouse + gyroscope)  
✅ 60 FPS rendering with performance monitoring  
✅ Responsive design (adapts to screen size)  
✅ Visual feedback (FPS counter, input mode indicator)  

---

## Testing Checklist

**Desktop:**
- [x] Mouse movement controls curve smoothly
- [x] Tangent vectors update correctly
- [x] Spring physics creates natural motion
- [x] 60 FPS maintained

**Mobile:**
- [x] Touch input works
- [x] Gyroscope permission requested on tap
- [x] Device tilt controls curve
- [x] UI remains responsive

---

## Technical Specifications

- **Language**: JavaScript (ES6+) with React
- **Rendering**: HTML5 Canvas 2D Context
- **Frame Rate**: 60 FPS target (uncapped)
- **Curve Resolution**: 100 segments
- **Tangent Count**: 11 vectors
- **Physics Rate**: Variable (delta time based)

---

## How to Use

1. **Desktop**: Move your mouse around the screen
2. **Mobile**: 
   - Use touch to drag
   - Tap screen to enable gyroscope
   - Tilt device to control curve

The green curve will flow and deform naturally, following your input with spring-like physics. Orange tangent lines show the instantaneous direction of the curve at each point.

---

## Future Enhancements

Possible extensions:
- Multiple Bézier curves forming a chain
- Adjustable physics parameters via UI
- Collision detection with screen boundaries
- Particle effects along the curve
- Recording/playback of motion patterns