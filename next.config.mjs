const headers = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "same-origin" },
];
export default {
  // "1" everywhere except the live site. Test copies show the paid locks and a pretend-paid switch.
  env: {
    NEXT_PUBLIC_TEST_COPY: process.env.VERCEL_ENV === "production" ? "" : "1",
    // Email-in shows only once a receiving domain is set.
    NEXT_PUBLIC_INBOX: process.env.INBOX_DOMAIN ? "1" : "",
  },
  async redirects() {
    return [{ source: "/contact", destination: "/about", permanent: true }];
  },
  async headers() {
    return [{ source: "/:path*", headers }];
  },
};
