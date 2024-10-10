module.exports = {
  env: {
    node: true,
    es2023: true, // Node.js 20 fully supports ES2023
    jest: true, 
  },
  extends: [
    "eslint:recommended",
    "airbnb-base",
    "plugin:node/recommended",
    "plugin:prettier/recommended",
  ],
  // Remove TypeScript-specific parser and plugin
  parserOptions: {
    ecmaVersion: 2023, // Explicitly set to 2023
    sourceType: "module",
  },
  rules: {
    "no-console": "error",
    "import/no-extraneous-dependencies": ["error", { devDependencies: true }],
    semi: ["error", "never"],
    "no-undef": "off",
    strict: "off",
    "comma-dangle": ["error", "only-multiline"],
    // Add these rules
    "import/extensions": [
      "error",
      "ignorePackages",
      {
        js: "never",
        jsx: "never",
        mjs: "never", // Added .mjs extension
      },
    ],
    "node/no-unsupported-features/es-syntax": "off",
    "node/no-missing-import": "off",
    // Remove TypeScript-specific rules
    "import/no-commonjs": "error",
    
    // Optionally, you can also add this rule to disallow require statements
    "no-restricted-syntax": [
      "error",
      {
        selector: "CallExpression[callee.name='require']",
        message: "Use import statement instead of require.",
      },
    ],
  },
  settings: {
    // Add this section
    "import/resolver": {
      node: {
        extensions: [".js", ".mjs"], // Added .mjs extension
      },
    },
  },
};