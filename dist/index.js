#!/usr/bin/env node
import{existsSync as m}from"node:fs";import{promises as o}from"node:fs";import{exec as b}from"node:child_process";function n(e){console.log(`[tsjsapp] ${e}`)}function p(e,t){return new Promise((i,s)=>{n(`Running command: ${e} (cwd: ${t})`),b(e,{cwd:t},a=>{if(a){n(`Command failed: ${e}`),s(a);return}n(`Command completed: ${e}`),i()})})}function f(e,t,i){return i?`pnpm add${t?" -D":""} ${e.join(" ")}`:`npm install${t?" --save-dev":""} ${e.join(" ")}`}function g(e){return e?"pnpm":"npm"}function $(e){return e?"pnpm init --yes":"npm init -y"}async function w(e,t){let i=`${e}/package.json`,s=JSON.parse(await o.readFile(i,"utf-8"));s.packageManager=g(t),await o.writeFile(i,`${JSON.stringify(s,null,"	")}
`,"utf-8"),n(`Updated ${i} with packageManager field`)}function y(e){let t={projectName:"proj",entryName:"index",useTypeScript:!0,useEsbuild:!1,useWebpack:!1,usePnpm:!0,nodeCmd:!1,showHelp:!1};for(let i=0;i<e.length;i++){let s=e[i];if(s==="-h"||s==="--help"){t.showHelp=!0;continue}if(i===0&&!s.startsWith("-"))t.projectName=s;else if(i===1&&!s.startsWith("-"))t.entryName=s;else if(s.startsWith("--")){let a=s.slice(2);a==="ts"?t.useTypeScript=!0:a==="js"?t.useTypeScript=!1:a==="esbuild"?t.useEsbuild=!0:a==="webpack"?t.useWebpack=!0:a==="pnpm"?t.usePnpm=!0:a==="npm"?t.usePnpm=!1:a==="cmd"?t.nodeCmd=!0:console.warn(`Unknown flag: ${s}`)}}return t}function k(){console.log(`Usage: tsjsapp [projectName] [entryName] [options]

Create a JavaScript or TypeScript app scaffold.

Arguments:
	projectName           Project folder name (default: proj)
	entryName             Entry file name without extension (default: index)

Options:
	--ts                  Create a TypeScript scaffold (default)
	--js                  Create a JavaScript scaffold
	--esbuild             Add esbuild setup (TypeScript only)
	--webpack             Add webpack setup (TypeScript only)
	--pnpm                Use pnpm for package management (default)
	--npm                 Use npm for package management
	--cmd                 Add node shebang to entry file
	-h, --help            Show this help message
`)}function C(e){let t=0;for(;m(e);)t===0&&(e+="-1"),e=`${e.slice(0,e.lastIndexOf("-"))}-${++t}`;return e}async function h(e,t,i,s,a,l){n(`Starting TypeScript scaffold for project '${e}'`),n("Preparing tsconfig.json content"),await o.writeFile(`${e}/tsconfig.json`,`{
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
}`),n(`Created ${e}/tsconfig.json`),await o.mkdir(`${e}/src`),n(`Created ${e}/src directory`),await o.writeFile(`${e}/src/${t}.ts`,i?`#!/usr/bin/env node
`:""),n(`Created ${e}/src/${t}.ts`),await o.mkdir(`${e}/dist`),n(`Created ${e}/dist directory`);let d={name:e,version:"1.0.0",description:"",main:`dist/${t}.js`,packageManager:g(l),type:"module",scripts:{build:"tsc"}};if(await o.writeFile(`${e}/package.json`,`${JSON.stringify(d,null,"	")}
`,"utf-8"),n(`Created ${e}/package.json`),await p(f(["typescript","@types/node"],!0,l),e),n("Installed base TypeScript dependencies"),s&&(n("Esbuild flag detected; setting up esbuild"),await p(f(["esbuild"],!0,l),e),await o.writeFile(`${e}/build.mjs`,`import esbuild from "esbuild";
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
`),n(`Created ${e}/build.mjs`)),a){n("Webpack flag detected; setting up webpack"),await p(f(["webpack","webpack-cli","ts-loader"],!0,l),e);let u=`const path = require("path");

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
`;await o.writeFile(`${e}/webpack.config.cjs`,u),n(`Created ${e}/webpack.config.cjs`)}n(`TypeScript scaffold completed for project '${e}'`)}async function S(){n("Parsing CLI arguments");let e=y(process.argv.slice(2)),{projectName:t,entryName:i,useTypeScript:s,useEsbuild:a,useWebpack:l,usePnpm:c,nodeCmd:d,showHelp:u}=e;if(u){k();return}n(`Resolved options: projectName=${t}, entryName=${i}, ts=${s}, esbuild=${a}, webpack=${l}, pnpm=${c}, cmd=${d}`);let r=C(t);if(n(`Using project directory: ${r}`),await o.mkdir(r),n(`Created ${r} directory`),s){await h(r,i,d,a,l,c),n("CLI execution completed successfully");return}await o.writeFile(`${r}/${i}.js`,d?`#!/usr/bin/env node
`:""),n(`Created ${r}/${i}.js`),await p($(c),r),n(`Initialized ${g(c)} project`),await w(r,c),n("CLI execution completed successfully")}await S();
//# sourceMappingURL=index.js.map
