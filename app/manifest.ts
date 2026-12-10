import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "RoboCall Tracker",
    short_name: "RoboCalls",
    start_url: "/calls",
    display: "standalone",
    background_color: "#f2f4fb",
    theme_color: "#0d1b45",
    // Lets Android list the app in its Share menu. public/sw.js receives what is shared. iPhone ignores this.
    share_target: {
      action: "/share-target",
      method: "POST",
      enctype: "multipart/form-data",
      params: { files: [{ name: "files", accept: ["audio/*", "image/*", ".m4a", ".mp3", ".amr", ".wav"] }] },
    },
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
