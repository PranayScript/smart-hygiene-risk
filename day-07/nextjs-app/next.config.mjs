const url = process.env.EMPLOYEE_API_URL || "http://127.0.0.1:4100";
export default {
  devIndicators: false,
  experimental: { cpus: 2 },
  async rewrites() {
    return [
      {
        source: "/api/employees/:path*",
        destination: url + "/api/employees/:path*",
      },
    ];
  },
};
