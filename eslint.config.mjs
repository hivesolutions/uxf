import hive from "eslint-config-hive/vue";

export default [
    {
        ignores: ["bin/**", "jutil/**", "util/**"]
    },
    ...hive,
    {
        rules: {
            indent: "off",
            "no-var": "off",
            "no-empty": ["error", { allowEmptyCatch: true }],
            "no-unused-vars": [
                "error",
                {
                    args: "none",
                    vars: "all",
                    caughtErrors: "none",
                    ignoreRestSiblings: true
                }
            ],
            "promise/catch-or-return": ["error", { allowThen: true }],
            "vue/block-order": "off",
            "vue/component-definition-name-casing": "off",
            "vue/multi-word-component-names": "off"
        }
    }
];
