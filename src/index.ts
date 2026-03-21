#!/usr/bin/env node

import { existsSync } from "node:fs";
import { promises as fs } from "node:fs";
import { exec } from "node:child_process";

interface CliOptions {
	projectName: string;
	entryName: string;
	useTypeScript: boolean;
	useEsbuild: boolean;
	useWebpack: boolean;
	usePnpm: boolean;
	nodeCmd: boolean;
	showHelp: boolean;
}

function logStep(message: string) {
	console.log(`[tsjsapp] ${message}`);
}

function runCommand(command: string, cwd: string): Promise<void> {
	return new Promise((resolve, reject) => {
		logStep(`Running command: ${command} (cwd: ${cwd})`);
		exec(command, { cwd }, (error) => {
			if (error) {
				logStep(`Command failed: ${command}`);
				reject(error);
				return;
			}
			logStep(`Command completed: ${command}`);
			resolve();
		});
	});
}

function getInstallCommand(
	packages: string[],
	isDevDependency: boolean,
	usePnpm: boolean,
) {
	if (usePnpm) {
		return `pnpm add${isDevDependency ? " -D" : ""} ${packages.join(" ")}`;
	}
	return `npm install${isDevDependency ? " --save-dev" : ""} ${packages.join(" ")}`;
}

function getPackageManagerName(usePnpm: boolean) {
	return usePnpm ? "pnpm" : "npm";
}

function getInitCommand(usePnpm: boolean) {
	return usePnpm ? "pnpm init --yes" : "npm init -y";
}

async function writePackageManagerField(projectDir: string, usePnpm: boolean) {
	const packageJsonPath = `${projectDir}/package.json`;
	const packageJson = JSON.parse(
		await fs.readFile(packageJsonPath, "utf-8"),
	) as {
		[key: string]: unknown;
	};
	packageJson.packageManager = getPackageManagerName(usePnpm);
	await fs.writeFile(
		packageJsonPath,
		`${JSON.stringify(packageJson, null, "\t")}\n`,
		"utf-8",
	);
	logStep(`Updated ${packageJsonPath} with packageManager field`);
}

function parseArgs(args: string[]): CliOptions {
	const options: CliOptions = {
		projectName: "proj",
		entryName: "index",
		useTypeScript: true,
		useEsbuild: false,
		useWebpack: false,
		usePnpm: true,
		nodeCmd: false,
		showHelp: false,
	};
	for (let i = 0; i < args.length; i++) {
		const arg = args[i]!;
		if (arg === "-h" || arg === "--help") {
			options.showHelp = true;
			continue;
		}
		if (i === 0 && !arg.startsWith("-")) {
			options.projectName = arg;
		} else if (i === 1 && !arg.startsWith("-")) {
			options.entryName = arg;
		} else if (arg.startsWith("--")) {
			const flag = arg.slice(2);
			if (flag === "ts") {
				options.useTypeScript = true;
			} else if (flag === "js") {
				options.useTypeScript = false;
			} else if (flag === "esbuild") {
				options.useEsbuild = true;
			} else if (flag === "webpack") {
				options.useWebpack = true;
			} else if (flag === "pnpm") {
				options.usePnpm = true;
			} else if (flag === "npm") {
				options.usePnpm = false;
			} else if (flag === "cmd") {
				options.nodeCmd = true;
			} else {
				console.warn(`Unknown flag: ${arg}`);
			}
		}
	}
	return options;
}

function printHelp() {
	console.log(`Usage: tsjsapp [projectName] [entryName] [options]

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
`);
}

function validifyDir(projectName: string) {
	let i = 0;
	while (existsSync(projectName)) {
		if (i === 0) {
			projectName += "-1";
		}
		projectName = `${projectName.slice(0, projectName.lastIndexOf("-"))}-${++i}`;
	}
	return projectName;
}

