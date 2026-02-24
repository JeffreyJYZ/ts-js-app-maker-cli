#!/usr/bin/env node
import{existsSync as p}from"node:fs";import{promises as r}from"node:fs";import{exec as f}from"node:child_process";function s(e){console.log(`[tsjsapp] ${e}`)}function d(e,t){return new Promise((n,i)=>{s(`Running command: ${e} (cwd: ${t})`),f(e,{cwd:t},o=>{if(o){s(`Command failed: ${e}`),i(o);return}s(`Command completed: ${e}`),n()})})}function b(e){let t={projectName:"proj",entryName:"index",useTypeScript:!1,useEsbuild:!1,useWebpack:!1,nodeCmd:!1,showHelp:!1};for(let n=0;n<e.length;n++){let i=e[n];if(i==="-h"||i==="--help"){t.showHelp=!0;continue}if(n===0&&!i.startsWith("-"))t.projectName=i;else if(n===1&&!i.startsWith("-"))t.entryName=i;else if(i.startsWith("--")){let o=i.slice(2);o==="ts"?t.useTypeScript=!0:o==="esbuild"?t.useEsbuild=!0:o==="webpack"?t.useWebpack=!0:o==="cmd"?t.nodeCmd=!0:console.warn(`Unknown flag: ${i}`)}}return t}function g(){console.log(`Usage: tsjsapp [projectName] [entryName] [options]

Create a JavaScript or TypeScript app scaffold.

Arguments:
	projectName           Project folder name (default: proj)
	entryName             Entry file name without extension (default: index)

Options:
	--ts                  Create a TypeScript scaffold
	--esbuild             Add esbuild setup (with --ts)
	--webpack             Add webpack setup (with --ts)
	--cmd                 Add node shebang to entry file
	-h, --help            Show this help message
`)}function w(e){let t=0;for(;p(e);)t===0&&(e+="-1"),e=`${e.slice(0,e.lastIndexOf("-"))}-${++t}`;return e}async function $(e,t,n,i,o){s(`Starting TypeScript scaffold for project '${e}'`),s("Preparing tsconfig.json content"),await r.writeFile(`${e}/tsconfig.json`,`{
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
}`),s(`Created ${e}/tsconfig.json`),await r.mkdir(`${e}/src`),s(`Created ${e}/src directory`),await r.writeFile(`${e}/src/${t}.ts`,n?`#!/usr/bin/env node
`:""),s(`Created ${e}/src/${t}.ts`),await r.mkdir(`${e}/dist`),s(`Created ${e}/dist directory`);let a={name:e,version:"1.0.0",description:"",main:`dist/${t}.js`,type:"module",scripts:{build:"tsc"}};if(await r.writeFile(`${e}/package.json`,`${JSON.stringify(a,null,"	")}
`,"utf-8"),s(`Created ${e}/package.json`),await d("npm install --save-dev typescript @types/node",e),s("Installed base TypeScript dependencies"),i&&(s("Esbuild flag detected; setting up esbuild"),await d("npm install esbuild --save-dev",e),await r.writeFile(`${e}/build.mjs`,`import esbuild from "esbuild";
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
`),s(`Created ${e}/build.mjs`)),o){s("Webpack flag detected; setting up webpack"),await d("npm install webpack webpack-cli ts-loader --save-dev",e);let u=`const path = require("path");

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
`;await r.writeFile(`${e}/webpack.config.cjs`,u),s(`Created ${e}/webpack.config.cjs`)}s(`TypeScript scaffold completed for project '${e}'`)}async function m(){s("Parsing CLI arguments");let e=b(process.argv.slice(2)),{projectName:t,entryName:n,useTypeScript:i,useEsbuild:o,useWebpack:c,nodeCmd:a,showHelp:u}=e;if(u){g();return}s(`Resolved options: projectName=${t}, entryName=${n}, ts=${i}, esbuild=${o}, webpack=${c}, cmd=${a}`);let l=w(t);if(s(`Using project directory: ${l}`),await r.mkdir(l),s(`Created ${l} directory`),i){await $(l,n,a,o,c),s("CLI execution completed successfully");return}await r.writeFile(`${l}/${n}.js`,a?`#!/usr/bin/env node
`:""),s(`Created ${l}/${n}.js`),await d("npm init -y",l),s("Initialized npm project"),s("CLI execution completed successfully")}await m();
//# sourceMappingURL=index.js.map
