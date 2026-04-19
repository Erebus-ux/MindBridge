import React, { useEffect, useRef } from 'react';

/**
 * NeuralNoise component - A WebGL-based dynamic background effect.
 * Optimized for React lifecycle management to prevent memory leaks and crashes.
 */
export function NeuralNoise({ color = [0.23, 0.51, 0.96], opacity = 0.5, speed = 0.0005 }) {
  const canvasRef = useRef(null);
  const glRef = useRef(null);
  const programRef = useRef(null);
  const uniformsRef = useRef({});
  const rafIdRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0, tX: 0, tY: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Initialize WebGL
    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!gl) {
      console.error('WebGL not supported');
      return;
    }
    glRef.current = gl;

    // Shader sources
    const vsSource = `
      precision mediump float;
      varying vec2 vUv;
      attribute vec2 a_position;
      void main() {
        vUv = 0.5 * (a_position + 1.0);
        gl_Position = vec4(a_position, 0.0, 1.0);
      }
    `;
    const fsSource = `
      precision mediump float;
      varying vec2 vUv;
      uniform float u_time;
      uniform float u_ratio;
      uniform vec2 u_pointer_position;
      uniform vec3 u_color;
      uniform float u_speed;
      vec2 rotate(vec2 uv, float th) {
        return mat2(cos(th), sin(th), -sin(th), cos(th)) * uv;
      }
      float neuro_shape(vec2 uv, float t, float p) {
        vec2 sine_acc = vec2(0.0);
        vec2 res = vec2(0.0);
        float scale = 8.0;
        for (int j = 0; j < 15; j++) {
          uv = rotate(uv, 1.0);
          sine_acc = rotate(sine_acc, 1.0);
          vec2 layer = uv * scale + float(j) + sine_acc - t;
          sine_acc += sin(layer) + 2.4 * p;
          res += (0.5 + 0.5 * cos(layer)) / scale;
          scale *= 1.2;
        }
        return res.x + res.y;
      }
      void main() {
        vec2 uv = 0.5 * vUv;
        uv.x *= u_ratio;
        vec2 pointer = vUv - u_pointer_position;
        pointer.x *= u_ratio;
        float p = clamp(length(pointer), 0.0, 1.0);
        p = 0.5 * pow(1.0 - p, 2.0);
        float t = u_speed * u_time;
        vec3 col = vec3(0.0);
        float noise = neuro_shape(uv, t, p);
        noise = 1.2 * pow(noise, 3.0);
        noise += pow(noise, 10.0);
        noise = max(0.0, noise - 0.5);
        noise *= (1.0 - length(vUv - 0.5));
        col = u_color * noise;
        gl_FragColor = vec4(col, noise);
      }
    `;

    // Create program
    const vs = gl.createShader(gl.VERTEX_SHADER);
    gl.shaderSource(vs, vsSource);
    gl.compileShader(vs);
    const fs = gl.createShader(gl.FRAGMENT_SHADER);
    gl.shaderSource(fs, fsSource);
    gl.compileShader(fs);

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    programRef.current = program;

    // Get uniforms
    const names = ['u_time', 'u_ratio', 'u_pointer_position', 'u_color', 'u_speed'];
    const uniforms = {};
    names.forEach(name => {
      uniforms[name] = gl.getUniformLocation(program, name);
    });
    uniformsRef.current = uniforms;

    // Buffer
    const vertices = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

    const pos = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

    // Initial state
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const updatePointer = (e) => {
      pointerRef.current.tX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
      pointerRef.current.tY = e.clientY || (e.touches && e.touches[0].clientY) || 0;
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', updatePointer);
    resize();

    // Render loop
    const render = (time) => {
      const gl = glRef.current;
      const program = programRef.current;
      const uniforms = uniformsRef.current;
      const p = pointerRef.current;

      if (!gl || !program) return;

      gl.useProgram(program);
      
      // Update pointer smoothing
      p.x += (p.tX - p.x) * 0.1;
      p.y += (p.tY - p.y) * 0.1;

      gl.uniform1f(uniforms.u_time, time);
      gl.uniform1f(uniforms.u_ratio, canvas.width / canvas.height);
      gl.uniform2f(uniforms.u_pointer_position, p.x / window.innerWidth, 1 - p.y / window.innerHeight);
      gl.uniform3f(uniforms.u_color, color[0], color[1], color[2]);
      gl.uniform1f(uniforms.u_speed, speed);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      rafIdRef.current = requestAnimationFrame(render);
    };

    rafIdRef.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', updatePointer);
      cancelAnimationFrame(rafIdRef.current);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buffer);
    };
  }, [color, speed]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        opacity,
        zIndex: 0
      }}
    />
  );
}
