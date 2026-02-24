import esbuild from "esbuild";

await esbuild.build({
	entryPoints: ["src/index.ts"],
	bundle: true,
	outdir: "dist",

	format: "esm",
	platform: "node",

	sourcemap: true,
	minify: true,

	target: ["esnext"],
	supported: {
		"top-level-await": true,
	},
});
