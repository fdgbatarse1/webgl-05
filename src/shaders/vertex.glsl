uniform float uTime;
uniform float uSpeed;
uniform vec3  uMouseWorld;
uniform float uRadius;
uniform float uStrength;

varying vec3 vPosition;
varying vec3 vNormal;
varying vec2 vUv;
varying float vDisplacement;
varying vec3 vWorldPos;
varying float vInfluence;

#define PI 3.1415926535897932384626433832795

float noise(vec3 p) {
    return sin(p.x) * sin(p.y) * sin(p.z);
}

float smoothMod(float axis, float amp, float rad) {
    float top = cos(PI * (axis / amp)) * sin(PI * (axis / amp));
    float bottom = pow(sin(PI * (axis / amp)), 2.0) + pow(rad, 2.0);
    float at = atan(top / bottom);
    return amp * 0.5 - (1.0 / PI) * at;
}

float fit(float unscaled, float originalMin, float originalMax, float minAllowed, float maxAllowed) {
    return (maxAllowed - minAllowed) * (unscaled - originalMin) / (originalMax - originalMin) + minAllowed;
}

float wave(vec3 position) {
    return fit(smoothMod(position.y * 6.0, 1.0, 1.5), 0.35, 0.6, 0.0, 1.0);
}

void main() {
    vec3 coords = normal;
    coords.y += uTime * uSpeed;
    vec3 noisePattern = vec3(noise(coords));
    float pattern = wave(noisePattern);

    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;

    float d = distance(vWorldPos, uMouseWorld);
    float influence = smoothstep(uRadius, 0.0, d);
    vInfluence = clamp(influence, 0.0, 1.0);

    vPosition = position;
    vNormal = normal;
    vUv = uv;
    vDisplacement = pattern;

    float displacement = vDisplacement / 3.0 + (uStrength * vInfluence);
    vec3 newPosition = position + normal * displacement;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
}
