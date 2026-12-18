// Packed scalar fields: artificial lights, cloud density and surface brightness.
uniform sampler2D uAtlas;
uniform vec3 uLightDirection;
uniform float uTime;
uniform float uExposure;

varying vec2 vUv;
varying vec3 vWorldPosition;
varying vec3 vWorldNormal;
varying float vCameraDistance;

void main() {
  vec3 N = normalize(vWorldNormal);
  vec3 V = normalize(cameraPosition - vWorldPosition);
  float sun = dot(N, uLightDirection);
  float light = smoothstep(-0.23, 0.41, sun);
  float edge = 1.0 - max(0.0, dot(N, V));

  vec3 fields = texture2D(uAtlas, vUv).rgb;
  vec2 wind = vec2(-uTime * 0.00012, 0.0);
  float clouds = texture2D(uAtlas, vUv + wind).g;
  float shadow = texture2D(uAtlas, vUv + wind + vec2(-0.0008, 0.001)).g;
  float cloudLight = clamp(clouds * 1.6 - shadow * 0.48, 0.0, 1.0);

  vec3 ground = vec3(0.007, 0.045, 0.12) + vec3(0.35, 0.36, 0.32) * fields.b;
  ground *= 1.0 - 0.68 * shadow;
  vec3 day = mix(ground, vec3(1.2, 1.32, 1.45), cloudLight);
  vec3 night = vec3(0.0006, 0.001, 0.002) + vec3(0.006, 0.011, 0.021) * (cloudLight + fields.b);
  vec3 color = mix(night, day, light * (0.38 + max(0.0, sun) * 1.42));
  float city = smoothstep(0.1, 1.0, fields.r) * (1.0 - 0.72 * clouds);
  color += vec3(1.5, 0.69, 0.27) * city * (1.0 - smoothstep(-0.26, 0.16, sun));

  float air = pow(edge, 3.2) * smoothstep(-0.38, 0.4, sun);
  color += vec3(0.038, 0.25, 0.69) * air;
  color *= 1.0 - 0.7 * smoothstep(24.0, 180.0, vCameraDistance);
  gl_FragColor = vec4(color * uExposure, 1.0);
  #include <colorspace_fragment>
}
