const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const CopyPlugin = require("copy-webpack-plugin");
const MonacoWebpackPlugin = require("monaco-editor-webpack-plugin");

module.exports = (env, argv) => {
  const isProd = argv.mode === "production";

  return {
    entry: "./src/taskpane/index.tsx",
    output: {
      path: path.resolve(__dirname, "dist"),
      filename: "taskpane.js",
      clean: true,
    },
    resolve: {
      extensions: [".ts", ".tsx", ".js", ".jsx"],
      alias: { "@": path.resolve(__dirname, "src") },
    },
    module: {
      rules: [
        {
          test: /\.tsx?$/,
          use: "ts-loader",
          exclude: /node_modules/,
        },
        {
          test: /\.css$/,
          use: ["style-loader", "css-loader"],
        },
        // Monaco requires ttf worker assets
        {
          test: /\.ttf$/,
          type: "asset/resource",
        },
      ],
    },
    plugins: [
      new HtmlWebpackPlugin({
        template: "./src/taskpane/index.html",
        filename: "taskpane.html",
      }),
      new CopyPlugin({
        patterns: [{ from: "manifest.xml" }, { from: "assets", to: "assets", noErrorOnMissing: true }],
      }),
      new MonacoWebpackPlugin({
        languages: [], // we register excel formula language manually
      }),
    ],
    devServer: {
      port: 3000,
      https: true, // Office requires HTTPS even locally
      hot: true,
      headers: { "Access-Control-Allow-Origin": "*" },
    },
    devtool: isProd ? false : "source-map",
  };
};
