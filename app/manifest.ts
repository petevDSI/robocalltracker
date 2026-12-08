import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "RoboCall Tracker",
    short_name: "RoboCalls",
    start_url: "/calls",
    display: "standalone",
    background_color: "#f2f4fb",
    theme_color: "#0d1b45",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
