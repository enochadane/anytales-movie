const config = {
  testEnvironment: "node",
  testPathIgnorePatterns: ["/node_modules/", "/build/"],
  moduleFileExtensions: ["js", "json", "node"],
  coverageDirectory: "coverage",
  collectCoverageFrom: ["src/**/*.{js}"],
  transform: {
    "^.+\\.js$": "babel-jest",
  },
};

module.exports = config;
