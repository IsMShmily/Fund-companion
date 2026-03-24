// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
    compatibilityDate: "2024-04-03",
    devtools: { enabled: true },
    modules: ["@nuxt/ui",],
    css: ["~/assets/css/main.css"],

    // 开发服务器配置
    devServer: {
        port: 8527,
    },

    app: {
        head: {
            title: "Fund companion",
            meta: [{ name: "description", content: "Fund companion" }],
            link: [{ rel: "icon", type: "image/x-icon", href: "/logo.png" }],
        },
    },
});