async function createTypeScriptScaffold(
	projName: string,
	entryName: string,
	nodeCmd: boolean,
	useEsbuild: boolean,
	useWebpack: boolean,
	usePnpm: boolean,
) {
	logStep(`Starting TypeScript scaffold for project '${projName}'`);
	logStep("Preparing tsconfig.json content");
	const tsconfigContent = `{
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
}`;

	await fs.writeFile(`${projName}/tsconfig.json`, tsconfigContent);
	logStep(`Created ${projName}/tsconfig.json`);
	await fs.mkdir(`${projName}/src`);
	logStep(`Created ${projName}/src directory`);
	await fs.writeFile(
		`${projName}/src/${entryName}.ts`,
		nodeCmd ? "#!/usr/bin/env node\n" : "",
	);
	logStep(`Created ${projName}/src/${entryName}.ts`);
	await fs.mkdir(`${projName}/dist`);
	logStep(`Created ${projName}/dist directory`);

	const packageJson = {
		name: projName,
		version: "1.0.0",
		description: "",
		main: `dist/${entryName}.js`,
		packageManager: getPackageManagerName(usePnpm),
		type: "module",
		scripts: {
			build: "tsc",
		},
	};

	await fs.writeFile(
		`${projName}/package.json`,
		`${JSON.stringify(packageJson, null, "\t")}\n`,
		"utf-8",
	);
	logStep(`Created ${projName}/package.json`);

	await runCommand(
		getInstallCommand(["typescript", "@types/node"], true, usePnpm),
		projName,
	);
	logStep("Installed base TypeScript dependencies");

	if (useEsbuild) {
		logStep("Esbuild flag detected; setting up esbuild");
		await runCommand(
			getInstallCommand(["esbuild"], true, usePnpm),
			projName,
		);
		await fs.writeFile(
			`${projName}/build.mjs`,
			`import esbuild from "esbuild";
esbuild.build({
	entryPoints: ["src/${entryName}.ts"],
	outfile: "dist/${entryName}.js",
	bundle: true,
	platform: "node",
	target: "esnext",
	minify: true,
	supported: {
		"top-level-await": true,
	}
});
`,
		);
		logStep(`Created ${projName}/build.mjs`);
	}

	if (useWebpack) {
		logStep("Webpack flag detected; setting up webpack");
		await runCommand(
			getInstallCommand(
				["webpack", "webpack-cli", "ts-loader"],
				true,
				usePnpm,
			),
			projName,
		);
		const webpackConfigContent = `const path = require("path");

module.exports = {
	target: "node",
	mode: "production",
	entry: "./src/${entryName}.ts",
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
`;
		await fs.writeFile(
			`${projName}/webpack.config.cjs`,
			webpackConfigContent,
		);
		logStep(`Created ${projName}/webpack.config.cjs`);
	}

	logStep(`TypeScript scaffold completed for project '${projName}'`);
}

async function main() {
	logStep("Parsing CLI arguments");
	const options = parseArgs(process.argv.slice(2));
	const {
		projectName,
		entryName,
		useTypeScript,
		useEsbuild,
		useWebpack,
		usePnpm,
		nodeCmd,
		showHelp,
	} = options;
	if (showHelp) {
		printHelp();
		return;
	}
	logStep(
		`Resolved options: projectName=${projectName}, entryName=${entryName}, ts=${useTypeScript}, esbuild=${useEsbuild}, webpack=${useWebpack}, pnpm=${usePnpm}, cmd=${nodeCmd}`,
	);
	const projName = validifyDir(projectName);
	logStep(`Using project directory: ${projName}`);
	await fs.mkdir(projName);
	logStep(`Created ${projName} directory`);

	if (useTypeScript) {
		await createTypeScriptScaffold(
			projName,
			entryName,
			nodeCmd,
			useEsbuild,
			useWebpack,
			usePnpm,
		);
		logStep("CLI execution completed successfully");
		return;
	}

	await fs.writeFile(
		`${projName}/${entryName}.js`,
		nodeCmd ? "#!/usr/bin/env node\n" : "",
	);
	logStep(`Created ${projName}/${entryName}.js`);
	await runCommand(getInitCommand(usePnpm), projName);
	logStep(`Initialized ${getPackageManagerName(usePnpm)} project`);
	await writePackageManagerField(projName, usePnpm);
	logStep("CLI execution completed successfully");
}

await main();
