uniform vec3 uColorA;
uniform vec3 uColorB;

varying vec3 vPosition;
varying vec3 vNormal;
varying vec2 vUv;
varying float vDisplacement;
varying vec3 vWorldPos;
varying float vInfluence;

void main() {
    vec3 base = mix(vec3(0.08, 0.12, 0.25), vec3(0.25, 0.15, 0.35), vDisplacement);

    vec3 glow = mix(uColorA, uColorB, clamp(vDisplacement, 0.0, 1.0));
    vec3 color = mix(base, glow, vInfluence);

    gl_FragColor = vec4(color, 1.0);
}
