#!/usr/bin/env node
import{existsSync as b}from"node:fs";import{promises as r}from"node:fs";import{exec as m}from"node:child_process";function s(e){console.log(`[tsjsapp] ${e}`)}function c(e,t){return new Promise((i,n)=>{s(`Running command: ${e} (cwd: ${t})`),m(e,{cwd:t},o=>{if(o){s(`Command failed: ${e}`),n(o);return}s(`Command completed: ${e}`),i()})})}function f(e,t,i){return i?`pnpm add${t?" -D":""} ${e.join(" ")}`:`npm install${t?" --save-dev":""} ${e.join(" ")}`}function $(e){let t={projectName:"proj",entryName:"index",useTypeScript:!1,useEsbuild:!1,useWebpack:!1,usePnpm:!1,nodeCmd:!1,showHelp:!1};for(let i=0;i<e.length;i++){let n=e[i];if(n==="-h"||n==="--help"){t.showHelp=!0;continue}if(i===0&&!n.startsWith("-"))t.projectName=n;else if(i===1&&!n.startsWith("-"))t.entryName=n;else if(n.startsWith("--")){let o=n.slice(2);o==="ts"?t.useTypeScript=!0:o==="esbuild"?t.useEsbuild=!0:o==="webpack"?t.useWebpack=!0:o==="pnpm"?t.usePnpm=!0:o==="cmd"?t.nodeCmd=!0:console.warn(`Unknown flag: ${n}`)}}return t}function g(){console.log(`Usage: tsjsapp [projectName] [entryName] [options]

Create a JavaScript or TypeScript app scaffold.

Arguments:
	projectName           Project folder name (default: proj)
	entryName             Entry file name without extension (default: index)

Options:
	--ts                  Create a TypeScript scaffold
	--esbuild             Add esbuild setup (with --ts)
	--webpack             Add webpack setup (with --ts)
	--pnpm                Use pnpm for dependency installation
	--cmd                 Add node shebang to entry file
	-h, --help            Show this help message
`)}function w(e){let t=0;for(;b(e);)t===0&&(e+="-1"),e=`${e.slice(0,e.lastIndexOf("-"))}-${++t}`;return e}async function y(e,t,i,n,o,a){s(`Starting TypeScript scaffold for project '${e}'`),s("Preparing tsconfig.json content"),await r.writeFile(`${e}/tsconfig.json`,`{
	"compilerOptions": {
		"target": "ESNext",
		"module": "ESNext",
		"moduleResolution": "Bundler",
		"strict": true,
		"skipLibCheck": true,
		"outDir": "./dist",
		"rootDir": "./src",
		"tsBuildInfoFile": "./.tsbuildinfo"
	},
	"include": ["src/**/*"],
	"exclude": ["node_modules", "dist"]
}`),s(`Created ${e}/tsconfig.json`),await r.mkdir(`${e}/src`),s(`Created ${e}/src directory`),await r.writeFile(`${e}/src/${t}.ts`,i?`#!/usr/bin/env node
`:""),s(`Created ${e}/src/${t}.ts`),await r.mkdir(`${e}/dist`),s(`Created ${e}/dist directory`);let d={name:e,version:"1.0.0",description:"",main:`dist/${t}.js`,type:"module",scripts:{build:"tsc"}};if(await r.writeFile(`${e}/package.json`,`${JSON.stringify(d,null,"	")}
`,"utf-8"),s(`Created ${e}/package.json`),await c(f(["typescript","@types/node"],!0,a),e),s("Installed base TypeScript dependencies"),n&&(s("Esbuild flag detected; setting up esbuild"),await c(f(["esbuild"],!0,a),e),await r.writeFile(`${e}/build.mjs`,`import esbuild from "esbuild";
esbuild.build({
	entryPoints: ["src/${t}.ts"],
	outfile: "dist/${t}.js",
	bundle: true,
	platform: "node",
	target: "esnext",
	minify: true,
	supported: {
		"top-level-await": true,
	}
});
`),s(`Created ${e}/build.mjs`)),o){s("Webpack flag detected; setting up webpack"),await c(f(["webpack","webpack-cli","ts-loader"],!0,a),e);let p=`const path = require("path");

module.exports = {
	target: "node",
	mode: "production",
	entry: "./src/${t}.ts",
	experiments: {
		outputModule: true,
	},
	module: {
		rules: [
			{
				test: /\\.tsx?$/,
				use: "ts-loader",
				exclude: /node_modules/,
			},
		],
	},
	resolve: {
		extensions: [".ts", ".js"],
	},
	output: {
		filename: "bundle.js",
		path: path.resolve(__dirname, "dist"),
	},
};
`;await r.writeFile(`${e}/webpack.config.cjs`,p),s(`Created ${e}/webpack.config.cjs`)}s(`TypeScript scaffold completed for project '${e}'`)}async function C(){s("Parsing CLI arguments");let e=$(process.argv.slice(2)),{projectName:t,entryName:i,useTypeScript:n,useEsbuild:o,useWebpack:a,usePnpm:u,nodeCmd:d,showHelp:p}=e;if(p){g();return}s(`Resolved options: projectName=${t}, entryName=${i}, ts=${n}, esbuild=${o}, webpack=${a}, pnpm=${u}, cmd=${d}`);let l=w(t);if(s(`Using project directory: ${l}`),await r.mkdir(l),s(`Created ${l} directory`),n){await y(l,i,d,o,a,u),s("CLI execution completed successfully");return}await r.writeFile(`${l}/${i}.js`,d?`#!/usr/bin/env node
`:""),s(`Created ${l}/${i}.js`),await c("npm init -y",l),s("Initialized npm project"),s("CLI execution completed successfully")}await C();
//# sourceMappingURL=index.js.map
