// The closest approach of a view ray gives its height above a unit sphere.
// The shell covers both sides of the horizon in a single additive pass.
uniform vec3 uLightDirection;
uniform float uIntensity;
uniform float uTime;
uniform float uScreenHeight;
uniform float uShowOrbit;
varying vec3 vWorldPosition;

void main() {
  vec3 ray = normalize(vWorldPosition - cameraPosition);
  vec3 nearest = cameraPosition - ray * dot(cameraPosition, ray);
  float altitude = length(nearest) - 1.0;
  float d = length(cameraPosition);
  vec3 view = cameraPosition / d;
  vec3 heading = normalize(uLightDirection - view * dot(view, uLightDirection));
  vec3 dawn = view / d + heading * sqrt(1.0 - 1.0 / (d * d));
  float alignment = dot(nearest - view / d, heading);
  float light = smoothstep(-0.23, 0.8, alignment);
  float h = abs(altitude);
  vec3 blue = vec3(0.06, 0.28, 0.74) * exp(-h * 80.0);
  blue += vec3(0.035, 0.12, 0.29) * exp(-h * 13.0);
  blue += vec3(0.51, 0.67, 0.84) * exp(-h * 260.0);
  vec3 delta = nearest - dawn;
  float r = length(delta);
  float hot = exp(-r * 40.0) + 1.9 * exp(-r * 164.0);
  vec3 sun = vec3(1.4, 1.04, 0.8) * hot + vec3(0.76, 0.39, 0.12) * exp(-r * 8.0);
  sun += vec3(0.55, 0.31, 0.15) * exp(-abs(delta.y) * 420.0 - r * 8.0);
  float fade = (1.0 - smoothstep(0.18, 0.31, altitude)) * (1.0 - smoothstep(5.0, 40.0, d));
  vec3 color = (blue * light + sun) * uIntensity * fade;

  // Intersect the view ray with the orbital plane. The marker follows the
  // same circle at a constant apparent size in CSS pixels.
  if (uShowOrbit > 0.0 && d < 7.0) {
    vec3 plane = vec3(0.48, -0.18, 1.0);
    float t = -dot(cameraPosition, plane) / dot(ray, plane);
    vec3 point = cameraPosition + t * ray;
    float orbit = length(point) - 1.087;
    float pixel = max(0.0001, fwidth(orbit));
    float line = 1.0 - smoothstep(0.0, pixel * 0.95, abs(orbit));
    float angle = 2.52 - mod(uTime * 0.016, 6.2831853);
    vec2 xy = vec2(cos(angle), sin(angle));
    vec3 beacon = normalize(vec3(xy, -dot(xy, plane.xy))) * 1.087;
    float distancePx = length(cross(beacon - cameraPosition, ray)) * uScreenHeight / ((d - beacon.z) * 0.63);
    float ring = 1.0 - smoothstep(0.15, 1.1, abs(distancePx - 11.0));
    float dotLight = 1.0 - smoothstep(2.8, 4.2, distancePx);
    float visible = smoothstep(0.0, 0.4, point.z) * (1.0 - smoothstep(4.8, 6.8, d));
    vec3 trail = vec3(0.64, 0.8, 1.0) * line * 0.44 * smoothstep(3.0, 6.0, distancePx);
    trail += vec3(1.0, 0.4, 0.16) * (dotLight + 0.45 * exp(-distancePx * 0.16) + ring * 0.75);
    color += trail * visible;
  }
  // Preserve the transparent sky behind this additive layer.
  gl_FragColor = vec4(color, 0.0);
}
