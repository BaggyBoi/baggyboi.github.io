import { useEffect, useRef } from "react";

interface FluidTarget {
  texture: WebGLTexture;
  framebuffer: WebGLFramebuffer;
  width: number;
  height: number;
}

interface FluidPair {
  targets: [FluidTarget, FluidTarget];
  index: number;
}

interface FluidTargets {
  velocity: FluidPair;
  dye: FluidPair;
  pressure: FluidPair;
  divergence: FluidTarget;
  curl: FluidTarget;
}

type ProgramName =
  | "advection"
  | "splat"
  | "divergence"
  | "curl"
  | "vorticity"
  | "pressure"
  | "gradient"
  | "display";

const vertexShaderSource = `#version 300 es
precision highp float;
out vec2 vUv;

void main() {
  vec2 position = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  vUv = position;
  gl_Position = vec4(position * 2.0 - 1.0, 0.0, 1.0);
}`;

const fragmentShaders: Record<ProgramName, string> = {
  advection: `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform float uDt;
uniform float uDissipation;

void main() {
  vec2 previous = vUv - uDt * texture(uVelocity, vUv).xy;
  outColor = texture(uSource, previous) * uDissipation;
}`,
  splat: `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uTarget;
uniform vec2 uPoint;
uniform vec4 uColor;
uniform float uRadius;
uniform float uAspect;

void main() {
  vec2 offset = vUv - uPoint;
  offset.x *= uAspect;
  float influence = exp(-dot(offset, offset) / uRadius);
  outColor = texture(uTarget, vUv) + uColor * influence;
}`,
  divergence: `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uVelocity;
uniform vec2 uTexel;

void main() {
  float left = texture(uVelocity, vUv - vec2(uTexel.x, 0.0)).x;
  float right = texture(uVelocity, vUv + vec2(uTexel.x, 0.0)).x;
  float bottom = texture(uVelocity, vUv - vec2(0.0, uTexel.y)).y;
  float top = texture(uVelocity, vUv + vec2(0.0, uTexel.y)).y;
  outColor = vec4(0.5 * (right - left + top - bottom), 0.0, 0.0, 1.0);
}`,
  curl: `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uVelocity;
uniform vec2 uTexel;

void main() {
  float left = texture(uVelocity, vUv - vec2(uTexel.x, 0.0)).y;
  float right = texture(uVelocity, vUv + vec2(uTexel.x, 0.0)).y;
  float bottom = texture(uVelocity, vUv - vec2(0.0, uTexel.y)).x;
  float top = texture(uVelocity, vUv + vec2(0.0, uTexel.y)).x;
  outColor = vec4(right - left - top + bottom, 0.0, 0.0, 1.0);
}`,
  vorticity: `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform vec2 uTexel;
uniform float uDt;
uniform float uStrength;

void main() {
  float left = abs(texture(uCurl, vUv - vec2(uTexel.x, 0.0)).x);
  float right = abs(texture(uCurl, vUv + vec2(uTexel.x, 0.0)).x);
  float bottom = abs(texture(uCurl, vUv - vec2(0.0, uTexel.y)).x);
  float top = abs(texture(uCurl, vUv + vec2(0.0, uTexel.y)).x);
  float center = texture(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(top - bottom, right - left);
  force /= length(force) + 0.0001;
  force *= uStrength * center * uDt;
  vec2 velocity = texture(uVelocity, vUv).xy + vec2(force.y, -force.x);
  outColor = vec4(velocity, 0.0, 1.0);
}`,
  pressure: `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
uniform vec2 uTexel;

void main() {
  float left = texture(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
  float right = texture(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
  float bottom = texture(uPressure, vUv - vec2(0.0, uTexel.y)).x;
  float top = texture(uPressure, vUv + vec2(0.0, uTexel.y)).x;
  float divergence = texture(uDivergence, vUv).x;
  outColor = vec4((left + right + bottom + top - divergence) * 0.25, 0.0, 0.0, 1.0);
}`,
  gradient: `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uVelocity;
uniform sampler2D uPressure;
uniform vec2 uTexel;

void main() {
  float left = texture(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
  float right = texture(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
  float bottom = texture(uPressure, vUv - vec2(0.0, uTexel.y)).x;
  float top = texture(uPressure, vUv + vec2(0.0, uTexel.y)).x;
  vec2 velocity = texture(uVelocity, vUv).xy - 0.5 * vec2(right - left, top - bottom);
  outColor = vec4(velocity, 0.0, 1.0);
}`,
  display: `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 outColor;
uniform sampler2D uDye;

void main() {
  vec3 pigment = clamp(texture(uDye, vUv).rgb, 0.0, 1.0);
  float strength = max(max(pigment.r, pigment.g), pigment.b);
  float alpha = min(sqrt(strength) * 0.85, 0.82);
  outColor = vec4(pigment, alpha);
}`,
};

