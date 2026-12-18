export default function manifest() {
  return {
    name: "DompetKu - Catat & Kelola Keuangan Pribadi",
    short_name: "DompetKu",
    description: "Aplikasi modern pencatat dan pengelola keuangan harian pribadi yang rapi, minimalis, dan akurat.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f8fafc",
    theme_color: "#059669",
    icons: [
      {
        src: "/icon.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any maskable",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
