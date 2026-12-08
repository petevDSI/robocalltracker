import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "RoboCall Tracker",
    short_name: "RoboCalls",
    start_url: "/",
    display: "standalone",
    background_color: "#f2f4fb",
    theme_color: "#17214a",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
