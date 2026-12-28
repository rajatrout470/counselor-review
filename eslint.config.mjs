import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Colours and text sizes are named in globals.css, so both themes stay right.
const namesOnly = ["Literal[value=/", "TemplateElement[value.raw=/"].map((node) => ({
  selector: `${node}-\\[(#|rgb)|text-(\\[|xs|sm|lg|xl|[2-9]xl)/]`,
  message: "Use a colour or text size named in globals.css.",
}));
const sharedOnly = {
  selector: "JSXOpeningElement[name.name=/^(button|input|select|textarea|dialog)$/]",
  message: "Use the shared component in src/components/ui.",
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  { files: ["src/**/*.tsx"], rules: { "no-restricted-syntax": ["error", ...namesOnly, sharedOnly] } },
  { files: ["src/components/ui/**"], rules: { "no-restricted-syntax": ["error", ...namesOnly] } },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
