#!/usr/bin/env node

import { existsSync } from "node:fs";
import { promises as fs } from "node:fs";
import { exec } from "node:child_process";
import { basename } from "node:path";
import { Command, Option } from "commander";

const SHARED_TSCONFIG_BASE_PATH =
	"C:/disk-files/coding_utils/tsconfig.base.json";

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

function getCommandOutput(command: string, cwd: string): Promise<string> {
	return new Promise((resolve, reject) => {
		logStep(`Running command: ${command} (cwd: ${cwd})`);
		exec(command, { cwd }, (error, stdout) => {
			if (error) {
				logStep(`Command failed: ${command}`);
				reject(error);
				return;
			}
			logStep(`Command completed: ${command}`);
			resolve(stdout.trim());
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

function getCurrentPackageManagerSpec(packageManagerName: string) {
	const userAgent = process.env.npm_config_user_agent?.trim();
	if (!userAgent) {
		return null;
	}

	const packageManagerMatch = userAgent.match(/(^|\s)(npm|pnpm)\/([^\s]+)/);
	if (!packageManagerMatch) {
		return null;
	}

	const [, , currentPackageManagerName, currentPackageManagerVersion] =
		packageManagerMatch;
	if (currentPackageManagerName !== packageManagerName) {
		return null;
	}

	return `${currentPackageManagerName}@${currentPackageManagerVersion}`;
}

async function getPackageManagerSpec(usePnpm: boolean) {
	const packageManagerName = getPackageManagerName(usePnpm);
	const currentPackageManagerSpec =
		getCurrentPackageManagerSpec(packageManagerName);
	if (currentPackageManagerSpec) {
		return currentPackageManagerSpec;
	}

	const version = await getCommandOutput(
		`${packageManagerName} --version`,
		process.cwd(),
	);

	return `${packageManagerName}@${version}`;
}

function getInitCommand(usePnpm: boolean) {
	return usePnpm ? "pnpm init --yes" : "npm init -y";
}

async function writePackageManagerField(
	projectDir: string,
	packageManagerSpec: string,
) {
	const packageJsonPath = `${projectDir}/package.json`;
	const packageJson = JSON.parse(
		await fs.readFile(packageJsonPath, "utf-8"),
	) as {
		[key: string]: unknown;
	};
	packageJson.packageManager = packageManagerSpec;
	await fs.writeFile(
		packageJsonPath,
		`${JSON.stringify(packageJson, null, "\t")}\n`,
		"utf-8",
	);
	logStep(`Updated ${packageJsonPath} with packageManager field`);
}

interface CliOptions {
	projectName: string;
	entryName: string;
	useTypeScript: boolean;
	useEsbuild: boolean;
	useWebpack: boolean;
	usePnpm: boolean;
	nodeCmd: boolean;
}

function parseArgs(argv: string[]): CliOptions {
	const program = new Command();

	program
		.name("tsjsapp")
		.description("Create a JavaScript or TypeScript app scaffold.")
		.argument(
			"[projectName]",
			"Project folder name or . for current dir",
			"proj",
		)
		.argument("[entryName]", "Entry file name without extension", "index")
		.addOption(
			new Option(
				"--ts",
				"Create a TypeScript scaffold (default)",
			).conflicts("js"),
		)
		.addOption(
			new Option("--js", "Create a JavaScript scaffold").conflicts("ts"),
		)
		.option("--esbuild", "Add esbuild setup (TypeScript only)")
		.option("--webpack", "Add webpack setup (TypeScript only)")
		.addOption(
			new Option(
				"--pnpm",
				"Use pnpm for package management (default)",
			).conflicts("npm"),
		)
		.addOption(
			new Option("--npm", "Use npm for package management").conflicts(
				"pnpm",
			),
		)
		.option("--cmd", "Add node shebang to entry file")
		.showHelpAfterError()
		.addHelpText(
			"after",
			`\nTypeScript projects extend ${SHARED_TSCONFIG_BASE_PATH} when it exists.\nOtherwise, a standalone default tsconfig is written.\nWhen --esbuild or --webpack is enabled, tsconfig also sets noEmit to true.`,
		);

	program.parse(argv);

	const opts = program.opts<{
		ts?: boolean;
		js?: boolean;
		esbuild?: boolean;
		webpack?: boolean;
		npm?: boolean;
		pnpm?: boolean;
		cmd?: boolean;
	}>();
	const [projectName = "proj", entryName = "index"] =
		program.processedArgs as [string?, string?];

	return {
		projectName,
		entryName,
		useTypeScript: !opts.js,
		useEsbuild: Boolean(opts.esbuild),
		useWebpack: Boolean(opts.webpack),
		usePnpm: !opts.npm,
		nodeCmd: Boolean(opts.cmd),
	};
}

function getTypeScriptTsconfigContent(enableBundler: boolean) {
	const sharedBaseExists = existsSync(SHARED_TSCONFIG_BASE_PATH);
	const tsconfig = sharedBaseExists
		? {
				extends: SHARED_TSCONFIG_BASE_PATH,
				compilerOptions: {
					outDir: "./dist",
					rootDir: "./src",
					tsBuildInfoFile: "./.tsbuildinfo",
					...(enableBundler ? { noEmit: true } : {}),
				},
				include: ["src/**/*"],
				exclude: ["node_modules", "dist"],
			}
		: {
				compilerOptions: {
					target: "ESNext",
					module: "ESNext",
					moduleResolution: "Bundler",
					strict: true,
					skipLibCheck: true,
					outDir: "./dist",
					rootDir: "./src",
					tsBuildInfoFile: "./.tsbuildinfo",
					...(enableBundler ? { noEmit: true } : {}),
				},
				include: ["src/**/*"],
				exclude: ["node_modules", "dist"],
			};

	return `${JSON.stringify(tsconfig, null, "\t")}\n`;
}

function resolveProjectDir(projectName: string) {
	if (projectName === ".") {
		return ".";
	}

	return validifyDir(projectName);
}

function getPackageName(projectDir: string) {
	if (projectDir === ".") {
		return basename(process.cwd());
	}

	return projectDir;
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
	packageManagerSpec: string,
) {
	logStep(`Starting TypeScript scaffold for project '${projName}'`);
	logStep("Preparing tsconfig.json content");
	const tsconfigContent = getTypeScriptTsconfigContent(
		useEsbuild || useWebpack,
	);
	logStep(
		existsSync(SHARED_TSCONFIG_BASE_PATH)
			? `Using shared tsconfig base: ${SHARED_TSCONFIG_BASE_PATH}`
			: "Shared tsconfig base not found; using standalone defaults",
	);

	await fs.writeFile(`${projName}/tsconfig.json`, tsconfigContent);
	logStep(`Created ${projName}/tsconfig.json`);
	await fs.mkdir(`${projName}/src`, { recursive: true });
	logStep(`Created ${projName}/src directory`);
	await fs.writeFile(
		`${projName}/src/${entryName}.ts`,
		nodeCmd ? "#!/usr/bin/env node\n" : "",
	);
	logStep(`Created ${projName}/src/${entryName}.ts`);
	await fs.mkdir(`${projName}/dist`, { recursive: true });
	logStep(`Created ${projName}/dist directory`);
	const packageName = getPackageName(projName);
	const buildScript = useEsbuild
		? "tsc --noEmit && node build.mjs"
		: useWebpack
			? "tsc --noEmit && webpack --config webpack.config.cjs"
			: "tsc";

	const packageJson = {
		name: packageName,
		version: "1.0.0",
		description: "",
		main: `dist/${entryName}.js`,
		packageManager: packageManagerSpec,
		type: "module",
		scripts: {
			build: buildScript,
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
	const options = parseArgs(process.argv);
	const {
		projectName,
		entryName,
		useTypeScript,
		useEsbuild,
		useWebpack,
		usePnpm,
		nodeCmd,
	} = options;
	logStep(
		`Resolved options: projectName=${projectName}, entryName=${entryName}, ts=${useTypeScript}, esbuild=${useEsbuild}, webpack=${useWebpack}, pnpm=${usePnpm}, cmd=${nodeCmd}`,
	);
	const packageManagerSpec = await getPackageManagerSpec(usePnpm);
	logStep(`Resolved package manager installation: ${packageManagerSpec}`);
	const projName = resolveProjectDir(projectName);
	logStep(
		projName === "."
			? "Using current working directory"
			: `Using project directory: ${projName}`,
	);
	if (projName !== ".") {
		await fs.mkdir(projName);
		logStep(`Created ${projName} directory`);
	}

	if (useTypeScript) {
		await createTypeScriptScaffold(
			projName,
			entryName,
			nodeCmd,
			useEsbuild,
			useWebpack,
			usePnpm,
			packageManagerSpec,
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
	await writePackageManagerField(projName, packageManagerSpec);
	logStep("CLI execution completed successfully");
}

await main();
