#!/usr/bin/env node
import{existsSync as b}from"node:fs";import{promises as r}from"node:fs";import{exec as $}from"node:child_process";import{basename as C}from"node:path";import{Command as S,Option as g}from"commander";var p="C:/disk-files/coding_utils/tsconfig.base.json";function i(e){console.log(`[tsjsapp] ${e}`)}function f(e,t){return new Promise((n,s)=>{i(`Running command: ${e} (cwd: ${t})`),$(e,{cwd:t},o=>{if(o){i(`Command failed: ${e}`),s(o);return}i(`Command completed: ${e}`),n()})})}function x(e,t){return new Promise((n,s)=>{i(`Running command: ${e} (cwd: ${t})`),$(e,{cwd:t},(o,c)=>{if(o){i(`Command failed: ${e}`),s(o);return}i(`Command completed: ${e}`),n(c.trim())})})}function m(e,t,n){return n?`pnpm add${t?" -D":""} ${e.join(" ")}`:`npm install${t?" --save-dev":""} ${e.join(" ")}`}function w(e){return e?"pnpm":"npm"}function v(e){let t=process.env.npm_config_user_agent?.trim();if(!t)return null;let n=t.match(/(^|\s)(npm|pnpm)\/([^\s]+)/);if(!n)return null;let[,,s,o]=n;return s!==e?null:`${s}@${o}`}async function h(e){let t=w(e),n=v(t);if(n)return n;let s=await x(`${t} --version`,process.cwd());return`${t}@${s}`}function P(e){return e?"pnpm init --yes":"npm init -y"}async function O(e,t){let n=`${e}/package.json`,s=JSON.parse(await r.readFile(n,"utf-8"));s.packageManager=t,await r.writeFile(n,`${JSON.stringify(s,null,"	")}
`,"utf-8"),i(`Updated ${n} with packageManager field`)}function T(e){let t=new S;t.name("tsjsapp").description("Create a JavaScript or TypeScript app scaffold.").argument("[projectName]","Project folder name or . for current dir","proj").argument("[entryName]","Entry file name without extension","index").addOption(new g("--ts","Create a TypeScript scaffold (default)").conflicts("js")).addOption(new g("--js","Create a JavaScript scaffold").conflicts("ts")).option("--esbuild","Add esbuild setup (TypeScript only)").option("--webpack","Add webpack setup (TypeScript only)").addOption(new g("--pnpm","Use pnpm for package management (default)").conflicts("npm")).addOption(new g("--npm","Use npm for package management").conflicts("pnpm")).option("--cmd","Add node shebang to entry file").showHelpAfterError().addHelpText("after",`
TypeScript projects extend ${p} when it exists.
Otherwise, a standalone default tsconfig is written.
When --esbuild or --webpack is enabled, tsconfig also sets noEmit to true.`),t.parse(e);let n=t.opts(),[s="proj",o="index"]=t.processedArgs;return{projectName:s,entryName:o,useTypeScript:!n.js,useEsbuild:!!n.esbuild,useWebpack:!!n.webpack,usePnpm:!n.npm,nodeCmd:!!n.cmd}}function j(e){let n=b(p)?{extends:p,compilerOptions:{outDir:"./dist",rootDir:"./src",tsBuildInfoFile:"./.tsbuildinfo",...e?{noEmit:!0}:{}},include:["src/**/*"],exclude:["node_modules","dist"]}:{compilerOptions:{target:"ESNext",module:"ESNext",moduleResolution:"Bundler",strict:!0,skipLibCheck:!0,outDir:"./dist",rootDir:"./src",tsBuildInfoFile:"./.tsbuildinfo",...e?{noEmit:!0}:{}},include:["src/**/*"],exclude:["node_modules","dist"]};return`${JSON.stringify(n,null,"	")}
`}function E(e){return e==="."?".":F(e)}function M(e){return e==="."?C(process.cwd()):e}function F(e){let t=0;for(;b(e);)t===0&&(e+="-1"),e=`${e.slice(0,e.lastIndexOf("-"))}-${++t}`;return e}async function _(e,t,n,s,o,c,d){i(`Starting TypeScript scaffold for project '${e}'`),i("Preparing tsconfig.json content");let l=j(s||o);i(b(p)?`Using shared tsconfig base: ${p}`:"Shared tsconfig base not found; using standalone defaults"),await r.writeFile(`${e}/tsconfig.json`,l),i(`Created ${e}/tsconfig.json`),await r.mkdir(`${e}/src`,{recursive:!0}),i(`Created ${e}/src directory`),await r.writeFile(`${e}/src/${t}.ts`,n?`#!/usr/bin/env node
`:""),i(`Created ${e}/src/${t}.ts`),await r.mkdir(`${e}/dist`,{recursive:!0}),i(`Created ${e}/dist directory`);let u=M(e),a=s?"tsc --noEmit && node build.mjs":o?"tsc --noEmit && webpack --config webpack.config.cjs":"tsc",k={name:u,version:"1.0.0",description:"",main:`dist/${t}.js`,packageManager:d,type:"module",scripts:{build:a}};if(await r.writeFile(`${e}/package.json`,`${JSON.stringify(k,null,"	")}
`,"utf-8"),i(`Created ${e}/package.json`),await f(m(["typescript","@types/node"],!0,c),e),i("Installed base TypeScript dependencies"),s&&(i("Esbuild flag detected; setting up esbuild"),await f(m(["esbuild"],!0,c),e),await r.writeFile(`${e}/build.mjs`,`import esbuild from "esbuild";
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
`),i(`Created ${e}/build.mjs`)),o){i("Webpack flag detected; setting up webpack"),await f(m(["webpack","webpack-cli","ts-loader"],!0,c),e);let y=`const path = require("path");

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
`;await r.writeFile(`${e}/webpack.config.cjs`,y),i(`Created ${e}/webpack.config.cjs`)}i(`TypeScript scaffold completed for project '${e}'`)}async function I(){i("Parsing CLI arguments");let e=T(process.argv),{projectName:t,entryName:n,useTypeScript:s,useEsbuild:o,useWebpack:c,usePnpm:d,nodeCmd:l}=e;i(`Resolved options: projectName=${t}, entryName=${n}, ts=${s}, esbuild=${o}, webpack=${c}, pnpm=${d}, cmd=${l}`);let u=await h(d);i(`Resolved package manager installation: ${u}`);let a=E(t);if(i(a==="."?"Using current working directory":`Using project directory: ${a}`),a!=="."&&(await r.mkdir(a),i(`Created ${a} directory`)),s){await _(a,n,l,o,c,d,u),i("CLI execution completed successfully");return}await r.writeFile(`${a}/${n}.js`,l?`#!/usr/bin/env node
`:""),i(`Created ${a}/${n}.js`),await f(P(d),a),i(`Initialized ${w(d)} project`),await O(a,u),i("CLI execution completed successfully")}await I();
//# sourceMappingURL=index.js.map
