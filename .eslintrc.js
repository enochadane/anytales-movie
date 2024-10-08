module.exports = {
  env: {
    node: true,
  },
  extends: [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "airbnb-base",
    "plugin:node/recommended",
    "prettier",
  ],
  plugins: ["prettier"],
  parserOptions: {
    ecmaVersion: "latest",
  },
  rules: {
    "no-console": "error",
    "import/no-extraneous-dependencies": ["error", { devDependencies: true }],
    semi: [2, "never"],
    "no-undef": "off",
    strict: "off",
    "comma-dangle": [2, "only-multiline"],
  },
};