const palette = [
  [0.95, 0.12, 0.34],
  [0.1, 0.72, 0.88],
  [0.98, 0.62, 0.08],
  [0.48, 0.2, 0.9],
  [0.16, 0.78, 0.36],
  [1, 0.28, 0.62],
] as const;

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string,
) {
  const shader = gl.createShader(type);
  if (!shader) throw new Error("Unable to allocate a fluid shader.");

  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader) ?? "Unknown shader compile error.";
    gl.deleteShader(shader);
    throw new Error(message);
  }
  return shader;
}

function createProgram(
  gl: WebGL2RenderingContext,
  vertexShader: WebGLShader,
  fragmentSource: string,
) {
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(fragmentShader);
    throw new Error("Unable to allocate a fluid shader program.");
  }

  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  gl.deleteShader(fragmentShader);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program) ?? "Unknown shader link error.";
    gl.deleteProgram(program);
    throw new Error(message);
  }
  return program;
}

export default function FluidBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvasElement = canvasRef.current;
    if (!canvasElement) return;
    const canvas: HTMLCanvasElement = canvasElement;

    const context = canvas.getContext("webgl2", {
      alpha: true,
      antialias: false,
      premultipliedAlpha: false,
      powerPreference: "low-power",
    });
    if (!context) {
      console.error("The child theme fluid background requires WebGL2.");
      return;
    }

    if (!context.getExtension("EXT_color_buffer_float")) {
      console.error(
        "The child theme fluid background requires EXT_color_buffer_float.",
      );
      return;
    }

    const gl: WebGL2RenderingContext = context;
    const linearFloatFiltering = Boolean(
      gl.getExtension("OES_texture_float_linear"),
    );
    const liveTargets = new Set<FluidTarget>();
    const programs = new Map<ProgramName, WebGLProgram>();
    const pointer = {
      x: 0.5,
      y: 0.5,
      lastX: null as number | null,
      lastY: null as number | null,
      deltaX: 0,
      deltaY: 0,
      pending: false,
    };
    let targets: FluidTargets | null = null;
    let vao: WebGLVertexArrayObject | null = null;
    let animationFrame = 0;
    let previousFrame = 0;
    let colorIndex = 0;
    let disposed = false;

    const deleteTarget = (target: FluidTarget) => {
      gl.deleteFramebuffer(target.framebuffer);
      gl.deleteTexture(target.texture);
      liveTargets.delete(target);
    };

    const dispose = () => {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      gl.canvas.removeEventListener("webglcontextlost", handleContextLost);
      for (const target of liveTargets) {
        gl.deleteFramebuffer(target.framebuffer);
        gl.deleteTexture(target.texture);
      }
      liveTargets.clear();
      for (const program of programs.values()) gl.deleteProgram(program);
      programs.clear();
      if (vao) gl.deleteVertexArray(vao);
    };

    function handleContextLost(event: Event) {
      event.preventDefault();
      console.error("The child theme fluid background lost its WebGL context.");
      dispose();
    }

    function handlePointerMove(event: PointerEvent) {
      const bounds = canvas.getBoundingClientRect();
      const x = Math.max(
        0,
        Math.min(
          1,
          (event.clientX - bounds.left) / Math.max(bounds.width, 1),
        ),
      );
      const y =
        1 -
        Math.max(
          0,
          Math.min(
            1,
            (event.clientY - bounds.top) / Math.max(bounds.height, 1),
          ),
        );
      if (pointer.lastX !== null && pointer.lastY !== null) {
        pointer.deltaX += x - pointer.lastX;
        pointer.deltaY += y - pointer.lastY;
      }
      pointer.x = x;
      pointer.y = y;
      pointer.lastX = x;
      pointer.lastY = y;
      pointer.pending = true;
    }

    function handlePointerDown(event: PointerEvent) {
      colorIndex = (colorIndex + 1) % palette.length;
      handlePointerMove(event);
    }

    function createTarget(width: number, height: number): FluidTarget {
      const texture = gl.createTexture();
      const framebuffer = gl.createFramebuffer();
      if (!texture || !framebuffer) {
        if (texture) gl.deleteTexture(texture);
        if (framebuffer) gl.deleteFramebuffer(framebuffer);
        throw new Error("Unable to allocate a fluid simulation target.");
      }

      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(
        gl.TEXTURE_2D,
        gl.TEXTURE_MIN_FILTER,
        linearFloatFiltering ? gl.LINEAR : gl.NEAREST,
      );
      gl.texParameteri(
        gl.TEXTURE_2D,
        gl.TEXTURE_MAG_FILTER,
        linearFloatFiltering ? gl.LINEAR : gl.NEAREST,
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA16F,
        width,
        height,
        0,
        gl.RGBA,
        gl.HALF_FLOAT,
        null,
      );
      gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        texture,
        0,
      );
      gl.drawBuffers([gl.COLOR_ATTACHMENT0]);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
        gl.deleteFramebuffer(framebuffer);
        gl.deleteTexture(texture);
        throw new Error("Unable to create a complete fluid simulation target.");
      }

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      const target = { texture, framebuffer, width, height };
      liveTargets.add(target);
      return target;
    }

    function createTargets(width: number, height: number): FluidTargets {
      return {
        velocity: {
          targets: [createTarget(width, height), createTarget(width, height)],
          index: 0,
        },
        dye: {
          targets: [createTarget(width, height), createTarget(width, height)],
          index: 0,
        },
        pressure: {
          targets: [createTarget(width, height), createTarget(width, height)],
          index: 0,
        },
        divergence: createTarget(width, height),
        curl: createTarget(width, height),
      };
    }

    function deleteTargets(fluidTargets: FluidTargets) {
      for (const pair of [
        fluidTargets.velocity,
        fluidTargets.dye,
        fluidTargets.pressure,
      ]) {
        pair.targets.forEach(deleteTarget);
      }
      deleteTarget(fluidTargets.divergence);
      deleteTarget(fluidTargets.curl);
    }

    const getProgram = (name: ProgramName) => {
      const program = programs.get(name);
      if (!program) throw new Error(`Missing fluid shader program: ${name}`);
      return program;
    };

    const bindTexture = (
      program: WebGLProgram,
      uniformName: string,
      target: FluidTarget,
      unit: number,
    ) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, target.texture);
      gl.uniform1i(gl.getUniformLocation(program, uniformName), unit);
    };

    const set2f = (
      program: WebGLProgram,
      uniformName: string,
      x: number,
      y: number,
    ) => {
      gl.uniform2f(gl.getUniformLocation(program, uniformName), x, y);
    };

    const draw = (
      program: WebGLProgram,
      target: FluidTarget | null,
      uniforms: () => void,
    ) => {
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target?.framebuffer ?? null);
      gl.viewport(
        0,
        0,
        target?.width ?? canvas.width,
        target?.height ?? canvas.height,
      );
      uniforms();
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const splat = (
      pair: FluidPair,
      point: [number, number],
      color: [number, number, number, number],
      radius: number,
      aspect: number,
    ) => {
      const read = pair.targets[pair.index];
      const write = pair.targets[1 - pair.index];
      const program = getProgram("splat");
      draw(program, write, () => {
        bindTexture(program, "uTarget", read, 0);
        set2f(program, "uPoint", point[0], point[1]);
        gl.uniform4f(gl.getUniformLocation(program, "uColor"), ...color);
        gl.uniform1f(gl.getUniformLocation(program, "uRadius"), radius);
        gl.uniform1f(gl.getUniformLocation(program, "uAspect"), aspect);
      });
      pair.index = 1 - pair.index;
    };

    const advect = (pair: FluidPair, velocity: FluidTarget, dt: number) => {
      const read = pair.targets[pair.index];
      const write = pair.targets[1 - pair.index];
      const program = getProgram("advection");
      draw(program, write, () => {
        bindTexture(program, "uVelocity", velocity, 0);
        bindTexture(program, "uSource", read, 1);
        gl.uniform1f(gl.getUniformLocation(program, "uDt"), dt);
        gl.uniform1f(
          gl.getUniformLocation(program, "uDissipation"),
          pair === targets?.velocity ? 0.99 : 0.992,
        );
      });
      pair.index = 1 - pair.index;
    };

    function resize() {
      const bounds = canvas.getBoundingClientRect();
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.max(1, Math.round(bounds.width * pixelRatio));
      const height = Math.max(1, Math.round(bounds.height * pixelRatio));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      const simulationScale = Math.min(
        0.5,
        384 / width,
        384 / height,
      );
      const simulationWidth = Math.max(96, Math.round(width * simulationScale));
      const simulationHeight = Math.max(96, Math.round(height * simulationScale));
      if (
        targets?.velocity.targets[0].width === simulationWidth &&
        targets.velocity.targets[0].height === simulationHeight
      ) {
        return;
      }

      const previousTargets = targets;
      targets = createTargets(simulationWidth, simulationHeight);
      if (previousTargets) deleteTargets(previousTargets);
    }

    function renderFrame(time: number) {
      if (disposed) return;
      animationFrame = requestAnimationFrame(renderFrame);

      const fluidTargets = targets;
      if (!fluidTargets) return;

      const dt = previousFrame
        ? Math.min((time - previousFrame) / 1000, 0.033)
        : 0.016;
      previousFrame = time;
      const width = fluidTargets.velocity.targets[0].width;
      const height = fluidTargets.velocity.targets[0].height;
      const aspect = width / height;
      const texelX = 1 / width;
      const texelY = 1 / height;

      if (pointer.pending) {
        const color = palette[colorIndex];
        const velocityX = Math.max(-1.5, Math.min(1.5, pointer.deltaX * 18));
        const velocityY = Math.max(-1.5, Math.min(1.5, pointer.deltaY * 18));
        splat(
          fluidTargets.velocity,
          [pointer.x, pointer.y],
          [velocityX, velocityY, 0, 0],
          0.0015,
          aspect,
        );
        splat(
          fluidTargets.dye,
          [pointer.x, pointer.y],
          [color[0], color[1], color[2], 0.8],
          0.004,
          aspect,
        );
        pointer.deltaX = 0;
        pointer.deltaY = 0;
        pointer.pending = false;
      }

      const velocity = fluidTargets.velocity.targets[fluidTargets.velocity.index];
      advect(fluidTargets.velocity, velocity, dt);
      const advectedVelocity =
        fluidTargets.velocity.targets[fluidTargets.velocity.index];
      advect(fluidTargets.dye, advectedVelocity, dt);

      const divergenceProgram = getProgram("divergence");
      draw(divergenceProgram, fluidTargets.divergence, () => {
        bindTexture(divergenceProgram, "uVelocity", advectedVelocity, 0);
        set2f(divergenceProgram, "uTexel", texelX, texelY);
      });

      const curlProgram = getProgram("curl");
      draw(curlProgram, fluidTargets.curl, () => {
        bindTexture(curlProgram, "uVelocity", advectedVelocity, 0);
        set2f(curlProgram, "uTexel", texelX, texelY);
      });

      const vorticityWrite =
        fluidTargets.velocity.targets[1 - fluidTargets.velocity.index];
      const vorticityProgram = getProgram("vorticity");
      draw(vorticityProgram, vorticityWrite, () => {
        bindTexture(vorticityProgram, "uVelocity", advectedVelocity, 0);
        bindTexture(vorticityProgram, "uCurl", fluidTargets.curl, 1);
        set2f(vorticityProgram, "uTexel", texelX, texelY);
        gl.uniform1f(gl.getUniformLocation(vorticityProgram, "uDt"), dt);
        gl.uniform1f(
          gl.getUniformLocation(vorticityProgram, "uStrength"),
          24,
        );
      });
      fluidTargets.velocity.index = 1 - fluidTargets.velocity.index;

      for (const pressureTarget of fluidTargets.pressure.targets) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, pressureTarget.framebuffer);
        gl.viewport(0, 0, width, height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
      fluidTargets.pressure.index = 0;
      const pressureProgram = getProgram("pressure");
      for (let iteration = 0; iteration < 8; iteration += 1) {
        const pressureRead =
          fluidTargets.pressure.targets[fluidTargets.pressure.index];
        const pressureWrite =
          fluidTargets.pressure.targets[1 - fluidTargets.pressure.index];
        draw(pressureProgram, pressureWrite, () => {
          bindTexture(pressureProgram, "uPressure", pressureRead, 0);
          bindTexture(pressureProgram, "uDivergence", fluidTargets.divergence, 1);
          set2f(pressureProgram, "uTexel", texelX, texelY);
        });
        fluidTargets.pressure.index = 1 - fluidTargets.pressure.index;
      }

      const velocityForProjection =
        fluidTargets.velocity.targets[fluidTargets.velocity.index];
      const projectedVelocity =
        fluidTargets.velocity.targets[1 - fluidTargets.velocity.index];
      const gradientProgram = getProgram("gradient");
      draw(gradientProgram, projectedVelocity, () => {
        bindTexture(gradientProgram, "uVelocity", velocityForProjection, 0);
        bindTexture(
          gradientProgram,
          "uPressure",
          fluidTargets.pressure.targets[fluidTargets.pressure.index],
          1,
        );
        set2f(gradientProgram, "uTexel", texelX, texelY);
      });
      fluidTargets.velocity.index = 1 - fluidTargets.velocity.index;

      const displayProgram = getProgram("display");
      draw(displayProgram, null, () => {
        bindTexture(
          displayProgram,
          "uDye",
          fluidTargets.dye.targets[fluidTargets.dye.index],
          0,
        );
      });
    }

    function handleResize() {
      try {
        resize();
      } catch (error) {
        console.error("Could not resize the child theme fluid simulation.", error);
        dispose();
      }
    }

    try {
      const vertexShader = compileShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
      for (const [name, source] of Object.entries(fragmentShaders) as [
        ProgramName,
        string,
      ][]) {
        programs.set(name, createProgram(gl, vertexShader, source));
      }
      gl.deleteShader(vertexShader);

      vao = gl.createVertexArray();
      if (!vao) throw new Error("Unable to allocate the fluid simulation vertex array.");
      gl.disable(gl.BLEND);
      resize();

      const aspect =
        targets!.velocity.targets[0].width / targets!.velocity.targets[0].height;
      const startingSplats = [
        { x: 0.12, y: 0.2, vx: 0.2, vy: 0.14 },
        { x: 0.8, y: 0.18, vx: -0.18, vy: 0.22 },
        { x: 0.48, y: 0.48, vx: 0.2, vy: -0.16 },
        { x: 0.2, y: 0.8, vx: 0.18, vy: 0.18 },
        { x: 0.82, y: 0.76, vx: -0.2, vy: -0.16 },
        { x: 0.62, y: 0.38, vx: -0.16, vy: 0.2 },
      ];
      for (const [index, seed] of startingSplats.entries()) {
        const color = palette[index % palette.length];
        splat(
          targets!.velocity,
          [seed.x, seed.y],
          [seed.vx, seed.vy, 0, 0],
          0.0018,
          aspect,
        );
        splat(
          targets!.dye,
          [seed.x, seed.y],
          [color[0] * 0.9, color[1] * 0.9, color[2] * 0.9, 0.8],
          0.004,
          aspect,
        );
      }

      window.addEventListener("resize", handleResize);
      window.addEventListener("pointermove", handlePointerMove, {
        passive: true,
      });
      window.addEventListener("pointerdown", handlePointerDown, {
        passive: true,
      });
      gl.canvas.addEventListener("webglcontextlost", handleContextLost);
      animationFrame = requestAnimationFrame(renderFrame);
    } catch (error) {
      console.error("Could not initialize the child theme fluid simulation.", error);
      dispose();
    }

    return dispose;
  }, []);

  return (
    <div className="fluid-background" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
