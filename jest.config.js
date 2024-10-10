/** @type {import('jest').Config} */
const config = {
  testEnvironment: "node",
  testPathIgnorePatterns: ["/node_modules/", "/build/"],
  moduleFileExtensions: ["js", "json", "node"],
  coverageDirectory: "coverage",
  collectCoverageFrom: ["src/**/*.js"],
};

export default config;
